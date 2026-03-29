import express from "express";
import multer from "multer";
import {
  createStartup,
  getStartups,
  getStartup,
  getMyStartups,
  updateStartup,
  deleteStartup,
  upvoteStartup,
  commentOnStartup,
  followStartup,
  addTeamMember,
  removeTeamMember,
} from "../controllers/startupController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const uploadFields = upload.fields([
  { name: "logo", maxCount: 1 },
  { name: "banner", maxCount: 1 },
]);

router.post("/create", userAuth, uploadFields, createStartup);
router.get("/", userAuth, getStartups);
router.get("/my-startups", userAuth, getMyStartups);
router.get("/:id", userAuth, getStartup);
router.put("/:id", userAuth, uploadFields, updateStartup);
router.delete("/:id", userAuth, deleteStartup);
router.post("/:id/upvote", userAuth, upvoteStartup);
router.post("/:id/comment", userAuth, commentOnStartup);
router.post("/:id/follow", userAuth, followStartup);
router.post("/:id/team/add", userAuth, addTeamMember);
router.post("/:id/team/remove", userAuth, removeTeamMember);

export default router;
