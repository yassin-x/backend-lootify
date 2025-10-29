import express from "express";
import {
  profileUser,
  refreshToken,
  resendVerificationCode,
  signIn,
  signOut,
  signUp,
  verifyEmail,
} from "../controllers/auth.controller";
import { verifyToken, verifyUser } from "../middleware/verifyUser";

const router = express.Router();

router.get("/profile", verifyUser, profileUser);
router.post("/signup", signUp);
router.post("/signin", signIn);
router.post("/verify-email", verifyUser, verifyEmail);
router.post("/resend-code", verifyUser, resendVerificationCode);
router.post("/signout", verifyUser, signOut);
router.post("/refresh-token", verifyToken, refreshToken);

const authRoutes = router;
export default authRoutes;
