import Game from "../models/tictactoeModel.js";
import Users from "../models/userModel.js";
import { createNotification } from "./notificationController.js";

// Math question generator
const generateMathQuestion = () => {
  const ops = ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  if (op === "+") {
    a = Math.floor(Math.random() * 50) + 10;
    b = Math.floor(Math.random() * 50) + 10;
    answer = a + b;
  } else if (op === "-") {
    a = Math.floor(Math.random() * 50) + 30;
    b = Math.floor(Math.random() * 30) + 1;
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * 12) + 2;
    b = Math.floor(Math.random() * 12) + 2;
    answer = a * b;
  }
  return { question: `${a} ${op} ${b} = ?`, answer, playerAnswers: {} };
};

const generateMathQuestions = (count) => {
  return Array.from({ length: count }, () => generateMathQuestion());
};

// Quiz question bank
const QUIZ_QUESTIONS = {
  general: [
    { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], correctAnswer: 2 },
    { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], correctAnswer: 1 },
    { question: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctAnswer: 3 },
    { question: "Who painted the Mona Lisa?", options: ["Van Gogh", "Picasso", "Da Vinci", "Rembrandt"], correctAnswer: 2 },
    { question: "What is the chemical symbol for Gold?", options: ["Go", "Gd", "Au", "Ag"], correctAnswer: 2 },
    { question: "Which country has the most population?", options: ["USA", "India", "China", "Indonesia"], correctAnswer: 1 },
    { question: "What year did World War II end?", options: ["1943", "1944", "1945", "1946"], correctAnswer: 2 },
    { question: "What is the smallest prime number?", options: ["0", "1", "2", "3"], correctAnswer: 2 },
    { question: "Which element has atomic number 1?", options: ["Helium", "Hydrogen", "Lithium", "Carbon"], correctAnswer: 1 },
    { question: "What is the tallest mountain in the world?", options: ["K2", "Kangchenjunga", "Everest", "Lhotse"], correctAnswer: 2 },
  ],
  tech: [
    { question: "Who created JavaScript?", options: ["Guido van Rossum", "Brendan Eich", "James Gosling", "Dennis Ritchie"], correctAnswer: 1 },
    { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"], correctAnswer: 0 },
    { question: "Which company developed React?", options: ["Google", "Apple", "Facebook", "Microsoft"], correctAnswer: 2 },
    { question: "What does CSS stand for?", options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Colorful Style Sheets"], correctAnswer: 1 },
    { question: "What does API stand for?", options: ["Application Programming Interface", "Applied Programming Integration", "Application Process Interface", "Applied Process Integration"], correctAnswer: 0 },
    { question: "Which language is used for Android development?", options: ["Swift", "Kotlin", "Ruby", "Dart"], correctAnswer: 1 },
    { question: "What is the latest version of HTTP?", options: ["HTTP/1.1", "HTTP/2", "HTTP/3", "HTTP/4"], correctAnswer: 2 },
    { question: "What does SQL stand for?", options: ["Structured Query Language", "Simple Query Language", "Standard Query Language", "Sequential Query Language"], correctAnswer: 0 },
    { question: "What is Git primarily used for?", options: ["Database management", "Version control", "Web hosting", "UI design"], correctAnswer: 1 },
    { question: "Which protocol is used for secure web browsing?", options: ["HTTP", "FTP", "HTTPS", "SSH"], correctAnswer: 2 },
  ],
  science: [
    { question: "What is the speed of light?", options: ["300,000 km/s", "150,000 km/s", "500,000 km/s", "200,000 km/s"], correctAnswer: 0 },
    { question: "What is the powerhouse of the cell?", options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi body"], correctAnswer: 2 },
    { question: "What gas do plants absorb?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correctAnswer: 2 },
    { question: "What is the hardest natural substance?", options: ["Gold", "Iron", "Diamond", "Platinum"], correctAnswer: 2 },
    { question: "How many bones does an adult human have?", options: ["186", "206", "226", "246"], correctAnswer: 1 },
    { question: "What is the boiling point of water in Celsius?", options: ["90°C", "95°C", "100°C", "110°C"], correctAnswer: 2 },
    { question: "Which planet has the most moons?", options: ["Jupiter", "Saturn", "Uranus", "Neptune"], correctAnswer: 1 },
    { question: "What is the chemical formula for water?", options: ["HO2", "H2O", "H2O2", "OH"], correctAnswer: 1 },
    { question: "What organ pumps blood in the human body?", options: ["Brain", "Liver", "Heart", "Lungs"], correctAnswer: 2 },
    { question: "What is the most abundant gas in Earth's atmosphere?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"], correctAnswer: 2 },
  ],
};

// Create a new game invitation
export const createGame = async (req, res) => {
  try {
    const { userId } = req.user;
    const { friendId, gameType, betCoins, rounds, quizCategory } = req.body;

    if (!friendId || !gameType || betCoins === undefined) {
      return res.status(400).json({ status: "fail", message: "Missing required fields" });
    }

    const validTypes = ["tictactoe", "chess", "quiz", "connect4", "rps", "mathbattle"];
    if (!validTypes.includes(gameType)) {
      return res.status(400).json({ status: "fail", message: "Invalid game type" });
    }

    const user = await Users.findById(userId);
    const friend = await Users.findById(friendId);

    if (!user || !friend) {
      return res.status(404).json({ status: "fail", message: "User not found" });
    }

    if (betCoins > 0 && (user.coins < betCoins || friend.coins < betCoins)) {
      return res.status(400).json({
        status: "fail",
        message: "Not enough coins. You or your friend don't have enough coins to bet.",
      });
    }

    // Determine rounds
    let gameRounds = rounds || 1;
    if (gameType === "chess") gameRounds = 1;
    if (gameType === "quiz" || gameType === "mathbattle") gameRounds = 1;
    if (gameType === "rps") gameRounds = rounds || 3;
    if (gameType === "connect4") gameRounds = rounds || 1;

    // Build quiz questions if quiz
    let quizQuestions = [];
    if (gameType === "quiz") {
      const category = quizCategory || "general";
      const pool = QUIZ_QUESTIONS[category] || QUIZ_QUESTIONS.general;
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      quizQuestions = shuffled.slice(0, 5).map((q) => ({
        ...q,
        playerAnswers: {},
      }));
    }

    // Build math questions
    let mathQuestions = [];
    if (gameType === "mathbattle") {
      mathQuestions = generateMathQuestions(10);
    }

    // Build Connect 4 board (6 rows x 7 cols, filled with 0)
    let connect4Board;
    if (gameType === "connect4") {
      connect4Board = Array.from({ length: 6 }, () => Array(7).fill(0));
    }

    const game = await Game.create({
      gameType,
      players: [userId, friendId],
      rounds: gameRounds,
      betCoins,
      gameState: "inviting",
      invitedBy: userId,
      currentTurn: userId,
      scores: { [userId]: 0, [friendId]: 0 },
      quizCategory: quizCategory || undefined,
      quizQuestions,
      mathQuestions,
      connect4Board,
    });

    const populatedGame = await Game.findById(game._id).populate(
      "players",
      "fullName profileUrl headline coins"
    );

    // Send notification
    await createNotification({
      recipient: friendId,
      sender: userId,
      type: "game_invite",
      message: `${user.fullName} invited you to play ${gameType}`,
      referenceId: game._id,
    });

    return res.status(201).json({
      status: "success",
      message: "Game invitation sent!",
      game: populatedGame,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error creating game" });
  }
};

// Accept game invitation
export const acceptGame = async (req, res) => {
  try {
    const { userId } = req.user;
    const { gameId } = req.body;

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ status: "fail", message: "Game not found" });
    }

    if (game.gameState !== "inviting") {
      return res.status(400).json({ status: "fail", message: "Game is not in inviting state" });
    }

    // Use toString() to compare ObjectId with string safely
    if (!game.players.some((p) => p.toString() === userId)) {
      return res.status(403).json({ status: "fail", message: "You are not part of this game" });
    }

    // Deduct coins from both players at start
    if (game.betCoins > 0) {
      const player1 = await Users.findById(game.players[0]);
      const player2 = await Users.findById(game.players[1]);

      if (!player1 || !player2) {
        return res.status(404).json({ status: "fail", message: "Player not found" });
      }

      if (player1.coins < game.betCoins || player2.coins < game.betCoins) {
        game.gameState = "cancelled";
        await game.save();
        return res.status(400).json({ status: "fail", message: "Not enough coins" });
      }

      // Use atomic updates to prevent race conditions
      await Users.findByIdAndUpdate(game.players[0], { $inc: { coins: -game.betCoins } });
      await Users.findByIdAndUpdate(game.players[1], { $inc: { coins: -game.betCoins } });
    }

    game.gameState = "ongoing";
    game.currentTurn = game.players[0]; // First player starts
    await game.save();

    const populatedGame = await Game.findById(game._id).populate(
      "players",
      "fullName profileUrl headline coins"
    );

    return res.status(200).json({
      status: "success",
      message: "Game started!",
      game: populatedGame,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error accepting game" });
  }
};

// Reject / Cancel game
export const rejectGame = async (req, res) => {
  try {
    const { gameId } = req.body;

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ status: "fail", message: "Game not found" });
    }

    game.gameState = "cancelled";
    await game.save();

    return res.status(200).json({ status: "success", message: "Game cancelled" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error rejecting game" });
  }
};

// Get a specific game
export const getGame = async (req, res) => {
  try {
    const { id } = req.params;
    const game = await Game.findById(id).populate(
      "players",
      "fullName profileUrl headline coins"
    );

    if (!game) {
      return res.status(404).json({ status: "fail", message: "Game not found" });
    }

    return res.status(200).json({ status: "success", game });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error fetching game" });
  }
};

// Get user's active/recent games
export const getMyGames = async (req, res) => {
  try {
    const { userId } = req.user;

    const games = await Game.find({
      players: userId,
    })
      .populate("players", "fullName profileUrl headline coins")
      .sort({ updatedAt: -1 })
      .limit(20);

    return res.status(200).json({ status: "success", games });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error fetching games" });
  }
};

// Get pending invitations for logged-in user
export const getPendingInvitations = async (req, res) => {
  try {
    const { userId } = req.user;

    const games = await Game.find({
      players: userId,
      invitedBy: { $ne: userId },
      gameState: "inviting",
    })
      .populate("players", "fullName profileUrl headline coins")
      .sort({ createdAt: -1 });

    return res.status(200).json({ status: "success", games });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error fetching invitations" });
  }
};

// Finish game and distribute coins
export const finishGame = async (req, res) => {
  try {
    const { userId } = req.user;
    const { gameId, winnerId, isDraw } = req.body;

    // Load game first for validation. Do not mutate state before checks.
    const existing = await Game.findById(gameId);
    if (!existing) {
      return res.status(404).json({ status: "fail", message: "Game not found" });
    }

    // Verify caller is a participant
    if (!existing.players.some((p) => p.toString() === userId)) {
      return res.status(403).json({ status: "fail", message: "You are not part of this game" });
    }

    // Validate winner payload
    if (!isDraw && !winnerId) {
      return res.status(400).json({ status: "fail", message: "winnerId is required when game is not draw" });
    }
    if (winnerId && !existing.players.some((p) => p.toString() === winnerId)) {
      return res.status(400).json({ status: "fail", message: "Invalid winner" });
    }

    // Atomically claim the game as finished to prevent double-finish race condition
    const game = await Game.findOneAndUpdate(
      { _id: gameId, gameState: "ongoing" },
      {
        gameState: "finished",
        isDraw: !!isDraw,
        winner: isDraw ? undefined : winnerId,
      },
      { new: true }
    );

    if (!game) {
      // Game already finished by the other player — return final state
      if (existing.gameState === "finished") {
        const populatedGame = await Game.findById(gameId).populate(
          "players",
          "fullName profileUrl headline coins"
        );
        return res.status(200).json({
          status: "success",
          message: "Game already finished",
          game: populatedGame,
        });
      }
      return res.status(400).json({ status: "fail", message: "Game is not in ongoing state" });
    }

    if (game.isDraw) {
      // Refund coins to both players using atomic updates
      if (game.betCoins > 0) {
        await Users.findByIdAndUpdate(game.players[0], { $inc: { coins: game.betCoins } });
        await Users.findByIdAndUpdate(game.players[1], { $inc: { coins: game.betCoins } });
      }
    } else if (game.winner && game.betCoins > 0) {
      // Winner gets the pot (both players' bets) using atomic update
      await Users.findByIdAndUpdate(game.winner, { $inc: { coins: game.betCoins * 2 } });
    }

    const populatedGame = await Game.findById(game._id).populate(
      "players",
      "fullName profileUrl headline coins"
    );

    return res.status(200).json({
      status: "success",
      message: game.isDraw ? "Game ended in a draw!" : "Game finished!",
      game: populatedGame,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: "fail", message: "Error finishing game" });
  }
};

// Keep old exports as aliases for backwards compatibility
export const inviteFriend = createGame;
export const acceptInvitation = acceptGame;
