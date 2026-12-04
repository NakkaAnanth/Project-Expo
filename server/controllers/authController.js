const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const MentorProfile = require('../models/MentorProfile');
const Notification = require('../models/Notification');
const { signToken } = require('../services/tokenService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getUserProfileByRole = async (user) => {
  if (user.role === 'student') {
    return StudentProfile.findOne({ userId: user._id }).lean();
  }
  if (user.role === 'mentor') {
    return MentorProfile.findOne({ userId: user._id }).lean();
  }
  return null;
};

const formatAuthUser = (user, profile = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  createdAt: user.createdAt,
  profile,
});

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    confirmPassword,
    role = 'student',
    phone = '',
    registrationNumber,
    department,
    semester,
    specialization,
  } = req.body;

  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }

  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new AppError('Password and confirm password do not match.', 400);
  }

  if (!['student', 'mentor'].includes(role)) {
    throw new AppError(
      'Public registration is only permitted for student or mentor roles.',
      403
    );
  }

  if (role === 'student') {
    if (!registrationNumber || !department || !semester) {
      throw new AppError(
        'Students must provide registration number, department, and semester.',
        400
      );
    }
  } else if (role === 'mentor') {
    if (!department || !specialization) {
      throw new AppError(
        'Mentors must provide department and specialization.',
        400
      );
    }
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
  });

  let profile = null;
  try {
    if (role === 'student') {
      profile = await StudentProfile.create({
        userId: user._id,
        registrationNumber,
        department,
        semester: Number(semester),
      });
    } else if (role === 'mentor') {
      profile = await MentorProfile.create({
        userId: user._id,
        department,
        specialization,
      });
    }
  } catch (profileErr) {
    await User.findByIdAndDelete(user._id);
    throw profileErr;
  }

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user: formatAuthUser(user, profile),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is deactivated. Please contact an administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const profile = await getUserProfileByRole(user);
  const token = signToken(user);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatAuthUser(user, profile),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const [profile, unreadNotifications] = await Promise.all([
    getUserProfileByRole(req.user),
    Notification.countDocuments({ userId: req.user._id, isRead: false }),
  ]);

  res.status(200).json({
    success: true,
    user: formatAuthUser(req.user, profile),
    unreadNotifications,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    registrationNumber,
    department,
    semester,
    specialization,
    currentPassword,
    newPassword,
  } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;

  if (newPassword) {
    if (!currentPassword) {
      throw new AppError('Current password is required to set a new password.', 400);
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 401);
    }
    if (newPassword.length < 6) {
      throw new AppError('New password must be at least 6 characters long.', 400);
    }
    user.password = newPassword;
  }

  await user.save();

  let profile = null;
  if (user.role === 'student') {
    profile = await StudentProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          ...(registrationNumber !== undefined && { registrationNumber }),
          ...(department !== undefined && { department }),
          ...(semester !== undefined && { semester: Number(semester) }),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
  } else if (user.role === 'mentor') {
    profile = await MentorProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          ...(department !== undefined && { department }),
          ...(specialization !== undefined && { specialization }),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatAuthUser(user, profile),
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
