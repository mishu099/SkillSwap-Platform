import authService from '../services/authService.js';
import User from '../models/User.js';

/**
 * Middleware to verify JWT access token and authenticate user
 * Attaches user object to req.user if token is valid
 */
export const authenticate = async (req, res, next) => {
  try {
    // Get access token from cookie
    const { accessToken } = req.cookies;

    if (!accessToken) {
      return res.status(401).json({
        error: 'Access token not found',
        message: 'Please login to access this resource'
      });
    }

    // Verify access token
    let decoded;
    try {
      decoded = authService.verifyAccessToken(accessToken);
    } catch (error) {
      return res.status(401).json({
        error: 'Invalid or expired token',
        message: error.message
      });
    }

    // Find user by ID from token
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        error: 'User not found',
        message: 'The user associated with this token no longer exists'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        error: 'Account deactivated',
        message: 'This account has been deactivated'
      });
    }

    // Attach user to request object
    req.user = {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({
      error: 'Authentication failed',
      details: error.message
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches user to req if token is valid, but doesn't block if token is missing
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const { accessToken } = req.cookies;

    if (!accessToken) {
      // No token, continue without authentication
      return next();
    }

    try {
      const decoded = authService.verifyAccessToken(accessToken);
      const user = await User.findById(decoded.id);

      if (user && user.isActive) {
        req.user = {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        };
      }
    } catch (error) {
      // Token invalid/expired, continue without authentication
      console.log('Optional auth token invalid:', error.message);
    }

    next();
  } catch (error) {
    console.error('Optional authentication middleware error:', error);
    next(); // Continue even if error occurs
  }
};

// Alias for authenticate (commonly used as requireAuth in routes)
export const requireAuth = authenticate;

export default { authenticate, optionalAuth, requireAuth };
