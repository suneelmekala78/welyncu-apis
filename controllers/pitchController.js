import Pitches from "../models/pitchModel.js";
import { uploadFile } from "../services/s3Service.js";

export const createPitch = async (req, res) => {
  try {
    const { title, description, pitchType, tags } = req.body;
    const userId = req.user.userId;

    if (!title) {
      return res.status(400).json({ status: "fail", message: "Title is required!" });
    }
    if (!req.file) {
      return res.status(400).json({ status: "fail", message: "Video file is required!" });
    }

    const uploadResult = await uploadFile(req.file);

    const pitch = await Pitches.create({
      user: userId,
      title,
      description: description || "",
      videoUrl: uploadResult.Location,
      pitchType: pitchType || "general",
      tags: tags ? JSON.parse(tags) : [],
    });

    const populated = await Pitches.findById(pitch._id).populate(
      "user",
      "fullName profileUrl headline"
    );

    res.status(200).json({
      status: "success",
      message: "Pitch uploaded successfully",
      pitch: populated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getPitches = async (req, res) => {
  try {
    const { search, pitchType, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (pitchType) filter.pitchType = pitchType;

    let sortOption = { createdAt: -1 };
    if (sort === "popular") sortOption = { likes: -1 };
    if (sort === "views") sortOption = { views: -1 };

    const pitches = await Pitches.find(filter)
      .populate("user", "fullName profileUrl headline")
      .sort(sortOption);

    res.status(200).json({ status: "success", pitches });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getPitch = async (req, res) => {
  try {
    const pitch = await Pitches.findById(req.params.id)
      .populate("user", "fullName profileUrl headline")
      .populate("comments.user", "fullName profileUrl headline");

    if (!pitch) {
      return res.status(404).json({ status: "fail", message: "Pitch not found" });
    }

    // Record view
    const userId = req.user.userId;
    if (!pitch.views.some((v) => v.toString() === userId)) {
      pitch.views.push(userId);
      await pitch.save();
    }

    res.status(200).json({ status: "success", pitch });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMyPitches = async (req, res) => {
  try {
    const pitches = await Pitches.find({ user: req.user.userId })
      .populate("user", "fullName profileUrl headline")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", pitches });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deletePitch = async (req, res) => {
  try {
    const pitch = await Pitches.findById(req.params.id);
    if (!pitch) {
      return res.status(404).json({ status: "fail", message: "Pitch not found" });
    }
    if (pitch.user.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    await Pitches.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Pitch deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const likePitch = async (req, res) => {
  try {
    const userId = req.user.userId;
    const pitch = await Pitches.findById(req.params.id);
    if (!pitch) {
      return res.status(404).json({ status: "fail", message: "Pitch not found" });
    }

    const already = pitch.likes.some((l) => l.toString() === userId);
    if (already) {
      pitch.likes = pitch.likes.filter((l) => l.toString() !== userId);
    } else {
      pitch.likes.push(userId);
    }
    await pitch.save();

    res.status(200).json({
      status: "success",
      message: already ? "Unliked" : "Liked",
      likes: pitch.likes.length,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const commentOnPitch = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ status: "fail", message: "Comment text is required" });
    }

    const pitch = await Pitches.findById(req.params.id);
    if (!pitch) {
      return res.status(404).json({ status: "fail", message: "Pitch not found" });
    }

    pitch.comments.push({ user: req.user.userId, text });
    await pitch.save();

    const populated = await Pitches.findById(req.params.id).populate(
      "comments.user",
      "fullName profileUrl headline"
    );

    res.status(200).json({
      status: "success",
      comments: populated.comments,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
