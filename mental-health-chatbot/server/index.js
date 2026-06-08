const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('dns');
require('dotenv').config();

// Bypass local ISP blocks by forcing Node.js to use Google DNS for lookups
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {}

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');

const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
}));
app.use(express.json());

// DB Connection Check Middleware
const dbCheck = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: 'Database connection is not established. Please check server logs or your network connection.'
        });
    }
    next();
};

// Routes
app.use('/api/auth', dbCheck, authRoutes);
app.use('/api/chat', dbCheck, chatRoutes);

// Health check
app.get('/', (req, res) => res.json({ message: 'MindEase API is running ✨', status: 'ok' }));
app.get('/api/health', (req, res) => res.json({ message: 'MindEase API is healthy ✨', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// Connect to MongoDB
const PORT = process.env.PORT || 5000;

const connectDB = async () => {
    try {
        console.log('⏳ Connecting to MongoDB...');
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000, // Wait 15s instead of 10s
            socketTimeoutMS: 45000,
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error('❌ MongoDB connection failed!');
        console.error(`Error: ${err.message}`);
        
        if (err.message.includes('ETIMEOUT')) {
            console.log('👉 Tip: This often means your IP is not whitelisted in MongoDB Atlas.');
        } else if (err.message.includes('CERT_HAS_EXPIRED')) {
            console.log('👉 Tip: Check your system date/time or update root certificates.');
        }
        
        console.log('⚠️  Server starting without DB. Requests requiring database will timeout or fail.');
    }
};

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 MindEase server running → http://localhost:${PORT}`);
    });
});
