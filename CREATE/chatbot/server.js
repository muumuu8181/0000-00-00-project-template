const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const tf = require('@tensorflow/tfjs');

try {
    require('@tensorflow/tfjs-node');
    console.log('Using TensorFlow.js Node backend');
} catch (e) {
    console.log('Using TensorFlow.js pure JS backend (cpu)');
}

const PORT = 8080;
const DATA_PATH = path.join(__dirname, 'data', 'intents.json');

// NLP Global Variables
let words = [];
let classes = [];
let documents = [];
let model = null;
let isTraining = false;

// Sessions
const sessions = new Map(); // ws -> { state: 'normal', lastIntent: '', context: {} }

// Sentiment Keywords (Simple)
const SENTIMENT_WORDS = {
    positive: ['good', 'great', 'happy', 'excellent', 'thanks', 'thank', 'awesome', 'nice', 'love', '楽しい', '良い', '好き', '最高', 'ありがとう'],
    negative: ['bad', 'sad', 'angry', 'hate', 'terrible', 'worst', 'awful', 'stupid', '悪い', '嫌い', '最低', '悲しい', '怒り']
};

function analyzeSentiment(text) {
    const tokens = tokenize(text);
    let score = 0;
    tokens.forEach(t => {
        if (SENTIMENT_WORDS.positive.includes(t)) score++;
        if (SENTIMENT_WORDS.negative.includes(t)) score--;
    });
    return score;
}

// Load Data
function loadData() {
    try {
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        console.error('Error loading intents:', e);
        return { intents: [] };
    }
}

// Tokenizer (simple)
function tokenize(text) {
    return text.toLowerCase().replace(/[^\w\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, ' ').split(/\s+/).filter(w => w.length > 0);
}

// Prepare Data for Training
function prepareData() {
    const data = loadData();
    words = [];
    classes = [];
    documents = [];

    data.intents.forEach(intent => {
        if (!classes.includes(intent.tag)) {
            classes.push(intent.tag);
        }
        // Handle multi-language patterns
        const patterns = [];
        if (Array.isArray(intent.patterns)) {
            patterns.push(...intent.patterns);
        } else if (typeof intent.patterns === 'object') {
            Object.values(intent.patterns).forEach(arr => patterns.push(...arr));
        }

        patterns.forEach(pattern => {
            const w = tokenize(pattern);
            words.push(...w);
            documents.push({ words: w, tag: intent.tag });
        });
    });

    // Unique words and sort
    words = [...new Set(words)].sort();
    classes.sort();

    console.log(`Data prepared: ${documents.length} documents, ${words.length} unique words, ${classes.length} classes.`);
}

// Convert sentence to bag of words
function bow(sentenceWords) {
    const bag = new Array(words.length).fill(0);
    sentenceWords.forEach(w => {
        const index = words.indexOf(w);
        if (index > -1) {
            bag[index] = 1;
        }
    });
    return bag;
}

// Create and Train Model
async function trainModel() {
    if (isTraining) return;
    isTraining = true;
    console.log('Training model...');

    prepareData();

    if (documents.length === 0) {
        console.log('No data to train.');
        isTraining = false;
        return;
    }

    // Prepare training data tensors
    const xs = [];
    const ys = [];

    documents.forEach(doc => {
        const bag = bow(doc.words);
        const outputRow = new Array(classes.length).fill(0);
        outputRow[classes.indexOf(doc.tag)] = 1;

        xs.push(bag);
        ys.push(outputRow);
    });

    const xTensor = tf.tensor2d(xs);
    const yTensor = tf.tensor2d(ys);

    // Define Model
    model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [words.length], units: 32, activation: 'relu' }));
    model.add(tf.layers.dropout({ rate: 0.2 }));
    model.add(tf.layers.dense({ units: 16, activation: 'relu' }));
    model.add(tf.layers.dense({ units: classes.length, activation: 'softmax' }));

    model.compile({
        optimizer: tf.train.adam(0.01),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
    });

    // Train
    await model.fit(xTensor, yTensor, {
        epochs: 40,
        shuffle: true,
        verbose: 0
    });

    xTensor.dispose();
    yTensor.dispose();

    console.log('Model trained!');
    isTraining = false;
}

// Predict Intent
async function predictIntent(text) {
    if (!model) return null;

    const tokenized = tokenize(text);
    const bag = bow(tokenized);
    // If bag is empty (no known words), return null
    if (bag.every(v => v === 0)) return null;

    const inputTensor = tf.tensor2d([bag]);

    const prediction = model.predict(inputTensor);
    const data = await prediction.data();
    inputTensor.dispose();
    prediction.dispose();

    const maxScore = Math.max(...data);
    const maxIndex = data.indexOf(maxScore);

    return {
        tag: classes[maxIndex],
        confidence: maxScore
    };
}

function saveNewIntent(pattern, response, lang) {
    const data = loadData();
    const newTag = `learned_${Date.now()}`;

    const newIntent = {
        tag: newTag,
        patterns: {
            [lang]: [pattern]
        },
        responses: {
            [lang]: [response]
        }
    };

    data.intents.push(newIntent);
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
    console.log('New intent saved:', newTag);
    // Trigger retraining
    trainModel();
}

// Start Server
(async () => {
    await trainModel();

    const wss = new WebSocket.Server({ port: PORT });
    console.log(`Chatbot server started on port ${PORT}`);

    wss.on('connection', function connection(ws) {
        console.log('Client connected');
        sessions.set(ws, { state: 'normal', context: {} });

        ws.on('message', async function incoming(message) {
            let text = message.toString();
            try {
                const parsed = JSON.parse(text);
                if (parsed.text) text = parsed.text;
            } catch (e) {}

            const session = sessions.get(ws) || { state: 'normal', context: {} };
            const isJapanese = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
            const lang = isJapanese ? 'ja' : 'en';

            // Learning Mode State
            if (session.state === 'learning_q') {
                session.learning_pattern = text;
                session.state = 'learning_a';
                const msg = isJapanese ? "それに対する答えは何ですか？" : "What is the answer to that?";
                ws.send(JSON.stringify({ type: 'message', text: msg, sender: 'bot' }));
                sessions.set(ws, session);
                return;
            }
            if (session.state === 'learning_a') {
                const response = text;
                saveNewIntent(session.learning_pattern, response, lang);
                session.state = 'normal';
                const msg = isJapanese ? "覚えました！ありがとうございます。" : "I learned it! Thank you.";
                ws.send(JSON.stringify({ type: 'message', text: msg, sender: 'bot' }));
                sessions.set(ws, session);
                return;
            }

            if (!model) {
                ws.send(JSON.stringify({ type: 'error', text: 'Bot is waking up...' }));
                return;
            }

            // Sentiment Analysis
            const sentiment = analyzeSentiment(text);
            // Could use sentiment to adjust response, e.g., if very negative, apologize.

            const intent = await predictIntent(text);
            console.log('Predicted intent:', intent, 'Sentiment:', sentiment);

            let responseText = isJapanese ? "よくわかりませんでした。" : "I didn't understand that.";
            let intentTag = intent ? intent.tag : 'unknown';

            if (intent && intent.confidence > 0.5) {
                intentTag = intent.tag;

                // Special Intent Handling
                if (intentTag === 'learn') {
                    session.state = 'learning_q';
                    responseText = isJapanese ? "何を覚えればいいですか？質問（入力パターン）を教えてください。" : "What should I learn? Please tell me the question/pattern.";
                } else if (intentTag === 'weather') {
                    // Mock API
                    responseText = isJapanese ? "今日の天気は晴れです！気温は25度です。" : "The weather today is sunny! 25 degrees Celsius.";
                } else if (intentTag === 'steps') {
                     responseText = isJapanese ? "現在1234歩です。" : "You have walked 1234 steps.";
                } else {
                    const data = loadData();
                    const matchedIntent = data.intents.find(i => i.tag === intent.tag);
                    if (matchedIntent) {
                        const responses = matchedIntent.responses[lang] || matchedIntent.responses['en'] || Object.values(matchedIntent.responses)[0];
                        if (responses) {
                            responseText = responses[Math.floor(Math.random() * responses.length)];
                        }
                    }
                }
            }

            // Adjust response based on sentiment if normal conversation
            if (sentiment < 0 && intentTag !== 'learn') {
                responseText = (isJapanese ? "申し訳ありません。 " : "I'm sorry. ") + responseText;
            }

            sessions.set(ws, session);

            ws.send(JSON.stringify({
                type: 'message',
                text: responseText,
                sender: 'bot',
                timestamp: new Date().toISOString(),
                intent: intentTag,
                sentiment: sentiment
            }));
        });

        ws.on('close', () => {
            sessions.delete(ws);
        });
    });
})();
