import Pages from "../models/pageModel.js";
import mongoose from "mongoose";

export const createPage = async (req, res) => {
  const {
    name,
    headline,
    welyncuLink,
    industry,
    size,
    type,
    headquarters,
    websiteLink,
  } = req.body;

  try {
    if (
      !name ||
      !headline ||
      !welyncuLink ||
      !industry ||
      !size ||
      !type ||
      !headquarters
    ) {
      return res
        .status(404)
        .json({ status: "fail", message: "Provide all fields!" });
    }

    const page = await Pages.create({
      name,
      creator: req.user.userId,
      headline,
      welyncuLink,
      industry,
      size,
      type,
      headquarters,
      websiteLink,
    });

    await page.save();
    return res.status(200).json({
      status: "success",
      message: "Page created successfully",
      link: welyncuLink,
    });
  } catch (error) {
    console.log(error);
    return res.status(504).json({ status: "fail", message: error.message });
  }
};

export const getMyPages = async (req, res) => {
  try {
    const pages = await Pages.find({ creator: req.user.userId })
      .populate("creator", "fullName profileUrl headline")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", pages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getFollowingPages = async (req, res) => {
  try {
    const pages = await Pages.find({ followers: req.user.userId })
      .populate("creator", "fullName profileUrl headline")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", pages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getUserPages = async (req, res) => {
  try {
    const pages = await Pages.find({ creator: req.params.userId })
      .populate("creator", "fullName profileUrl headline")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", pages });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getPage = async (req, res) => {
  try {
    const identifier = (req.params.id || "").trim();
    const isObjectId = mongoose.Types.ObjectId.isValid(identifier) && /^[a-fA-F0-9]{24}$/.test(identifier);

    let page = null;

    if (isObjectId) {
      page = await Pages.findById(identifier)
        .populate("creator", "fullName profileUrl headline")
        .populate("followers", "fullName profileUrl headline");
    }

    if (!page) {
      page = await Pages.findOne({ welyncuLink: identifier.toLowerCase() })
        .populate("creator", "fullName profileUrl headline")
        .populate("followers", "fullName profileUrl headline");
    }

    if (!page) {
      return res.status(404).json({ status: "fail", message: "Page not found" });
    }

    res.status(200).json({ status: "success", page });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getPageByLink = async (req, res) => {
  try {
    const page = await Pages.findOne({ welyncuLink: (req.params.link || "").toLowerCase() })
      .populate("creator", "fullName profileUrl headline")
      .populate("followers", "fullName profileUrl headline");

    if (!page) {
      return res.status(404).json({ status: "fail", message: "Page not found" });
    }

    res.status(200).json({ status: "success", page });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updatePage = async (req, res) => {
  try {
    const page = await Pages.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ status: "fail", message: "Page not found" });
    }
    if (page.creator.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    const updated = await Pages.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ status: "success", message: "Page updated", page: updated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deletePage = async (req, res) => {
  try {
    const page = await Pages.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ status: "fail", message: "Page not found" });
    }
    if (page.creator.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    await Pages.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Page deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const followPage = async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = await Pages.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ status: "fail", message: "Page not found" });
    }

    const alreadyFollowing = page.followers.some((f) => f.toString() === userId);
    if (alreadyFollowing) {
      page.followers = page.followers.filter((f) => f.toString() !== userId);
    } else {
      page.followers.push(userId);
    }
    await page.save();

    res.status(200).json({ status: "success", message: alreadyFollowing ? "Unfollowed" : "Followed" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
