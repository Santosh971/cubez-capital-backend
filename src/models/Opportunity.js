import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    type: {
      type: String,
      enum: ['investment', 'partnership', 'job', 'other'],
      default: 'investment'
    },
    location: {
      type: String,
      trim: true
    },
    requirements: {
      type: String,
      trim: true
    },
    benefits: {
      type: String,
      trim: true
    },
    deadline: {
      type: Date
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'closed'],
      default: 'draft'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin'
    },
    applicants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead'
    }]
  },
  {
    timestamps: true
  }
);

// Index for efficient queries
opportunitySchema.index({ status: 1 });
opportunitySchema.index({ type: 1 });
opportunitySchema.index({ createdAt: -1 });

export default mongoose.model('Opportunity', opportunitySchema);