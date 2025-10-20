// controllers/productController.ts
import { Request, Response } from "express";
import { productService } from "./product.service";
export const productController = {
  async create(req: Request, res: Response) {
    const user = (req as any).user;
    try {
      const result = await productService.createProduct({
        ...req.body,
        ownerId: user.id,
      });
      return res.json({ success: true, data: result });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Error", err });
    }
  },

  async getAll(req: Request, res: Response) {
	const data = await productService.getAllProducts();
	return res.json({ success: true, data });
  },

  async getMy(req: Request, res: Response) {
    const user = (req as any).user;
    const data = await productService.getMyProducts(user.id);
    return res.json({ success: true, data });
  },

  async update(req: Request, res: Response) {
    const user = (req as any).user;
    const result = await productService.updateProduct(
      req.params.id,
      req.body,
      user.id
    );
    if (result === "FORBIDDEN")
      return res.status(403).json({ success: false, message: "Forbidden" });
    return res.json({ success: true, data: result });
  },

  async delete(req: Request, res: Response) {
    const user = (req as any).user;
    const result = await productService.deleteProduct(req.params.id, user.id);
    if (result === "FORBIDDEN")
      return res.status(403).json({ success: false, message: "Forbidden" });
    return res.json({ success: true, message: "Deleted" });
  },


};
