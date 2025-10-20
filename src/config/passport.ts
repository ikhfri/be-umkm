import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import prisma from "../database/prismaClient";

const clientID = process.env.GOOGLE_CLIENT_ID || "";
const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
const callbackURL = "/auth/google/callback";

passport.use(
  new GoogleStrategy(
    {
      clientID,
      clientSecret,
      callbackURL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0]?.value;
        const name = profile.displayName;
        const picture = profile.photos && profile.photos[0]?.value;

        if (!email) {
          return done(new Error("No email returned from Google"));
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          user = await prisma.user.create({
            data: {
              email,
              name,
              picture,
            },
          });
        } else {
          await prisma.user.update({
            where: { id: user.id },
            data: { name, picture },
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err as any, false);
      }
    }
  )
);

export default passport;
