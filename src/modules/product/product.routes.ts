// routes/productRoutes.ts
import { Router } from "express";
import { productController } from "./product.controller";
import { requireRole } from "../../middlewares/roleGuard";

const router = Router();

router.get("/", productController.getAll);
router.get("/my",requireRole("USER"), productController.getMy);
router.post("/", requireRole("USER"), productController.create);
router.put("/:id",requireRole("USER"), productController.update);
router.delete("/:id", requireRole("USER"), productController.delete);

export default router;
