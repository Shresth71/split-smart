const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');

// POST /api/groups
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, emoji } = req.body;
    const group = await Group.create({
      name, description, emoji: emoji || '💰',
      members: [req.userId], createdBy: req.userId,
    });
    await group.populate('members', 'name email avatar');
    await group.populate('createdBy', 'name email avatar');
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/groups
router.get('/', auth, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.userId })
      .populate('members', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/groups/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email avatar')
      .populate('createdBy', 'name email avatar');
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (!group.members.some(m => m._id.toString() === req.userId))
      return res.status(403).json({ error: 'Not a member' });
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/groups/:id/members
router.post('/:id/members', auth, async (req, res) => {
  try {
    const { email } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.createdBy.toString() !== req.userId)
      return res.status(403).json({ error: 'Only creator can add members' });

    const newMember = await User.findOne({ email });
    if (!newMember) return res.status(404).json({ error: 'User not found. They must sign up first.' });
    if (group.members.map(m => m.toString()).includes(newMember._id.toString()))
      return res.status(400).json({ error: 'Already a member' });

    group.members.push(newMember._id);
    await group.save();

    const currentUser = await User.findById(req.userId);
    if (!currentUser.friends.map(f => f.toString()).includes(newMember._id.toString())) {
      currentUser.friends.push(newMember._id);
      await currentUser.save();
    }

    await Notification.create({
      user: newMember._id,
      type: 'friend_added',
      message: `${currentUser.name} added you to group "${group.name}"`,
      relatedGroup: group._id,
    });

    await group.populate('members', 'name email avatar');
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/groups/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.createdBy.toString() !== req.userId)
      return res.status(403).json({ error: 'Only creator can delete' });
    await group.deleteOne();
    res.json({ message: 'Group deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
