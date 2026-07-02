const express = require('express');
const router = express.Router();
const Developer = require('../models/Developer');
const Project = require('../models/Project');

// Get all developers
router.get('/', async (req, res) => {
  try {
    const developers = await Developer.find();
    res.json(developers);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get developer by ID
router.get('/:id', async (req, res) => {
  try {
    const developer = await Developer.findById(req.params.id);
    if (!developer) return res.status(404).json({ error: 'Developer not found' });
    res.json(developer);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get projects for a developer
router.get('/:id/projects', async (req, res) => {
  try {
    const projects = await Project.find({ developerId: req.params.id });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all projects
router.get('/all/projects', async (req, res) => {
  try {
    const projects = await Project.find().populate('developerId', 'name logo');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
