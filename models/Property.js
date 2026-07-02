const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // Step 1: Basic Details
  title: { type: String, required: true },
  description: { type: String, required: true },
  listingType: { type: String, enum: ['sale', 'rent', 'lease'], required: true }, // Replaced buy/rent with sale/rent
  propertyCategory: { type: String, enum: ['Residential', 'Commercial', 'Rental'] },
  propertyType: { 
    type: String, 
    // Enforcing strict types from enterprise plan
    enum: [
      'Apartment', 'Villa', 'Independent House', 'Plot', 'Farm House', 'Penthouse', 'Duplex', // Residential
      'Office Space', 'Shop', 'Showroom', 'Warehouse', 'Co-working Space', 'Industrial Land', // Commercial
      'Flat Rent', 'Villa Rent', 'PG', 'Hostel', 'Co-living' // Rental
    ]
  },
  
  // Relations
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' }, // If it belongs to a massive township
  
  // Step 2: Location
  location: {
    state: { type: String },
    city: { type: String, required: true },
    area: { type: String },
    landmark: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },

  // Step 3: Pricing
  priceDetails: {
    expectedPrice: { type: Number, required: true },
    isNegotiable: { type: Boolean, default: false },
    maintenanceCharges: { type: Number, default: 0 },
    deposit: { type: Number } // For rentals
  },

  // Step 4: Property Details
  features: {
    bhk: { type: Number },
    bathrooms: { type: Number },
    facing: { type: String },
    furnishing: { type: String, enum: ['unfurnished', 'semi-furnished', 'fully-furnished'] },
    parking: { type: String },
    floor: { type: String },
    totalFloors: { type: Number },
    area: { type: Number }, // Built up area
    areaUnit: { type: String, default: 'sqft' }
  },
  
  amenities: [{ type: String }], // Gym, Pool, Lift, Security, etc.

  // Step 5: Media Upload
  media: {
    images: [{ type: String }],
    videos: [{ type: String }],
    virtualTour: { type: String },
    floorPlans: [{ type: String }],
    brochure: { type: String } // PDF
  },

  // Step 6: Legal & Compliance
  legal: {
    reraNumber: { type: String },
    ownershipType: { type: String },
    approvals: [{ type: String }] // HMDA, GHMC, DTCP, etc.
  },

  // Moderation & Admin (Step 4 & 5 of plan)
  status: { 
    type: String, 
    enum: ['draft', 'pending_approval', 'active', 'rejected', 'sold', 'rented', 'expired'], 
    default: 'pending_approval' // Crucial: Needs Admin approval before going live
  },
  isFeatured: { type: Boolean, default: false },
  rejectionReason: { type: String },
  
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);
