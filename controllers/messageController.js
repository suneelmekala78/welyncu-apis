import Conversation from "../models/conversationModel.js";
import Message from "../models/messageModel.js";

export const createMessage = async (req, res) => {
  try {
    const { conversationId, sender, text } = req.body;

    if (!conversationId || !sender || !text) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide all credentials!" });
    }

    if (conversationId.length !== 24) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide valid credentials!" });
    }

    const conv = Conversation.findById(conversationId);

    if (!conv) {
      return res
        .status(404)
        .json({ status: "fail", message: "Conversation not found!" });
    }

    const newMessage = new Message(req.body);
    const savedMessage = await newMessage.save();

    return res.status(200).json({
      status: "success",
      message: "Message saved successfully",
      savedMessage,
    });
  } catch (error) {
    console.log(error);
    return res.status(504).json({ status: "fail", message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide all credentials!" });
    }

    if (conversationId.length !== 24) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide valid credentials!" });
    }

    const conv = Conversation.findById(conversationId);

    if (!conv) {
      return res
        .status(404)
        .json({ status: "fail", message: "Conversation not found!" });
    }

    const messages = await Message.find({
      conversationId: req.params.conversationId,
    });

    return res.status(200).json({
      status: "success",
      message: "Messages fetched successfully",
      messages,
    });
  } catch (error) {
    console.log(error);
    return res.status(504).json({ status: "fail", message: error.message });
  }
};
