import User from '../models/User.js';
import Client from '../models/Client.js';
import Product from '../models/Product.js';
import Game from '../models/Game.js';
import { validationResult } from 'express-validator';

class SuperAdminController {
  // Dashboard analytics
  async getDashboard(req, res) {
    try {
      const [
        totalClients,
        totalUsers,
        totalProducts,
        totalGames,
        activeGames,
        recentClients
      ] = await Promise.all([
        Client.countDocuments(),
        User.countDocuments({ role: { $ne: 'super_admin' } }),
        Product.countDocuments(),
        Game.countDocuments(),
        Game.countDocuments({ status: 'active' }),
        Client.find().sort({ createdAt: -1 }).limit(5)
      ]);

      // Calculate revenue (mock calculation)
      const totalRevenue = await Game.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$betAmount' } } }
      ]);

      res.json({
        stats: {
          totalClients,
          totalUsers,
          totalProducts,
          totalGames,
          activeGames,
          totalRevenue: totalRevenue[0]?.total || 0
        },
        recentClients
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Client management
  async getClients(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const clients = await Client.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Client.countDocuments();

      res.json({
        clients,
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

  async createClient(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const client = new Client(req.body);
      await client.save();

      res.status(201).json(client);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateClient(req, res) {
    try {
      const { id } = req.params;
      const client = await Client.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true
      });

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(client);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteClient(req, res) {
    try {
      const { id } = req.params;
      
      // Check if client has associated users
      const userCount = await User.countDocuments({ clientId: id });
      if (userCount > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete client with associated users' 
        });
      }

      const client = await Client.findByIdAndDelete(id);

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json({ message: 'Client deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Product management
  async getProducts(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const products = await Product.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Product.countDocuments();

      res.json({
        products,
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

  async createProduct(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const product = new Product(req.body);
      await product.save();

      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json(product);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByIdAndDelete(id);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({ message: 'Product deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // User management
  async getUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const { role, clientId } = req.query;

      const filter = {};
      if (role) filter.role = role;
      if (clientId) filter.clientId = clientId;

      const users = await User.find(filter)
        .populate('clientId', 'name domain')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await User.countDocuments(filter);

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

      const user = await User.findByIdAndUpdate(
        id,
        { isActive },
        { new: true }
      ).populate('clientId', 'name domain');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // System analytics
  async getAnalytics(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const dateFilter = {};

      if (startDate && endDate) {
        dateFilter.createdAt = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }

      const [
        gameStats,
        userStats,
        revenueStats
      ] = await Promise.all([
        Game.aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              totalBets: { $sum: '$betAmount' },
              totalWins: { $sum: '$winAmount' }
            }
          }
        ]),
        User.aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: '$role',
              count: { $sum: 1 }
            }
          }
        ]),
        Game.aggregate([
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
        ])
      ]);

      res.json({
        gameStats,
        userStats,
        revenueStats
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new SuperAdminController();