
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const {
  getAvailableBundles,
  createReservation,
  getMyReservations,
  getIncomingReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');

router.get('/bundles', getAvailableBundles);
router.post('/', authMiddleware, createReservation);
router.get('/my', authMiddleware, getMyReservations);

// Use Case 4: Manage Reservations and Pickup Status
router.get('/incoming', authMiddleware, getIncomingReservations);
router.patch('/:id/status', authMiddleware, updateReservationStatus);

module.exports = router;
