import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    fileName: {
      type: String,
      required: [true, 'File name is required']
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required']
    },
    publicId: {
      type: String,
      required: [true, 'Public ID is required']
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required']
    },
    fileType: {
      type: String,
      required: [true, 'File type is required']
    },
    category: {
      type: String,
      enum: ['policy', 'report', 'legal', 'financial', 'other'],
      default: 'other'
    },
    isPublic: {
      type: Boolean,
      default: false
    },
    downloadCount: {
      type: Number,
      default: 0
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin'
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient queries
documentSchema.index({ category: 1 });
documentSchema.index({ createdAt: -1 });

export default mongoose.model('Document', documentSchema);