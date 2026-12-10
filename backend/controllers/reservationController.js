const FoodListing = require('../models/FoodListing');
const Reservation = require('../models/Reservation');

// Helper to safely extract the user ID from the JWT payload
const getUserId = (req) => req.user?.id || req.user?.userId || req.user?._id;

// GET /api/reservations/bundles — Fetch all available food bundles
exports.getAvailableBundles = async (req, res) => {
  try {
    const bundles = await FoodListing.find({ quantity: { $gt: 0 } })
      .populate('business', 'businessName address phone')
      .sort({ createdAt: -1 });

    res.json({ bundles });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load food bundles.' });
  }
};

// POST /api/reservations — Reserve a food bundle
exports.createReservation = async (req, res) => {
  try {
    const { foodListingId, quantity = 1 } = req.body;
    const requestedQty = Number(quantity);

    if (!foodListingId || requestedQty < 1) {
      return res.status(400).json({ message: 'Please select a valid bundle and quantity.' });
    }

    const bundle = await FoodListing.findById(foodListingId);
    if (!bundle) {
      return res.status(404).json({ message: 'Food bundle not found.' });
    }

    if (bundle.quantity < requestedQty) {
      return res.status(400).json({
        message: `Only ${bundle.quantity} bundle(s) left available.`,
      });
    }

    // Decrease available quantity
    bundle.quantity -= requestedQty;
    await bundle.save();

    // Create the reservation record
    const reservation = await Reservation.create({
      user: getUserId(req),
      foodListing: bundle._id,
      quantity: requestedQty,
      status: 'Reserved',
    });

    res.status(201).json({
      message: 'Bundle reserved successfully!',
      reservation,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create reservation.' });
  }
};

// GET /api/reservations/my — Fetch logged-in user's reservations
exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: getUserId(req) })
      .populate('foodListing')
      .sort({ createdAt: -1 });

    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your reservations.' });
  }
};