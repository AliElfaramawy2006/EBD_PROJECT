const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  getBusinessProfile,
  upsertBusinessProfile,
  deleteBusinessProfile
} = require('../controllers/profileController');

// Use case 5: manage user and business profiles
router.get('/user', authMiddleware, getUserProfile);
router.put('/user', authMiddleware, updateUserProfile);
router.delete('/user', authMiddleware, deleteUserAccount);

router.get('/business', authMiddleware, requireRole('BUSINESS'), getBusinessProfile);
router.put('/business', authMiddleware, requireRole('BUSINESS'), upsertBusinessProfile);
router.delete('/business', authMiddleware, requireRole('BUSINESS'), deleteBusinessProfile);

module.exports = router;
