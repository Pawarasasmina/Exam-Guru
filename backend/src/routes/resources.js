import { Router } from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { z } from "zod";
import {
  BankQuestion,
  MediaAsset,
  AuditLog,
  PlatformSetting,
} from "../models/Resources.js";
import { Admin } from "../models/Admin.js";
import { Paper } from "../models/Paper.js";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Attempt } from "../models/Attempt.js";
import { requireAdmin, requireRole } from "../middleware/auth.js";
import { asyncRoute, HttpError } from "../utils/errors.js";
import { objectId, listInput } from "../validators/content.js";
import { questionInput } from "../validators/examination.js";
export function validImage(buffer, mime) {
  return (
    (mime === "image/png" &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
    (mime === "image/jpeg" &&
      buffer.length > 3 &&
      buffer[0] === 255 &&
      buffer[1] === 216 &&
      buffer[2] === 255) ||
    (mime === "image/webp" &&
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP")
  );
}
const bankInput = z
  .object({
    question: questionInput,
    language: z.enum(["en", "si"]).default("en"),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    status: z.enum(["draft", "archived"]).default("draft"),
  })
  .strict();
const settingsInput = z
  .object({
    contactEmail: z.union([z.literal(""), z.email()]).default(""),
    about: z.string().max(20000).default(""),
    privacy: z.string().max(20000).default(""),
    terms: z.string().max(20000).default(""),
  })
  .strict();
export function resourceRoutes(auth) {
  const router = Router();
  const admin = requireAdmin(auth);
  const content = requireRole("super_admin", "content_manager");
  const superAdmin = requireRole("super_admin");
  router.get(
    "/settings",
    asyncRoute(async (_req, res) => {
      const record = await PlatformSetting.findOne({ key: "platform" }).lean();
      res.json(settingsInput.parse(record?.value || {}));
    }),
  );
  router.get(
    "/admin/settings",
    admin,
    superAdmin,
    asyncRoute(async (_req, res) => {
      const record = await PlatformSetting.findOne({ key: "platform" }).lean();
      res.json({
        value: settingsInput.parse(record?.value || {}),
        revision: record?.revision || 0,
      });
    }),
  );
  router.put(
    "/admin/settings",
    admin,
    superAdmin,
    asyncRoute(async (req, res) => {
      const data = z
        .object({ value: settingsInput, revision: z.number().int().min(0) })
        .strict()
        .parse(req.body);
      await PlatformSetting.updateOne(
        { key: "platform" },
        { $setOnInsert: { value: {}, revision: 0 } },
        { upsert: true },
      );
      const record = await PlatformSetting.findOneAndUpdate(
        { key: "platform", revision: data.revision },
        { $set: { value: data.value }, $inc: { revision: 1 } },
        { new: true },
      );
      if (!record)
        throw new HttpError(409, "Settings changed. Reload before saving.");
      res.json({ value: record.value, revision: record.revision });
    }),
  );
  router.get(
    "/admin/question-bank",
    admin,
    asyncRoute(async (req, res) => {
      const { page, limit, search, status } = listInput.parse(req.query);
      const filter = { ...(status ? { status } : { status: "draft" }) };
      if (search)
        filter["question.text"] = new RegExp(
          search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i",
        );
      if (req.query.language)
        filter.language = z.enum(["en", "si"]).parse(req.query.language);
      const [items, total] = await Promise.all([
        BankQuestion.find(filter)
          .sort({ createdAt: -1, _id: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        BankQuestion.countDocuments(filter),
      ]);
      res.json({ items, total, page, pages: Math.ceil(total / limit) });
    }),
  );
  router.post(
    "/admin/question-bank",
    admin,
    asyncRoute(async (req, res) =>
      res
        .status(201)
        .json({
          item: await BankQuestion.create({
            ...bankInput.parse(req.body),
            createdBy: req.admin._id,
            updatedBy: req.admin._id,
          }),
        }),
    ),
  );
  router.put(
    "/admin/question-bank/:id",
    admin,
    asyncRoute(async (req, res) => {
      const data = bankInput.parse(req.body);
      const filter = {
        _id: objectId.parse(req.params.id),
        ...(req.admin.role === "question_editor"
          ? { createdBy: req.admin._id }
          : {}),
      };
      const item = await BankQuestion.findOneAndUpdate(
        filter,
        { $set: { ...data, updatedBy: req.admin._id } },
        { new: true, runValidators: true },
      );
      if (!item)
        throw new HttpError(
          404,
          "Question not found or not editable by this administrator",
        );
      res.json({ item });
    }),
  );
  router.get(
    "/admin/media",
    admin,
    requireRole("super_admin", "content_manager", "question_editor"),
    asyncRoute(async (req, res) => {
      const { page, limit } = listInput.parse(req.query);
      const [items, total] = await Promise.all([
        MediaAsset.find()
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        MediaAsset.countDocuments(),
      ]);
      res.json({
        items,
        total,
        page,
        pages: Math.ceil(total / limit),
        uploadConfigured: !!(
          process.env.CLOUDINARY_CLOUD_NAME &&
          process.env.CLOUDINARY_API_KEY &&
          process.env.CLOUDINARY_API_SECRET
        ),
      });
    }),
  );
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, done) =>
      ["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)
        ? done(null, true)
        : done(new HttpError(400, "Choose a PNG, JPEG or WebP image")),
  });
  router.post(
    "/admin/media",
    admin,
    requireRole("super_admin", "content_manager", "question_editor"),
    (req, res, next) =>
      upload.single("image")(req, res, (error) =>
        error
          ? next(
              new HttpError(
                400,
                error.code === "LIMIT_FILE_SIZE"
                  ? "Image must be smaller than 5 MB"
                  : "Invalid image upload",
              ),
            )
          : next(),
      ),
    asyncRoute(async (req, res) => {
      if (!req.file || !validImage(req.file.buffer, req.file.mimetype))
        throw new HttpError(
          400,
          "The file contents do not match a supported image type",
        );
      if (
        !process.env.CLOUDINARY_CLOUD_NAME ||
        !process.env.CLOUDINARY_API_KEY ||
        !process.env.CLOUDINARY_API_SECRET
      )
        throw new HttpError(
          503,
          "Configure Cloudinary in the backend environment to enable uploads",
        );
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
      });
      const image = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "exam-guru",
            resource_type: "image",
            allowed_formats: ["jpg", "png", "webp"],
            transformation: [{ width: 1800, height: 1800, crop: "limit" }],
            timeout: 30000,
          },
          (error, result) =>
            error
              ? reject(
                  new HttpError(
                    502,
                    "Image storage is unavailable. Try again.",
                  ),
                )
              : resolve(result),
        );
        stream.end(req.file.buffer);
      });
      const item = await MediaAsset.create({
        publicId: image.public_id,
        url: image.secure_url,
        bytes: image.bytes,
        width: image.width,
        height: image.height,
        format: image.format,
        createdBy: req.admin._id,
      });
      res.status(201).json({ item });
    }),
  );
  router.get(
    "/admin/audit-logs",
    admin,
    superAdmin,
    asyncRoute(async (req, res) => {
      const { page, limit } = listInput.parse(req.query);
      const [items, total] = await Promise.all([
        AuditLog.find()
          .populate("admin", "name")
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        AuditLog.countDocuments(),
      ]);
      res.json({ items, total, page, pages: Math.ceil(total / limit) });
    }),
  );
  router.get(
    "/admin/analytics",
    admin,
    content,
    asyncRoute(async (req, res) => {
      const days = z.coerce
        .number()
        .int()
        .min(1)
        .max(365)
        .default(30)
        .parse(req.query.days);
      const since = new Date(Date.now() - days * 86400000);
      const [
        examinations,
        categories,
        papers,
        attempts,
        active,
        finalized,
        average,
        trend,
      ] = await Promise.all([
        Examination.countDocuments(),
        PaperCategory.countDocuments(),
        Paper.countDocuments(),
        Attempt.countDocuments(),
        Attempt.countDocuments({ status: "active" }),
        Attempt.countDocuments({ status: "finalized" }),
        Attempt.aggregate([
          { $match: { status: "finalized" } },
          { $group: { _id: null, percentage: { $avg: "$result.percentage" } } },
        ]),
        Attempt.aggregate([
          { $match: { startedAt: { $gte: since } } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$startedAt",
                  timezone: "Asia/Colombo",
                },
              },
              attempts: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ]);
      res.json({
        examinations,
        categories,
        papers,
        attempts,
        active,
        finalized,
        averagePercentage:
          Math.round((average[0]?.percentage || 0) * 100) / 100,
        completionRate: attempts
          ? Math.round((finalized / attempts) * 10000) / 100
          : 0,
        trend: trend.map((row) => ({ date: row._id, attempts: row.attempts })),
      });
    }),
  );
  router.get(
    "/admin/administrators",
    admin,
    superAdmin,
    asyncRoute(async (_req, res) =>
      res.json({
        items: await Admin.find()
          .select("name email role active createdAt")
          .sort({ createdAt: 1 })
          .lean(),
      }),
    ),
  );
  router.post(
    "/admin/administrators",
    admin,
    superAdmin,
    asyncRoute(async (req, res) => {
      const data = z
        .object({
          name: z.string().trim().min(2).max(100),
          email: z.email().transform((value) => value.toLowerCase()),
          password: z.string().min(14).max(128),
          role: z.enum(["super_admin", "content_manager", "question_editor"]),
        })
        .strict()
        .parse(req.body);
      const record = await Admin.create({
        name: data.name,
        email: data.email,
        role: data.role,
        passwordHash: await bcrypt.hash(data.password, 12),
      });
      res.status(201).json({ id: record._id });
    }),
  );
  router.patch(
    "/admin/administrators/:id",
    admin,
    superAdmin,
    asyncRoute(async (req, res) => {
      const id = objectId.parse(req.params.id);
      const data = z
        .object({
          active: z.boolean(),
          role: z.enum(["super_admin", "content_manager", "question_editor"]),
        })
        .strict()
        .parse(req.body);
      if (String(req.admin._id) === id)
        throw new HttpError(
          400,
          "Use another Super Admin to change your own access",
        );
      await PlatformSetting.updateOne(
        { key: "admin-access-lock" },
        { $setOnInsert: { revision: 0 } },
        { upsert: true },
      );
      await mongoose.connection.transaction(async (session) => {
        await PlatformSetting.updateOne(
          { key: "admin-access-lock" },
          { $inc: { revision: 1 } },
          { session },
        );
        const actor = await Admin.findOne({
          _id: req.admin._id,
          active: true,
          role: "super_admin",
        }).session(session);
        if (!actor)
          throw new HttpError(403, "Your administrative access changed");
        const record = await Admin.findByIdAndUpdate(
          id,
          { $set: data, $inc: { sessionVersion: 1 } },
          { new: true, session },
        );
        if (!record) throw new HttpError(404, "Administrator not found");
        if (
          !(await Admin.exists({ active: true, role: "super_admin" }).session(
            session,
          ))
        )
          throw new HttpError(
            409,
            "At least one active Super Admin is required",
          );
      });
      res.status(204).end();
    }),
  );
  return router;
}
