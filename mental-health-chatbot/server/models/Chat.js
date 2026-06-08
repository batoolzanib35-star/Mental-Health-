const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
    },
    diagnosticNode: {
        type: String,
        default: null, // Stores current ID in diagnostic_tree.json
    },
    lastCategory: {
        type: String, // Stores the category of the last matched keyword
        default: null,
    },
    messages: [
        {
            role: {
                type: String,
                enum: ['user', 'bot'],
                required: true,
            },
            content: {
                type: String,
                required: true,
            },
            options: [String], // For buttons in diagnostic mode
            resources: [
                {
                    title: String,
                    link: String
                }
            ],
            sentiment: {
                type: String,
                enum: ['positive', 'negative', 'neutral'],
            },
            timestamp: {
                type: Date,
                default: Date.now,
            },
        },
    ],
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Chat', chatSchema);
