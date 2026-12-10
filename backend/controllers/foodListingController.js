
const FoodListing = require('../models/FoodListing');

// Create a food listing
const createListing = async (req, res) => {
  try {
    const { title, description, price, originalPrice, quantity, expiryDate } = req.body;

    if (!title || price === undefined || quantity === undefined) {
      return res.status(400).json({
        message: 'Title, price, and quantity are required.'
      });
    }

    const listing = await FoodListing.create({
      title,
      description,
      price,
      originalPrice,
      quantity,
      expiryDate,
      owner: req.user.id
    });

    res.status(201).json({
      message: 'Food listing created successfully.',
      listing
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create listing.', error: error.message });
  }
};

// Get the logged-in user's listings
const getMyListings = async (req, res) => {
  try {
    const listings = await FoodListing.find({ owner: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({ listings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve listings.', error: error.message });
  }
};

// Update a listing
const updateListing = async (req, res) => {
  try {
    const listing = await FoodListing.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!listing) {
      return res.status(404).json({
        message: 'Listing not found or you do not own it.'
      });
    }

    res.status(200).json({
      message: 'Food listing updated successfully.',
      listing
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update listing.', error: error.message });
  }
};

// Delete a listing
const deleteListing = async (req, res) => {
  try {
    const listing = await FoodListing.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!listing) {
      return res.status(404).json({
        message: 'Listing not found or you do not own it.'
      });
    }

    res.status(200).json({
      message: 'Food listing deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete listing.', error: error.message });
  }
};

module.exports = {
  createListing,
  getMyListings,
  updateListing,
  deleteListing
};
