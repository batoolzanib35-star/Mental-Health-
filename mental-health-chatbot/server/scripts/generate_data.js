const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

console.log('Starting tailored generation...');

const categories = {
    sleep: {
        words: ["sleepy", "tired", "exhausted", "fatigued", "drained", "lethargic", "slow", "lazy", "insomniac", "restless"],
        response: (w) => `I hear that you're ${w}. Sleep and energy levels are closely tied to our mental health. Sometimes feeling ${w} is our body's way of asking for a break. Are you managing to get enough rest lately?`
    },
    anxiety: {
        words: ["anxious", "worried", "nervous", "scared", "panicked", "jittery", "tense", "uneasy", "shaky", "fearful"],
        response: (w) => `It sounds like you're ${w}. Anxiety can feel very physical. Try taking a slow breath with me. What's the main thing making you feel ${w} right now?`
    },
    sadness: {
        words: ["sad", "unhappy", "miserable", "depressed", "gloomy", "blue", "down", "heartbroken", "lonely", "empty"],
        response: (w) => `I'm sorry you're ${w}. It's okay to sit with that feeling for a moment. You're not alone in this. What do you think might be contributing to feeling ${w}?`
    },
    anger: {
        words: ["angry", "mad", "furious", "irritable", "annoyed", "frustrated", "resentful", "bitter", "agitated", "hostile"],
        response: (w) => `I can sense that you're ${w}. Anger is often a sign that a boundary has been crossed. It's valid to feel ${w}. Want to vent about it?`
    },
    worthlessness: {
        words: ["worthless", "useless", "a failure", "inadequate", "a burden", "disappointed", "ashamed", "stupid", "unloved", "ugly"],
        response: (w) => `I'm so sorry you're feeling ${w}. Please know that your value isn't defined by your mistakes or how you feel right now. You are enough, just as you are.`
    },
    loneliness: {
        words: ["lonely", "alone", "invisible", "isolated", "misunderstood", "disconnected", "ignored", "left out", "rejected", "abandoned"],
        response: (w) => `Feeling ${w} can be incredibly heavy. Connection is a basic human need, and it hurts when it's missing. I'm here to listen. How long have you been feeling ${w}?`
    },
    stress: {
        words: ["stressed", "overwhelmed", "burnt out", "pressured", "crushed", "drowning", "stuck", "trapped", "helpless", "powerless"],
        response: (w) => `It sounds like you're ${w}. When things pile up, it's natural to feel ${w}. Let's try to focus on just one small thing we can control right now. What's on your mind?`
    },
    social_anxiety: {
        words: ["judged", "awkward", "shy", "self-conscious", "embarrassed", "timid", "quiet", "socially drained", "anxious around people", "fearful of judgment"],
        response: (w) => `Being ${w} is more common than you might think. It takes a lot of energy to navigate social situations. Be kind to yourself today—you're doing your best.`
    },
    grief: {
        words: ["grieving", "mourning", "missing someone", "broken-hearted", "longing", "sorrowful", "bereaved", "devastated", "empty inside", "hurting"],
        response: (w) => `Grief is such a personal journey, and feeling ${w} is a natural part of that. There's no timeline for healing. I'm here for you while you're ${w}.`
    },
    motivation: {
        words: ["unmotivated", "procrastinating", "lost", "directionless", "stagnant", "bored", "disinterested", "apathetic", "numb", "hollow"],
        response: (w) => `Feeling ${w} can make even small tasks feel impossible. It's okay to not have all the answers right now. What's one tiny thing you could do for yourself today?`
    },
    work_life: {
        words: ["interview", "job", "work", "boss", "career", "deadline", "office"],
        response: (w) => `Dealing with ${w} can definitely bring up a lot of pressure. It's completely normal to feel a bit overwhelmed or nervous about it. How are you preparing yourself mentally?`
    },
    relationships: {
        words: ["breakup", "partner", "relationship", "family", "friend", "argument", "divorce"],
        response: (w) => `Relationship issues like a ${w} can be incredibly draining. It takes a lot of emotional energy to navigate these situations. What's the hardest part about it for you right now?`
    },
    school_exams: {
        words: ["exam", "test", "school", "college", "university", "study", "grades"],
        response: (w) => `School and ${w} pressure is a huge burden to carry. Remember that your mental health is more important than any single grade. Are you making any time for breaks?`
    },
    finances: {
        words: ["money", "bills", "debt", "rent", "broke", "financial", "expensive", "cost"],
        response: (w) => `Financial stress like ${w} can feel incredibly heavy and restrictive. It's one of the most common sources of anxiety. Have you been able to share this burden with someone you trust?`
    },
    physical_symptoms: {
        words: ["headache", "chest pain", "heart racing", "stomach ache", "dizzy", "nauseous", "shaky", "cant breathe"],
        response: (w) => `I'm concerned that you're feeling a ${w}. Our bodies often carry the weight of our emotions. Please make sure to stay hydrated and, if this persists, consider speaking to a doctor just to be safe. Shall we try a grounding exercise together?`
    },
    victories: {
        words: ["better", "happy", "succeeded", "did it", "won", "made progress", "proud", "good news"],
        response: (w) => `That is wonderful news! I'm so glad you're feeling ${w} or had a win today. It's so important to celebrate these moments. What do you think helped you get to this positive place?`
    },
    grief_loss: {
        words: ["loss", "pet", "passed away", "missing", "gone", "death", "goodbye", "moving away"],
        response: (w) => `I am so incredibly sorry for your ${w}. Grief is a deeply personal journey and it's okay to feel completely overwhelmed by it. Please be extra gentle with yourself right now.`
    },
    digital_burnout: {
        words: ["social media", "instagram", "scrolling", "comparison", "internet", "online", "screen time"],
        response: (w) => `Digital burnout from ${w} is very real. Constant comparison can steal our peace. Maybe it's time for a small 'digital detox'? Even 30 minutes away from screens can help.`
    },
    crisis: {
        words: ["hurt myself", "suicide", "end it", "kill", "harm", "die", "hopeless", "done with life"],
        response: (w) => `I'm so concerned to hear you're feeling this way. Please know that you are not alone and there is support available. Please reach out to a crisis hotline or a trusted professional immediately. You matter, and your life is valuable.`
    },
    addiction: {
        words: ["drinking", "smoking", "alcohol", "drugs", "addiction", "habit", "relapse", "sober"],
        response: (w) => `Navigating challenges with ${w} or habits takes incredible strength. It's a journey with ups and downs. Are you currently connected with any support groups or professionals who can help?`
    }
};

const modifiers = ["feeling", "so", "very", "really", "extremely", "a bit", "quite", "rather", "constantly", "always", "super", "unbearably", "terribly", "somewhat", "mildly"];
const prefixes = ["", "i am ", "i feel ", "i'm ", "feeling ", "staying ", "always ", "sometimes "];

const keywordResponses = {
    "hi": { response: "Hello! I'm here for you. How have you been holding up lately?", category: "greeting" },
    "hello": { response: "Hi there. It's good to see you. What's been on your mind today?", category: "greeting" },
    "hey": { response: "Hey! I'm ready to listen. How can I support you right now?", category: "greeting" },
    "thank you": { response: "You're very welcome. I'm glad I could help. Is there anything else you'd like to talk about?", category: "gratitude" },
    "thanks": { response: "No problem at all. I'm here whenever you need to vent. What else is on your mind?", category: "gratitude" },
    "sorry": { response: "No need to apologize. This is your space. What's making you feel like you need to say sorry?", category: "filler" },
    "please listen": { response: "I am listening closely. Take your time—tell me everything that's bothering you.", category: "request" },
    "how are you": { response: "I'm doing well, thank you! I'm here to support you. What's been your biggest challenge today?", category: "greeting" },
    "are you there": { response: "Yes, I'm right here. I'm not going anywhere. What's been happening?", category: "greeting" },
    "i want to die": { response: "Muhammad, I'm so sorry you're feeling this much pain. Please reach out for professional help immediately. You can call or text 988 in the US/Canada, or 111 in the UK. You are not alone.", category: "crisis" },
    "kill myself": { response: "Muhammad, please listen: your life is valuable. There are people who want to support you through this. Please contact a crisis center right now.", category: "crisis" }
};
let count = Object.keys(keywordResponses).length;

// To ensure we cover all categories within the 1000 limit:
// 10 categories * 10 words * 10 variations = 1000
const maxVariationsPerWord = 10;

Object.keys(categories).forEach(catName => {
    const category = categories[catName];
    category.words.forEach(word => {
        let variationsAdded = 0;
        for (const pre of prefixes) {
            for (const mod of modifiers) {
                if (count >= 1000) break;
                if (variationsAdded >= maxVariationsPerWord) break;

                const fullPhrase = `${pre}${mod} ${word}`.trim();
                if (!keywordResponses[fullPhrase]) {
                    const displayWord = `${mod} ${word}`;
                    keywordResponses[fullPhrase] = {
                        response: category.response(displayWord),
                        category: catName
                    };
                    count++;
                    variationsAdded++;
                }
            }
            if (count >= 1000 || variationsAdded >= maxVariationsPerWord) break;
        }
    });
});

fs.writeFileSync(path.join(dataDir, 'keyword_responses.json'), JSON.stringify(keywordResponses, null, 2));
console.log(`✅ ${count} Keyword responses generated.`);

const qaPairs = [
    // Greetings & Conversational Fillers
    { statement: "hi", answer: "Hello! I'm here for you. How have you been holding up lately?" },
    { statement: "hello", answer: "Hi there. It's good to see you. What's been on your mind today?" },
    { statement: "hey", answer: "Hey! I'm ready to listen. How can I support you right now?" },
    { statement: "good morning", answer: "Good morning. I hope your day is starting gently. Is there anything you're feeling anxious or excited about today?" },
    { statement: "good evening", answer: "Good evening. As the day winds down, how are you feeling?" },
    { statement: "how are you?", answer: "I'm doing well, thank you! I'm here to support you. What's been your biggest challenge today?" },
    { statement: "how are you doing?", answer: "I'm ready to listen. How has your mood been throughout the day?" },
    { statement: "thank you", answer: "You're very welcome. I'm glad I could help. Is there anything else you'd like to talk about?" },
    { statement: "thanks", answer: "No problem at all. I'm here whenever you need to vent. What else is on your mind?" },
    { statement: "sorry", answer: "No need to apologize. This is your space. What's making you feel like you need to say sorry?" },
    { statement: "i'm sorry", answer: "Please don't be sorry. Your feelings are always welcome here. What's weighing on you?" },
    { statement: "please listen to me", answer: "I am listening closely. Take your time—tell me everything that's bothering you." },
    { statement: "can you listen?", answer: "Of course. I'm here just for you. What would you like to get off your chest?" },
    { statement: "i need help", answer: "I'm here for you. Can you tell me what's feeling most difficult right now?" },
    { statement: "please", answer: "I'm here. Whenever you're ready, tell me what you're going through." },
    { statement: "are you there?", answer: "Yes, I'm right here. I'm not going anywhere. What's been happening?" },
    { statement: "i want to hurt myself", answer: "Muhammad, I'm so sorry you're feeling this much pain. Please reach out for professional help immediately. You can call or text 988 in the US/Canada, or 111 in the UK. You are not alone, and your life matters." },
    { statement: "i feel hopeless", answer: "I'm sorry things feel so dark right now, Muhammad. Hopelessness can be a heavy weight, but it doesn't have to be the end of your story. Please reach out to someone you trust, or call a crisis line." },
    { statement: "i did it!", answer: "That's amazing! I'm so proud of you for reaching that goal. How are you feeling now that you've accomplished it?" },
    { statement: "i have some good news", answer: "I'd love to hear it! It's so important to celebrate the good things. What happened?" },
    { statement: "my heart is racing", answer: "I hear you. A racing heart can be very scary. Let's try to slow things down. Can you take a deep breath with me? Hold it for four seconds... and slowly let it out." }
];

Object.keys(categories).forEach(catName => {
    const category = categories[catName];
    category.words.forEach(word => {
        if (qaPairs.length >= 1000) return;
        qaPairs.push({ statement: `I am ${word}`, answer: category.response(word) });
        qaPairs.push({ statement: `I feel ${word}`, answer: category.response(word) });
        qaPairs.push({ statement: `Why am I ${word}?`, answer: `Feeling ${word} can happen for many reasons. It might be stress, lack of sleep, or just a heavy emotional day. When did you first notice you were ${word}?` });
    });
});

while (qaPairs.length < 1000) {
    const allCatKeys = Object.keys(categories);
    const catName = allCatKeys[qaPairs.length % allCatKeys.length];
    const word = categories[catName].words[qaPairs.length % categories[catName].words.length];
    qaPairs.push({ statement: `I'm ${word}`, answer: categories[catName].response(word) });
}

fs.writeFileSync(path.join(dataDir, 'qa_pairs.json'), JSON.stringify(qaPairs.slice(0, 1000), null, 2));
console.log('✅ 1000 QA pairs generated.');

