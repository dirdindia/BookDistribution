import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    language: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['Maha-Big', 'Big', 'Medium', 'Small', 'Set'],
      default: 'Maha-Big'
    },
    mrp: {
      type: Number,
      required: true,
      min: 0
    },
    laxmiPrice: {
      type: Number,
      required: true,
      min: 0
    },
    points: {
      type: Number,
      default: 1.0,
      min: 0
    },
    author: {
      type: String,
      default: 'A.C. Bhaktivedanta Swami Prabhupada',
      trim: true
    },
    totalDistributed: {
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

export const Book = mongoose.model('Book', bookSchema);
