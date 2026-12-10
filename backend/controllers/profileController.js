const User = require('../models/User');
const Business = require('../models/Business');

// Helper to safely extract the user ID from the JWT payload
const getUserId = (req) => req.user?.id || req.user?.userId || req.user?._id;

// GET /api/profile/user — Fetch logged-in user's profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(getUserId(req)).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load user profile.' });
  }
};

// PUT /api/profile/user — Update logged-in user's profile
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      getUserId(req),
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'User profile updated.', user: updatedUser });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update user profile.' });
  }
};

// GET /api/profile/business — Fetch logged-in user's business profile
exports.getBusinessProfile = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: getUserId(req) });
    res.json({ business: business || null });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load business profile.' });
  }
};

// PUT /api/profile/business — Create or update business profile
exports.upsertBusinessProfile = async (req, res) => {
  try {
    const { businessName, email, address, phone } = req.body;
    const owner = getUserId(req);

    const business = await Business.findOneAndUpdate(
      { owner },
      { owner, businessName, email, address, phone },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ message: 'Business profile saved.', business });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to save business profile.' });
  }
};