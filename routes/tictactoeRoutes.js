import express from "express";
import {
  createGame,
  acceptGame,
  rejectGame,
  getGame,
  getMyGames,
  getPendingInvitations,
  finishGame,
} from "../controllers/tictactoeController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", userAuth, createGame);
router.post("/accept", userAuth, acceptGame);
router.post("/reject", userAuth, rejectGame);
router.post("/finish", userAuth, finishGame);
router.get("/my-games", userAuth, getMyGames);
router.get("/pending", userAuth, getPendingInvitations);
router.get("/:id", userAuth, getGame);

export default router;