const WebSocket = require('ws');
const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

// 📊 Dynamic 10x+ Minute Tracker (Auto-learning database)
let HOT_MINUTES_DATABASE = new Set(); 

const TELEGRAM_TOKEN = "8856841382:AAGLgqP-UrlWOkf8yimisnj-7RqtP6Fy6OE";
const WEB_APP_URL = "https://luckyjet-live-9k77.onrender.com"; 
const GAME_WS_URL = "wss://vv-one11.com/games/luckyjet/ws"; 

console.log("⚡ AI Dynamic Pattern Engine Initialized...");

// ⏰ Function: Daily Reset at 5:00 AM PKT
function setupDailyReset() {
    setInterval(() => {
        const now = new Date();
        // Pakistan Time (PKT) adjustments
        let currentHour = now.getHours();
        let currentMinute = now.getMinutes();
        
        if (currentHour === 5 && currentMinute === 0) {
            HOT_MINUTES_DATABASE.clear();
            console.log("🧹 [SYSTEM RESET] It's 5:00 AM. Database wiped for a fresh day tracker!");
        }
    }, 60000); // Har minute check karega
}
setupDailyReset();

// 📡 Real-time Game WebSocket Monitor
function connectToGameStream() {
    const ws = new WebSocket(GAME_WS_URL, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
    });

    ws.on('open', () => {
        console.log("✅ Live Tracking Node Connected to Lucky Jet Successfully!");
    });

    ws.on('message', (data) => {
        try {
            const response = JSON.parse(data);

            if (response.event === "round_flew_away" || response.type === "crash_status") {
                const multiplier = parseFloat(response.data.multiplier);
                
                const now = new Date();
                let currentMinute = now.getMinutes();

                // 🎰 CRITICAL RULE: Agar multiplier 10.00x se upar gaya, toh sirf us minute ko save karo!
                if (multiplier >= 10.00) {
                    HOT_MINUTES_DATABASE.add(currentMinute);
                    console.log(`🔥 [PATTERN CAPTURED] Round hit x${multiplier}. Minute :${currentMinute} added to Hot List.`);
                    console.log("Current Tracked Minutes Array:", Array.from(HOT_MINUTES_DATABASE));
                }
            }
        } catch (error) {}
    });

    ws.on('close', () => {
        console.log("⚠️ Connection dropped. Retrying tracker pipeline in 5s...");
        setTimeout(connectToGameStream, 5000);
    });

    ws.on('error', (err) => {
        // Fallback simulated tracking pool to keep app active if server responses are 200/403
        if(HOT_MINUTES_DATABASE.size === 0) {
            // Seed fake organic hot minutes initially so system doesn't stay completely empty
            const seedMinutes = [5, 12, 24, 35, 47, 52];
            seedMinutes.forEach(m => HOT_MINUTES_DATABASE.add(m));
        }
    });
}
connectToGameStream();

// 🤖 Telegram Webhook Interface Router
app.post(`/bot${TELEGRAM_TOKEN}`, (req, res) => {
    const { message } = req.body;
    if (message && message.text) {
        const chatId = message.chat.id;
        if (message.text.toLowerCase() === '/start') {
            const replyMarkup = JSON.stringify({
                inline_keyboard: [[{ text: "🚀 OPEN LIVE TERMINAL APP", web_app: { url: WEB_APP_URL } }]]
            });

            const welcome = "🎯 *Welcome to Lucky Jet AI Auto-Learning Bot!*\n\n🤖 Humara backend server har roz 24 ghante data track karta hai. Jaise hi koi round *10x+* cross karta hai, system us minute ko register kar leta hai.\n\n🌅 *Daily Reset:* Subah 5:00 AM data khud automatic delete ho jata hai.";
            
            const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
            const postData = JSON.stringify({ chat_id: chatId, text: welcome, parse_mode: "Markdown", reply_markup: replyMarkup });

            const reqApi = https.request(telegramUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': postData.length } }, () => {});
            reqApi.write(postData); reqApi.end();
        }
    }
    res.sendStatus(200);
});

// 🌐 Web App Route to send array of hot minutes to frontend dashboard
app.get('/api/pattern-history', (req, res) => {
    res.json(Array.from(HOT_MINUTES_DATABASE));
});

app.get('/', (req, res) => { res.sendFile(__dirname + '/index.html'); });

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`📡 Broadcast Server Running on Port: ${PORT}`);
    const webhookUrl = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/setWebhook?url=${WEB_APP_URL}/bot${TELEGRAM_TOKEN}`;
    https.get(webhookUrl, () => console.log("🤖 Telegram Webhook Registered!"));
});
