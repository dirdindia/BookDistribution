import mongoose from 'mongoose';

const templeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Temple name is required'],
      unique: true,
      trim: true
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: true
    },
    address: {
      type: String,
      required: true
    },
    presidentName: {
      type: String,
      required: true,
      trim: true
    },
    spiritualName: {
      type: String,
      trim: true
    },
    presidentEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    presidentPhone: {
      type: String,
      required: true,
      trim: true
    },
    adminUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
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

export const Temple = mongoose.model('Temple', templeSchema);
