const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { requireRole, requireBusinessProfile } = require('../middleware/roleMiddleware');

const {
  getAvailableListings,
  getListingById,
  createListing,
  getMyListings,
  updateListing,
  deleteListing
} = require('../controllers/foodListingController');

const businessOnly = [authMiddleware, requireRole('BUSINESS'), requireBusinessProfile];

// Use case 3: anyone can browse bundles and see details
router.get('/', getAvailableListings);

// Use case 2: businesses manage their own bundles
router.get('/my', businessOnly, getMyListings);
router.post('/', businessOnly, createListing);
router.put('/:id', businessOnly, updateListing);
router.delete('/:id', businessOnly, deleteListing);

router.get('/:id', getListingById);

module.exports = router;
