import express from "express";
import { createMessage, getMessages } from "../controllers/messageController.js";
const router = express.Router();

router.post("/create", createMessage);
router.get("/:conversationId", getMessages);

export default router;
