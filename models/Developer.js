const mongoose = require('mongoose');

const developerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  logo: { type: String },
  establishedYear: { type: Number },
  categories: [{ type: String }],
  specialties: [{ type: String }],
  website: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },
  totalProjects: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Developer', developerSchema);
