// services/productService.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const productService = {
  async createProduct(data: {
    name: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    photos: string[];
    umkmId: string;
    ownerId: string;
  }) {
    return prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl,
        umkmId: data.umkmId,
        ownerId: data.ownerId,
        photos: {
          create: data.photos.map((url) => ({ url })),
        },
      },
    });
  },

  async getAllProducts() {
	return prisma.product.findMany({ include: { photos: true } });
  },
  
  async getMyProducts(ownerId: string) {
    return prisma.product.findMany({
      where: { ownerId },
      include: { photos: true },
    });
  },

  async updateProduct(id: string, data: Partial<any>, ownerId: string) {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return null;
    if (product.ownerId !== ownerId) return "FORBIDDEN";

    return prisma.product.update({
      where: { id },
      data,
    });
  },

  async deleteProduct(id: string, ownerId: string) {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return null;
    if (product.ownerId !== ownerId) return "FORBIDDEN";

    return prisma.product.delete({ where: { id } });
  },

  
};
