import Posts from "../models/postModel.js";
import Users from "../models/userModel.js";
import { uploadFile } from "../services/s3Service.js";

export const createPost = async (req, res, next) => {
  try {
    const { caption, style } = req.body;
    const { userId } = req.user;

    if (!caption) {
      return res
        .status(404)
        .send({ status: "fail", message: "Write something..!" });
    }
    // Initialize an array to hold media details
    const mediaFiles = [];

    // Handle each uploaded file
    for (const file of req.files) {
      const uploadResult = await uploadFile(file); // Upload file to S3
      const mediaType = file.mimetype.startsWith("image")
        ? "image"
        : file.mimetype.startsWith("video")
        ? "video"
        : file.mimetype.startsWith("audio")
        ? "audio"
        : "document"; // Default type for unsupported file types

      mediaFiles.push({
        url: uploadResult.Location, // Get the URL from upload result
        mediaType,
      });
    }

    const postUser = await Users.findOne({ _id: userId });
    if (!postUser) {
      return res
        .status(404)
        .send({ status: "fail", message: "User not found!" });
    }

    // Create the post
    const newPost = new Posts({
      user: userId,
      caption,
      style,
      media: mediaFiles,
    });

    const savedPost = await newPost.save();

    res.status(200).json({
      status: "success",
      message: "Post uploaded successfully",
      data: savedPost,
    });
  } catch (error) {
    console.log("Error creating post:", error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const allPosts = await Posts.find()
      .populate({
        path: "user",
        select: "_id fullName profileUrl", // Select only the necessary fields
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: "success",
      message: "Posts fetched successfully",
      data: allPosts,
    });
  } catch (error) {
    console.log(error);
    res.status(404).json({ status: "fail", message: error.message });
  }
};

export const getPost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Posts.findById(id).populate({
      path: "user",
      select: "fullName profileUrl headline",
    });

    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    res.status(200).json({
      status: "success",
      data: post,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const editPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { caption } = req.body;
    const userId = req.user.userId;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }
    if (post.user.toString() !== userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    post.caption = caption !== undefined ? caption : post.caption;
    await post.save();

    const updated = await Posts.findById(id).populate({
      path: "user",
      select: "fullName profileUrl headline",
    });

    res.status(200).json({
      status: "success",
      message: "Post updated",
      data: updated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }
    if (post.user.toString() !== userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    await Posts.findByIdAndDelete(id);

    res.status(200).json({
      status: "success",
      message: "Deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getUserPosts = async (req, res, next) => {
  try {
    const { id } = req.params;

    const posts = await Posts.find({ user: id })
      .populate({
        path: "user",
        select: "fullName profileUrl headline",
      })
      .sort({ _id: -1 });

    res.status(200).json({
      status: "success",
      data: posts,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const likePost = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    const alreadyLiked = post.likes.some((lid) => lid.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((lid) => lid.toString() !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.status(200).json({
      status: "success",
      data: post,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const commentPost = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ status: "fail", message: "Comment text is required" });
    }

    const user = await Users.findById(userId).select("fullName profileUrl");
    if (!user) {
      return res.status(404).json({ status: "fail", message: "User not found" });
    }

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    post.comments.push({
      user: { _id: userId, fullName: user.fullName, profileUrl: user.profileUrl },
      text,
    });

    await post.save();

    res.status(201).json({
      status: "success",
      data: post,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const editComment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id, commentId } = req.params;
    const { text } = req.body;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ status: "fail", message: "Comment not found" });
    }
    if (comment.user._id.toString() !== userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    comment.text = text;
    await post.save();

    res.status(200).json({ status: "success", data: post });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id, commentId } = req.params;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ status: "fail", message: "Comment not found" });
    }
    // Allow comment owner or post owner to delete
    if (comment.user._id.toString() !== userId && post.user.toString() !== userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    post.comments.pull(commentId);
    await post.save();

    res.status(200).json({ status: "success", message: "Comment deleted", data: post });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const reportPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    // In a production app, store reports in a separate collection.
    // For now, acknowledge the report.
    res.status(200).json({ status: "success", message: "Post reported. We will review it." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const reportComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    const post = await Posts.findById(id);
    if (!post) {
      return res.status(404).json({ status: "fail", message: "Post not found" });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ status: "fail", message: "Comment not found" });
    }

    res.status(200).json({ status: "success", message: "Comment reported. We will review it." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updatePostUser = async (req, res) => {
  try {
    const { postId, userId } = req.body;

    if (!postId || !userId) {
      return res
        .status(400)
        .json({ message: "postId and userId are required" });
    }

    const post = await Posts.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.user = userId;
    await post.save();

    res
      .status(200)
      .json({ message: "User ID added to post successfully", post });
  } catch (error) {
    console.error("Error updating post user id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createPoll = async (req, res) => {
  try {
    const { question, options, caption, duration } = req.body;
    const { userId } = req.user;

    if (!question || !options || options.length < 2) {
      return res
        .status(400)
        .json({ status: "fail", message: "Question and at least 2 options are required!" });
    }

    const expiresAt = duration
      ? new Date(Date.now() + duration * 60 * 60 * 1000)
      : new Date(Date.now() + 24 * 60 * 60 * 1000);

    const newPost = new Posts({
      user: userId,
      postType: "poll",
      caption: caption || "",
      poll: {
        question,
        options: options.map((text) => ({ text, votes: [] })),
        expiresAt,
      },
    });

    const savedPost = await newPost.save();
    const populated = await Posts.findById(savedPost._id).populate({
      path: "user",
      select: "_id fullName profileUrl headline",
    });

    res.status(200).json({
      status: "success",
      message: "Poll created successfully",
      data: populated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const votePoll = async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const userId = req.user.userId;
    const post = await Posts.findById(req.params.id);

    if (!post || post.postType !== "poll") {
      return res.status(404).json({ status: "fail", message: "Poll not found" });
    }

    if (post.poll.expiresAt && new Date() > post.poll.expiresAt) {
      return res.status(400).json({ status: "fail", message: "Poll has expired" });
    }

    // Remove any previous vote by this user
    post.poll.options.forEach((opt) => {
      opt.votes = opt.votes.filter((v) => v.toString() !== userId);
    });

    // Add vote to selected option
    if (optionIndex >= 0 && optionIndex < post.poll.options.length) {
      post.poll.options[optionIndex].votes.push(userId);
    }

    await post.save();

    res.status(200).json({
      status: "success",
      data: post,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
