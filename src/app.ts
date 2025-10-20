import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();

import passport from "./config/passport";
import authRoutes from "./modules/auth/auth.routes";
import umkmRoutes from "./modules/umkm/umkm.routes";
import productRoutes from "./modules/product/product.routes";

const app = express();

app.use(morgan("dev"));
app.use(
  cors({
    origin: true, 
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(passport.initialize());

app.use("/auth", authRoutes);
app.use("/umkm", umkmRoutes);
app.use("/products", productRoutes);

app.get("/", (req, res) => res.json({ ok: true }));

export default app;
