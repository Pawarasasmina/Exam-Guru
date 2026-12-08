import mongoose from "mongoose";
import { Router } from "express";
import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { nicknameAvailability } from "../services/nicknames.js";
import { GuestSession, Attempt } from "../models/Attempt.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { Paper } from "../models/Paper.js";
import { requireAdmin, requireRole } from "../middleware/auth.js";
import { asyncRoute, HttpError } from "../utils/errors.js";
import { objectId, listInput } from "../validators/content.js";
import {
  getBuilder,
  saveBuilder,
  publishPaper,
  publicPaper,
  paperSummary,
} from "../services/paper-builder.js";
import {
  startAttempt,
  readAttempt,
  changeAttempt,
  submitAttempt,
  reviewAttempt,
} from "../services/attempts.js";
import { csvCell } from "../services/csv.js";
export function examinationRoutes(env, auth) {
  const router = Router();
  router.get(
    "/sitemap.xml",
    asyncRoute(async (_req, res) => {
      const { Examination } = await import("../models/Examination.js");
      const exams = await Examination.find({ status: "published" })
        .select("slug")
        .limit(5000)
        .lean();
      const papers = await Paper.find({ status: "published" })
        .select("_id")
        .limit(5000)
        .lean();
      const paths = [
        "/",
        "/examinations",
        "/about",
        "/privacy",
        "/terms",
        ...exams.map((exam) => `/examinations/${exam.slug}`),
      ];
      for (const paper of papers) {
        try {
          await publicPaper(String(paper._id));
          paths.push(`/papers/${paper._id}`);
        } catch (error) {
          if (error.status !== 404) throw error;
        }
      }
      const xml = paths
        .map(
          (path) =>
            `<url><loc>${new URL(path, env.FRONTEND_URL).href.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</loc></url>`,
        )
        .join("");
      res
        .type("application/xml")
        .set("Cache-Control", "public, max-age=300")
        .send(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xml}</urlset>`,
        );
    }),
  );
  const hash = (token) =>
    createHmac("sha256", env.GUEST_SESSION_SECRET).update(token).digest("hex");
  const guest = asyncRoute(async (req, _res, next) => {
    const token = req.cookies.exam_guest;
    if (!token || !/^[a-f0-9]{64}$/.test(token))
      throw new HttpError(
        401,
        "Your guest session is missing. Start again from the paper page.",
      );
    req.guest = await GuestSession.findOne({
      tokenHash: hash(token),
      expiresAt: mongoose.trusted({ $gt: new Date() }),
    });
    if (!req.guest) throw new HttpError(401, "Your guest session expired");
    next();
  });
  router.post(
    "/guest",
    rateLimit({ windowMs: 3600000, limit: 60 }),
    asyncRoute(async (req, res) => {
      let token = req.cookies.exam_guest;
      let existing =
        token && /^[a-f0-9]{64}$/.test(token)
          ? await GuestSession.findOne({
              tokenHash: hash(token),
              expiresAt: mongoose.trusted({ $gt: new Date() }),
            })
          : null;
      if (!existing) {
        token = randomBytes(32).toString("hex");
        existing = await GuestSession.create({
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + 90 * 86400000),
        });
      }
      res
        .cookie("exam_guest", token, {
          httpOnly: true,
          secure: env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/api/v1",
          expires: existing.expiresAt,
        })
        .set("Cache-Control", "no-store")
        .json({ ready: true });
    }),
  );
  const admin = [
    requireAdmin(auth),
    requireRole("super_admin", "content_manager"),
  ];
  router.get(
    "/admin/papers/:id/builder",
    ...admin,
    asyncRoute(async (req, res) => res.json(await getBuilder(req.params.id))),
  );
  router.put(
    "/admin/papers/:id/builder",
    ...admin,
    asyncRoute(async (req, res) =>
      res.json(await saveBuilder(req.params.id, req.body, req.admin._id)),
    ),
  );
  router.post(
    "/admin/papers/:id/publish",
    ...admin,
    asyncRoute(async (req, res) =>
      res.json(
        await publishPaper(req.params.id, req.body.revision, req.admin._id),
      ),
    ),
  );
  router.get(
    "/papers",
    asyncRoute(async (req, res) => {
      const { examination, category, page, limit } = listInput.parse(req.query);
      const search = z
        .string()
        .max(120)
        .parse(req.query.search || "");
      const language = z.enum(["", "en", "si"]).parse(req.query.language || "");
      if (!examination || !category)
        throw new HttpError(400, "Select an exam type and category");
      const filter = { examination, category, status: "published" };
      if (language) filter.language = language;
      if (search) {
        const literal = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
          { "title.en": new RegExp(literal, "i") },
          { "title.si": new RegExp(literal, "i") },
        ];
      }
      const papers = await Paper.find(filter)
        .select("_id")
        .sort({ updatedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      const items = [];
      for (const item of papers) {
        try {
          const { paper, version } = await publicPaper(String(item._id));
          items.push(paperSummary(paper, version));
        } catch (error) {
          if (error.status !== 404) throw error;
        }
      }
      res.json({
        items,
        page,
        pages: Math.ceil((await Paper.countDocuments(filter)) / limit),
      });
    }),
  );
  router.get(
    "/leaderboards",
    asyncRoute(async (req, res) => {
      const { page, limit } = listInput.parse(req.query);
      const records = await Paper.find({ status: "published" })
        .select("_id")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      const items = [];
      for (const record of records) {
        try {
          const { paper, version } = await publicPaper(String(record._id));
          if (
            version.snapshot.config.leaderboard &&
            version.snapshot.config.showResults
          )
            items.push(paperSummary(paper, version));
        } catch (error) {
          if (error.status !== 404) throw error;
        }
      }
      res.json({
        items,
        page,
        pages: Math.ceil(
          (await Paper.countDocuments({ status: "published" })) / limit,
        ),
      });
    }),
  );
  router.get(
    "/papers/:id",
    asyncRoute(async (req, res) => {
      const { paper, version } = await publicPaper(req.params.id);
      res.json(paperSummary(paper, version));
    }),
  );
  router.post(
    "/papers/:id/nickname-availability",
    guest,
    rateLimit({
      windowMs: 60000,
      limit: 30,
      keyGenerator: (req) => String(req.guest._id),
      standardHeaders: true,
      legacyHeaders: false,
      handler: (_req, res) =>
        res
          .status(429)
          .json({
            error: "Too many nickname checks. Please pause and try again.",
          }),
    }),
    asyncRoute(async (req, res) =>
      res
        .set("Cache-Control", "no-store")
        .json(
          await nicknameAvailability(req.params.id, req.guest._id, req.body),
        ),
    ),
  );
  router.post(
    "/papers/:id/attempts",
    guest,
    asyncRoute(async (req, res) =>
      res
        .status(201)
        .set("Cache-Control", "no-store")
        .json(await startAttempt(req.params.id, req.guest._id, req.body)),
    ),
  );
  router.use(
    "/attempts",
    (_req, res, next) => {
      res.set("Cache-Control", "no-store");
      next();
    },
    guest,
  );
  router.get(
    "/attempts/:id",
    asyncRoute(async (req, res) =>
      res.json(await readAttempt(req.params.id, req.guest._id)),
    ),
  );
  router.patch(
    "/attempts/:id",
    asyncRoute(async (req, res) =>
      res.json(await changeAttempt(req.params.id, req.guest._id, req.body)),
    ),
  );
  router.post(
    "/attempts/:id/submit",
    asyncRoute(async (req, res) =>
      res.json(await submitAttempt(req.params.id, req.guest._id)),
    ),
  );
  router.get(
    "/attempts/:id/review",
    asyncRoute(async (req, res) =>
      res.json(await reviewAttempt(req.params.id, req.guest._id)),
    ),
  );
  router.get(
    "/papers/:id/leaderboard",
    asyncRoute(async (req, res) => {
      const { version: current } = await publicPaper(req.params.id);
      const versionId = req.query.version
        ? objectId.parse(req.query.version)
        : String(current._id);
      const version = await PaperVersion.findOne({
        _id: versionId,
        paper: req.params.id,
      })
        .select("+snapshot")
        .lean();
      if (
        !version?.snapshot.config.leaderboard ||
        !version.snapshot.config.showResults
      )
        throw new HttpError(403, "Leaderboard is disabled");
      const token = req.cookies.exam_guest;
      const ownGuest =
        token && /^[a-f0-9]{64}$/.test(token)
          ? await GuestSession.findOne({
              tokenHash: hash(token),
              expiresAt: mongoose.trusted({ $gt: new Date() }),
            })
              .select("_id")
              .lean()
          : null;
      const projection = {
        _id: 0,
        rank: 1,
        nickname: { $cond: ["$hiddenNickname", "Anonymous", "$nickname"] },
        finalMarks: "$result.finalMarks",
        maximumMarks: "$result.maximumMarks",
        percentage: "$result.percentage",
        duration: "$completionDurationSeconds",
      };
      const rows = await Attempt.aggregate([
        {
          $match: {
            version: version._id,
            status: "finalized",
            consent: true,
            excluded: false,
          },
        },
        {
          $sort: {
            "result.finalMarks": -1,
            completionDurationSeconds: 1,
            submittedAt: 1,
            _id: 1,
          },
        },
        { $group: { _id: "$guest", best: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$best" } },
        {
          $setWindowFields: {
            sortBy: {
              "result.finalMarks": -1,
              completionDurationSeconds: 1,
              submittedAt: 1,
              _id: 1,
            },
            output: {
              rank: {
                $sum: 1,
                window: { documents: ["unbounded", "current"] },
              },
            },
          },
        },
        {
          $facet: {
            top: [{ $limit: 10 }, { $project: projection }],
            own: [
              { $match: ownGuest ? { guest: ownGuest._id } : { _id: null } },
              { $limit: 1 },
              { $project: projection },
            ],
          },
        },
      ]);
      res.json({
        version: versionId,
        items: rows[0]?.top || [],
        ownRank: rows[0]?.own[0]?.rank ?? null,
      });
    }),
  );
  router.get(
    "/admin/attempts",
    ...admin,
    asyncRoute(async (req, res) => {
      const { page, limit } = listInput.parse(req.query);
      const [items, total] = await Promise.all([
        Attempt.find()
          .select(
            "nickname paper version status startedAt submittedAt completionDurationSeconds result excluded hiddenNickname moderationHistory",
          )
          .populate("paper", "title")
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Attempt.countDocuments(),
      ]);
      res.json({ items, total, page, pages: Math.ceil(total / limit) });
    }),
  );
  router.get(
    "/admin/attempt-export",
    ...admin,
    asyncRoute(async (_req, res) => {
      const records = await Attempt.find()
        .select(
          "nickname paper version status result completionDurationSeconds startedAt submittedAt",
        )
        .populate("paper", "title")
        .sort({ createdAt: -1 })
        .limit(10000)
        .lean();
      const columns = [
        "Nickname",
        "Paper",
        "Version",
        "Status",
        "Marks",
        "Maximum marks",
        "Percentage",
        "Duration seconds",
        "Started UTC",
        "Submitted UTC",
      ];
      const rows = records.map((record) => [
        record.nickname,
        record.paper?.title.en || "Historical paper",
        record.version,
        record.status,
        record.result?.finalMarks,
        record.result?.maximumMarks,
        record.result?.percentage,
        record.completionDurationSeconds,
        record.startedAt?.toISOString(),
        record.submittedAt?.toISOString(),
      ]);
      res
        .type("text/csv")
        .set("Cache-Control", "no-store")
        .attachment("exam-guru-attempts.csv")
        .send(
          "\uFEFF" +
            [columns, ...rows]
              .map((row) => row.map(csvCell).join(","))
              .join("\r\n"),
        );
    }),
  );
  router.patch(
    "/admin/attempts/:id/moderation",
    requireAdmin(auth),
    requireRole("super_admin"),
    asyncRoute(async (req, res) => {
      const input = z
        .object({
          excluded: z.boolean(),
          hiddenNickname: z.boolean(),
          reason: z.string().trim().min(3).max(500),
        })
        .strict()
        .parse(req.body);
      const attempt = await Attempt.findByIdAndUpdate(
        objectId.parse(req.params.id),
        {
          $set: {
            excluded: input.excluded,
            hiddenNickname: input.hiddenNickname,
          },
          $push: {
            moderationHistory: {
              ...input,
              admin: req.admin._id,
              at: new Date(),
            },
          },
        },
        { new: true },
      ).select("_id excluded hiddenNickname");
      if (!attempt) throw new HttpError(404, "Attempt not found");
      res.json(attempt);
    }),
  );
  return router;
}
