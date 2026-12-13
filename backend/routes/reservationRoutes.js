const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { requireRole, requireBusinessProfile } = require('../middleware/roleMiddleware');
const { getAvailableListings } = require('../controllers/foodListingController');
const {
  createReservation,
  getMyReservations,
  getIncomingReservations,
  updateReservationStatus
} = require('../controllers/reservationController');

const businessOnly = [authMiddleware, requireRole('BUSINESS'), requireBusinessProfile];
const customerOnly = [authMiddleware, requireRole('CUSTOMER')];

// Use case 3: browse bundles (same as GET /api/food-listings) and reserve one
router.get('/bundles', getAvailableListings);
router.post('/', customerOnly, createReservation);
router.get('/my', customerOnly, getMyReservations);

// Use case 4: manage reservations and pickup status
router.get('/incoming', businessOnly, getIncomingReservations);
router.patch('/:id/status', businessOnly, updateReservationStatus);

module.exports = router;
