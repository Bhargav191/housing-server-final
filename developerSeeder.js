const Developer = require('../models/Developer');

const developersData = [
  {
    name: 'My Home Group',
    description: 'One of the most reputed and trusted real estate brands in Hyderabad.',
    categories: ['Luxury Apartments', 'Commercial Projects', 'Large Townships'],
    establishedYear: 1981,
    totalProjects: 25
  },
  {
    name: 'Aparna Constructions',
    description: 'Premium gated communities, apartments, villas, commercial projects mainly in Nallagandla, Kompally, Tellapur, Kokapet.',
    categories: ['Luxury Apartments', 'Villas', 'Large Townships'],
    establishedYear: 1996,
    totalProjects: 50
  },
  {
    name: 'Rajapushpa Properties',
    description: 'Luxury apartments and villa communities around Financial District and Kokapet. Known for premium projects.',
    categories: ['Luxury Apartments', 'Villas'],
    establishedYear: 2006,
    totalProjects: 15
  },
  {
    name: 'Prestige Group',
    description: 'Large luxury residential and commercial developments in HITEC City and Gachibowli.',
    categories: ['Luxury Apartments', 'Commercial Projects'],
    establishedYear: 1986,
    totalProjects: 150
  },
  {
    name: 'Ramky Estates',
    description: 'Strong presence in integrated townships and eco-friendly communities.',
    categories: ['Large Townships'],
    establishedYear: 1994,
    totalProjects: 30
  },
  {
    name: 'Lodha Group',
    description: 'Entering Hyderabad luxury residential segment aggressively.',
    categories: ['Luxury Apartments'],
    establishedYear: 1980,
    totalProjects: 80
  },
  {
    name: 'Brigade Group',
    description: 'Expanding rapidly in Hyderabad with luxury projects.',
    categories: ['Commercial Projects'],
    establishedYear: 1986,
    totalProjects: 70
  },
  {
    name: 'Casagrand',
    description: 'Growing strongly in Hyderabad villas and apartment market.',
    categories: ['Villas'],
    establishedYear: 2004,
    totalProjects: 140
  },
  {
    name: 'NCC Urban',
    description: 'Apartments, townships, commercial developments.',
    categories: ['Luxury Apartments', 'Large Townships'],
    establishedYear: 2005,
    totalProjects: 20
  },
  {
    name: 'Sri Aditya Homes',
    description: 'Mid-range and premium residential projects.',
    categories: ['Affordable Housing'],
    establishedYear: 1991,
    totalProjects: 10
  },
  {
    name: 'Modi Builders',
    description: 'Affordable and mid-segment residential projects.',
    categories: ['Affordable Housing'],
    establishedYear: 1980,
    totalProjects: 15
  }
];

const seedDevelopers = async () => {
  try {
    const count = await Developer.countDocuments();
    if (count === 0) {
      console.log('Seeding Top Developers...');
      await Developer.insertMany(developersData);
      console.log('Top Developers Seeded Successfully!');
    }
  } catch (err) {
    console.error('Error seeding developers:', err);
  }
};

module.exports = seedDevelopers;
