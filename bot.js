// bot.js (මේක ඔයාගේ computer එකේ හෝ වෙනම server එකක run කරන්න)
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const token = '8641541125:AAFrV0-T6UsIVUMnBKpTOv10Ia6asi5Uego'; // අලුත් ටෝකන් එක මෙතන දාන්න
const bot = new TelegramBot(token, { polling: true });

// ඔයාගේ Admin ID එක (ඔයාගේ Telegram ID එක දාන්න)
const ADMIN_ID = 123456789; 

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `Welcome Admin!\n\nAvailable Commands:\n/addcoins <username> <amount>\n/status`);
});

// Requests Coins Add කරන Command එක
bot.onText(/\/addcoins (.+) (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  
  if (chatId !== ADMIN_ID) {
    return bot.sendMessage(chatId, "❌ You are not authorized.");
  }

  const username = match[1];
  const amount = parseInt(match[2]);

  try {
    // අපේ Next.js API එකට request එක යවනවා Coins වැඩි කරන්න
    const res = await axios.post('https://api.shaggytech.online/api/admin/add-coins', {
      username: username,
      amount: amount,
      adminKey: "0784224161" // ඔයාගේ Admin Login Key එක
    });

    bot.sendMessage(chatId, `✅ Success! Added ${amount} requests to ${username}.`);
  } catch (error) {
    bot.sendMessage(chatId, `❌ Error: ${error.response?.data?.error || error.message}`);
  }
});
