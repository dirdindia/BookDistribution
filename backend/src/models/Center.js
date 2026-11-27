import mongoose from 'mongoose';

const centerSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    templeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Center name is required'],
      trim: true
    },
    shortCode: {
      type: String,
      required: true,
      uppercase: true
    },
    address: {
      type: String,
      required: true
    },
    inchargeName: {
      type: String,
      required: true,
      trim: true
    },
    inchargeSpiritualName: {
      type: String,
      trim: true
    },
    inchargePhone: {
      type: String,
      required: true
    },
    inchargeEmail: {
      type: String,
      required: true,
      lowercase: true
    },
    adminUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    adminUsername: {
      type: String,
      trim: true
    },
    mentorName: {
      type: String,
      trim: true
    },
    devoteeCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

export const Center = mongoose.model('Center', centerSchema);
