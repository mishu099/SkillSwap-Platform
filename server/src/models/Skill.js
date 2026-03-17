import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Skill name is required'],
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: [100, 'Skill name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    lowercase: true,
    enum: [
      'programming',
      'design',
      'business',
      'marketing',
      'languages',
      'music',
      'art',
      'cooking',
      'sports',
      'crafts',
      'writing',
      'photography',
      'video',
      'teaching',
      'other'
    ]
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  userCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
skillSchema.index({ name: 1 });
skillSchema.index({ category: 1 });
skillSchema.index({ userCount: -1 }); // Descending for popular skills
skillSchema.index({ name: 'text', description: 'text' }); // Text search

// Virtual for display name (capitalize first letter)
skillSchema.virtual('displayName').get(function() {
  return this.name.charAt(0).toUpperCase() + this.name.slice(1);
});

// Ensure virtuals are included when converting to JSON
skillSchema.set('toJSON', { virtuals: true });
skillSchema.set('toObject', { virtuals: true });

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;
