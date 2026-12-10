const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAvailableBundles,
  createReservation,
  getMyReservations,
} = require('../controllers/reservationController');

router.get('/bundles', getAvailableBundles);
router.post('/', authMiddleware, createReservation);
router.get('/my', authMiddleware, getMyReservations);

module.exports = router;