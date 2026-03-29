import express from "express";
import { createPage, getPage, getPageByLink, getMyPages, getFollowingPages, getUserPages, updatePage, deletePage, followPage } from "../controllers/pageController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-page", userAuth, createPage);
router.get("/my-pages", userAuth, getMyPages);
router.get("/following", userAuth, getFollowingPages);
router.get("/user/:userId", userAuth, getUserPages);
router.get("/link/:link", userAuth, getPageByLink);
router.get("/:id", userAuth, getPage);
router.put("/:id", userAuth, updatePage);
router.delete("/:id", userAuth, deletePage);
router.post("/:id/follow", userAuth, followPage);

export default router;