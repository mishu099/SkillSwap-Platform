import jwt from 'jsonwebtoken';

class AuthService {
  /**
   * Generate access token (short-lived)
   * @param {Object} payload - User data to encode in token
   * @returns {String} JWT access token
   */
  generateAccessToken(payload) {
    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
    );
  }

  /**
   * Generate refresh token (long-lived)
   * @param {Object} payload - User data to encode in token
   * @returns {String} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(
      payload,
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
    );
  }

  /**
   * Generate both access and refresh tokens
   * @param {Object} user - User object from database
   * @returns {Object} Object containing both tokens
   */
  generateTokens(user) {
    const payload = {
      id: user._id,
      email: user.email
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    return { accessToken, refreshToken };
  }

  /**
   * Verify access token
   * @param {String} token - JWT access token
   * @returns {Object} Decoded token payload
   * @throws {Error} If token is invalid or expired
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Access token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid access token');
      } else {
        throw new Error('Token verification failed');
      }
    }
  }

  /**
   * Verify refresh token
   * @param {String} token - JWT refresh token
   * @returns {Object} Decoded token payload
   * @throws {Error} If token is invalid or expired
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Refresh token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid refresh token');
      } else {
        throw new Error('Token verification failed');
      }
    }
  }

  /**
   * Set access token as httpOnly cookie
   * @param {Object} res - Express response object
   * @param {String} token - JWT access token
   */
  setAccessTokenCookie(res, token) {
    res.cookie('accessToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000 // 15 minutes in milliseconds
    });
  }

  /**
   * Set refresh token as httpOnly cookie
   * @param {Object} res - Express response object
   * @param {String} token - JWT refresh token
   */
  setRefreshTokenCookie(res, token) {
    res.cookie('refreshToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });
  }

  /**
   * Clear authentication cookies
   * @param {Object} res - Express response object
   */
  clearAuthCookies(res) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }
}

export default new AuthService();
