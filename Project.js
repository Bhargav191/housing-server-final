const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  developerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Developer', required: true },
  description: { type: String },
  projectCategory: { type: String }, // Luxury, Villa, Township
  status: { type: String, enum: ['Upcoming', 'Under Construction', 'Completed'], default: 'Under Construction' },
  location: {
    address: { type: String },
    city: { type: String, default: 'Hyderabad' },
    locality: { type: String }
  },
  amenities: [{ type: String }],
  media: {
    images: [{ type: String }],
    brochure: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);
