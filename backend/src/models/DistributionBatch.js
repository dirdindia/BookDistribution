import mongoose from 'mongoose';

const batchItemSchema = new mongoose.Schema(
  {
    bookCode: { type: String, trim: true },
    bookType: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1 },
    amountCollected: { type: Number, required: true, min: 0 },
    distributionSpot: { type: String, default: 'Street Sankirtan (Metro Station / Market)' },
    buyerName: { type: String, trim: true },
    buyerPhone: { type: String, trim: true },
    buyerEmail: { type: String, trim: true },
    buyerOccupation: { type: String, trim: true },
    nextFollowUpDate: { type: Date },
    remarks: { type: String, trim: true }
  },
  { _id: true }
);

const distributionBatchSchema = new mongoose.Schema(
  {
    batchNumber: {
      type: String,
      unique: true
    },
    batchName: {
      type: String,
      required: true,
      trim: true // e.g. "Friday, 27 Nov 2026"
    },
    date: {
      type: Date,
      default: Date.now,
      required: true
    },
    dayName: {
      type: String
    },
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
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location'
    },
    totalQty: {
      type: Number,
      required: true,
      min: 1
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMode: {
      type: String,
      enum: ['UPI', 'Cash', 'Bank Transfer', 'Cheque'],
      default: 'UPI'
    },
    paymentRef: {
      type: String,
      trim: true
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
      enum: ['Draft', 'Pending Verification', 'Verified', 'Rejected'],
      default: 'Pending Verification'
    },
    verifiedBy: {
      type: String,
      default: null
    },
    verifiedAt: {
      type: Date
    },
    items: [batchItemSchema]
  },
  {
    timestamps: true
  }
);

export const DistributionBatch = mongoose.model('DistributionBatch', distributionBatchSchema);
