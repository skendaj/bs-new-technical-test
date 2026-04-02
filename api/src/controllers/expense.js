const express = require("express");
const router = express.Router();
const passport = require("passport");
const ExpenseObject = require("../models/expense");
const ProjectObject = require("../models/project");
const ERROR_CODES = require("../utils/errorCodes");

const getProjectWithAccess = async (projectId, userId) => {
  return ProjectObject.findOne({ _id: projectId, $or: [{ userId }, { memberIds: userId }] });
};

router.post("/totals", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const projectIds = await ProjectObject.find({ $or: [{ userId }, { memberIds: userId }] }).distinct("_id");

    const results = await ExpenseObject.aggregate([
      { $match: { projectId: { $in: projectIds.map(String) } } },
      { $group: { _id: "$projectId", totalSpent: { $sum: "$amount" } } },
    ]);

    const data = {};
    for (const r of results) {
      data[r._id] = r.totalSpent;
    }

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.get("/", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const data = await ExpenseObject.find({ userId }).sort({ createdAt: -1 });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.get("/:id", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const data = await ExpenseObject.findById(req.params.id);

    if (!data) return res.status(404).send({ ok: false, code: ERROR_CODES.EXPENSE_NOT_FOUND });

    const project = await getProjectWithAccess(data.projectId, userId);
    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.put("/:id", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const expense = await ExpenseObject.findById(req.params.id);

    if (!expense) return res.status(404).send({ ok: false, code: ERROR_CODES.EXPENSE_NOT_FOUND });

    const project = await getProjectWithAccess(expense.projectId, userId);
    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    if (req.body.hasOwnProperty("title")) expense.title = req.body.title;
    if (req.body.hasOwnProperty("notes")) expense.notes = req.body.notes;
    if (req.body.hasOwnProperty("category")) expense.category = req.body.category;
    if (req.body.hasOwnProperty("status")) expense.status = req.body.status;
    if (req.body.hasOwnProperty("spentAt")) expense.spentAt = req.body.spentAt;
    if (req.body.hasOwnProperty("amount")) {
      const parsedAmount = Number(req.body.amount);
      if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
        return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_AMOUNT });
      }
      expense.amount = parsedAmount;
    }

    await expense.save();

    return res.status(200).send({ ok: true, data: expense });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.post("/search", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const userId = String(req.user._id);
    const limit = req.body.limit || 50;
    const skip = req.body.offset || 0;

    let query = {};

    if (req.body.projectId) {
      const project = await getProjectWithAccess(req.body.projectId, userId);
      if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });
      query.projectId = String(req.body.projectId);
    } else {
      const projectIds = await ProjectObject.find({ $or: [{ userId }, { memberIds: userId }] }).distinct("_id");
      query.projectId = { $in: projectIds.map(String) };
    }

    if (req.body.status) query.status = req.body.status;
    if (req.body.category) query.category = req.body.category;
    if (req.body.search) {
      const search = String(req.body.search);
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const total = await ExpenseObject.countDocuments(query);
    const data = await ExpenseObject.find(query).sort({ spentAt: -1 }).skip(skip).limit(limit);

    return res.status(200).send({ ok: true, data, total });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

router.post("/", passport.authenticate("user", { session: false, failWithError: true }), async (req, res) => {
  try {
    const { projectId, title, amount, notes, category, status, spentAt } = req.body;

    if (!projectId || !title || amount === undefined || amount === null) {
      return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_BODY });
    }

    const parsedAmount = Number(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_AMOUNT });
    }

    const userId = String(req.user._id);
    const project = await getProjectWithAccess(projectId, userId);
    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    const data = await ExpenseObject.create({
      userId,
      projectId,
      title,
      amount: parsedAmount,
      notes: notes || "",
      category: category || "other",
      status: status || "planned",
      spentAt: spentAt || Date.now(),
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
    const expense = await ExpenseObject.findById(req.params.id);

    if (!expense) return res.status(404).send({ ok: false, code: ERROR_CODES.EXPENSE_NOT_FOUND });

    const project = await getProjectWithAccess(expense.projectId, userId);
    if (!project) return res.status(404).send({ ok: false, code: ERROR_CODES.PROJECT_NOT_FOUND });

    await expense.deleteOne();

    return res.status(200).send({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR });
  }
});

module.exports = router;
