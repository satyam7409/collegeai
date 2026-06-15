import { Router } from "express";
import { handleMessage } from "../controllers/message.controller.js";

const router = Router();

router.post("/message", handleMessage);

export default router;
