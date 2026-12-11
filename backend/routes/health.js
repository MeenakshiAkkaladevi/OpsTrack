const express = require('express');
const router = express.Router();
const { getHealth } = require('../controllers/healthController');

// GET /api/health - returns API health status
router.get('/health', getHealth);

module.exports = router;
