
const mongoose = require('mongoose');
const FoodListing = require('../models/FoodListing');
const Reservation = require('../models/Reservation');

const getUserId = (req) =>
  req.user?.id || req.user?.userId || req.user?._id;

// GET /api/reservations/bundles
exports.getAvailableBundles = async (req, res) => {
  try {
    const bundles = await FoodListing.find({ quantity: { $gt: 0 } })
      .populate('business', 'businessName address phone')
      .sort({ createdAt: -1 });

    res.json({ bundles });
  } catch (error) {
    console.error('Get bundles error:', error);
    res.status(500).json({ message: 'Failed to load food bundles.' });
  }
};

// POST /api/reservations
exports.createReservation = async (req, res) => {
  let reservedQuantity = 0;
  let reservedListingId = null;

  try {
    const userId = getUserId(req);
    const { foodListingId, quantity = 1 } = req.body;
    const requestedQty = Number(quantity);

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (
      !foodListingId ||
      !mongoose.isValidObjectId(foodListingId) ||
      !Number.isInteger(requestedQty) ||
      requestedQty < 1
    ) {
      return res.status(400).json({
        message: 'Please select a valid bundle and quantity.',
      });
    }

    // Atomically reserve available stock
    const bundle = await FoodListing.findOneAndUpdate(
      {
        _id: foodListingId,
        quantity: { $gte: requestedQty },
      },
      {
        $inc: { quantity: -requestedQty },
      },
      { new: true }
    );

    if (!bundle) {
      const existingBundle = await FoodListing.findById(foodListingId);

      if (!existingBundle) {
        return res.status(404).json({ message: 'Food bundle not found.' });
      }

      return res.status(400).json({
        message: `Only ${existingBundle.quantity} bundle(s) left available.`,
      });
    }

    reservedQuantity = requestedQty;
    reservedListingId = bundle._id;

    const reservation = await Reservation.create({
      user: userId,
      foodListing: bundle._id,
      quantity: requestedQty,
      status: 'pending',
    });

    res.status(201).json({
      message: 'Bundle reserved successfully!',
      reservation,
    });
  } catch (error) {
    // Restore stock if reservation creation fails
    if (reservedListingId && reservedQuantity > 0) {
      await FoodListing.updateOne(
        { _id: reservedListingId },
        { $inc: { quantity: reservedQuantity } }
      );
    }

    console.error('Create reservation error:', error);
    res.status(400).json({
      message: error.message || 'Failed to create reservation.',
    });
  }
};

// GET /api/reservations/my
exports.getMyReservations = async (req, res) => {
  try {
    const userId = getUserId(req);

    const reservations = await Reservation.find({ user: userId })
      .populate('foodListing')
      .sort({ createdAt: -1 });

    res.json({ reservations });
  } catch (error) {
    console.error('Get my reservations error:', error);
    res.status(500).json({
      message: 'Failed to load your reservations.',
    });
  }
};

// GET /api/reservations/incoming
// Businesses see reservations for their own food listings
exports.getIncomingReservations = async (req, res) => {
  try {
    const userId = getUserId(req);

    const myListings = await FoodListing.find({ owner: userId }).select('_id');
    const listingIds = myListings.map((listing) => listing._id);

    const reservations = await Reservation.find({
      foodListing: { $in: listingIds },
    })
      .populate('foodListing', 'title price')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ reservations });
  } catch (error) {
    console.error('Incoming reservations error:', error);
    res.status(500).json({
      message: 'Failed to load incoming reservations.',
    });
  }
};

// PATCH /api/reservations/:id/status
// Businesses update reservation and pickup status
exports.updateReservationStatus = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid reservation ID.' });
    }

    const allowedStatuses = [
      'confirmed',
      'cancelled',
      'ready_for_pickup',
      'collected',
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid reservation status.' });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    // Verify that the logged-in business owns the food listing
    const listing = await FoodListing.findOne({
      _id: reservation.foodListing,
      owner: userId,
    });

    if (!listing) {
      return res.status(403).json({
        message: 'You are not authorized to manage this reservation.',
      });
    }

    const transitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['ready_for_pickup', 'cancelled'],
      ready_for_pickup: ['collected'],
      cancelled: [],
      collected: [],
      completed: [],
    };

    if (!transitions[reservation.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${reservation.status} to ${status}.`,
      });
    }

    // Prevent two requests from updating the same reservation simultaneously
    const updatedReservation = await Reservation.findOneAndUpdate(
      {
        _id: id,
        status: reservation.status,
      },
      {
        $set: { status },
      },
      { new: true }
    );

    if (!updatedReservation) {
      return res.status(409).json({
        message: 'Reservation was updated by another request. Please refresh.',
      });
    }

    // Return stock when a reservation is cancelled
    if (status === 'cancelled') {
      await FoodListing.updateOne(
        { _id: listing._id },
        { $inc: { quantity: reservation.quantity } }
      );
    }

    res.json({
      message: `Reservation ${status.replace(/_/g, ' ')} successfully.`,
      reservation: updatedReservation,
    });
  } catch (error) {
    console.error('Update reservation status error:', error);
    res.status(500).json({
      message: 'Failed to update reservation status.',
    });
  }
};
