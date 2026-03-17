import User from '../models/User.js';
import mongoose from 'mongoose';

/**
 * Find matches for a user using bidirectional skill matching
 * Matches users where:
 * 1. They teach skills the current user wants to learn
 * 2. They want to learn skills the current user teaches
 *
 * @param {String} userId - Current user ID
 * @param {Object} filters - Optional filters (category, location)
 * @returns {Array} Array of matched users with match details
 */
export const findMatches = async (userId, filters = {}) => {
  try {
    // Get current user with populated skills
    const currentUser = await User.findById(userId)
      .populate('skillsToTeach.skillId')
      .populate('skillsToLearn.skillId');

    if (!currentUser) {
      throw new Error('User not found');
    }

    // Extract skill IDs
    const myTeachSkillIds = currentUser.skillsToTeach.map(s => s.skillId._id);
    const myLearnSkillIds = currentUser.skillsToLearn.map(s => s.skillId._id);

    // If user has no skills, return empty array
    if (myTeachSkillIds.length === 0 || myLearnSkillIds.length === 0) {
      return [];
    }

    // Build match query with filters
    const matchQuery = {
      _id: { $ne: new mongoose.Types.ObjectId(userId) },
      isActive: true
    };

    // Add location filter if provided
    if (filters.city) {
      matchQuery['location.city'] = new RegExp(filters.city, 'i');
    }
    if (filters.country) {
      matchQuery['location.country'] = new RegExp(filters.country, 'i');
    }

    // MongoDB Aggregation Pipeline for Bidirectional Matching
    const matches = await User.aggregate([
      // Stage 1: Match active users (exclude self and inactive)
      { $match: matchQuery },

      // Stage 2: Add computed fields for matching logic
      {
        $addFields: {
          // Skills they teach that I want to learn
          matchingTeachSkills: {
            $filter: {
              input: '$skillsToTeach',
              as: 'skill',
              cond: { $in: ['$$skill.skillId', myLearnSkillIds] }
            }
          },
          // Skills they want to learn that I teach
          matchingLearnSkills: {
            $filter: {
              input: '$skillsToLearn',
              as: 'skill',
              cond: { $in: ['$$skill.skillId', myTeachSkillIds] }
            }
          }
        }
      },

      // Stage 3: Only keep users with at least one match in BOTH directions
      {
        $match: {
          $expr: {
            $and: [
              { $gt: [{ $size: '$matchingTeachSkills' }, 0] },
              { $gt: [{ $size: '$matchingLearnSkills' }, 0] }
            ]
          }
        }
      },

      // Stage 4: Calculate match score (total number of matching skills)
      {
        $addFields: {
          matchScore: {
            $add: [
              { $size: '$matchingTeachSkills' },
              { $size: '$matchingLearnSkills' }
            ]
          }
        }
      },

      // Stage 5: Sort by match score (highest first), then by rating
      {
        $sort: {
          matchScore: -1,
          averageRating: -1,
          completedExchanges: -1
        }
      },

      // Stage 6: Lookup skill details for matching skills
      {
        $lookup: {
          from: 'skills',
          localField: 'matchingTeachSkills.skillId',
          foreignField: '_id',
          as: 'matchingTeachSkillDetails'
        }
      },
      {
        $lookup: {
          from: 'skills',
          localField: 'matchingLearnSkills.skillId',
          foreignField: '_id',
          as: 'matchingLearnSkillDetails'
        }
      },

      // Stage 7: Project only needed fields (reduce data transfer)
      {
        $project: {
          firstName: 1,
          lastName: 1,
          email: 1,
          bio: 1,
          location: 1,
          avatar: 1,
          averageRating: 1,
          totalRatings: 1,
          completedExchanges: 1,
          matchingTeachSkills: 1,
          matchingLearnSkills: 1,
          matchingTeachSkillDetails: 1,
          matchingLearnSkillDetails: 1,
          matchScore: 1,
          createdAt: 1
        }
      },

      // Stage 8: Limit results for performance (top 50 matches)
      { $limit: 50 }
    ]);

    // Format the results for better frontend consumption
    const formattedMatches = matches.map(match => ({
      user: {
        _id: match._id,
        firstName: match.firstName,
        lastName: match.lastName,
        fullName: `${match.firstName} ${match.lastName}`,
        email: match.email,
        bio: match.bio,
        location: match.location,
        avatar: match.avatar,
        averageRating: match.averageRating || 0,
        totalRatings: match.totalRatings || 0,
        completedExchanges: match.completedExchanges || 0
      },
      matchScore: match.matchScore,
      // Skills they teach that I want to learn
      theyTeach: match.matchingTeachSkillDetails.map(skill => ({
        _id: skill._id,
        name: skill.name,
        displayName: skill.displayName || skill.name,
        category: skill.category
      })),
      // Skills they want to learn that I teach
      theyWantToLearn: match.matchingLearnSkillDetails.map(skill => ({
        _id: skill._id,
        name: skill.name,
        displayName: skill.displayName || skill.name,
        category: skill.category
      }))
    }));

    return formattedMatches;
  } catch (error) {
    console.error('Error in findMatches:', error);
    throw error;
  }
};

/**
 * Get match details between current user and specific user
 * @param {String} userId - Current user ID
 * @param {String} targetUserId - Target user ID to check match with
 * @returns {Object} Match details
 */
export const getMatchDetails = async (userId, targetUserId) => {
  try {
    const matches = await findMatches(userId);
    const match = matches.find(m => m.user._id.toString() === targetUserId);

    if (!match) {
      return null;
    }

    return match;
  } catch (error) {
    console.error('Error in getMatchDetails:', error);
    throw error;
  }
};

export default { findMatches, getMatchDetails };
