const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
require('dotenv').config();

const connectDB = require('./db');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);

console.log('Mounted auth routes:', authRoutes.stack.map(r => r.route?.path));
console.log('Mounted profile routes:', profileRoutes.stack.map(r => r.route?.path));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;

// Connect to MongoDB before starting the server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Nema backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};
const foodListingRoutes = require('./routes/foodListingRoutes');
app.use('/api/food-listings', (req, res, next) => {
  console.log('FOOD REQUEST RECEIVED:', req.method, req.originalUrl);
  next();
}, foodListingRoutes);
console.log('Food listing routes mounted successfully');
startServer();
