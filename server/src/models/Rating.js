import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema({
  rater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  ratee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  request: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Request',
    required: true,
    index: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: 1000
  },
  // Which skill was being taught in this exchange
  skillTaught: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Compound indexes
ratingSchema.index({ ratee: 1, createdAt: -1 });
ratingSchema.index({ rater: 1, createdAt: -1 });

// Prevent duplicate ratings for same request by same rater
ratingSchema.index(
  { rater: 1, request: 1 },
  { unique: true }
);

// Static method to calculate and update user's average rating
ratingSchema.statics.updateUserRating = async function(userId) {
  const stats = await this.aggregate([
    { $match: { ratee: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('User').findByIdAndUpdate(userId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10, // Round to 1 decimal
      totalRatings: stats[0].totalRatings
    });
  }
};

// Update user rating after save
ratingSchema.post('save', async function() {
  await this.constructor.updateUserRating(this.ratee);
});

// Update user rating after remove
ratingSchema.post('remove', async function() {
  await this.constructor.updateUserRating(this.ratee);
});

export default mongoose.model('Rating', ratingSchema);
