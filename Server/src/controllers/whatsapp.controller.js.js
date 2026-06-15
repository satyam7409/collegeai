import { handleMessage } from "./message.controller.js";
import { sendMessage } from "../services/whatsapp.service.js";

// ✅ GET /whatsapp/webhook → Verification with Meta
export const verifyWebhook = (req, res) => {
  const VERIFY_TOKEN = "collegeai";

  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token && mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ WEBHOOK VERIFIED");
    return res.status(200).send(challenge);
  } else {
    return res.sendStatus(403);
  }
};

// ✅ POST /whatsapp/webhook → Receive messages
export const receiveMessage = async (req, res) => {
  console.log("📥 Received WhatsApp Webhook:", req.body);

  
  try {

    const body = req.body;
      console.log("📥 Received WhatsApp Webhook:", req.body);


    if (body.object) {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const messageData = changes?.value?.messages?.[0];

      if (messageData) {
        const from = messageData.from; // user phone
        const text = messageData.text?.body || "";

        console.log("📩 Incoming WhatsApp Message:", { from, text });

        // Call your main message handler
        const fakeReq = { body: { phoneNumber: from, message: text } };
        const fakeRes = {
          json: async (reply) => {
            console.log("🤖 Bot Reply:", reply);

            // Send back to WhatsApp
            await sendMessage(from, reply.reply);
          },
        };

        await handleMessage(fakeReq, fakeRes);
      }
    }

    res.sendStatus(200); // Always 200 to Meta
  } catch (err) {
    console.error("❌ Error in receiveMessage:", err);
    res.sendStatus(500);
  }
};
