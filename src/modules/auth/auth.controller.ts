import { Request, Response } from "express";
import { signToken } from "../../utils/jwt";

const COOKIE_NAME = "access_token";
const COOKIE_AGE = 7 * 24 * 60 * 60 * 1000; 

export const oauthCallback = (req: any, res: Response) => {
  const user = req.user;
  if (!user)
    return res
      .status(400)
      .json({ success: false, message: "No user from OAuth" });

  const token = signToken({ id: user.id, role: user.role });

  const isProd = process.env.NODE_ENV === "production";

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: COOKIE_AGE,
    path: "/",
  });

  return res.json({
    success: true,
    message: "Authentication successful",
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      picture: user.picture,
    },
  });
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  return res.json({ success: true, message: "Logged out" });
};

export const me = (req: any, res: Response) => {
  if (!req.user)
    return res.status(401).json({ success: false, message: "Unauthorized" });
  const { id, email, name, role, picture } = req.user;
  return res.json({ success: true, data: { id, email, name, role, picture } });
};
