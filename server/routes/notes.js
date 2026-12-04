const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validate = (body) => {
  const title = (body.title || '').trim();
  const description = (body.description || '').trim();
  if (!title) return { error: 'Title is required' };
  if (title.length > 120) return { error: 'Title must be 120 characters or fewer' };
  if (description.length > 1000) return { error: 'Description must be 1000 characters or fewer' };
  return { title, description };
};

// Dashboard numbers: must be declared before '/:id'
router.get('/stats', async (req, res) => {
  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [total, last7, recent] = await Promise.all([
      Note.countDocuments({ user: req.user._id }),
      Note.countDocuments({ user: req.user._id, createdAt: { $gte: since } }),
      Note.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({
      total,
      last7,
      latest: recent[0] ? { title: recent[0].title, createdAt: recent[0].createdAt } : null,
      recent,
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not load stats' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { search = '', sort = 'newest' } = req.query;
    const filter = { user: req.user._id };
    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }
    const sorts = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      title: { title: 1 },
    };
    const notes = await Note.find(filter)
      .collation({ locale: 'en' })
      .sort(sorts[sort] || sorts.newest);
    res.json({ notes, total: notes.length });
  } catch (err) {
    res.status(500).json({ message: 'Could not load notes' });
  }
});

router.post('/', async (req, res) => {
  try {
    const v = validate(req.body);
    if (v.error) return res.status(400).json({ message: v.error });
    const note = await Note.create({ user: req.user._id, title: v.title, description: v.description });
    res.status(201).json({ note });
  } catch (err) {
    res.status(500).json({ message: 'Could not create note' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Note not found' });
    const v = validate(req.body);
    if (v.error) return res.status(400).json({ message: v.error });
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title: v.title, description: v.description },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ note });
  } catch (err) {
    res.status(500).json({ message: 'Could not update note' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Note not found' });
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete note' });
  }
});

module.exports = router;