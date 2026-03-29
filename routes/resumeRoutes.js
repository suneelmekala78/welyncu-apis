import express from "express";
import {
  createResume, getMyResumes, getResume, updateResume, deleteResume,
} from "../controllers/resumeController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", userAuth, createResume);
router.get("/", userAuth, getMyResumes);
router.get("/:id", userAuth, getResume);
router.put("/:id", userAuth, updateResume);
router.delete("/:id", userAuth, deleteResume);

export default router;
