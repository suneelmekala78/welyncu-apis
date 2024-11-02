import express from "express";
import { acceptInvitation, finishGame, inviteFriend } from "../controllers/tictactoeController.js";

const router = express.Router();

router.post("/invite-friend", inviteFriend);
router.post("/accept-invitation", acceptInvitation);
router.post("/finish-game", finishGame);

export default router; 