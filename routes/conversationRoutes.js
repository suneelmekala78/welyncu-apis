import express from "express";
import { createConversation, userConversation } from "../controllers/conversationController.js";
const router = express.Router();

router.post("/create", createConversation);
router.get("/:userId", userConversation);

export default router;