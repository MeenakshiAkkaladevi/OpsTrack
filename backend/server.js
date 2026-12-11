const express = require('express');
const cors = require('cors');
const config = require('./config');
const healthRoutes = require('./routes/health');
const incidentRoutes = require('./routes/incidentRoutes');
const errorHandler = require('./middleware/errorHandler');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const protect = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', healthRoutes);
app.use('/api/incidents', protect, incidentRoutes);
app.use('/api/auth', authRoutes);


// Centralized error handling (must be last)
app.use(errorHandler);

// Connect to MongoDB then start server
connectDB().then(() => {
  // Start server only after MongoDB connects successfully
  const PORT = config.PORT;
  app.listen(PORT, () => {
    console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
  });
});
