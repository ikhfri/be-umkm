import { Router } from "express";
import { umkmController } from "./umkm.controller";
import { requireRole, requireUmkmOwner } from "../../middlewares/roleGuard";

const router = Router();

router.get("/", umkmController.getAll);
router.get("/:id", umkmController.getById);

router.post("/", requireRole("USER"), umkmController.create);

router.put("/:id", requireUmkmOwner(), umkmController.update);

router.patch("/:id/status", requireRole("ADMIN"), umkmController.updateStatus);

router.delete("/:id", requireUmkmOwner(), umkmController.delete);

export default router;
