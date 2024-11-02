import express from "express";
import {
  acceptConnectionRequest,
  addAbout,
  addBanner,
  addDetails,
  addEducation,
  addExperience,
  addProfilePic,
  addSkills,
  deleteEducation,
  deleteExperience,
  deleteSkill,
  editEducation,
  editExperience,
  followUser,
  getConnectionRequests,
  getCurrentUser,
  getUser,
  getUsers,
  rejectConnectionRequest,
  sendConnectionRequest,
  unfollowUser,
} from "../controllers/userController.js"; 
import multer from "multer";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

// Initialize multer for handling file uploads
const upload = multer({ storage: multer.memoryStorage() }); // Using memory storage 

//==== User Routes ===
router.get("/users", userAuth, getUsers);
router.get("/get-user/:id", userAuth, getUser);
router.get("/get-current-user", userAuth, getCurrentUser);

router.post("/get-user-connection-requists", userAuth, getConnectionRequests);
router.post("/add-profile-pic", userAuth, upload.single("profilePic"), addProfilePic);
router.post("/add-banner-pic", userAuth, upload.single("bannerPic"), addBanner);
router.post("/add-about", userAuth, addAbout);
router.post("/add-experience", userAuth, addExperience);
router.post("/add-education", userAuth, addEducation);
router.post("/add-skills", userAuth, addSkills);
router.post("/send-connection-requist", userAuth, sendConnectionRequest);
router.post("/accept-connection-requist", userAuth, acceptConnectionRequest);
router.post("/ignore-connection-requist", userAuth, rejectConnectionRequest);
router.post("/follow-user", userAuth, followUser);
router.post("/unfollow-user", userAuth, unfollowUser);


router.put("/edit-details", userAuth, addDetails);
router.put("/edit-experience", userAuth, editExperience);
router.put("/edit-education", userAuth, editEducation);

router.delete("/delete-experience", userAuth, deleteExperience);
router.delete("/delete-education", userAuth, deleteEducation);
router.delete("/delete-skill", userAuth, deleteSkill);

export default router;
