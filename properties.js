const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const Property = require('../models/Property');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

const mapImageUrls = (doc) => {
  if (!doc) return doc;
  const obj = doc.toObject ? doc.toObject() : doc;
  const baseUrl = '/api';
  if (obj.media && obj.media.images) {
    obj.media.images = obj.media.images.map(img => img.startsWith('/uploads') ? baseUrl + img : img);
  }
  return obj;
};

// @route   GET api/properties
// @desc    Get all approved properties (with search/filters)
router.get('/', async (req, res) => {
  try {
    const { city, listingType, minPrice, maxPrice, bedrooms } = req.query;
    
    // Build query object
    let query = { status: 'active' }; // Enterprise: only show active/approved properties
    
    if (city) query['location.city'] = { $regex: new RegExp(city, 'i') };
    if (listingType) query.listingType = listingType;
    if (bedrooms) query['features.bedrooms'] = bedrooms;
    
    if (minPrice || maxPrice) {
      query['priceDetails.expectedPrice'] = {};
      if (minPrice) query['priceDetails.expectedPrice'].$gte = Number(minPrice);
      if (maxPrice) query['priceDetails.expectedPrice'].$lte = Number(maxPrice);
    }

    const properties = await Property.find(query).sort({ createdAt: -1 });
    res.json(properties.map(mapImageUrls));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/properties/my-listings
// @desc    Get logged in user's properties
router.get('/my-listings', auth, async (req, res) => {
  try {
    const properties = await Property.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(properties.map(mapImageUrls));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/properties/admin/all
// @desc    Get all properties for moderation (Protected - Admins)
router.get('/admin/all', [auth, authorize('super_admin', 'admin')], async (req, res) => {
  try {
    const properties = await Property.find().populate('ownerId', ['name', 'email', 'role', 'phone']).sort({ createdAt: -1 });
    res.json(properties.map(mapImageUrls));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/properties/:id
// @desc    Get property by ID
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('ownerId', ['name', 'email', 'phone', 'company']);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json(mapImageUrls(property));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/properties
// @desc    Add a property (Protected - Agents/Builders/Owners)
router.post('/', [auth, authorize('super_admin', 'admin', 'builder', 'agent', 'owner'), upload.array('images', 10)], async (req, res) => {
  try {
    let propertyData = req.body;
    
    if (req.body.data) {
      propertyData = JSON.parse(req.body.data);
    }
    
    if (req.files && req.files.length > 0) {
      const fileUrls = req.files.map(file => `/uploads/${file.filename}`);
      if (!propertyData.media) propertyData.media = {};
      propertyData.media.images = fileUrls;
    }

    const newProperty = new Property({
      ...propertyData,
      ownerId: req.user.id
    });

    const property = await newProperty.save();
    res.json(property);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/properties/:id
// @desc    Delete property
router.delete('/:id', auth, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Check user owns property or is admin
    if (property.ownerId.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await property.deleteOne();
    res.json({ message: 'Property removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
// @route   PATCH api/properties/:id/moderate
// @desc    Approve or reject a property (Protected - Admins)
router.patch('/:id/moderate', [auth, authorize('super_admin', 'admin')], async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    
    if (!['active', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status for moderation' });
    }

    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    property.status = status;
    if (status === 'rejected') {
      property.rejectionReason = rejectionReason;
    }

    await property.save();
    res.json(property);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
