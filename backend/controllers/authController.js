import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import generateToken from '../utils/generateToken.js';
import { removeUpload, toPublicPath } from '../utils/fileHelpers.js';

// @route POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, department, phone, studentId } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(400, 'An account with this email already exists');

  // Role is never taken from the request body: public sign-ups are always students
  const user = await User.create({ name, email, password, department, phone, studentId });

  res.status(201).json({ success: true, token: generateToken(user._id), user });
});

// @route POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ success: true, token: generateToken(user._id), user });
});

// @route GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route PUT /api/auth/profile  (multipart: optional "avatar" file)
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, email, department, phone, studentId, password } = req.body;

  if (email && email.toLowerCase().trim() !== user.email) {
    const taken = await User.findOne({ email: email.toLowerCase().trim() });
    if (taken) throw new ApiError(400, 'This email is already in use');
    user.email = email;
  }

  if (name !== undefined) user.name = name;
  if (department !== undefined) user.department = department;
  if (phone !== undefined) user.phone = phone;
  if (studentId !== undefined) user.studentId = studentId;
  if (password) user.password = password;

  let oldAvatar = '';
  if (req.file) {
    oldAvatar = user.avatar;
    user.avatar = toPublicPath(req.file);
  }

  await user.save();
  if (oldAvatar) removeUpload(oldAvatar);

  res.json({ success: true, message: 'Profile updated', user });
});
