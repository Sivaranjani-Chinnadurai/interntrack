const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/tokenUtils');

const publicUser = (user) => ({ id: user._id.toString(), name: user.name, email: user.email });

const register = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw new AppError('Email already registered', 409);

  const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  return { user: publicUser(user), token: signToken(user) };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  return { user: publicUser(user), token: signToken(user) };
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return publicUser(user);
};

module.exports = { register, login, getMe, publicUser };
