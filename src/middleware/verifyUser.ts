import { Role, User } from "@prisma/client";
import { db } from "../lib/prisma";
import { catchError } from "../utils/CatchError";
import jwt, { JwtPayload } from "jsonwebtoken";

export const verifyUser = catchError(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "User Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Unauthorized - token missing" });
  }

  const decoded = jwt.verify(
    token,
    process.env.JWT_ACCESS_SECRET as string
  ) as JwtPayload & { userId: string };

  if (!decoded || !decoded.userId) {
    return res.status(401).json({ message: "Unauthorized - invalid token" });
  }

  const user = await db.user.findUnique({
    where: { id: decoded.userId },
  });

  req.user = user as User;
  next();
});

export const verifyAdmin = catchError(async (req, res, next) => {
  const user = req.user;

  if (user?.role !== Role.ADMIN) {
    return res.status(403).json({ message: "Forbidden - Admins only" });
  }

  next();
});
