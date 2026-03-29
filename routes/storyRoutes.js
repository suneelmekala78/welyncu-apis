import express from "express";
import {
  createStory,
  getStoryFeed,
  viewStory,
  likeStory,
  replyStory,
  getStoryViewers,
  votePoll,
  deleteStory,
} from "../controllers/storyController.js";
import userAuth from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/create", userAuth, upload.single("media"), createStory);
router.get("/feed", userAuth, getStoryFeed);
router.put("/view/:id", userAuth, viewStory);
router.put("/like/:id", userAuth, likeStory);
router.post("/reply/:id", userAuth, replyStory);
router.get("/viewers/:id", userAuth, getStoryViewers);
router.post("/poll-vote/:id", userAuth, votePoll);
router.delete("/:id", userAuth, deleteStory);

export default router;
