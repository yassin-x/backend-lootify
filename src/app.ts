import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import { Enviroments } from "./constants/enums";
import { sanitizeHTML } from "./middleware/sanitizeHTML";
import globalErrorHandler from "./middleware/globalError";

const app = express();

app.use(helmet());
app.use(morgan(process.env.NODE_ENV === Enviroments.DEV ? "dev" : "combined"));
app.use(express.urlencoded({ extended: false, limit: "50mb" }));
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(sanitizeHTML);
app.use(
  cors({
    origin: process.env.BASE_URL,
    credentials: true,
  })
);

app.use(globalErrorHandler);

export default app;
