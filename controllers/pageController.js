import Pages from "../models/pageModel.js";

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
