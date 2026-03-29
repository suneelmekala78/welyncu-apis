import Conversation from "../models/conversationModel.js";

export const createConversation = async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;

    if (!senderId || !receiverId) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide credential!" });
    }

    if (senderId.length !== 24 || receiverId.length !== 24) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide valid credential!" });
    }

    const existingConversation = await Conversation.findOne({
      members: { $all: [senderId, receiverId] },
    });

    if (existingConversation) {
      return res.status(200).json({
        status: "success",
        message: "Conversation already exists",
        savedConversation: existingConversation,
      });
    }

    const newConversation = new Conversation({
      members: [senderId, receiverId],
    });

    const savedConversation = await newConversation.save();

    return res.status(200).json({
      status: "success",
      message: "Conversation saved successfully",
      savedConversation,
    });
  } catch (error) {
    console.log(error);
    return res.status(504).json({ status: "fail", message: error.message });
  }
};

export const userConversation = async (req, res) => {
  try {
    if (!req.params.userId) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide user id!" });
    }

    const conversation = await Conversation.find({
      members: { $in: [req.params.userId] },
    });

    return res.status(200).json({
      status: "success",
      message: "Fetched user conversation successfully",
      conversation,
    });
  } catch (error) {
    console.log(error);
    return res.status(504).json({ status: "fail", message: error.message });
  }
};
