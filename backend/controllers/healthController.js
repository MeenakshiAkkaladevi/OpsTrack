/**
 * Health check controller.
 * Returns a simple JSON response indicating the API is running.
 */
const getHealth = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'OpsTrack API is healthy',
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getHealth,
};
