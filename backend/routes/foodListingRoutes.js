const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  createListing,
  getMyListings,
  updateListing,
  deleteListing
} = require('../controllers/foodListingController');

router.use(authMiddleware);

router.post('/', createListing);
router.get('/my', getMyListings);
router.put('/:id', updateListing);
router.delete('/:id', deleteListing);

console.log('Registered food listing routes:', router.stack
  .filter(route => route.route)
  .map(route => ({
    path: route.route.path,
    methods: Object.keys(route.route.methods)
  }))
);

module.exports = router;