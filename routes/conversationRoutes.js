import express from "express";
import { createConversation, userConversation } from "../controllers/conversationController.js";
import userAuth from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/create", userAuth, createConversation);
router.get("/:userId", userAuth, userConversation);

export default router;