import mongoose from "mongoose";

const tictactoeSchema = new mongoose.Schema(
  {
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    rounds: { type: Number, required: true },
    betCoins: { type: Number, required: true },
    currentRound: { type: Number, default: 1 },
    gameState: { type: String, default: "inviting" }, // inviting, ongoing, finished
    moves: [{ type: Array }], // Board moves for each round
    roundWinners: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Track round winners
    winner: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Final game winner
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const TicTacToe = mongoose.model("TicTacToe", tictactoeSchema);

export default TicTacToe;
