import { findMatches, getMatchDetails } from '../services/matchService.js';

/**
 * Get matches for current user
 * GET /api/matches
 */
export const getMatches = async (req, res) => {
  try {
    const userId = req.user.id; // From auth middleware
    const { city, country, category } = req.query;

    // Build filters
    const filters = {};
    if (city) filters.city = city;
    if (country) filters.country = country;
    if (category) filters.category = category;

    // Find matches
    const matches = await findMatches(userId, filters);

    res.status(200).json({
      matches,
      count: matches.length,
      message: matches.length === 0
        ? 'No matches found. Try adding more skills to your profile!'
        : `Found ${matches.length} potential skill swap partner${matches.length > 1 ? 's' : ''}!`
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({
      error: 'Error finding matches',
      details: error.message
    });
  }
};

/**
 * Get match details with specific user
 * GET /api/matches/:userId
 */
export const getMatchWithUser = async (req, res) => {
  try {
    const currentUserId = req.user.id; // From auth middleware
    const { userId: targetUserId } = req.params;

    if (currentUserId === targetUserId) {
      return res.status(400).json({
        error: 'Cannot match with yourself'
      });
    }

    // Get match details
    const match = await getMatchDetails(currentUserId, targetUserId);

    if (!match) {
      return res.status(404).json({
        error: 'No match found with this user',
        message: 'This user may not have complementary skills or is not active'
      });
    }

    res.status(200).json({
      match
    });
  } catch (error) {
    console.error('Get match details error:', error);
    res.status(500).json({
      error: 'Error fetching match details',
      details: error.message
    });
  }
};
