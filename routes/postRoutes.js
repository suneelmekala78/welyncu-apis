import express from "express";
import multer from "multer";
import { createPost, deletePost, editPost, getPosts, getPost, getUserPosts, likePost, commentPost, editComment, deleteComment, reportPost, reportComment, updatePostUser, createPoll, votePoll } from "../controllers/postController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store files in memory

//==== User Routes ===
router.get("/", userAuth, getPosts);

router.post("/create-post", userAuth, upload.array("mediaFiles"), createPost);

router.post("/create-poll", userAuth, createPoll);
router.post("/vote/:id", userAuth, votePoll);

router.get("/user/:id", userAuth, getUserPosts);

router.get("/:id", userAuth, getPost);

router.put("/edit/:id", userAuth, editPost);

router.post("/like/:id", userAuth, likePost);

router.post("/comment/:id", userAuth, commentPost);
router.put("/comment/:id/:commentId", userAuth, editComment);
router.delete("/comment/:id/:commentId", userAuth, deleteComment);

router.post("/report/:id", userAuth, reportPost);
router.post("/report/:id/:commentId", userAuth, reportComment);

router.delete("/delete/:id", userAuth, deletePost);

router.post("/user-id", updatePostUser);

export default router;
