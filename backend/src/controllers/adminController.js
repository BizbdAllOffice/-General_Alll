import User from '../models/User.js';
import Client from '../models/Client.js';
import Product from '../models/Product.js';
import Game from '../models/Game.js';
import { validationResult } from 'express-validator';

class AdminController {
  // Dashboard for specific client
  async getDashboard(req, res) {
    try {
      const clientId = req.clientId;

      const [
        totalUsers,
        totalGames,
        activeGames,
        clientInfo,
        recentGames
      ] = await Promise.all([
        User.countDocuments({ clientId, role: 'user' }),
        Game.countDocuments({ clientId }),
        Game.countDocuments({ clientId, status: 'active' }),
        Client.findById(clientId),
        Game.find({ clientId })
          .populate('userId', 'username email')
          .populate('productId', 'name category')
          .sort({ createdAt: -1 })
          .limit(10)
      ]);

      // Calculate revenue for this client
      const revenue = await Game.aggregate([
        { $match: { clientId: clientId, status: 'completed' } },
        { $group: { _id: null, total: { $sum: { $subtract: ['$betAmount', '$winAmount'] } } } }
      ]);

      res.json({
        stats: {
          totalUsers,
          totalGames,
          activeGames,
          revenue: revenue[0]?.total || 0
        },
        clientInfo,
        recentGames
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // User management for client
  async getUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const clientId = req.clientId;

      const users = await User.find({ clientId, role: 'user' })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await User.countDocuments({ clientId, role: 'user' });

      res.json({
        users,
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

  async updateUserStatus(req, res) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const clientId = req.clientId;

      const user = await User.findOneAndUpdate(
        { _id: id, clientId, role: 'user' },
        { isActive },
        { new: true }
      );

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Client branding management
  async updateBranding(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const clientId = req.clientId;
      const { branding } = req.body;

      const client = await Client.findByIdAndUpdate(
        clientId,
        { branding },
        { new: true, runValidators: true }
      );

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(client);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateSettings(req, res) {
    try {
      const clientId = req.clientId;
      const { settings } = req.body;

      const client = await Client.findByIdAndUpdate(
        clientId,
        { settings },
        { new: true, runValidators: true }
      );

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(client);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Product access management
  async getAvailableProducts(req, res) {
    try {
      const clientId = req.clientId;
      
      const products = await Product.find({
        $or: [
          { 'clientAccess.clientId': clientId },
          { clientAccess: { $size: 0 } }
        ]
      });

      res.json(products);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateProductAccess(req, res) {
    try {
      const { productId } = req.params;
      const { enabled, customSettings } = req.body;
      const clientId = req.clientId;

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Update or add client access
      const accessIndex = product.clientAccess.findIndex(
        access => access.clientId.toString() === clientId.toString()
      );

      if (accessIndex > -1) {
        product.clientAccess[accessIndex].enabled = enabled;
        if (customSettings) {
          product.clientAccess[accessIndex].customSettings = customSettings;
        }
      } else {
        product.clientAccess.push({
          clientId,
          enabled,
          customSettings
        });
      }

      await product.save();
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Reports and analytics
  async getReports(req, res) {
    try {
      const clientId = req.clientId;
      const { startDate, endDate, type } = req.query;

      const dateFilter = { clientId };
      if (startDate && endDate) {
        dateFilter.createdAt = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }

      let reportData = {};

      switch (type) {
        case 'revenue':
          reportData = await Game.aggregate([
            { $match: { ...dateFilter, status: 'completed' } },
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' },
                  day: { $dayOfMonth: '$createdAt' }
                },
                revenue: { $sum: { $subtract: ['$betAmount', '$winAmount'] } },
                totalBets: { $sum: '$betAmount' },
                gameCount: { $sum: 1 }
              }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
          ]);
          break;

        case 'users':
          reportData = await User.aggregate([
            { $match: { clientId, role: 'user' } },
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' }
                },
                newUsers: { $sum: 1 }
              }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
          ]);
          break;

        case 'games':
          reportData = await Game.aggregate([
            { $match: dateFilter },
            {
              $group: {
                _id: '$productId',
                gameCount: { $sum: 1 },
                totalBets: { $sum: '$betAmount' },
                totalWins: { $sum: '$winAmount' }
              }
            },
            {
              $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: '_id',
                as: 'product'
              }
            }
          ]);
          break;

        default:
          return res.status(400).json({ error: 'Invalid report type' });
      }

      res.json(reportData);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new AdminController();