const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const http = require('http');
const Property = require('./models/Property');
const User = require('./models/User');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));
app.use('/api/developers', require('./routes/developers'));

const path = require('path');
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic routes placeholder
app.get('/api/health', (req, res) => res.send('API is running...'));

// Database connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/housing_db';
    try {
      await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 2000 });
      console.log('MongoDB Connected to local/cloud...');
    } catch (localErr) {
      console.warn('Local MongoDB failed, starting fallback Embedded Database...');
      const dbPath = path.join(__dirname, 'local_db_data');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }
      const mongoServer = await MongoMemoryServer.create({
        instance: {
          dbPath: dbPath,
          storageEngine: 'wiredTiger' // Required to persist data to disk instead of memory
        }
      });
      const inMemoryUri = mongoServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log('Embedded MongoDB Connected & Persisting to disk successfully!');
    }

    // Advanced Auto-Seed logic ported from old project
    const bcrypt = require('bcryptjs');
    let superAdmin = await User.findOne({ email: 'admin@housing.com' });
    if (!superAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash('admin123', salt);
      superAdmin = new User({ name: 'Super Admin', email: 'admin@housing.com', password: hashed, role: 'super_admin' });
      await superAdmin.save();
      console.log('Super Admin created: admin@housing.com / admin123');
    }

    const count = await Property.countDocuments();
    if (count === 0) {
      console.log('Seeding Database with 120 Hyderabad Properties...');
      
      const generateProperties = require('./utils/dataGenerator');

      let owner = await User.findOne({ email: 'seed@housing.com' });
      if (!owner) {
        const salt = await bcrypt.genSalt(10);
        const hashedOwner = await bcrypt.hash('password123', salt);
        owner = new User({ name: 'Seed Agent', email: 'seed@housing.com', password: hashedOwner, role: 'agent' });
        await owner.save();
      }

      const propertiesToInsert = generateProperties(owner._id);

      await Property.insertMany(propertiesToInsert);
      console.log(`Successfully Auto-Seeded ${propertiesToInsert.length} properties!`);
    }

    // Seed Developers
    const seedDevelopers = require('./utils/developerSeeder');
    await seedDevelopers();

  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

connectDB();

// Serve Frontend
const clientDistPath = path.join(__dirname, '../client/dist');
const prodPath = path.join(__dirname, '../');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req, res) => res.sendFile(path.join(clientDistPath, 'index.html')));
} else {
  app.use(express.static(prodPath));
  app.use((req, res) => res.sendFile(path.join(prodPath, 'index.html')));
}

// Initialize Cron Jobs
// const initCronJobs = require('./utils/cronJobs');
// initCronJobs(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server started on port ${PORT}`));
