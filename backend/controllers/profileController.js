const User = require('../models/User');
const Business = require('../models/Business');
const FoodListing = require('../models/FoodListing');
const Reservation = require('../models/Reservation');
const { publicUser } = require('./authController');

const getUserId = (req) => req.user?.id || req.user?.userId || req.user?._id;

const ACTIVE = ['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP'];
const CATEGORIES = ['BAKERY', 'CAFE', 'SUPERMARKET', 'OTHER'];

// Removes a business, its listings and the reservations made on them.
// Refuses while customers still have active reservations with the business.
const removeBusiness = async (business) => {
  const active = await Reservation.countDocuments({ business: business._id, status: { $in: ACTIVE } });
  if (active > 0) {
    const error = new Error(
      `Your business has ${active} active reservation(s). Complete or cancel them first.`
    );
    error.status = 409;
    throw error;
  }
  await Reservation.deleteMany({ business: business._id });
  await FoodListing.deleteMany({ business: business._id });
  await Business.deleteOne({ _id: business._id });
};

// GET /api/profile/user — View my profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(getUserId(req));
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load user profile.' });
  }
};

// PUT /api/profile/user — Update my name and email
exports.updateUserProfile = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const taken = await User.findOne({ email, _id: { $ne: getUserId(req) } });
    if (taken) return res.status(409).json({ message: 'That email is already used by another account.' });

    const user = await User.findById(getUserId(req));
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.name = name;
    user.email = email;
    await user.save();

    res.json({ message: 'Profile updated successfully.', user: publicUser(user) });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update user profile.' });
  }
};

// DELETE /api/profile/user — Delete my account and everything that belongs to it
exports.deleteUserAccount = async (req, res) => {
  try {
    const userId = getUserId(req);
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const business = await Business.findOne({ owner: userId });
    if (business) await removeBusiness(business);

    // Cancel my own active reservations so the stock goes back to the shops
    const myActive = await Reservation.find({ user: userId, status: { $in: ACTIVE } });
    for (const r of myActive) {
      await FoodListing.updateOne(
        { _id: r.foodListing },
        { $inc: { quantityAvailable: r.quantity } }
      );
      await FoodListing.updateOne(
        { _id: r.foodListing, status: 'SOLD_OUT', quantityAvailable: { $gt: 0 } },
        { $set: { status: 'AVAILABLE' } }
      );
    }
    await Reservation.deleteMany({ user: userId });
    await User.deleteOne({ _id: userId });

    res.json({ message: 'Your account has been deleted.' });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Failed to delete account.' });
  }
};

// GET /api/profile/business — View my business profile
exports.getBusinessProfile = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: getUserId(req) });
    res.json({ business: business || null });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load business profile.' });
  }
};

// PUT /api/profile/business — Create or update my business profile
exports.upsertBusinessProfile = async (req, res) => {
  try {
    const owner = getUserId(req);
    const businessName = req.body.businessName?.trim();
    const category = String(req.body.category || '').toUpperCase();
    const address = req.body.address?.trim();
    const phone = req.body.phone?.trim();

    if (!businessName || !address || !phone) {
      return res.status(400).json({ message: 'Business name, address and phone are required.' });
    }
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Category must be Bakery, Cafe, Supermarket or Other.' });
    }

    const existing = await Business.findOne({ owner });
    const business = await Business.findOneAndUpdate(
      { owner },
      { owner, businessName, category, address, phone },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(existing ? 200 : 201).json({
      message: existing ? 'Business profile updated successfully.' : 'Business profile created successfully.',
      business
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to save business profile.' });
  }
};

// DELETE /api/profile/business — Delete my business profile and its listings
exports.deleteBusinessProfile = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: getUserId(req) });
    if (!business) return res.status(404).json({ message: 'You do not have a business profile.' });

    await removeBusiness(business);
    res.json({ message: 'Business profile deleted.' });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Failed to delete business profile.' });
  }
};
