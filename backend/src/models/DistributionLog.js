import mongoose from 'mongoose';
import { BOOK_TYPES, DISTRIBUTION_SPOTS } from '../utils/constants.js';

const distributionLogSchema = new mongoose.Schema(
  {
    devoteeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Devotee',
      required: true
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    templeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple'
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign'
    },
    date: {
      type: Date,
      default: Date.now,
      required: true
    },
    bookType: {
      type: String,
      required: true
    },
    bookCode: {
      type: String
    },
    qty: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    amountCollected: {
      type: Number,
      required: true,
      min: [0, 'Amount collected cannot be negative']
    },
    distributionSpot: {
      type: String,
      default: 'Street Sankirtan (Metro Station / Market)'
    },
    remarks: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending Verification', 'Verified', 'Rejected'],
      default: 'Pending Verification'
    },
    verifiedBy: {
      type: String,
      default: null
    },
    verifiedAt: {
      type: Date
    },
    // Optional Buyer Details captured during distribution
    buyerName: { type: String, trim: true },
    buyerPhone: { type: String, trim: true },
    buyerEmail: { type: String, trim: true },
    buyerOccupation: { type: String, trim: true },
    nextFollowUpDate: { type: Date },

    // Batch Settlement tracking
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DistributionBatch'
    },
    batchName: {
      type: String,
      trim: true
    },
    paymentMode: {
      type: String,
      enum: ['UPI', 'Cash', 'Bank Transfer', 'Cheque'],
      default: 'UPI'
    },
    paymentRef: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const DistributionLog = mongoose.model('DistributionLog', distributionLogSchema);
