const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    // Title - required, max 200 characters
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },

    // Description - optional, max 5000 characters
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },

    // Affected service - required, max 100 characters
    affectedService: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [100, 'Affected service cannot exceed 100 characters'],
    },

    // Category - enum with default
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Server', 'Database', 'Network', 'API', 'Security', 'Other'],
        message: 'Category must be one of: Server, Database, Network, API, Security, Other',
      },
      default: 'Other',
    },

    // Impact - enum with default
    impact: {
      type: String,
      required: [true, 'Impact is required'],
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Impact must be Low, Medium, or High',
      },
      default: 'Medium',
    },

    // Urgency - enum with default
    urgency: {
      type: String,
      required: [true, 'Urgency is required'],
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Urgency must be Low, Medium, or High',
      },
      default: 'Medium',
    },

    // Priority - enum with default
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: ['Low', 'Medium', 'High', 'Critical'],
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },

    // Status - enum with default
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['Open', 'In Progress', 'Resolved'],
        message: 'Status must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },

    // Assigned engineer - optional, max 100 characters
    assignedEngineer: {
      type: String,
      trim: true,
      maxlength: [100, 'Assigned engineer name cannot exceed 100 characters'],
    },

    // Resolution notes - optional, max 5000 characters
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Resolution notes cannot exceed 5000 characters'],
    },

    // Resolved date - optional, set when status changes to Resolved
    resolvedDate: {
      type: Date,
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Indexes for common queries
incidentSchema.index({ status: 1 });
incidentSchema.index({ priority: 1 });
incidentSchema.index({ category: 1 });
incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ assignedEngineer: 1 });

// Pre-save hook to set resolvedDate when status changes to Resolved.
// Mongoose 9.x pre hooks are promise-based (no `next` callback).
incidentSchema.pre('save', async function () {
  if (this.isModified('status') && this.status === 'Resolved' && !this.resolvedDate) {
    this.resolvedDate = new Date();
  }
  // Clear resolvedDate if status changes from Resolved to something else
  if (this.isModified('status') && this.status !== 'Resolved') {
    this.resolvedDate = undefined;
  }
});

module.exports = mongoose.model('Incident', incidentSchema);