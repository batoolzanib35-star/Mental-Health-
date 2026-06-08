const express = require('express');
const Chat = require('../models/Chat');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Middleware to protect routes
const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Not authorized' });
    }
};

const recommendations = {
    positive: {
        content: "It's wonderful to hear you're feeling good! Keep that momentum going.",
        resources: [
            { title: "The Science of Happiness", link: "https://www.youtube.com/watch?v=XvK_vV9A7vM" },
            { title: "Daily Affirmations for Success", link: "https://mindease.io/affirmations" }
        ]
    },
    neutral: {
        content: "I'm here for you. Sometimes a moment of stillness is all we need.",
        resources: [
            { title: "5-Minute Mindful Breathing", link: "https://www.youtube.com/watch?v=mMMerxf_u98" },
            { title: "Grounding Techniques for Daily Life", link: "https://mindease.io/grounding" }
        ]
    },
    negative: {
        content: "I'm so sorry you're going through this. Please know that you're not alone and it's okay to feel this way.",
        resources: [
            { title: "Managing Depression & Anxiety", link: "https://www.youtube.com/watch?v=W-L7e9T9vRk" },
            { title: "Motivational Speech: Don't Give Up", link: "https://www.youtube.com/watch?v=26U_S0TvIzM" },
            { title: "Crisis Support Resources", link: "https://www.mentalhealth.gov/get-help/immediate-help" }
        ]
    }
};

const vader = require('vader-sentiment');
const fs = require('fs');
const path = require('path');

// Load knowledge base
const qaPairs = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/qa_pairs.json'), 'utf8'));
const keywordResponses = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/keyword_responses.json'), 'utf8'));
const diagnosticTree = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/diagnostic_tree.json'), 'utf8'));
const videoLibrary = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/video_library.json'), 'utf8'));

console.log(`✅ Loaded ${qaPairs.length} QA pairs, ${Object.keys(keywordResponses).length} keywords, 1000 diagnostic nodes, and 300+ videos.`);

const User = require('../models/User');

// @desc    Process chat message
// @route   POST /api/chat/message
router.post('/message', protect, async (req, res) => {
    try {
        const { message } = req.body;
        const lowerMsg = message.toLowerCase().trim();
        
        let botResponse = "";
        let sentimentLabel = 'neutral';
        let foundMatch = false;
        let botOptions = [];
        let botResources = [];

        const user = await User.findById(req.userId);
        const firstName = user ? user.name.split(' ')[0] : "friend";

        let chat = await Chat.findOne({ userId: req.userId });
        if (!chat) {
            chat = new Chat({ userId: req.userId, messages: [] });
        }

        // --- 1. SMART PIVOT: If user is confused, start diagnostics ---
        const confusionWords = ['not sure', "don't know", "dont know", 'maybe', 'help me understand', 'confused'];
        if (!chat.diagnosticNode && confusionWords.some(w => lowerMsg.includes(w))) {
            chat.diagnosticNode = 'root';
            botResponse = `It's okay to feel a bit unsure, ${firstName}. Let's take a step back so I can understand better. ` + diagnosticTree.root.message;
            botOptions = diagnosticTree.root.options.map(o => o.text);
            foundMatch = true;
        }

        // --- 2. Standard Matching (Keywords/QA) - PRIORITIZED ---
        if (!foundMatch) {
            // Check for exact QA Match
            const exactMatch = qaPairs.find(p => p.statement.toLowerCase() === lowerMsg);
            if (exactMatch) {
                botResponse = exactMatch.answer;
                foundMatch = true;
                chat.diagnosticNode = null;
            }

            // Check for Keyword Matches
            if (!foundMatch) {
                const sortedKeywords = Object.keys(keywordResponses).sort((a, b) => b.length - a.length);
                for (const keyword of sortedKeywords) {
                    if (lowerMsg.includes(keyword)) {
                        const match = keywordResponses[keyword];
                        botResponse = match.response;
                        
                        // Context Retention: If they say thanks, check what we were talking about
                        if (match.category === 'gratitude' && chat.lastCategory) {
                            botResponse = `You're so welcome, ${firstName}! I hope our talk about ${chat.lastCategory.replace('_', ' ')} helped a little. Is there anything else weighing on you?`;
                        }

                        chat.lastCategory = match.category;
                        foundMatch = true;
                        chat.diagnosticNode = null;
                        break;
                    }
                }
            }
        }

        // --- 3. Diagnostic Mode Logic (If no direct match found) ---
        if (!foundMatch && chat.diagnosticNode) {
            const currentNode = diagnosticTree[chat.diagnosticNode];
            const choice = currentNode.options.find(opt => 
                opt.text.toLowerCase() === lowerMsg || 
                (lowerMsg === 'yes' && opt.text.toLowerCase() === 'yes') ||
                (lowerMsg === 'no' && opt.text.toLowerCase() === 'no')
            );

            if (choice) {
                if (choice.videoId) {
                    const video = videoLibrary.find(v => v.id === choice.videoId);
                    botResponse = `I see. Based on what you told me, ${firstName}, I think this video might help you understand things a bit better. How are you feeling now?`;
                    botResources = [{ title: video.title, link: video.url }];
                    
                    // Interactive Action Options at the end of diagnostic
                    botOptions = ["I want to keep talking", "I feel better now", "Give me a breathing exercise"];
                    chat.diagnosticNode = null;
                } else {
                    const nextNode = diagnosticTree[choice.next];
                    botResponse = nextNode.question || nextNode.message;
                    botOptions = nextNode.options.map(o => o.text);
                    chat.diagnosticNode = choice.next;
                }
                foundMatch = true;
            } else {
                chat.diagnosticNode = 'root';
                botResponse = `I'm trying to follow, ${firstName}, but let's take a step back so I can understand better. ` + diagnosticTree.root.message;
                botOptions = diagnosticTree.root.options.map(o => o.text);
                foundMatch = true;
            }
        }

        // --- 4. FALLBACK: Start Diagnostic Mode ---
        if (!foundMatch) {
            chat.diagnosticNode = 'root';
            botResponse = `I want to make sure I really understand you, ${firstName}. ` + diagnosticTree.root.message;
            botOptions = diagnosticTree.root.options.map(o => o.text);
            foundMatch = true;
        }

        // --- Personalization Injection (Fallback for any [Name] placeholders) ---
        botResponse = botResponse.replace(/\[Name\]/g, firstName);

        const intensity = vader.SentimentIntensityAnalyzer.polarity_scores(message);
        if (intensity.compound >= 0.05) sentimentLabel = 'positive';
        else if (intensity.compound <= -0.05) sentimentLabel = 'negative';

        chat.messages.push({ role: 'user', content: message, sentiment: sentimentLabel });
        chat.messages.push({ 
            role: 'bot', 
            content: botResponse,
            options: botOptions,
            resources: botResources
        });
        
        chat.lastUpdated = Date.now();
        await chat.save();

        res.status(200).json({
            success: true,
            response: botResponse,
            options: botOptions,
            resources: botResources,
            sentiment: sentimentLabel
        });
    } catch (err) {
        console.error('Chat Error:', err);
        res.status(400).json({ success: false, message: err.message });
    }
});

// @desc    Get chat history
// @route   GET /api/chat/history
router.get('/history', protect, async (req, res) => {
    try {
        const chat = await Chat.findOne({ userId: req.userId });
        res.status(200).json({ success: true, messages: chat ? chat.messages : [] });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

module.exports = router;
