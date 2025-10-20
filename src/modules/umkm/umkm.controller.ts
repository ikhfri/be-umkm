import { Request, Response } from "express";
import { umkmService } from "./umkm.service";

export const umkmController = {
  create: async (req: Request, res: Response) => {
    try {
      const user = req.user as { id: string; role: "ADMIN" | "USER" };

      const {
        name,
        description,
        address,
        phone,
        category,
        photos,
        latitude,
        longitude,
      } = req.body;

      const umkm = await umkmService.createUmkm({
        name,
        description,
        address,
        phone,
        category,
        photos,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        ownerId: user.id,
        role: user.role,
      });

      return res.status(201).json(umkm);
    } catch (error: any) {
      console.error("Error creating UMKM:", error);
      return res.status(500).json({ message: "Failed to create UMKM" });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const user = req.user as
        | { id: string; role: "ADMIN" | "USER" }
        | undefined;

      const { keyword, category, status } = req.query;

      const umkms = await umkmService.getUmkmList({
        keyword: keyword as string | undefined,
        category: category as any,
        status: status as any,
        ownerId: user?.id || null,
        role: user?.role || null,
      });

      return res.json(umkms);
    } catch (error) {
      console.error("Error fetching UMKM:", error);
      return res.status(500).json({ message: "Failed to fetch UMKM" });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as
        | { id: string; role: "ADMIN" | "USER" }
        | undefined;

      const umkm = await umkmService.getUmkmById(id, user?.id, user?.role);
      if (!umkm)
        return res
          .status(404)
          .json({ message: "UMKM not found or access denied" });

      return res.json(umkm);
    } catch (error) {
      console.error("Error fetching UMKM:", error);
      return res.status(500).json({ message: "Failed to fetch UMKM" });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as { id: string; role: "ADMIN" | "USER" };

      const updated = await umkmService.updateUmkm(
        id,
        req.body,
        user.id,
        user.role
      );
      if (updated === "FORBIDDEN")
        return res.status(403).json({ message: "Not allowed" });
      if (!updated) return res.status(404).json({ message: "UMKM not found" });

      return res.json(updated);
    } catch (error) {
      console.error("Error updating UMKM:", error);
      return res.status(500).json({ message: "Failed to update UMKM" });
    }
  },

  updateStatus: async (req: Request, res: Response) => {
    try {
      const user = req.user as { role: "ADMIN" | "USER" };
      if (user.role !== "ADMIN") {
        return res
          .status(403)
          .json({ message: "Only admin can update status" });
      }

      const { id } = req.params;
      const { status } = req.body;

      const updated = await umkmService.updateStatus(id, status);
      return res.json(updated);
    } catch (error) {
      console.error("Error updating status:", error);
      return res.status(500).json({ message: "Failed to update UMKM" });
    }
  },

  delete: async (req: Request, res: Response) => {
	try {
	  const { id } = req.params;
	  await umkmService.deleteUmkm(id);
	  return res.json({ message: "UMKM deleted" });
	} catch (error) {
	  console.error("Error deleting UMKM:", error);
	  return res.status(500).json({ message: "Failed to delete UMKM" });
	}
  },
};
