const express = require("express");
const router = express.Router();
const passport = require("passport");
const ProjectObject = require("../models/project");
const ExpenseObject = require("../models/expense");
const ERROR_CODES = require("../utils/errorCodes");

router.get("/", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const data = await ProjectObject.find({ $or: [{ userId }, { memberIds: userId }] }).sort({ createdAt: -1 });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.get("/:id", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const data = await ProjectObject.findOne({ _id: req.params.id, $or: [{ userId }, { memberIds: userId }] });

    if (!data) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.put("/:id", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const project = await ProjectObject.findOne({ _id: req.params.id, userId });

    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    if (req.body.hasOwnProperty("name")) project.name = req.body.name;
    if (req.body.hasOwnProperty("description")) project.description = req.body.description;
    if (req.body.hasOwnProperty("budget")) project.budget = req.body.budget;
    if (req.body.hasOwnProperty("icon")) project.icon = req.body.icon;
    if (req.body.hasOwnProperty("memberIds") && Array.isArray(req.body.memberIds)) {
      const nextMemberIds = [];
      for (const memberId of req.body.memberIds) {
        const value = String(memberId);
        if (!value || value === userId) continue;
        if (nextMemberIds.includes(value)) continue;
        nextMemberIds.push(value);
      }
      project.memberIds = nextMemberIds;
    }

    await project.save();

    return res.status(200).send({ ok: true, data: project });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.post("/search", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const limit = req.body.limit || 20;
    const skip = req.body.offset || 0;

    let query = { $or: [{ userId }, { memberIds: userId }] };

    if (req.body.search) {
      const search = String(req.body.search);
      query = {
        ...query,
        $and: [{
          $or: [
            { name: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
          ],
        }],
      };
    }

    const total = await ProjectObject.countDocuments(query);
    const data = await ProjectObject.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    return res.status(200).send({ ok: true, data, total });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.post("/", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const { name, budget, description } = req.body;

    if (!name || budget === undefined || budget === null) {
      return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_BODY });
    }

    const parsedBudget = Number(budget);
    if (Number.isNaN(parsedBudget) || parsedBudget < 0) {
      return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_BUDGET });
    }

    const userId = String(req.user._id);
    const data = await ProjectObject.create({
      userId,
      name,
      description: description || "",
      budget: parsedBudget,
      icon: req.body.icon || "FolderKanban",
      memberIds: [],
    });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.delete("/:id", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const project = await ProjectObject.findOne({ _id: req.params.id, userId });

    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    await ExpenseObject.deleteMany({ projectId: String(project._id) });
    await project.deleteOne();

    return res.status(200).send({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

module.exports = router;
