
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    foodListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodListing',
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'cancelled',
        'ready_for_pickup',
        'collected',
        'completed'
      ],
      default: 'pending'
    },

    reservationDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Reservation ||
  mongoose.model('Reservation', reservationSchema);
