import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const WHATSAPP_TOKEN =process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
export async function sendMessage(to, text) {
  const url = `https://graph.facebook.com/v20.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;

  const payload = {
    messaging_product: "whatsapp",
    to,
    text: { body: text },
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    console.log("📤 WhatsApp Send Response:", data);
    return data;
  } catch (err) {
    console.error("❌ Error sending WhatsApp message:", err);
    throw err;
  }
}
