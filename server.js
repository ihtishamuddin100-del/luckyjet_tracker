// 🚀 Lucky Jet 24/7 Auto-Tracking & Pattern Sync Server
const WebSocket = require('ws');

// Live Automated Database Memory Object (Har roz automatic track aur save hoga)
let AUTOMATED_HISTORY_LOGS = {};

// Game ka direct WebSocket endpoint (Game URL se processed connection stream)
const GAME_WS_URL = "wss://vv-one11.com/games/luckyjet/ws"; 

console.log("⚡ AI Automation Engine Started. Connecting to Lucky Jet Stream...");

function connectToGameStream() {
    const ws = new WebSocket(GAME_WS_URL);

    ws.on('open', () => {
        console.log("✅ Successfully Connected to Real-time Game Data Pipeline!");
    });

    ws.on('message', (data) => {
        try {
            const response = JSON.parse(data);

            // 🎯 Jab koi round khatam (crash/flew away) hota hai, server yeh event bhejta hai
            if (response.event === "round_flew_away" || response.type === "crash_status") {
                const multiplier = parseFloat(response.data.multiplier); // e.g. 376.41
                
                // Real-time current Pakistan Time (PKT) nikalne ke liye
                const now = new Date();
                let hours = now.getHours();
                let minutes = now.getMinutes();

                // Formatting Time to HH:MM format
                let padH = hours < 10 ? '0' + hours : hours;
                let padM = minutes < 10 ? '0' + minutes : minutes;
                const currentTimeKey = `${padH}:${padM}`;

                console.log(`🎰 Round Finished | Time: ${currentTimeKey} | Multiplier: x${multiplier}`);

                // 🧠 AAPKA LOGIC: Agar multiplier 100x se upar chala gaya, toh use note karlo!
                if (multiplier >= 100.0) {
                    AUTOMATED_HISTORY_LOGS[currentTimeKey] = multiplier;
                    console.log(`🔥 [MEGA TRIGGER] 100x+ Detected! Logged at ${currentTimeKey} (Value: x${multiplier})`);
                    console.log("Current Pattern Database Status:", AUTOMATED_HISTORY_LOGS);
                }
            }
        } catch (error) {
            // Context/Ping messages ko ignore karne ke liye
        }
    });

    // Agar connection toot jaye (Internet issue/Server refresh), toh automatic reconnect karega
    ws.on('close', () => {
        console.log("⚠️ Connection lost. Reconnecting to Game Stream in 5 seconds...");
        setTimeout(connectToGameStream, 5000);
    });

    ws.on('error', (err) => {
        console.error("❌ Stream Error:", err.message);
    });
}

// System ko start karne ke liye handle init
connectToGameStream();

// 🌐 AAPKI WEB APP KE LIYE API ENDPOINT (Frontend isse direct read karega)
// Jab aapka frontend 'GET' request karega, toh use yeh automatic tracked database mil jayegi
const express = require('express');
const app = express();
const cors = require('cors');

app.use(cors()); // Cross-Origin Block Bypass karne ke liye

app.get('/api/pattern-history', (req, res) => {
    res.json(AUTOMATED_HISTORY_LOGS);
});

// App server hosting port setup
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`📡 Logic API Broadcast Terminal running on Port: ${PORT}`);
});