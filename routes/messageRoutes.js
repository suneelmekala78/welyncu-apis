import express from "express";
import {
  createMessage,
  getMessages,
  editMessage,
  deleteMessage,
  deleteForMe,
  reactToMessage,
} from "../controllers/messageController.js";
import userAuth from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/create", userAuth, upload.single("media"), createMessage);
router.put("/edit/:id", userAuth, editMessage);
router.put("/react/:id", userAuth, reactToMessage);
router.delete("/for-me/:id", userAuth, deleteForMe);
router.delete("/:id", userAuth, deleteMessage);
router.get("/:conversationId", userAuth, getMessages);

export default router;
