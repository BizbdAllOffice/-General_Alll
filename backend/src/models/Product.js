import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  category: {
    type: String,
    required: true,
    enum: ['sports', 'casino', 'lottery', 'virtual']
  },
  gameProvider: {
    type: String,
    required: true
  },
  gameId: {
    type: String,
    required: true,
    unique: true
  },
  thumbnail: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    minBet: {
      type: Number,
      default: 10
    },
    maxBet: {
      type: Number,
      default: 1000
    },
    rtp: {
      type: Number,
      min: 0,
      max: 100,
      default: 96
    }
  },
  availability: {
    countries: [String],
    excludedCountries: [String],
    timeRestrictions: {
      startTime: String,
      endTime: String,
      timezone: String
    }
  },
  clientAccess: [{
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client'
    },
    enabled: {
      type: Boolean,
      default: true
    },
    customSettings: {
      minBet: Number,
      maxBet: Number,
      commission: Number
    }
  }]
}, {
  timestamps: true
});

export default mongoose.model('Product', productSchema);