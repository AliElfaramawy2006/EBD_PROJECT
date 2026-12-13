const mongoose = require('mongoose');

const foodListingSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    originalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    discountedPrice: {
      type: Number,
      required: true,
      min: 0
    },
    quantityAvailable: {
      type: Number,
      required: true,
      min: 0
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true
    },
    pickupDeadline: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'SOLD_OUT', 'EXPIRED'],
      default: 'AVAILABLE'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.FoodListing || mongoose.model('FoodListing', foodListingSchema);
