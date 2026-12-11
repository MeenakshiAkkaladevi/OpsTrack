const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const calculatePriority = require('../utils/calculatePriority');

// Allowed field values
const CATEGORIES = ['Server', 'Database', 'Network', 'API', 'Security', 'Other'];
const IMPACTS = ['Low', 'Medium', 'High'];
const URGENCIES = ['Low', 'Medium', 'High'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

// ---------- Input validation helpers ----------

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

const validateEnumField = (obj, field, allowed, label) => {
  if (!(field in obj) || obj[field] === undefined || obj[field] === null) return;
  if (!allowed.includes(obj[field])) {
    throw BadRequestError(`${label} must be one of: ${allowed.join(', ')}`);
  }
};

const validatePatchUpdate = (obj) => {
  if (obj.title !== undefined && !isNonEmptyString(obj.title)) {
    throw BadRequestError('Title must be a non-empty string');
  }
  if (obj.description !== undefined && !isNonEmptyString(obj.description) && obj.description !== '') {
    throw BadRequestError('Description must be a non-empty string or empty');
  }
  if (obj.affectedService !== undefined && !isNonEmptyString(obj.affectedService)) {
    throw BadRequestError('Affected service must be a non-empty string');
  }
  if (obj.category !== undefined) validateEnumField(obj, 'category', CATEGORIES, 'Category');
  if (obj.impact !== undefined) validateEnumField(obj, 'impact', IMPACTS, 'Impact');
  if (obj.urgency !== undefined) validateEnumField(obj, 'urgency', URGENCIES, 'Urgency');
  if (obj.priority !== undefined) validateEnumField(obj, 'priority', PRIORITIES, 'Priority');
  if (obj.status !== undefined) validateEnumField(obj, 'status', STATUSES, 'Status');
  if (obj.assignedEngineer !== undefined && !isNonEmptyString(obj.assignedEngineer) && obj.assignedEngineer !== '') {
    throw BadRequestError('Assigned engineer must be a non-empty string or empty');
  }
  if (obj.resolutionNotes !== undefined && !isNonEmptyString(obj.resolutionNotes) && obj.resolutionNotes !== '') {
    throw BadRequestError('Resolution notes must be a non-empty string or empty');
  }
  if (obj.resolvedDate !== undefined) {
    if (obj.resolvedDate === null || obj.resolvedDate === '') {
      throw BadRequestError('resolvedDate must be a Date or null');
    }
    if (isNaN(new Date(obj.resolvedDate).getTime())) {
      throw BadRequestError('resolvedDate must be a valid date');
    }
  }
};

const validateCreatePayload = (body) => {
  if (!isNonEmptyString(body.title)) throw BadRequestError('Title is required');
  if (!isNonEmptyString(body.affectedService)) throw BadRequestError('Affected service is required');
  if (body.description !== undefined && !isNonEmptyString(body.description) && body.description !== '') {
    throw BadRequestError('Description must be a non-empty string or empty');
  }
  if (body.category !== undefined) validateEnumField(body, 'category', CATEGORIES, 'Category');
  if (body.impact !== undefined) validateEnumField(body, 'impact', IMPACTS, 'Impact');
  if (body.urgency !== undefined) validateEnumField(body, 'urgency', URGENCIES, 'Urgency');
  if (body.priority !== undefined) validateEnumField(body, 'priority', PRIORITIES, 'Priority');
  if (body.status !== undefined) validateEnumField(body, 'status', STATUSES, 'Status');
  if (body.assignedEngineer !== undefined && !isNonEmptyString(body.assignedEngineer) && body.assignedEngineer !== '') {
    throw BadRequestError('Assigned engineer must be a non-empty string or empty');
  }
  if (body.resolutionNotes !== undefined && !isNonEmptyString(body.resolutionNotes) && body.resolutionNotes !== '') {
    throw BadRequestError('Resolution notes must be a non-empty string or empty');
  }
  if (body.resolvedDate !== undefined) {
    if (body.resolvedDate !== null) {
      if (isNaN(new Date(body.resolvedDate).getTime())) {
        throw BadRequestError('resolvedDate must be a valid date');
      }
    }
  }
};

// ---------- Error handling ----------

const handleControllerError = (err, res) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ error: err.message || 'Internal server error' });
};

const BadRequestError = (message) => {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
};

// ---------- Controller functions ----------

// POST /api/incidents
const createIncident = async (req, res) => {
  try {
    const body = req.body || {};

    validateCreatePayload(body);
    if (body.resolvedDate !== undefined) {
  throw BadRequestError('resolvedDate is managed automatically');
}

    // Priority is calculated from impact and urgency; disallow client override
    if (body.priority !== undefined) {
      throw BadRequestError('Priority cannot be set by clients; it is calculated from impact and urgency');
    }

    const incident = new Incident({
      title: body.title,
      description: body.description || undefined,
      affectedService: body.affectedService,
      category: body.category || 'Other',
      impact: body.impact || 'Medium',
      urgency: body.urgency || 'Medium',
      status: body.status || 'Open',
      assignedEngineer: body.assignedEngineer,
      resolutionNotes: body.resolutionNotes,
      resolvedDate: body.resolvedDate !== undefined && body.resolvedDate !== null ? new Date(body.resolvedDate) : undefined,
    });

    // Set calculated priority before save
    incident.priority = calculatePriority(incident.impact, incident.urgency);

    await incident.save();
    res.status(201).json(incident);
  } catch (err) {
    handleControllerError(err, res);
  }
};

// GET /api/incidents
const listIncidents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      if (!STATUSES.includes(req.query.status)) {
        throw BadRequestError(`Invalid status filter. Allowed: ${STATUSES.join(', ')}`);
      }
      filter.status = req.query.status;
    }
    if (req.query.priority) {
      if (!PRIORITIES.includes(req.query.priority)) {
        throw BadRequestError(`Invalid priority filter. Allowed: ${PRIORITIES.join(', ')}`);
      }
      filter.priority = req.query.priority;
    }
    if (req.query.category) {
      if (!CATEGORIES.includes(req.query.category)) {
        throw BadRequestError(`Invalid category filter. Allowed: ${CATEGORIES.join(', ')}`);
      }
      filter.category = req.query.category;
    }
    if (req.query.search) {
      const search = String(req.query.search).trim();
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { affectedService: { $regex: search, $options: 'i' } },
        ];
      }
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    handleControllerError(err, res);
  }
};

// GET /api/incidents/:id
const getIncidentById = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      throw BadRequestError('Invalid incident ID format');
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      const err = new Error('Incident not found');
      err.statusCode = 404;
      throw err;
    }
    res.json(incident);
  } catch (err) {
    handleControllerError(err, res);
  }
};

// PATCH /api/incidents/:id
const updateIncident = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      throw BadRequestError('Invalid incident ID format');
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      const err = new Error('Incident not found');
      err.statusCode = 404;
      throw err;
    }

    const body = req.body || {};
    validatePatchUpdate(body);

    // Block clients from setting resolvedDate directly
    if (body.resolvedDate !== undefined) {
      throw BadRequestError('resolvedDate is managed automatically by the system');
    }
    // Block clients from setting priority directly
    if (body.priority !== undefined) {
      throw BadRequestError('Priority is calculated automatically from impact and urgency');
    }

    // Apply allowed updatable fields
    if (body.title !== undefined) incident.title = body.title;
    if (body.description !== undefined) incident.description = body.description || undefined;
    if (body.affectedService !== undefined) incident.affectedService = body.affectedService;
    if (body.category !== undefined) incident.category = body.category;
    if (body.impact !== undefined) incident.impact = body.impact;
    if (body.urgency !== undefined) incident.urgency = body.urgency;

    // Recalculate priority whenever impact/urgency may have changed
    if (body.impact !== undefined || body.urgency !== undefined) {
      incident.priority = calculatePriority(incident.impact, incident.urgency);
    }

    if (body.status !== undefined) incident.status = body.status;
    if (body.assignedEngineer !== undefined) incident.assignedEngineer = body.assignedEngineer;
    if (body.resolutionNotes !== undefined) incident.resolutionNotes = body.resolutionNotes || undefined;

    // Saving triggers the model's pre-save hook, which sets/clears resolvedDate
    await incident.save();
    res.json(incident);
  } catch (err) {
    handleControllerError(err, res);
  }
};

// DELETE /api/incidents/:id
const deleteIncident = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      throw BadRequestError('Invalid incident ID format');
    }

    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) {
      const err = new Error('Incident not found');
      err.statusCode = 404;
      throw err;
    }
    res.json({ message: 'Incident deleted' });
  } catch (err) {
    handleControllerError(err, res);
  }
};

module.exports = {
  createIncident,
  listIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
};
