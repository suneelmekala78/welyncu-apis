import Conversation from "../models/conversationModel.js";
import Message from "../models/messageModel.js";
import { uploadFile } from "../services/s3Service.js";

export const createMessage = async (req, res) => {
  try {
    const { conversationId, sender, text } = req.body;

    if (!conversationId || !sender) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide all credentials!" });
    }

    if (conversationId.length !== 24) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide valid credentials!" });
    }

    const conv = await Conversation.findById(conversationId);

    if (!conv) {
      return res
        .status(404)
        .json({ status: "fail", message: "Conversation not found!" });
    }

    let mediaUrl = null;
    let mediaType = null;
    if (req.file) {
      const uploadResult = await uploadFile(req.file);
      mediaUrl = uploadResult.Location;
      // Determine media type from mimetype
      if (req.file.mimetype.startsWith("image/")) mediaType = "image";
      else if (req.file.mimetype.startsWith("video/")) mediaType = "video";
      else mediaType = "file";
    }

    if (!text && !mediaUrl) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide text or media!" });
    }

    const newMessage = new Message({
      conversationId,
      sender,
      text: text || "",
      mediaUrl,
      mediaType,
    });
    const savedMessage = await newMessage.save();

    return res.status(200).json({
      status: "success",
      message: "Message saved successfully",
      savedMessage,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide all credentials!" });
    }

    if (conversationId.length !== 24) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide valid credentials!" });
    }

    const conv = await Conversation.findById(conversationId);

    if (!conv) {
      return res
        .status(404)
        .json({ status: "fail", message: "Conversation not found!" });
    }

    const messages = await Message.find({
      conversationId: req.params.conversationId,
      deletedFor: { $ne: req.user.userId },
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      status: "success",
      message: "Messages fetched successfully",
      messages,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

// PUT /message/edit/:id - edit a message (only sender)
export const editMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res
        .status(400)
        .json({ status: "fail", message: "Text is required" });
    }

    const msg = await Message.findById(id);
    if (!msg) {
      return res
        .status(404)
        .json({ status: "fail", message: "Message not found" });
    }

    if (msg.sender !== userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "You can only edit your own messages" });
    }

    if (msg.isDeleted) {
      return res
        .status(400)
        .json({ status: "fail", message: "Cannot edit a deleted message" });
    }

    msg.text = text.trim();
    msg.isEdited = true;
    await msg.save();

    return res.status(200).json({
      status: "success",
      message: "Message edited",
      updatedMessage: msg,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

// DELETE /message/:id - soft delete a message (only sender)
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const msg = await Message.findById(id);
    if (!msg) {
      return res
        .status(404)
        .json({ status: "fail", message: "Message not found" });
    }

    if (msg.sender !== userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "You can only delete your own messages" });
    }

    msg.text = "";
    msg.mediaUrl = null;
    msg.mediaType = null;
    msg.isDeleted = true;
    await msg.save();

    return res.status(200).json({
      status: "success",
      message: "Message deleted",
      updatedMessage: msg,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

// DELETE /message/for-me/:id - hide message only for this user
export const deleteForMe = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const msg = await Message.findById(id);
    if (!msg) {
      return res
        .status(404)
        .json({ status: "fail", message: "Message not found" });
    }

    if (!msg.deletedFor.includes(userId)) {
      msg.deletedFor.push(userId);
      await msg.save();
    }

    return res.status(200).json({
      status: "success",
      message: "Message hidden for you",
      messageId: id,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

// PUT /message/react/:id - add/remove a reaction
export const reactToMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { emoji } = req.body;

    if (!emoji) {
      return res
        .status(400)
        .json({ status: "fail", message: "Emoji is required" });
    }

    const msg = await Message.findById(id);
    if (!msg) {
      return res
        .status(404)
        .json({ status: "fail", message: "Message not found" });
    }

    // Check if user already reacted with same emoji
    const existIdx = msg.reactions.findIndex(
      (r) => r.user === userId && r.emoji === emoji
    );

    if (existIdx > -1) {
      // Remove the reaction (toggle off)
      msg.reactions.splice(existIdx, 1);
    } else {
      // Remove any existing reaction from this user, then add new one
      msg.reactions = msg.reactions.filter((r) => r.user !== userId);
      msg.reactions.push({ user: userId, emoji });
    }

    await msg.save();

    return res.status(200).json({
      status: "success",
      message: "Reaction updated",
      updatedMessage: msg,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};
