import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { getUserById } from "../modules/auth/auth.service";

declare global {
  namespace Express {
    interface Request {
      user?: User | undefined;
    }
  }
}

export const ensureAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token =
      req.cookies?.access_token || req.headers?.authorization?.split(" ")[1];
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized, token missing" });

    const payload = verifyToken(token);
    if (!payload || !payload.id)
      return res.status(401).json({ success: false, message: "Invalid token" });

    const user = await getUserById(payload.id);
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "User not found" });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
};
