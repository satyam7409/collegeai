import express from "express";
import {
  verifyWebhook,
  receiveMessage,
} from "../controllers/whatsapp.controller.js.js";

const router = express.Router();

// Webhook verification
router.get("/webhook", verifyWebhook);

// Webhook receive messages
router.post("/webhook", receiveMessage);

export default router;
