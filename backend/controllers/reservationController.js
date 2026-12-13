const mongoose = require('mongoose');
const FoodListing = require('../models/FoodListing');
const Reservation = require('../models/Reservation');

const getUserId = (req) => req.user?.id || req.user?.userId || req.user?._id;

// Pickup flow a business can move a reservation through
const TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['COLLECTED'],
  CANCELLED: [],
  COLLECTED: []
};

// Puts reserved quantity back on a listing and makes it available again
const restoreStock = async (listingId, quantity) => {
  const listing = await FoodListing.findByIdAndUpdate(
    listingId,
    { $inc: { quantityAvailable: quantity } },
    { returnDocument: 'after' }
  );
  if (listing && listing.status === 'SOLD_OUT' && listing.quantityAvailable > 0) {
    listing.status = 'AVAILABLE';
    await listing.save();
  }
};

// POST /api/reservations — Customer: reserve a food bundle (use case 3)
exports.createReservation = async (req, res) => {
  let reservedListing = null;
  let requestedQty = 0;

  try {
    const userId = getUserId(req);
    const { foodListingId } = req.body;
    requestedQty = Number(req.body.quantity ?? 1);

    if (!foodListingId || !mongoose.isValidObjectId(foodListingId) || !Number.isInteger(requestedQty) || requestedQty < 1) {
      return res.status(400).json({ message: 'Please select a valid bundle and quantity.' });
    }

    // Atomically take the stock so two customers cannot reserve the same last bundle
    reservedListing = await FoodListing.findOneAndUpdate(
      {
        _id: foodListingId,
        status: 'AVAILABLE',
        pickupDeadline: { $gt: new Date() },
        quantityAvailable: { $gte: requestedQty }
      },
      { $inc: { quantityAvailable: -requestedQty } },
      { returnDocument: 'after' }
    );

    if (!reservedListing) {
      const listing = await FoodListing.findById(foodListingId);
      if (!listing) return res.status(404).json({ message: 'Food bundle not found.' });
      if (listing.status === 'EXPIRED' || new Date(listing.pickupDeadline) <= new Date()) {
        return res.status(400).json({ message: 'The pickup deadline for this bundle has passed.' });
      }
      return res.status(400).json({ message: `Only ${listing.quantityAvailable} bundle(s) left available.` });
    }

    if (reservedListing.quantityAvailable === 0) {
      reservedListing.status = 'SOLD_OUT';
      await reservedListing.save();
    }

    const reservation = await Reservation.create({
      user: userId,
      business: reservedListing.business,
      foodListing: reservedListing._id,
      quantity: requestedQty,
      totalPrice: reservedListing.discountedPrice * requestedQty,
      status: 'PENDING'
    });

    await reservation.populate([
      { path: 'foodListing', select: 'title discountedPrice pickupAddress pickupDeadline' },
      { path: 'business', select: 'businessName address phone' }
    ]);

    res.status(201).json({ message: 'Bundle reserved successfully!', reservation });
  } catch (error) {
    // Give the stock back if saving the reservation failed
    if (reservedListing) await restoreStock(reservedListing._id, requestedQty);
    res.status(400).json({ message: error.message || 'Failed to create reservation.' });
  }
};

// GET /api/reservations/my — Customer: my reservations and their pickup status
exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: getUserId(req) })
      .populate('foodListing', 'title discountedPrice pickupAddress pickupDeadline')
      .populate('business', 'businessName address phone')
      .sort({ createdAt: -1 });

    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your reservations.' });
  }
};

// GET /api/reservations/incoming — Business: reservations on my bundles (use case 4)
exports.getIncomingReservations = async (req, res) => {
  try {
    const filter = { business: req.business._id };
    if (req.query.status) filter.status = String(req.query.status).toUpperCase();

    const reservations = await Reservation.find(filter)
      .populate('foodListing', 'title discountedPrice pickupAddress pickupDeadline')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load incoming reservations.' });
  }
};

// PATCH /api/reservations/:id/status — Business: confirm, cancel, ready for pickup, collected
exports.updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = String(req.body.status || '').toUpperCase();

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid reservation ID.' });
    }

    if (!TRANSITIONS[status] || status === 'PENDING') {
      return res.status(400).json({ message: 'Invalid reservation status.' });
    }

    const reservation = await Reservation.findOne({ _id: id, business: req.business._id });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found for your business.' });
    }

    if (!TRANSITIONS[reservation.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${reservation.status} to ${status}.`
      });
    }

    // Only update if nobody changed it in the meantime
    const updated = await Reservation.findOneAndUpdate(
      { _id: id, status: reservation.status },
      { $set: { status } },
      { returnDocument: 'after' }
    )
      .populate('foodListing', 'title discountedPrice pickupAddress pickupDeadline')
      .populate('user', 'name email');

    if (!updated) {
      return res.status(409).json({ message: 'This reservation was just changed. Refresh and try again.' });
    }

    if (status === 'CANCELLED') {
      await restoreStock(reservation.foodListing, reservation.quantity);
    }

    res.json({
      message: `Reservation marked as ${status.replace(/_/g, ' ').toLowerCase()}.`,
      reservation: updated
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update reservation status.' });
  }
};

exports.TRANSITIONS = TRANSITIONS;
