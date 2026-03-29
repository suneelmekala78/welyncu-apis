import Story from "../models/storyModel.js";
import Users from "../models/userModel.js";
import { uploadFile } from "../services/s3Service.js";
import { createNotification } from "./notificationController.js";

// POST /story/create - create a story (image, text, or poll)
export const createStory = async (req, res) => {
  try {
    const { userId } = req.user;
    const { text, backgroundColor, pollQuestion, pollOptions } = req.body;

    let mediaUrl = null;
    if (req.file) {
      const uploadResult = await uploadFile(req.file);
      mediaUrl = uploadResult.Location;
    }

    // Build poll if provided
    let poll = undefined;
    if (pollQuestion && pollOptions) {
      const options = JSON.parse(pollOptions);
      if (options.length >= 2 && options.length <= 6) {
        poll = {
          question: pollQuestion,
          options: options.map((opt) => ({ text: opt, votes: [] })),
        };
      }
    }

    if (!mediaUrl && !text && !poll) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide an image, text, or poll for the story" });
    }

    const story = await Story.create({
      user: userId,
      mediaUrl,
      text,
      backgroundColor: backgroundColor || "#0a66c2",
      poll,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    return res.status(201).json({
      status: "success",
      message: "Story created successfully",
      story,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error creating story" });
  }
};

// GET /story/feed - get stories from connections + own stories
export const getStoryFeed = async (req, res) => {
  try {
    const { userId } = req.user;

    const user = await Users.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    const userIds = [userId, ...user.connections];

    const stories = await Story.find({
      user: { $in: userIds },
      expiresAt: { $gt: new Date() },
    })
      .populate("user", "fullName profileUrl headline")
      .populate("likes.user", "fullName profileUrl")
      .populate("replies.user", "fullName profileUrl")
      .sort({ createdAt: -1 });

    // Group stories by user
    const grouped = {};
    stories.forEach((story) => {
      const uid = story.user._id.toString();
      if (!grouped[uid]) {
        grouped[uid] = {
          user: story.user,
          stories: [],
        };
      }
      grouped[uid].stories.push(story);
    });

    // Put own stories first
    const feed = [];
    if (grouped[userId]) {
      feed.push(grouped[userId]);
      delete grouped[userId];
    }
    feed.push(...Object.values(grouped));

    return res.status(200).json({
      status: "success",
      feed,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error fetching stories" });
  }
};

// PUT /story/view/:id - mark a story as viewed
export const viewStory = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const story = await Story.findById(id);
    if (!story) {
      return res
        .status(404)
        .json({ status: "fail", message: "Story not found" });
    }

    const alreadyViewed = story.viewers.some(
      (v) => v.user.toString() === userId
    );
    if (!alreadyViewed) {
      story.viewers.push({ user: userId });
      await story.save();
    }

    return res.status(200).json({ status: "success", message: "Story viewed" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error viewing story" });
  }
};

// PUT /story/like/:id - like/unlike a story
export const likeStory = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const story = await Story.findById(id);
    if (!story) {
      return res
        .status(404)
        .json({ status: "fail", message: "Story not found" });
    }

    const existingIdx = story.likes.findIndex(
      (l) => l.user.toString() === userId
    );

    let liked;
    if (existingIdx > -1) {
      story.likes.splice(existingIdx, 1);
      liked = false;
    } else {
      story.likes.push({ user: userId });
      liked = true;

      // Send notification to story owner
      if (story.user.toString() !== userId) {
        const sender = await Users.findById(userId).select("fullName");
        await createNotification({
          recipient: story.user,
          sender: userId,
          type: "story_like",
          message: `${sender.fullName} liked your story`,
          referenceId: story._id,
        });
      }
    }

    await story.save();

    return res.status(200).json({
      status: "success",
      liked,
      likesCount: story.likes.length,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error liking story" });
  }
};

// POST /story/reply/:id - reply to a story
export const replyStory = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res
        .status(400)
        .json({ status: "fail", message: "Reply text is required" });
    }

    const story = await Story.findById(id);
    if (!story) {
      return res
        .status(404)
        .json({ status: "fail", message: "Story not found" });
    }

    story.replies.push({ user: userId, text: text.trim() });
    await story.save();

    // Populate the new reply's user
    const updatedStory = await Story.findById(id).populate(
      "replies.user",
      "fullName profileUrl"
    );
    const newReply = updatedStory.replies[updatedStory.replies.length - 1];

    // Notify story owner
    if (story.user.toString() !== userId) {
      const sender = await Users.findById(userId).select("fullName");
      await createNotification({
        recipient: story.user,
        sender: userId,
        type: "story_reply",
        message: `${sender.fullName} replied to your story`,
        referenceId: story._id,
      });
    }

    return res.status(201).json({
      status: "success",
      reply: newReply,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error replying to story" });
  }
};

// GET /story/viewers/:id - get viewers list for own story
export const getStoryViewers = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const story = await Story.findById(id)
      .populate("viewers.user", "fullName profileUrl headline");

    if (!story) {
      return res
        .status(404)
        .json({ status: "fail", message: "Story not found" });
    }

    if (story.user.toString() !== userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Only the owner can view viewers" });
    }

    return res.status(200).json({
      status: "success",
      viewers: story.viewers,
      viewCount: story.viewers.length,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error fetching viewers" });
  }
};

// POST /story/poll-vote/:id - vote on a story poll
export const votePoll = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const { optionIndex } = req.body;

    const story = await Story.findById(id);
    if (!story || !story.poll) {
      return res
        .status(404)
        .json({ status: "fail", message: "Poll not found" });
    }

    if (optionIndex < 0 || optionIndex >= story.poll.options.length) {
      return res
        .status(400)
        .json({ status: "fail", message: "Invalid option" });
    }

    // Remove previous vote if any
    story.poll.options.forEach((opt) => {
      opt.votes = opt.votes.filter((v) => v.toString() !== userId);
    });

    story.poll.options[optionIndex].votes.push(userId);
    await story.save();

    return res.status(200).json({
      status: "success",
      poll: story.poll,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error voting on poll" });
  }
};

// DELETE /story/:id - delete own story
export const deleteStory = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const story = await Story.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!story) {
      return res
        .status(404)
        .json({ status: "fail", message: "Story not found or not yours" });
    }

    return res
      .status(200)
      .json({ status: "success", message: "Story deleted" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ status: "fail", message: "Error deleting story" });
  }
};
