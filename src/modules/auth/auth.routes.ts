import { Router } from "express";
import passport from "../../config/passport";
import { oauthCallback, logout, me } from "./auth.controller";
import { ensureAuth } from "../../middlewares/authGuard";

const router = Router();

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/auth/google/failure",
  }),
  oauthCallback
);

router.get("/google/failure", (req, res) =>
  res
    .status(401)
    .json({ success: false, message: "Google authentication failed" })
);

router.get("/me", ensureAuth, me);
router.post("/logout", logout);

export default router;
