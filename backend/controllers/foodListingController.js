const mongoose = require('mongoose');
const FoodListing = require('../models/FoodListing');
const Reservation = require('../models/Reservation');

const EDITABLE_FIELDS = [
  'title',
  'description',
  'category',
  'originalPrice',
  'discountedPrice',
  'quantityAvailable',
  'pickupAddress',
  'pickupDeadline'
];

const pick = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined && body[field] !== '') data[field] = body[field];
  });
  return data;
};

// Checks prices, quantity and deadline. Returns an error message or null.
const validateListing = (data, isNew) => {
  if (isNew) {
    const missing = EDITABLE_FIELDS.filter((f) => data[f] === undefined);
    if (missing.length) return `Missing required fields: ${missing.join(', ')}.`;
  }
  if (data.originalPrice !== undefined && Number(data.originalPrice) < 0) return 'Original price cannot be negative.';
  if (data.discountedPrice !== undefined && Number(data.discountedPrice) < 0) return 'Discounted price cannot be negative.';
  if (
    data.originalPrice !== undefined &&
    data.discountedPrice !== undefined &&
    Number(data.discountedPrice) > Number(data.originalPrice)
  ) {
    return 'Discounted price must be lower than the original price.';
  }
  if (data.quantityAvailable !== undefined && (!Number.isInteger(Number(data.quantityAvailable)) || Number(data.quantityAvailable) < 0)) {
    return 'Quantity must be a whole number of 0 or more.';
  }
  if (data.pickupDeadline !== undefined && Number.isNaN(new Date(data.pickupDeadline).getTime())) {
    return 'Pickup deadline is not a valid date.';
  }
  return null;
};

// Availability status follows quantity and deadline
const statusFor = (listing) => {
  if (new Date(listing.pickupDeadline) < new Date()) return 'EXPIRED';
  if (listing.quantityAvailable <= 0) return 'SOLD_OUT';
  return 'AVAILABLE';
};

// Marks listings whose pickup deadline has passed as EXPIRED
const expireOldListings = () =>
  FoodListing.updateMany(
    { status: { $ne: 'EXPIRED' }, pickupDeadline: { $lt: new Date() } },
    { $set: { status: 'EXPIRED' } }
  );

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/food-listings — Public: browse available bundles
// Optional filters: ?search=&category=&maxPrice=&location=
const getAvailableListings = async (req, res) => {
  try {
    await expireOldListings();

    const { search, category, maxPrice, location } = req.query;
    const filter = { status: 'AVAILABLE', quantityAvailable: { $gt: 0 } };

    if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      filter.discountedPrice = { $lte: Number(maxPrice) };
    }
    if (location) filter.pickupAddress = new RegExp(escapeRegex(location), 'i');
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const listings = await FoodListing.find(filter)
      .populate('business', 'businessName category address phone')
      .sort({ pickupDeadline: 1 });

    res.status(200).json({ listings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load food bundles.', error: error.message });
  }
};

// GET /api/food-listings/:id — Public: details of one bundle
const getListingById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    const listing = await FoodListing.findById(req.params.id)
      .populate('business', 'businessName category address phone');

    if (!listing) {
      return res.status(404).json({ message: 'Food bundle not found.' });
    }

    res.status(200).json({ listing });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load the food bundle.', error: error.message });
  }
};

// POST /api/food-listings — Business: create a bundle
const createListing = async (req, res) => {
  try {
    const data = pick(req.body);
    const problem = validateListing(data, true);
    if (problem) return res.status(400).json({ message: problem });

    const listing = new FoodListing({ ...data, business: req.business._id });
    listing.status = statusFor(listing);
    await listing.save();

    res.status(201).json({ message: 'Food listing created successfully.', listing });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create listing.' });
  }
};

// GET /api/food-listings/my — Business: my bundles
const getMyListings = async (req, res) => {
  try {
    await expireOldListings();

    const listings = await FoodListing.find({ business: req.business._id }).sort({ createdAt: -1 });

    res.status(200).json({ listings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve listings.', error: error.message });
  }
};

// PUT /api/food-listings/:id — Business: edit one of my bundles
const updateListing = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    const listing = await FoodListing.findOne({ _id: req.params.id, business: req.business._id });

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found or you do not own it.' });
    }

    const data = pick(req.body);
    const merged = {
      originalPrice: data.originalPrice ?? listing.originalPrice,
      discountedPrice: data.discountedPrice ?? listing.discountedPrice,
      ...data
    };
    const problem = validateListing(merged, false);
    if (problem) return res.status(400).json({ message: problem });

    Object.assign(listing, data);
    listing.status = statusFor(listing);
    await listing.save();

    res.status(200).json({ message: 'Food listing updated successfully.', listing });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update listing.' });
  }
};

// DELETE /api/food-listings/:id — Business: delete one of my bundles
const deleteListing = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    const activeReservations = await Reservation.countDocuments({
      foodListing: req.params.id,
      status: { $in: ['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP'] }
    });

    if (activeReservations > 0) {
      return res.status(409).json({
        message: `This bundle has ${activeReservations} active reservation(s). Complete or cancel them before deleting it.`
      });
    }

    const listing = await FoodListing.findOneAndDelete({ _id: req.params.id, business: req.business._id });

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found or you do not own it.' });
    }

    res.status(200).json({ message: 'Food listing deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete listing.', error: error.message });
  }
};

module.exports = {
  getAvailableListings,
  getListingById,
  createListing,
  getMyListings,
  updateListing,
  deleteListing,
  statusFor
};
