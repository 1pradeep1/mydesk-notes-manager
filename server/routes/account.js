const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Note = require('../models/Note');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const validEmail = (e) => typeof e === 'string' && /^\S+@\S+\.\S+$/.test(e);
const validPassword = (p) => typeof p === 'string' && p.length >= 8 && /\d/.test(p);

const publicUser = async (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
  createdAt: user.createdAt,
  notesCount: await Note.countDocuments({ user: user._id }),
});

router.put('/profile', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    if (!name) return res.status(400).json({ message: 'Full name is required' });
    if (name.length > 80) return res.status(400).json({ message: 'Name must be 80 characters or fewer' });
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address' });

    const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (taken) return res.status(409).json({ message: 'That email is already in use' });

    req.user.name = name;
    req.user.email = email;
    await req.user.save();
    res.json({ user: await publicUser(req.user) });
  } catch (err) {
    res.status(500).json({ message: 'Could not update profile' });
  }
});

router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Fill in all password fields' });
    if (confirmPassword !== undefined && newPassword !== confirmPassword)
      return res.status(400).json({ message: 'New passwords do not match' });
    if (!validPassword(newPassword))
      return res.status(400).json({ message: 'Password needs at least 8 characters, including a number' });

    const user = await User.findById(req.user._id).select('+password');
    if (!(await bcrypt.compare(currentPassword, user.password)))
      return res.status(400).json({ message: 'Current password is incorrect' });
    if (await bcrypt.compare(newPassword, user.password))
      return res.status(400).json({ message: 'New password must be different from the current one' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ message: 'Could not update password' });
  }
});

// avatar is a small cropped image sent as a data URL; empty string removes it
router.put('/avatar', async (req, res) => {
  try {
    const { avatar } = req.body;
    if (typeof avatar !== 'string') return res.status(400).json({ message: 'Invalid image' });
    if (avatar !== '') {
      if (!/^data:image\/(png|jpeg|jpg|webp);base64,/.test(avatar))
        return res.status(400).json({ message: 'Use a PNG, JPG or WebP image' });
      if (avatar.length > 800 * 1024)
        return res.status(400).json({ message: 'Image is too large' });
    }
    req.user.avatar = avatar;
    await req.user.save();
    res.json({ user: await publicUser(req.user) });
  } catch (err) {
    res.status(500).json({ message: 'Could not update photo' });
  }
});

module.exports = router;