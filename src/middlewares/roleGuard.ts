import { PrismaClient } from "@prisma/client";
import { Request, Response, NextFunction } from "express";

const prisma = new PrismaClient();

export const requireRole = (role: "ADMIN" | "USER") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user)
      return res.status(401).json({ success: false, message: "Unauthorized" });
    if (user.role !== role)
      return res
        .status(403)
        .json({ success: false, message: "Forbidden: insufficient role" });
    return next();
  };
};

// ✅ Versi umum (kalau ownerId ada di request)
export const requireOwner = (getOwnerId: (req: Request) => string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const ownerId = getOwnerId(req);
    if (ownerId !== user.id)
      return res
        .status(403)
        .json({ success: false, message: "Forbidden: not owner" });

    return next();
  };
};

// ✅ Versi khusus untuk UMKM (ownerId di DB, bukan dari body)
export const requireUmkmOwner = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const umkmId = req.params.id;
    const umkm = await prisma.umkm.findUnique({ where: { id: umkmId } });

    if (!umkm)
      return res
        .status(404)
        .json({ success: false, message: "UMKM not found" });

    // Admin boleh, owner juga boleh
    if (user.role !== "ADMIN" && umkm.ownerId !== user.id) {
      return res
        .status(403)
        .json({ success: false, message: "Forbidden: not owner" });
    }

    return next();
  };
};
