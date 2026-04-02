const mongoose = require("mongoose");

const MODELNAME = "expense";

const Schema = new mongoose.Schema({
  userId: { type: String, required: true },
  projectId: { type: String, required: true },
  title: { type: String, required: true, trim: true },
  notes: { type: String, default: "", trim: true },
  amount: { type: Number, required: true },
  category: { type: String, default: "other", trim: true },
  status: { type: String, default: "planned", trim: true },
  spentAt: { type: Date, default: Date.now },

  createdAt: { type: Date, default: Date.now },
});

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;
