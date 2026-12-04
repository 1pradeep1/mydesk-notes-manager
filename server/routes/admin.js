const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Note = require('../models/Note');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
router.use(protect, adminOnly);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const weekAgo = () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
const parsePaging = (q) => ({
  page: Math.max(parseInt(q.page) || 1, 1),
  limit: Math.min(Math.max(parseInt(q.limit) || 10, 1), 50),
});

router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalNotes, newUsers, newNotes, recentUsers, recentNotes] = await Promise.all([
      User.countDocuments(),
      Note.countDocuments(),
      User.countDocuments({ createdAt: { $gte: weekAgo() } }),
      Note.countDocuments({ createdAt: { $gte: weekAgo() } }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role isActive createdAt'),
      Note.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    ]);
    res.json({ totalUsers, totalNotes, newUsers, newNotes, recentUsers, recentNotes });
  } catch (err) {
    res.status(500).json({ message: 'Could not load stats' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { page, limit } = parsePaging(req.query);
    const search = (req.query.search || '').trim();
    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('name email role isActive createdAt'),
      User.countDocuments(filter),
    ]);

    const counts = await Note.aggregate([
      { $match: { user: { $in: users.map((u) => u._id) } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      users: users.map((u) => ({ ...u.toObject(), notesCount: countMap.get(String(u._id)) || 0 })),
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not load users' });
  }
});

// Guards shared by update and delete
const loadTarget = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'User not found' });
    return null;
  }
  if (String(req.params.id) === String(req.user._id)) {
    res.status(400).json({ message: "You can't change your own account here" });
    return null;
  }
  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404).json({ message: 'User not found' });
    return null;
  }
  if (target.role === 'admin') {
    res.status(400).json({ message: "Admin accounts can't be changed here" });
    return null;
  }
  return target;
};

router.patch('/users/:id', async (req, res) => {
  try {
    if (typeof req.body.isActive !== 'boolean')
      return res.status(400).json({ message: 'isActive must be true or false' });
    const target = await loadTarget(req, res);
    if (!target) return;
    target.isActive = req.body.isActive;
    await target.save();
    res.json({ user: { id: target._id, name: target.name, email: target.email, isActive: target.isActive } });
  } catch (err) {
    res.status(500).json({ message: 'Could not update user' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const target = await loadTarget(req, res);
    if (!target) return;
    const removed = await Note.deleteMany({ user: target._id });
    await target.deleteOne();
    res.json({ message: 'User deleted', notesDeleted: removed.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete user' });
  }
});

router.get('/notes', async (req, res) => {
  try {
    const { page, limit } = parsePaging(req.query);
    const search = (req.query.search || '').trim();
    const filter = {};
    if (req.query.user) {
      if (!mongoose.isValidObjectId(req.query.user)) return res.json({ notes: [], total: 0, page: 1, pages: 1 });
      filter.user = req.query.user;
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', 'name email'),
      Note.countDocuments(filter),
    ]);
    res.json({ notes, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) {
    res.status(500).json({ message: 'Could not load notes' });
  }
});

router.delete('/notes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Note not found' });
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete note' });
  }
});

module.exports = router;