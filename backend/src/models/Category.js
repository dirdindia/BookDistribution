import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    templeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Category / Preaching wing name is required'],
      trim: true
    },
    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },
    coordinatorName: {
      type: String,
      required: true,
      trim: true
    },
    coordinatorSpiritualName: {
      type: String,
      trim: true
    },
    coordinatorPhone: {
      type: String,
      required: true
    },
    coordinatorEmail: {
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
    centerCount: {
      type: Number,
      default: 0
    },
    activeDevotees: {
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

export const Category = mongoose.model('Category', categorySchema);
