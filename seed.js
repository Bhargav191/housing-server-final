const mongoose = require('mongoose');
const fs = require('fs');
const Property = require('./models/Property');
const User = require('./models/User');

const seedDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/housing_db');
    console.log('MongoDB Connected for Seeding...');

    // Read the mock properties file
    const text = fs.readFileSync('../client/src/data/mockProperties.js', 'utf8');
    const arrayString = text.replace('export const mockProperties =', '').trim().replace(/;$/, '');
    const mockProperties = eval(`(${arrayString})`);

    // Create a dummy owner to link to properties
    let owner = await User.findOne({ email: 'seed@housing.com' });
    if (!owner) {
      owner = new User({
        name: 'Seed Agent',
        email: 'seed@housing.com',
        password: 'password123',
        role: 'agent'
      });
      await owner.save();
    }

    // Clear existing properties to avoid duplicates
    await Property.deleteMany({});
    console.log('Cleared existing properties...');

    // Map mock properties to DB schema
    const propertiesToInsert = mockProperties.map(p => {
      return {
        title: p.title,
        description: 'Experience premium living in this highly sought-after location. This property features excellent connectivity, modern infrastructure, and close proximity to top schools, hospitals, and entertainment hubs in Hyderabad.',
        listingType: p.listingType,
        propertyType: p.propertyType,
        priceDetails: p.priceDetails,
        location: p.location,
        features: {
          ...p.features,
          amenities: ['Pool', 'Gym', 'Garden', 'Smart Home', '24/7 Security']
        },
        media: p.media,
        ownerId: owner._id,
        status: 'available',
        isApproved: true
      };
    });

    await Property.insertMany(propertiesToInsert);
    console.log(`Successfully seeded ${propertiesToInsert.length} properties!`);
    
    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
};

seedDB();
