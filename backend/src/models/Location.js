import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location / Zone name is required'],
      unique: true,
      trim: true
    },
    zone: {
      type: String,
      required: true,
      enum: ['North India', 'South India', 'East India', 'West India', 'Central India', 'International']
    },
    state: {
      type: String,
      required: true,
      trim: true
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

export const Location = mongoose.model('Location', locationSchema);
