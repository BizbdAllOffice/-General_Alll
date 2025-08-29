import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  logo: {
    type: String,
    default: ''
  },
  branding: {
    primaryColor: {
      type: String,
      default: '#1f2937'
    },
    secondaryColor: {
      type: String,
      default: '#3b82f6'
    },
    accentColor: {
      type: String,
      default: '#10b981'
    },
    fontFamily: {
      type: String,
      default: 'Inter'
    }
  },
  settings: {
    allowRegistration: {
      type: Boolean,
      default: true
    },
    requireEmailVerification: {
      type: Boolean,
      default: false
    },
    minBetAmount: {
      type: Number,
      default: 10
    },
    maxBetAmount: {
      type: Number,
      default: 10000
    },
    currency: {
      type: String,
      default: 'BDT'
    },
    timezone: {
      type: String,
      default: 'Asia/Dhaka'
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['basic', 'premium', 'enterprise'],
      default: 'basic'
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'cancelled'],
      default: 'active'
    },
    expiresAt: Date,
    features: [{
      name: String,
      enabled: Boolean
    }]
  },
  contact: {
    email: String,
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Client', clientSchema);