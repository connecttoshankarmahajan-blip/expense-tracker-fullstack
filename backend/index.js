const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Expense = require('./Expense'); // मॉडेल इम्पोर्ट केला

const app = express();
// पोर्टची ओळ आपण फाईलच्या वरतीच फक्त एकदाच ठेवली आहे
const PORT = process.env.PORT || 5000; 

app.use(cors());
app.use(express.json());

// MongoDB Database Connection
const DB_URL = "mongodb+srv://connecttoshankarmahajan_db_user:Shankar123@shankar0.jiarj1u.mongodb.net/expense_tracker?retryWrites=true&w=majority";

mongoose.connect(DB_URL)
  .then(() => console.log("🎉 Expense Tracker Database Connected!"))
  .catch(err => console.error("Database error:", err));

// 1. GET API: सर्व खर्च डेटाबेसमधून आणणे
app.get('/api/expenses', async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST API: नवीन खर्च डेटाबेसमध्ये सेव्ह करणे
app.post('/api/expenses', async (req, res) => {
    try {
        const { title, amount } = req.body;
        const newExpense = new Expense({ title, amount: Number(amount) });
        await newExpense.save();
        res.json({ success: true, message: "खर्च यशस्वीरित्या सेव्ह झाला!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. DELETE API: एखादा खर्च डिलीट करण्यासाठी
app.delete('/api/expenses/:id', async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "खर्च डिलीट केला!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// सर्व्हर स्टार्ट
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
