const localities = ['Gachibowli', 'Jubilee Hills', 'Banjara Hills', 'Madhapur', 'Hitec City', 'Kondapur', 'Kukatpally', 'Miyapur', 'Secunderabad', 'Begumpet'];
const adjectives = ['Luxury', 'Premium', 'Modern', 'Spacious', 'Affordable', 'Exclusive', 'Beautiful', 'Well-maintained', 'Prime', 'Furnished'];
const amenitiesList = ['Gym', 'Pool', '24/7 Security', 'Power Backup', 'Clubhouse', 'Garden', 'Parking', 'WiFi', 'Elevator', 'CCTV'];
const images = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80',
  'https://images.unsplash.com/photo-1571624436279-b272aff752b5?w=800&q=80'
];

const randomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateProperties = (ownerId) => {
  const configs = [
    { listingType: 'sale', propertyCategory: 'Residential', propertyType: 'Apartment', basePriceRange: [4000000, 25000000], suffix: 'BHK Flat' },
    { listingType: 'rent', propertyCategory: 'Residential', propertyType: 'Apartment', basePriceRange: [15000, 80000], suffix: 'BHK Flat for Rent' },
    { listingType: 'sale', propertyCategory: 'Residential', propertyType: 'Independent House', basePriceRange: [8000000, 50000000], suffix: 'BHK Independent House' },
    { listingType: 'sale', propertyCategory: 'Residential', propertyType: 'Villa', basePriceRange: [20000000, 100000000], suffix: 'BHK Luxury Villa' },
    { listingType: 'sale', propertyCategory: 'Residential', propertyType: 'Plot', basePriceRange: [2000000, 15000000], suffix: 'Sq.Yd Open Plot' },
    { listingType: 'rent', propertyCategory: 'Rental', propertyType: 'PG', basePriceRange: [6000, 18000], suffix: 'PG for Professionals' },
    { listingType: 'sale', propertyCategory: 'Commercial', propertyType: 'Office Space', basePriceRange: [15000000, 80000000], suffix: 'Sq.ft IT Office Space' },
    { listingType: 'lease', propertyCategory: 'Commercial', propertyType: 'Shop', basePriceRange: [40000, 200000], suffix: 'Sq.ft Retail Shop Lease' },
  ];

  const generated = [];

  configs.forEach(config => {
    for (let i = 0; i < 15; i++) {
      const bhk = randomInt(1, 4);
      const locality = randomElement(localities);
      const adj = randomElement(adjectives);
      let titlePrefix = `${bhk} ${config.suffix}`;
      
      if (['Plot', 'Office Space', 'Shop'].includes(config.propertyType)) {
        titlePrefix = `${randomInt(1000, 5000)} ${config.suffix}`;
      } else if (config.propertyType === 'PG') {
        titlePrefix = `${adj} ${config.suffix}`;
      }

      const p = {
        title: `${adj} ${titlePrefix} in ${locality}`,
        description: `Experience the best of Hyderabad real estate. This ${adj.toLowerCase()} property located in the heart of ${locality} offers unparalleled connectivity, world-class amenities, and a vibrant neighborhood perfect for your needs.`,
        listingType: config.listingType,
        propertyCategory: config.propertyCategory,
        propertyType: config.propertyType,
        priceDetails: {
          expectedPrice: randomInt(config.basePriceRange[0], config.basePriceRange[1]),
          maintenanceCharges: randomInt(1000, 10000),
          isNegotiable: true
        },
        location: {
          city: 'Hyderabad',
          area: locality,
          state: 'Telangana',
          landmark: `Near ${locality} Center`
        },
        features: {
          bhk: bhk,
          bathrooms: bhk,
          area: randomInt(800, 5000),
          furnishing: randomElement(['unfurnished', 'semi-furnished', 'fully-furnished']),
        },
        amenities: [randomElement(amenitiesList), randomElement(amenitiesList), randomElement(amenitiesList)],
        media: {
          images: [randomElement(images), randomElement(images)]
        },
        ownerId: ownerId,
        status: 'active', // Force active for seeder so they show up
        isFeatured: Math.random() > 0.8,
        legal: {
          reraNumber: `RERA-TS-${randomInt(10000, 99999)}`,
          ownershipType: 'Freehold'
        }
      };

      generated.push(p);
    }
  });

  return generated;
};

module.exports = generateProperties;
