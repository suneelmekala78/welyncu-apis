import mongoose from "mongoose";

const gameSchema = new mongoose.Schema(
  {
    gameType: {
      type: String,
      enum: ["tictactoe", "chess", "quiz", "connect4", "rps", "mathbattle"],
      required: true,
    },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
    rounds: { type: Number, default: 1 },
    betCoins: { type: Number, required: true, min: 0 },
    currentRound: { type: Number, default: 1 },
    gameState: {
      type: String,
      enum: ["inviting", "ongoing", "finished", "cancelled"],
      default: "inviting",
    },
    // Tic Tac Toe specific
    board: { type: [String], default: () => Array(9).fill("") },
    currentTurn: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    // Track scores per round
    scores: {
      type: Map,
      of: Number,
      default: {},
    },
    roundResults: [
      {
        round: Number,
        winner: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
        isDraw: { type: Boolean, default: false },
      },
    ],
    // Connect 4 specific (7 cols x 6 rows = 42 cells)
    connect4Board: { type: [[Number]], default: undefined },
    // RPS specific
    rpsRounds: [
      {
        player1Choice: { type: String },
        player2Choice: { type: String },
        winner: { type: String }, // "player1", "player2", "draw"
      },
    ],
    // Math Battle specific
    mathQuestions: [
      {
        question: String,
        answer: Number,
        playerAnswers: {
          type: Map,
          of: { answer: Number, time: Number },
        },
      },
    ],
    // Chess specific
    chessMoves: [{ type: String }], // PGN moves
    chessFen: { type: String, default: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1" },
    // Quiz specific
    quizCategory: { type: String },
    quizQuestions: [
      {
        question: String,
        options: [String],
        correctAnswer: Number,
        playerAnswers: {
          type: Map,
          of: Number,
        },
      },
    ],
    currentQuestion: { type: Number, default: 0 },
    // Game result
    winner: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    isDraw: { type: Boolean, default: false },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
  },
  { timestamps: true }
);

const Game = mongoose.model("Game", gameSchema);

export default Game;
