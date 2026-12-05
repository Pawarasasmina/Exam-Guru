import "dotenv/config";
import mongoose from "mongoose";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";

try {
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false, autoCreate: false });
  console.log(JSON.stringify({
    exams: await Examination.find().select("title slug status languages").lean(),
    categories: await PaperCategory.find().select("title slug examinations status").lean(),
    papers: await Paper.find().select("title status examination category publishedVersion language").lean(),
  }));
} catch (error) {
  console.error("SLAS setup failed", error.name);
  process.exitCode = 1;
} finally { await mongoose.disconnect(); }
