const express = require('express');
const Event = require('../models/Event');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { asyncHandler, requireFields, HttpError } = require('../middleware/helpers');

const router = express.Router();

// GET /api/events — upcoming Fraternity Events
router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const all = req.query.all === 'true';
  res.json({ events: all ? Event.findAll() : Event.findUpcoming() });
}));

// POST /api/events — admin-only: schedule a new event
router.post('/', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { title, description, eventDate } = req.body;
  requireFields(req.body, ['title', 'eventDate']);

  const event = Event.create({ title, description, eventDate, createdBy: req.user.id });
  res.status(201).json({ event });
}));

// DELETE /api/events/:id — admin-only
router.delete('/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const deleted = Event.delete(req.params.id);
  if (!deleted) throw new HttpError(404, 'Event not found.');
  res.status(204).send();
}));

module.exports = router;
