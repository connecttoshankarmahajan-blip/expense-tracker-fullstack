const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    title: { type: String, required: true }, // खर्चाचे नाव (उदा. जेवण, पेट्रोल)
    amount: { type: Number, required: true }, // खर्चाची रक्कम
    date: { type: Date, default: Date.now }  // तारीख
});

module.exports = mongoose.model('Expense', ExpenseSchema);
