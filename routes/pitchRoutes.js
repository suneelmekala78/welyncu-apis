import express from "express";
import multer from "multer";
import {
  createPitch,
  getPitches,
  getPitch,
  getMyPitches,
  deletePitch,
  likePitch,
  commentOnPitch,
} from "../controllers/pitchController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/create", userAuth, upload.single("video"), createPitch);
router.get("/", userAuth, getPitches);
router.get("/my-pitches", userAuth, getMyPitches);
router.get("/:id", userAuth, getPitch);
router.delete("/:id", userAuth, deletePitch);
router.post("/:id/like", userAuth, likePitch);
router.post("/:id/comment", userAuth, commentOnPitch);

export default router;
