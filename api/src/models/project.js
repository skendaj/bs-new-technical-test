const mongoose = require("mongoose");

const MODELNAME = "project";

const Schema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "", trim: true },
  budget: { type: Number, required: true },
  icon: { type: String, default: "FolderKanban" },
  memberIds: { type: [String], default: [] },

  createdAt: { type: Date, default: Date.now },
});

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;
