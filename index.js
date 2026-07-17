const { Client, GatewayIntentBits } = require('discord.js');
const crypto = require('crypto');
const http = require('http');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// ⚙️ Configurations
const MINECRAFT_CHANNEL_ID = "1527336276179554325"; // 💬 Minecraft Chat Channel ID
const BASE_URL = "https://oshan.rf.gd/save_player.php";
let cachedCookie = "";

// 🔐 InfinityFree AES Security Bypass Function
function generateBypassCookie(htmlContent) {
    try {
        const aMatch = htmlContent.match(/var a=toNumbers\("([a-f0-9]+)"\)/);
        const bMatch = htmlContent.match(/b=toNumbers\("([a-f0-9]+)"\)/);
        const cMatch = htmlContent.match(/c=toNumbers\("([a-f0-9]+)"\)/);

        if (!aMatch || !bMatch || !cMatch) return null;

        const a = Buffer.from(aMatch[1], 'hex');
        const b = Buffer.from(bMatch[1], 'hex');
        const c = Buffer.from(cMatch[1], 'hex');

        const decipher = crypto.createDecipheriv('aes-128-cbc', a, b);
        decipher.setAutoPadding(false);
        let decrypted = Buffer.concat([decipher.update(c), decipher.final()]);
        
        const cookieValue = decrypted.toString('hex').toLowerCase();
        console.log(`🎯 InfinityFree Cookie එක Auto හැදුවා: __test=${cookieValue}`);
        return `__test=${cookieValue}`;
    } catch (e) {
        console.error("❌ Cookie එක ගණනය කිරීමේදී අවුලක්:", e.message);
        return null;
    }
}

// 📡 PHP සයිට් එකට දත්ත යවන Function එක
async function sendDataToPHP(playerName, status) {
    const FINAL_LINK = `${BASE_URL}?player=${encodeURIComponent(playerName)}&status=${encodeURIComponent(status)}`;
    const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
    };

    if (cachedCookie) {
        headers['Cookie'] = cachedCookie;
    }

    try {
        console.log(`📡 Sending request to: ${FINAL_LINK}`);
        let response = await fetch(FINAL_LINK, { method: 'GET', headers: headers });
        let resText = await response.text();

        // 🛡️ InfinityFree Security Bypass එක අවශ්‍ය දැයි පරීක්ෂා කිරීම
        if (resText.includes("<html>") && resText.includes("slowAES")) {
            console.log("🔄 InfinityFree සෙකියුරිටි බ්ලොක් එකක් හමු වුණා! Cookie එක අලුතෙන් හදනවා...");
            const newCookie = generateBypassCookie(resText);
            if (newCookie) {
                cachedCookie = newCookie;
                headers['Cookie'] = cachedCookie;

                console.log("🔄 අලුත් Cookie එකත් සමඟ නැවත උත්සාහ කරයි...");
                response = await fetch(FINAL_LINK, { method: 'GET', headers: headers });
                resText = await response.text();
            }
        }

        console.log(`\n==================== 📤 DATA SENT ====================`);
        console.log(`[✓] Server Response:`, resText.trim());
        console.log(`======================================================\n`);

    } catch (error) {
        console.error("❌ [PHP Error]:", error.message);
    }
}

client.once('ready', (c) => {
    console.log(`\n🚀 Bot ${c.user.tag} online වෙලා සාර්ථකව වැඩ පටන් ගත්තා!`);
});

// 💬 ඩිස්කෝඩ් චැනල් එකේ මැසේජ් කියවීම
client.on('messageCreate', async (message) => {
    if (message.channel.id !== MINECRAFT_CHANNEL_ID) return;

    let msgText = "";
    if (message.embeds.length > 0) {
        const embed = message.embeds[0];
        msgText = (embed.author && embed.author.name) || embed.description || embed.title || "";
    } else {
        msgText = message.content;
    }
    
    // joined/left මැසේජ් ආවොත් පමණක් ක්‍රියාත්මක වේ
    if (msgText.includes("joined the server") || msgText.includes("left the server")) {
        const words = msgText.trim().split(/\s+/);
        const playerName = words[0]; 
        const status = msgText.includes("joined") ? "online" : "offline";

        console.log(`\n================== 📥 DATA RECEIVED ==================`);
        console.log(`[+] Player Name : ${playerName} | Status : ${status}`);
        console.log(`======================================================`);

        // PHP සයිට් එකට දත්ත යැවීම
        await sendDataToPHP(playerName, status);
    }
});

// 🌐 Codespace එක Active කර තැබීමේ සර්වර් එක
http.createServer((req, res) => {
    res.write("Bot is running 24/7!");
    res.end();
}).listen(8080);

client.login("MTUyNzQyNTM5OTY2MTc5MzM0MQ.GvIiU_.nZyXJHB7YG5JOjhLVzcVmbgODP6qp5NgIbJp3U");
