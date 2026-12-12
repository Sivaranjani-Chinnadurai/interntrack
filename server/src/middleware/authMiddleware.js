const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/tokenUtils');

const authMiddleware = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (!header || scheme !== 'Bearer' || !token) {
    throw new AppError('Authentication token is required', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') throw new AppError('Authentication token has expired', 401);
    throw new AppError('Invalid authentication token', 401);
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) throw new AppError('User associated with this token no longer exists', 401);

  req.user = { id: user._id.toString(), _id: user._id, email: user.email, name: user.name };
  next();
});

module.exports = authMiddleware;
