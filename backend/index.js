const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Expense = require('./Expense'); // मॉडेल इम्पोर्ट केला
const User = require('./User');

const app = express();
const PORT = process.env.PORT || 5000; 
const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret_key_123";

app.use(cors());
app.use(express.json());

// MongoDB Database Connection
const DB_URL = "mongodb+srv://connecttoshankarmahajan_db_user:Shankar123@shankar0.jiarj1u.mongodb.net/expense_tracker?retryWrites=true&w=majority";

mongoose.connect(DB_URL)
  .then(() => console.log("🎉 Expense Tracker Database Connected!"))
  .catch(err => console.error("Database error:", err));

// सुरक्षा तपासणी (Middleware): युजर लॉगिन आहे का आणि कोणता युजर आहे ते ओळखणे
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: "कृपया आधी लॉगिन करा!" });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ error: "सेशन संपले आहे, पुन्हा लॉगिन करा." });
        }
        req.userId = decoded.id;
        next();
    });
};

// A. नवीन युजर नोंदणी (Register API)
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "हा ईमेल आधीच नोंदणीकृत आहे!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.json({ success: true, message: "नोंदणी यशस्वी झाली! आता लॉगिन करा." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// B. युजर लॉगिन (Login API)
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "हा ईमेल सापडला नाही!" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: "पासवर्ड चुकीचा आहे!" });
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ 
            success: true, 
            token, 
            user: { name: user.name, email: user.email } 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 1. GET API: फक्त लॉगिन केलेल्या युजरचे खर्च डेटाबेसमधून आणणे
app.get('/api/expenses', verifyToken, async (req, res) => {
    try {
        const expenses = await Expense.find({ userId: req.userId }).sort({ date: -1 });
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST API: लॉगिन केलेल्या युजरचा नवीन खर्च डेटाबेसमध्ये सेव्ह करणे
app.post('/api/expenses', verifyToken, async (req, res) => {
    try {
        const { title, amount } = req.body;
        const newExpense = new Expense({ 
            userId: req.userId, 
            title, 
            amount: Number(amount) 
        });
        await newExpense.save();
        res.json({ success: true, message: "खर्च यशस्वीरित्या सेव्ह झाला!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. DELETE API: फक्त लॉगिन केलेल्या युजरचा स्वतःचा खर्च डिलीट करण्यासाठी
app.delete('/api/expenses/:id', verifyToken, async (req, res) => {
    try {
        await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ success: true, message: "खर्च डिलीट केला!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// सर्व्हर स्टार्ट
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});