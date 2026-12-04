import { Router } from "express";
import { contentService } from "../services/content.js";
import { requireAdmin, requireRole } from "../middleware/auth.js";
import { asyncRoute } from "../utils/errors.js";
import { categoryAssignmentService } from "../services/category-assignments.js";
export function contentRoutes(auth, content = contentService()) {
  const router = Router();
  const assignments = categoryAssignmentService();
  router.get(
    "/admin/examinations/:id/category-assignments",
    requireAdmin(auth),
    requireRole("super_admin", "content_manager"),
    asyncRoute(async (req, res) =>
      res.json(await assignments.get(req.params.id)),
    ),
  );
  router.put(
    "/admin/examinations/:id/category-assignments",
    requireAdmin(auth),
    requireRole("super_admin", "content_manager"),
    asyncRoute(async (req, res) =>
      res.json(await assignments.save(req.params.id, req.body, req.admin._id)),
    ),
  );
  router.get(
    "/examinations",
    asyncRoute(async (req, res) =>
      res.json(await content.list("examinations", req.query, true)),
    ),
  );
  router.get(
    "/examinations/:slug",
    asyncRoute(async (req, res) =>
      res.json({
        examination: await content.getPublicExamination(req.params.slug),
      }),
    ),
  );
  router.get(
    "/categories",
    asyncRoute(async (req, res) =>
      res.json(await content.list("categories", req.query, true)),
    ),
  );
  for (const kind of ["examinations", "categories", "papers"]) {
    const path = `/admin/${kind}`;
    router.use(
      path,
      requireAdmin(auth),
      requireRole("super_admin", "content_manager"),
    );
    router.get(
      path,
      asyncRoute(async (req, res) =>
        res.json(await content.list(kind, req.query)),
      ),
    );
    router.post(
      path,
      asyncRoute(async (req, res) =>
        res
          .status(201)
          .json({ item: await content.create(kind, req.body, req.admin._id) }),
      ),
    );
    router.put(
      `${path}/:id`,
      asyncRoute(async (req, res) =>
        res.json({
          item: await content.update(
            kind,
            req.params.id,
            req.body,
            req.admin._id,
          ),
        }),
      ),
    );
  }
  router.delete(
    "/admin/categories/:id",
    asyncRoute(async (req, res) => {
      await content.deleteCategory(req.params.id);
      res.status(204).end();
    }),
  );
  return router;
}
