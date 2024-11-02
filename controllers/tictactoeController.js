import TicTacToe from "../models/tictactoeModel.js";
import Users from "../models/userModel.js";

export const inviteFriend = async (req, res) => {
  try {
    const { userId, friendId, betCoins, rounds } = req.body;

    const user = await Users.findById(userId);
    const friend = await Users.findById(friendId);

    // Ensure both players have enough coins to bet
    if (user.coins < betCoins || friend.coins < betCoins) {
      return res.status(400).send("Not enough coins for one or both players.");
    }

    const game = new TicTacToe({
      players: [user?._id, friendId],
      rounds,
      betCoins,
      gameState: "inviting",
    });
    await game.save();

    return res
      .status(200)
      .json({ message: "Invitation sent!", gameId: game._id });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error. Try again later." });
  }
};

export const acceptInvitation = async (req, res) => {
  try {
    const { gameId } = req.body;
    const game = await TicTacToe.findById(gameId);

    if (!game) {
      return res.status(404).json({ message: "Game not found." });
    }

    game.gameState = "ongoing";
    await game.save();

    res.json({ message: "Game started!", game });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error." });
  }
};

export const finishGame = async (req, res) => {
  try {
    const { gameId, winnerId, loserId } = req.body;

    const game = await TicTacToe.findById(gameId);
    const winner = await Users.findById(winnerId);
    const loser = await Users.findById(loserId);

    // Deduct coins from the loser and add to the winner
    loser.coins -= game.betCoins;
    winner.coins += game.betCoins;

    game.gameState = "finished";
    game.winner = winner._id;
    await game.save();
    await loser.save();
    await winner.save();

    res.json({ message: "Game finished!", game });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error." });
  }
};
