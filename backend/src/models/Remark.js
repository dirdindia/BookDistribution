import mongoose from 'mongoose';

const remarkSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: ['NATIONAL_BROADCAST', 'TEMPLE_TO_CATEGORY', 'CATEGORY_TO_CENTER', 'CENTER_TO_DEVOTEES'],
      default: 'NATIONAL_BROADCAST'
    },
    fromRole: {
      type: String,
      default: 'Apex Directorate (National Sankirtan Board)',
      trim: true
    },
    sender: {
      type: String,
      trim: true
    },
    senderRole: {
      type: String,
      trim: true
    },
    senderName: {
      type: String,
      trim: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    templeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple'
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center'
    },
    targetAudience: {
      type: String,
      default: 'All Temples & Preaching Wings',
      trim: true
    },
    targetCenterName: {
      type: String,
      trim: true
    },
    scope: {
      type: String,
      default: 'National',
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      trim: true
    },
    content: {
      type: String,
      trim: true
    },
    quote: {
      type: String,
      trim: true
    },
    sutraQuote: {
      type: String,
      trim: true
    },
    priority: {
      type: String,
      enum: ['Normal', 'Important', 'Urgent', 'High'],
      default: 'Normal'
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to synchronize sender <-> fromRole and content <-> message and quote <-> sutraQuote
remarkSchema.pre('save', function (next) {
  if (this.content && !this.message) {
    this.message = this.content;
  } else if (this.message && !this.content) {
    this.content = this.message;
  }

  if (this.quote && !this.sutraQuote) {
    this.sutraQuote = this.quote;
  } else if (this.sutraQuote && !this.quote) {
    this.quote = this.sutraQuote;
  }

  if (this.senderName && !this.sender) {
    this.sender = this.senderName;
  }
  if (this.sender && !this.senderName) {
    this.senderName = this.sender;
  }

  if (this.sender && !this.fromRole) {
    this.fromRole = this.sender;
  } else if (this.fromRole && !this.sender) {
    this.sender = this.fromRole;
  }

  if (this.targetCenterName && !this.targetAudience) {
    this.targetAudience = this.targetCenterName;
  } else if (this.targetAudience && !this.targetCenterName) {
    this.targetCenterName = this.targetAudience;
  }

  next();
});

export const Remark = mongoose.model('Remark', remarkSchema);
