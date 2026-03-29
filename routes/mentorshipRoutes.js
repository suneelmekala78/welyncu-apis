import express from "express";
import userAuth from "../middleware/authMiddleware.js";
import {
  createMentorship,
  getMentorships,
  getMentorship,
  getMyMentorships,
  updateMentorship,
  deleteMentorship,
  requestMentorship,
  respondRequest,
} from "../controllers/mentorshipController.js";

const router = express.Router();

router.post("/create", userAuth, createMentorship);
router.get("/", userAuth, getMentorships);
router.get("/my-mentorships", userAuth, getMyMentorships);
router.get("/:id", userAuth, getMentorship);
router.put("/:id", userAuth, updateMentorship);
router.delete("/:id", userAuth, deleteMentorship);
router.post("/:id/request", userAuth, requestMentorship);
router.put("/:id/request/:requestId", userAuth, respondRequest);

export default router;
