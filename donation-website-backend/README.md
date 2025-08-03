### Project Structure

```
donation-website-backend/
│
├── config/
│   ├── db.js
│   └── config.js
│
├── controllers/
│   ├── authController.js
│   ├── donationController.js
│   └── missionController.js
│
├── middleware/
│   ├── authMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Donation.js
│   └── Mission.js
│
├── routes/
│   ├── authRoutes.js
│   ├── donationRoutes.js
│   └── missionRoutes.js
│
├── .env
├── server.js
└── package.json
```

### Step 1: Initialize the Project

1. **Create a new directory** for your project and navigate into it.
   ```bash
   mkdir donation-website-backend
   cd donation-website-backend
   ```

2. **Initialize a new Node.js project**.
   ```bash
   npm init -y
   ```

3. **Install necessary packages**.
   ```bash
   npm install express mongoose dotenv bcryptjs jsonwebtoken cors
   ```

### Step 2: Set Up Environment Variables

Create a `.env` file in the root directory to store your environment variables.

```plaintext
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Step 3: Database Configuration

Create a `config/db.js` file to connect to MongoDB.

```javascript
const mongoose = require('mongoose');
const config = require('./config');

const connectDB = async () => {
    try {
        await mongoose.connect(config.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected');
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
```

### Step 4: Define Models

Create models for User, Donation, and Mission in the `models` directory.

**User Model (`models/User.js`)**:

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true },
});

module.exports = mongoose.model('User', userSchema);
```

**Donation Model (`models/Donation.js`)**:

```javascript
const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    donationType: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Donation', donationSchema);
```

**Mission Model (`models/Mission.js`)**:

```javascript
const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    impact: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Mission', missionSchema);
```

### Step 5: Create Controllers

Create controllers to handle authentication, donations, and missions.

**Auth Controller (`controllers/authController.js`)**:

```javascript
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const { username, password, email } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ username, password: hashedPassword, email });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
```

**Donation Controller (`controllers/donationController.js`)**:

```javascript
const Donation = require('../models/Donation');

exports.createDonation = async (req, res) => {
    const { amount, donationType } = req.body;
    const donation = new Donation({ userId: req.user.id, amount, donationType });
    await donation.save();
    res.status(201).json({ message: 'Donation created successfully' });
};

exports.getDonations = async (req, res) => {
    const donations = await Donation.find({ userId: req.user.id });
    res.json(donations);
};
```

**Mission Controller (`controllers/missionController.js`)**:

```javascript
const Mission = require('../models/Mission');

exports.createMission = async (req, res) => {
    const { title, description, impact } = req.body;
    const mission = new Mission({ title, description, impact });
    await mission.save();
    res.status(201).json({ message: 'Mission created successfully' });
};

exports.getMissions = async (req, res) => {
    const missions = await Mission.find();
    res.json(missions);
};
```

### Step 6: Middleware for Authentication

Create a middleware to protect routes.

**Auth Middleware (`middleware/authMiddleware.js`)**:

```javascript
const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).send('A token is required for authentication');

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).send('Invalid Token');
        req.user = decoded;
        next();
    });
};
```

### Step 7: Define Routes

Create routes for authentication, donations, and missions.

**Auth Routes (`routes/authRoutes.js`)**:

```javascript
const express = require('express');
const { register, login } = require('../controllers/authController');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);

module.exports = router;
```

**Donation Routes (`routes/donationRoutes.js`)**:

```javascript
const express = require('express');
const { createDonation, getDonations } = require('../controllers/donationController');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', verifyToken, createDonation);
router.get('/', verifyToken, getDonations);

module.exports = router;
```

**Mission Routes (`routes/missionRoutes.js`)**:

```javascript
const express = require('express');
const { createMission, getMissions } = require('../controllers/missionController');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', verifyToken, createMission);
router.get('/', getMissions);

module.exports = router;
```

### Step 8: Set Up the Server

Create the main server file (`server.js`).

```javascript
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const donationRoutes = require('./routes/donationRoutes');
const missionRoutes = require('./routes/missionRoutes');
require('dotenv').config();

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/missions', missionRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
```

### Step 9: Run the Server

1. **Start the server**.
   ```bash
   node server.js
   ```

2. **Test the API** using tools like Postman or Insomnia.

### Conclusion

This setup provides a basic backend for the DonationWebsite, handling user authentication, donations, and mission management. You can expand upon this by adding features such as:

- Input validation (using libraries like Joi or express-validator).
- Error handling middleware.
- More complex donation management (e.g., recurring donations).
- User roles and permissions.
- Frontend integration with the existing DonationWebsite.

Make sure to secure your application and follow best practices for production deployment.