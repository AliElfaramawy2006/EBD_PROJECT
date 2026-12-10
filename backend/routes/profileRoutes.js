const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getUserProfile,
  updateUserProfile,
  getBusinessProfile,
  upsertBusinessProfile,
} = require('../controllers/profileController');

router.get('/user', authMiddleware, getUserProfile);
router.put('/user', authMiddleware, updateUserProfile);
router.get('/business', authMiddleware, getBusinessProfile);
router.put('/business', authMiddleware, upsertBusinessProfile);

module.exports = router;