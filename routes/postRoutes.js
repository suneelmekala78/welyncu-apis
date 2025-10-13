import express from "express";
import multer from "multer";
import { createPost, deletePost, getPosts, updatePostUser } from "../controllers/postController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store files in memory

//==== User Routes ===
router.get("/", userAuth, getPosts);

router.post("/create-post", userAuth, upload.array("mediaFiles"), createPost); // Update to handle multiple files

router.delete("/delete/:id", userAuth, deletePost);

router.post("/user-id", updatePostUser);

export default router;
