const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const { sendExpenseNotification } = require('../utils/email');

// POST /api/expenses
router.post('/', auth, async (req, res) => {
  try {
    const { title, amount, category, groupId, splits, notes } = req.body;
    const group = await Group.findById(groupId).populate('members', 'name email');
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (!group.members.some(m => m._id.toString() === req.userId))
      return res.status(403).json({ error: 'Not a member' });

    let expenseSplits = splits;
    if (!splits || splits.length === 0) {
      const share = Math.round((amount / group.members.length) * 100) / 100;
      expenseSplits = group.members.map(m => ({ user: m._id, amount: share }));
    }

    const expense = await Expense.create({
      title, amount, category, group: groupId,
      paidBy: req.userId, splits: expenseSplits, notes,
    });
    await expense.populate('paidBy', 'name email avatar');
    await expense.populate('splits.user', 'name email avatar');
    await expense.populate('group', 'name emoji');

    const payer = await User.findById(req.userId);
    for (const member of group.members) {
      if (member._id.toString() === req.userId) continue;
      await Notification.create({
        user: member._id,
        type: 'expense_added',
        message: `${payer.name} added "${title}" (₹${amount}) in ${group.name}`,
        relatedGroup: group._id,
      });
      sendExpenseNotification({
        toEmail: member.email, toName: member.name,
        expenseTitle: title, amount, groupName: group.name, paidByName: payer.name,
      }).catch(() => {});
    }

    res.status(201).json(expense);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/expenses
router.get('/', auth, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.userId }).select('_id');
    const expenses = await Expense.find({ group: { $in: groups.map(g => g._id) } })
      .populate('paidBy', 'name email avatar')
      .populate('group', 'name emoji')
      .populate('splits.user', 'name email avatar')
      .sort({ createdAt: -1 }).limit(100);
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/expenses/group/:groupId
router.get('/group/:groupId', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ group: req.params.groupId })
      .populate('paidBy', 'name email avatar')
      .populate('splits.user', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ error: 'Not found' });
    if (expense.paidBy.toString() !== req.userId)
      return res.status(403).json({ error: 'Only payer can delete' });
    await expense.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
