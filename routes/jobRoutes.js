import express from "express";
import {
  createJob, getJobs, getJob, getMyJobs, deleteJob,
  applyToJob, getJobApplications, updateApplicationStatus,
} from "../controllers/jobController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", userAuth, createJob);
router.get("/", userAuth, getJobs);
router.get("/my-jobs", userAuth, getMyJobs);
router.get("/:id", userAuth, getJob);
router.delete("/:id", userAuth, deleteJob);
router.post("/:id/apply", userAuth, applyToJob);
router.get("/:id/applications", userAuth, getJobApplications);
router.put("/:id/applications/:appId", userAuth, updateApplicationStatus);

export default router;
