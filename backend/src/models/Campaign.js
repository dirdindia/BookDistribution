import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    theme: {
      type: String,
      trim: true,
      default: ''
    },
    startDate: {
      type: String,
      required: true
    },
    endDate: {
      type: String,
      required: true
    },
    targetTotalQty: {
      type: Number,
      required: true,
      min: 0,
      default: 1000000
    },
    targetTotalLaxmi: {
      type: Number,
      required: true,
      min: 0,
      default: 250000000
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
    status: {
      type: String,
      enum: ['Active', 'Upcoming', 'Completed'],
      default: 'Upcoming'
    },
    participatingTemples: {
      type: Number,
      default: 0
    },
    templeTargets: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    books: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    bookDetails: {
      type: Array,
      default: []
    }
  },
  {
    timestamps: true
  }
);

export const Campaign = mongoose.model('Campaign', campaignSchema);
