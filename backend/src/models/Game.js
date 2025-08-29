import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  gameSessionId: {
    type: String,
    required: true,
    unique: true
  },
  betAmount: {
    type: Number,
    required: true,
    min: 0
  },
  winAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'cancelled'],
    default: 'pending'
  },
  gameData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  currency: {
    type: String,
    default: 'BDT'
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    deviceType: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
gameSchema.index({ userId: 1, createdAt: -1 });
gameSchema.index({ clientId: 1, createdAt: -1 });
gameSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Game', gameSchema);