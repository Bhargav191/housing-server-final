const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Property = require('../models/Property');

// @route   POST api/users/save-property/:id
// @desc    Toggle saving a property
router.post('/save-property/:id', auth, async (req, res) => {
  try {
    const propertyId = req.params.id;
    const user = await User.findById(req.user.id);
    
    // Check if property exists
    const property = await Property.findById(propertyId);
    if(!property) return res.status(404).json({ message: 'Property not found' });

    // Check if already saved
    const isSaved = user.savedProperties.includes(propertyId);
    
    if (isSaved) {
      // Remove it
      user.savedProperties = user.savedProperties.filter(id => id.toString() !== propertyId);
    } else {
      // Add it
      user.savedProperties.push(propertyId);
    }

    await user.save();
    res.json({ saved: !isSaved, savedProperties: user.savedProperties });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/users/saved-properties
// @desc    Get user's populated saved properties
router.get('/saved-properties', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'savedProperties',
      match: { status: 'available' }
    });
    // Remove nulls if a property was deleted
    const validProperties = user.savedProperties.filter(p => p !== null);
    res.json(validProperties);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/users/me
// @desc    Get current user details (including saved arrays)
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
