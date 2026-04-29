const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Settlement = require('../models/Settlement');
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const { computeSettlements } = require('../utils/settlement');
const { sendSettlementConfirmation } = require('../utils/email');

const getRazorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// GET /api/settlements/group/:groupId — compute optimal settlements
router.get('/group/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId).populate('members', 'name email avatar');
    if (!group) return res.status(404).json({ error: 'Group not found' });

    const expenses = await Expense.find({ group: req.params.groupId });

    const balances = {};
    group.members.forEach(m => { balances[m._id.toString()] = 0; });

    for (const exp of expenses) {
      balances[exp.paidBy.toString()] = (balances[exp.paidBy.toString()] || 0) + exp.amount;
      for (const split of exp.splits) {
        balances[split.user.toString()] = (balances[split.user.toString()] || 0) - split.amount;
      }
    }

    const transactions = computeSettlements(balances);
    const memberMap = {};
    group.members.forEach(m => { memberMap[m._id.toString()] = m; });

    const enriched = transactions.map(t => ({
      from: memberMap[t.from],
      to: memberMap[t.to],
      amount: t.amount,
    }));

    res.json({ balances, transactions: enriched });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/settlements/history
router.get('/history', auth, async (req, res) => {
  try {
    const settlements = await Settlement.find({
      $or: [{ from: req.userId }, { to: req.userId }],
    })
      .populate('from', 'name email avatar')
      .populate('to', 'name email avatar')
      .populate('group', 'name emoji')
      .sort({ createdAt: -1 });
    res.json(settlements);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/settlements/pay — create Razorpay order
router.post('/pay', auth, async (req, res) => {
  try {
    const { toUserId, groupId, amount } = req.body;
    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `settle_${Date.now()}`,
    });
    const settlement = await Settlement.create({
      from: req.userId, to: toUserId, amount,
      group: groupId, status: 'pending', razorpayOrderId: order.id,
    });
    res.json({ order, settlementId: settlement._id, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/settlements/verify — verify Razorpay signature
router.post('/verify', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, settlementId } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature)
      return res.status(400).json({ error: 'Payment verification failed' });

    const settlement = await Settlement.findById(settlementId)
      .populate('from', 'name email')
      .populate('to', 'name email')
      .populate('group', 'name');

    settlement.status = 'paid';
    settlement.razorpayPaymentId = razorpay_payment_id;
    settlement.razorpaySignature = razorpay_signature;
    await settlement.save();

    await Notification.create({
      user: settlement.to._id,
      type: 'settlement_paid',
      message: `${settlement.from.name} paid you ₹${settlement.amount} for ${settlement.group.name}`,
      relatedGroup: settlement.group._id,
    });

    sendSettlementConfirmation({
      toEmail: settlement.to.email, toName: settlement.to.name,
      amount: settlement.amount, fromName: settlement.from.name,
      groupName: settlement.group.name,
    }).catch(() => {});

    res.json({ message: 'Payment verified', settlement });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
