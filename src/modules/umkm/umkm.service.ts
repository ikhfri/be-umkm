import { PrismaClient, UmkmStatus, Category } from "@prisma/client";

const prisma = new PrismaClient();

export const umkmService = {
  async createUmkm(data: {
    name: string;
    description?: string;
    address: string;
    phone: string;
    category: Category;
    photos: string[];
    latitude?: number;
    longitude?: number;
    ownerId: string; 
    role: "ADMIN" | "USER";
  }) {
    const status =
      data.role === "ADMIN" ? UmkmStatus.APPROVED : UmkmStatus.PENDING;

    return prisma.umkm.create({
      data: {
        name: data.name,
        description: data.description,
        address: data.address,
        category: data.category,
        latitude: data.latitude,
        longitude: data.longitude,
        status,
        ownerId: data.ownerId, 
        photos: {
          create: data.photos.map((url) => ({ url })),
        },
      },
      include: {
        photos: true,
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  },

  async getUmkmList(params: {
    keyword?: string;
    category?: Category;
    status?: UmkmStatus;
    ownerId?: string | null;
    role?: "ADMIN" | "USER" | null;
  }) {
    const { keyword, category, status, ownerId, role } = params;

    return prisma.umkm.findMany({
      where: {
        AND: [
          role === "ADMIN"
            ? {}
            : role === "USER"
            ? {
                OR: [
                  { status: UmkmStatus.APPROVED },
                  ...(ownerId ? [{ ownerId }] : []),
                ],
              }
            : { status: UmkmStatus.APPROVED },

          keyword
            ? {
                OR: [
                  { name: { contains: keyword, mode: "insensitive" } },
                  { description: { contains: keyword, mode: "insensitive" } },
                  { address: { contains: keyword, mode: "insensitive" } },
                ],
              }
            : {},

          category ? { category } : {},
          status ? { status } : {},
        ],
      },
      include: {
        photos: true,
        owner: {
          select: { id: true, name: true },
        },
      },
    });
  },

  async getUmkmById(id: string, ownerId?: string, role?: "ADMIN" | "USER") {
    const umkm = await prisma.umkm.findUnique({
      where: { id },
      include: {
        photos: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    if (!umkm) return null;

    if (umkm.status === UmkmStatus.APPROVED) return umkm;
    if (role === "ADMIN") return umkm;
    if (role === "USER" && umkm.ownerId === ownerId) return umkm;

    return null;
  },

  async updateUmkm(
    id: string,
    data: Partial<any>,
    ownerId: string,
    role: "ADMIN" | "USER"
  ) {
    const umkm = await prisma.umkm.findUnique({ where: { id } });
    if (!umkm) return null;

    if (role !== "ADMIN" && umkm.ownerId !== ownerId) return "FORBIDDEN";

    return prisma.umkm.update({
      where: { id },
      data,
      include: { photos: true },
    });
  },

  async updateStatus(id: string, status: UmkmStatus) {
    return prisma.umkm.update({
      where: { id },
      data: { status },
    });
  },

  async deleteUmkm(id: string) {
    return prisma.umkm.delete({ where: { id } });
  },
};
