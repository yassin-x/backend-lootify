import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import { Enviroments } from "./constants/enums";
import { sanitizeHTML } from "./middleware/sanitizeHTML";
import globalErrorHandler from "./middleware/globalError";
import authRoutes from "./routes/auth.routes";
import productRoutes from "./routes/product.routes";
import discountRoutes from "./routes/discount.routes";
import AppError from "./utils/AppError";
import orderRoutes from "./routes/order.routes";

dotenv.config();
const app = express();

app.use(helmet());
app.use(morgan(process.env.NODE_ENV === Enviroments.DEV ? "dev" : "combined"));
app.use(express.urlencoded({ extended: false, limit: "50mb" }));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(sanitizeHTML);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/discounts", discountRoutes);
app.use("/api/v1/orders", orderRoutes);

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;
