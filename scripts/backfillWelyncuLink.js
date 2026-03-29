// One-time script to backfill welyncuLink for pages that don't have it.
// Run: node scripts/backfillWelyncuLink.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import Pages from "../models/pageModel.js";

dotenv.config();

const MONGODB_URL = process.env.MONGODB_URL;

async function backfill() {
  await mongoose.connect(MONGODB_URL);
  console.log("Connected to MongoDB");

  const pages = await Pages.find({ $or: [{ welyncuLink: null }, { welyncuLink: { $exists: false } }] });
  console.log(`Found ${pages.length} pages without welyncuLink`);

  for (const page of pages) {
    let link = page.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    // Check for duplicates and append suffix if needed
    const existing = await Pages.findOne({ welyncuLink: link, _id: { $ne: page._id } });
    if (existing) {
      link = link + "-" + page._id.toString().slice(-4);
      console.log(`  Duplicate detected, using "${link}" instead`);
    }
    page.welyncuLink = link;
    await page.save();
    console.log(`  Updated "${page.name}" → welyncuLink: "${link}"`);
  }

  console.log("Backfill complete");
  await mongoose.disconnect();
}

backfill().catch((err) => {
  console.error(err);
  process.exit(1);
});
