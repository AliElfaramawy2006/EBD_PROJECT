const User = require('../models/User');
const Business = require('../models/Business');

// Allows the request only if the logged-in user has one of the given roles.
// Must run after authMiddleware. Adds req.currentUser.
const requireRole = (...roles) => async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(401).json({ message: 'Your account no longer exists. Please log in again.' });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        message: roles.includes('BUSINESS')
          ? 'Only business accounts can do this.'
          : 'Only customer accounts can do this.'
      });
    }

    req.currentUser = user;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Could not check your account permissions.' });
  }
};

// Loads the logged-in business owner's Business profile into req.business.
// Must run after requireRole('BUSINESS').
const requireBusinessProfile = async (req, res, next) => {
  try {
    const business = await Business.findOne({ owner: req.user.id });

    if (!business) {
      return res.status(400).json({
        message: 'Please create your business profile first (Profile page).'
      });
    }

    req.business = business;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Could not load your business profile.' });
  }
};

module.exports = { requireRole, requireBusinessProfile };
