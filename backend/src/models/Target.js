import mongoose from 'mongoose';

const targetSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign'
    },
    campaignTitle: {
      type: String,
      default: 'Srila Prabhupada Gita Marathon 2026'
    },
    templeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple'
    },
    templeName: {
      type: String,
      trim: true
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location'
    },
    locationName: {
      type: String,
      trim: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    categoryName: {
      type: String,
      trim: true
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center'
    },
    centerName: {
      type: String,
      trim: true
    },
    devoteeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Devotee'
    },
    devoteeName: {
      type: String,
      trim: true
    },
    targetLevel: {
      type: String,
      enum: ['NATIONAL', 'TEMPLE', 'CATEGORY', 'CENTER', 'DEVOTEE'],
      default: 'TEMPLE'
    },
    books: {
      type: mongoose.Schema.Types.Mixed,
      default: {} // Key-value: { 'BG-HI': 50000, 'BG-EN': 20000, ... }
    },
    totalQty: {
      type: Number,
      default: 0,
      min: 0
    },
    totalLaxmi: {
      type: Number,
      default: 0,
      min: 0
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0
    },
    achievedQty: {
      type: Number,
      default: 0,
      min: 0
    },
    achievedLaxmi: {
      type: Number,
      default: 0,
      min: 0
    },
    achievedPoints: {
      type: Number,
      default: 0,
      min: 0
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Active', 'Draft', 'Archived'],
      default: 'Active'
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

export const Target = mongoose.model('Target', targetSchema);
