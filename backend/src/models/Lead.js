import mongoose from 'mongoose';
import { LEAD_STATUS } from '../utils/constants.js';

const leadSchema = new mongoose.Schema(
  {
    devoteeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Devotee',
      required: true
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center'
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
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    cityArea: {
      type: String,
      trim: true
    },
    occupation: {
      type: String,
      trim: true
    },
    type: {
      type: String,
      enum: ['Prospective Lead', 'Book Buyer'],
      default: 'Prospective Lead'
    },
    bookInterest: {
      type: String,
      default: 'Bhagavad Gita Hindi'
    },
    status: {
      type: String,
      enum: LEAD_STATUS,
      default: 'Follow-up Scheduled'
    },
    nextFollowUpDate: {
      type: Date
    },
    notes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const Lead = mongoose.model('Lead', leadSchema);
