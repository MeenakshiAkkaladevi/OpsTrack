const express = require('express');
const {
  createIncident,
  listIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

// POST /api/incidents — Create incident
router.post('/', createIncident);

// GET /api/incidents — List incidents
router.get('/', listIncidents);

// GET /api/incidents/:id — View incident
router.get('/:id', getIncidentById);

// PATCH /api/incidents/:id — Update incident
router.patch('/:id', updateIncident);

// DELETE /api/incidents/:id — Delete incident
router.delete('/:id', deleteIncident);

module.exports = router;