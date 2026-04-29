const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/users/search?q=query
// Searches for a user by exact email match for the "tick mark" availability check.
router.get('/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json({ available: false, user: null });
    }

    // Exact match for the tick mark logic
    const user = await User.findOne({ email: q.toLowerCase() }).select('name email avatar');
    
    if (user) {
      // If found, user is available in the database
      return res.json({ available: true, user });
    }

    // If not found exactly, we could also do a regex search for suggestions,
    // but the core requirement is "tick in front of that like it is available in that db"
    // So we just return available: false
    return res.json({ available: false, user: null });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
