import User from '../models/User.js';
import Product from '../models/Product.js';
import Game from '../models/Game.js';
import gameApiService from '../services/gameApiService.js';
import authService from '../services/authService.js';
import { validationResult } from 'express-validator';

class UserController {
  // Authentication
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { user, token } = await authService.register(req.body);
      
      res.status(201).json({
        message: 'Registration successful',
        user,
        token
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;
      const { user, token } = await authService.login(email, password);

      res.json({
        message: 'Login successful',
        user,
        token
      });
    } catch (error) {
      res.status(401).json({ error: error.message });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await User.findById(req.user._id).populate('clientId', 'name branding');
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const { profile } = req.body;
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { profile },
        { new: true, runValidators: true }
      ).populate('clientId', 'name branding');

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async changePassword(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { currentPassword, newPassword } = req.body;
      await authService.changePassword(req.user._id, currentPassword, newPassword);

      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // Game functionality
  async getAvailableGames(req, res) {
    try {
      const clientId = req.user.clientId;
      
      const products = await Product.find({
        isActive: true,
        $or: [
          { 'clientAccess.clientId': clientId, 'clientAccess.enabled': true },
          { clientAccess: { $size: 0 } }
        ]
      });

      res.json(products);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async startGame(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { productId, betAmount } = req.body;
      const userId = req.user._id;
      const clientId = req.user.clientId;

      // Validate product access
      const product = await Product.findOne({
        _id: productId,
        isActive: true,
        $or: [
          { 'clientAccess.clientId': clientId, 'clientAccess.enabled': true },
          { clientAccess: { $size: 0 } }
        ]
      });

      if (!product) {
        return res.status(404).json({ error: 'Game not available' });
      }

      // Check user balance
      const user = await User.findById(userId);
      if (user.wallet.balance < betAmount) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }

      // Create game session with external API
      const gameSession = await gameApiService.createGameSession({
        gameId: product.gameId,
        userId: userId.toString(),
        betAmount,
        currency: user.wallet.currency
      });

      // Create game record
      const game = new Game({
        userId,
        clientId,
        productId,
        gameSessionId: gameSession.sessionId,
        betAmount,
        status: 'active',
        gameData: gameSession.gameData,
        metadata: {
          userAgent: req.get('User-Agent'),
          ipAddress: req.ip,
          deviceType: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'desktop'
        }
      });

      await game.save();

      // Deduct bet amount from user wallet
      user.wallet.balance -= betAmount;
      await user.save();

      res.json({
        game,
        gameUrl: gameSession.gameUrl,
        sessionId: gameSession.sessionId
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async endGame(req, res) {
    try {
      const { gameId } = req.params;
      const userId = req.user._id;

      const game = await Game.findOne({ _id: gameId, userId });

      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }

      if (game.status !== 'active') {
        return res.status(400).json({ error: 'Game is not active' });
      }

      // Get game result from external API
      const gameResult = await gameApiService.getGameResult(game.gameSessionId);

      // Update game record
      game.status = 'completed';
      game.winAmount = gameResult.winAmount || 0;
      game.endTime = new Date();
      game.gameData = { ...game.gameData, ...gameResult };

      await game.save();

      // Update user wallet if there are winnings
      if (game.winAmount > 0) {
        const user = await User.findById(userId);
        user.wallet.balance += game.winAmount;
        await user.save();
      }

      res.json(game);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getGameHistory(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const userId = req.user._id;

      const games = await Game.find({ userId })
        .populate('productId', 'name category thumbnail')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Game.countDocuments({ userId });

      res.json({
        games,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Wallet functionality
  async getWallet(req, res) {
    try {
      const user = await User.findById(req.user._id);
      
      // Get recent transactions (games)
      const recentTransactions = await Game.find({ userId: req.user._id })
        .populate('productId', 'name')
        .sort({ createdAt: -1 })
        .limit(10);

      res.json({
        wallet: user.wallet,
        recentTransactions
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async addFunds(req, res) {
    try {
      const { amount } = req.body;
      const userId = req.user._id;

      if (!amount || amount <= 0) {
        return res.status(400).json({ error: 'Invalid amount' });
      }

      const user = await User.findById(userId);
      user.wallet.balance += amount;
      await user.save();

      res.json({
        message: 'Funds added successfully',
        wallet: user.wallet
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async withdrawFunds(req, res) {
    try {
      const { amount } = req.body;
      const userId = req.user._id;

      if (!amount || amount <= 0) {
        return res.status(400).json({ error: 'Invalid amount' });
      }

      const user = await User.findById(userId);

      if (user.wallet.balance < amount) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }

      user.wallet.balance -= amount;
      await user.save();

      res.json({
        message: 'Withdrawal successful',
        wallet: user.wallet
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new UserController();