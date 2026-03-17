import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  senderTeachSkill: {
    type: String,
    required: true
  },
  senderLearnSkill: {
    type: String,
    required: true
  },
  message: {
    type: String,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending',
    index: true
  },
  // When the sender and receiver plan to meet/exchange
  proposedDate: {
    type: Date
  },
  // Additional notes from receiver when accepting
  responseMessage: {
    type: String,
    maxlength: 500
  },
  // Track when status changes occurred
  acceptedAt: Date,
  rejectedAt: Date,
  completedAt: Date,
  cancelledAt: Date
}, {
  timestamps: true
});

// Compound indexes for efficient queries
requestSchema.index({ sender: 1, status: 1 });
requestSchema.index({ receiver: 1, status: 1 });
requestSchema.index({ sender: 1, receiver: 1 });

// Prevent duplicate pending requests between same users for same skills
requestSchema.index(
  { sender: 1, receiver: 1, senderTeachSkill: 1, senderLearnSkill: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' }
  }
);

// Virtual for checking if request can be rated
requestSchema.virtual('canBeRated').get(function() {
  return this.status === 'completed';
});

// Instance method to check if user is involved
requestSchema.methods.involvesUser = function(userId) {
  return this.sender.toString() === userId.toString() ||
         this.receiver.toString() === userId.toString();
};

// Instance method to check if user can modify
requestSchema.methods.canModify = function(userId) {
  return this.sender.toString() === userId.toString();
};

// Instance method to check if user can respond
requestSchema.methods.canRespond = function(userId) {
  return this.receiver.toString() === userId.toString() && this.status === 'pending';
};

export default mongoose.model('Request', requestSchema);
