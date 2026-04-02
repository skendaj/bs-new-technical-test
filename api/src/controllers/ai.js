const express = require("express");
const passport = require("passport");
const router = express.Router();
const ERROR_CODES = require("../utils/errorCodes");
const openrouter = require("../services/openrouter");

const CATEGORY_SET = new Set(["marketing", "technology", "hr", "operations", "travel", "software", "other"]);
const STATUS_SET = new Set(["planned", "in-progress", "done"]);

const generateLocalTitle = (description = "") => {
  const cleaned = description
    .replace(/^(paid for|paying for|purchased?|bought|spending on|spent on|cost for|fee for|invoice for|subscription for|bill for)\s+/i, "")
    .replace(/^\s+/, "")
    .split(/[.,!?;\n]/)[0]
    .trim()
  if (!cleaned) return description.slice(0, 60)
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1, 60)
}

const inferLocalPrefill = (description = "") => {
  const text = String(description).toLowerCase()
  const category = (() => {
    if (text.includes("facebook") || text.includes("google ads") || text.includes("campaign") || text.includes(" ad ") || text.includes("marketing")) return "marketing"
    if (text.includes("jira") || text.includes("github") || text.includes("gitlab") || text.includes("laptop") || text.includes("hosting") || text.includes("cloud") || text.includes("saas") || text.includes("server") || text.includes("app") || text.includes("tool") || text.includes("aws") || text.includes("figma") || text.includes("notion") || text.includes("slack")) return "software"
    if (text.includes("salary") || text.includes("recruit") || text.includes("benefit") || text.includes("hire")) return "hr"
    if (text.includes("trip") || text.includes("flight") || text.includes("hotel") || text.includes("travel")) return "travel"
    if (text.includes("office") || text.includes("rent") || text.includes("utility") || text.includes("supply")) return "operations"
    if (text.includes("software") || text.includes("license") || text.includes("subscription") || text.includes("plugin")) return "software"
    if (text.includes("technology") || text.includes("hardware") || text.includes("device")) return "technology"
    return "other"
  })()
  const amountMatch = /\$?\s*(\d[\d,]*(?:\.\d{1,2})?)/.exec(description)
  const amount = amountMatch ? Number.parseFloat(amountMatch[1].replace(",", "")) : ""
  const title = generateLocalTitle(description)
  return { title, amount, category, status: "planned", notes: description }
}

const inferLocalCategory = (text = "") => {
  const value = String(text).toLowerCase();

  if (value.includes("facebook") || value.includes("google ads") || value.includes("campaign")) return "marketing";
  if (value.includes("laptop") || value.includes("hosting") || value.includes("cloud") || value.includes("saas")) {
    return "technology";
  }
  if (value.includes("salary") || value.includes("recruit") || value.includes("benefit")) return "hr";
  if (value.includes("trip") || value.includes("flight") || value.includes("hotel")) return "travel";
  if (value.includes("office") || value.includes("rent") || value.includes("utility")) return "operations";

  return "other";
};

router.post(
  "/expense_category_suggestion",
  passport.authenticate("user", { session: false, failWithError: true }),
  async (req, res) => {
    try {
      const { title, notes } = req.body;
      const text = `${title || ""} ${notes || ""}`.trim();

      if (!text) return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_BODY });

      if (!openrouter.isAvailable) {
        const category = inferLocalCategory(text);
        return res.status(200).send({ ok: true, data: { category, source: "local" } });
      }

      const completionResponse = await openrouter.post({
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You classify expenses into one category from this list only: marketing, technology, hr, operations, travel, software, other. Reply with one lowercase word only.",
            },
            {
              role: "user",
              content: text,
            },
          ],
          temperature: 0,
        });

      if (!completionResponse.ok) {
        const category = inferLocalCategory(text);
        return res.status(200).send({ ok: true, data: { category, source: "fallback" } });
      }

      const payload = await completionResponse.json();
      const modelCategory = payload?.choices?.[0]?.message?.content?.trim()?.toLowerCase();

      if (!modelCategory || !CATEGORY_SET.has(modelCategory)) {
        const category = inferLocalCategory(text);
        return res.status(200).send({ ok: true, data: { category, source: "fallback" } });
      }

      return res.status(200).send({ ok: true, data: { category: modelCategory, source: "ai" } });
    } catch (error) {
      console.error(error);
      const category = inferLocalCategory(`${req.body.title || ""} ${req.body.notes || ""}`.trim());
      return res.status(200).send({ ok: true, data: { category, source: "fallback" } });
    }
  }
);

router.post(
  "/expense_prefill",
  passport.authenticate("user", { session: false, failWithError: true }),
  async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) return res.status(400).send({ ok: false, code: ERROR_CODES.INVALID_BODY });

      if (!openrouter.isAvailable) {
        return res.status(200).send({ ok: true, data: { ...inferLocalPrefill(description), source: "local" } });
      }

      const completionResponse = await openrouter.post({
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are an expense form filler. Given a natural language description, extract expense details and return a JSON object with these fields:
- title: short expense title (string, max 60 chars)
- amount: numeric amount if mentioned, otherwise null
- category: one of [marketing, technology, hr, operations, travel, software, other]
- status: one of [planned, in-progress, done] — default to "planned" unless description implies otherwise
- notes: a cleaned up version of the description as a note

Reply ONLY with valid JSON, no markdown, no explanation.`,
            },
            { role: "user", content: description },
          ],
          temperature: 0.2,
        });

      if (!completionResponse.ok) {
        return res.status(200).send({ ok: true, data: { ...inferLocalPrefill(description), source: "fallback" } });
      }

      const payload = await completionResponse.json();
      const raw = payload?.choices?.[0]?.message?.content?.trim() || "";

      try {
        const parsed = JSON.parse(raw);
        const amount = parsed.amount == null ? "" : Number(parsed.amount);
        const category = CATEGORY_SET.has(parsed.category) ? parsed.category : "other";
        const result = {
          title: typeof parsed.title === "string" ? parsed.title.slice(0, 60) : "",
          amount,
          category,
          status: STATUS_SET.has(parsed.status) ? parsed.status : "planned",
          notes: typeof parsed.notes === "string" ? parsed.notes : description,
        };
        return res.status(200).send({ ok: true, data: { ...result, source: "ai" } });
      } catch (parseError) {
        console.error("AI response parse error:", parseError);
        return res.status(200).send({ ok: true, data: { ...inferLocalPrefill(description), source: "fallback" } });
      }
    } catch (error) {
      console.error(error);
      return res.status(200).send({ ok: true, data: { ...inferLocalPrefill(req.body.description || ""), source: "fallback" } });
    }
  }
);

module.exports = router;
