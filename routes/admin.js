const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Property = require('../models/Property');

// Helper to check admin
const checkAdmin = (role) => ['super_admin', 'user_admin', 'enterprise', 'admin'].includes(role);

// @route   GET api/admin/users
// @desc    Get all users (Admin only)
router.get('/users', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }

    const users = await User.find({ status: { $ne: 'deleted' } }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/admin/users/:id/status
// @desc    Update user status (suspend/verify)
router.put('/users/:id/status', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }

    const { isApproved } = req.body;
    let user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isApproved = isApproved;
    await user.save();
    
    res.json({ message: 'User status updated', user });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/admin/users/:id
// @desc    Delete a user
router.delete('/users/:id', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Prevent deleting self or super admin if not super admin
    if (user.role === 'super_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Cannot delete super admin' });
    }

    user.status = 'deleted';
    await user.save();
    res.json({ message: 'User deleted successfully (archived in database)' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/admin/properties
// @desc    Get all properties (Admin only)
router.get('/properties', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }
    const properties = await Property.find().populate('ownerId', ['name', 'email']).sort({ createdAt: -1 });
    res.json(properties);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/admin/properties/:id/status
// @desc    Update property approval status (Admin only)
router.put('/properties/:id/status', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }
    const { isApproved, status, isFeatured } = req.body;
    let property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (isApproved !== undefined) property.isApproved = isApproved;
    if (status !== undefined) property.status = status;
    if (isFeatured !== undefined) property.isFeatured = isFeatured;
    
    await property.save();
    res.json({ message: 'Property status updated', property });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/admin/properties/:id
// @desc    Delete a property
router.delete('/properties/:id', auth, async (req, res) => {
  try {
    if (!checkAdmin(req.user.role)) {
      return res.status(401).json({ message: 'Unauthorized access. Admins only.' });
    }
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    await property.deleteOne();
    res.json({ message: 'Property deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
