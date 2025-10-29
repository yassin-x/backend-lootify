import express from "express";
import {
  createDiscount,
  deleteDiscount,
  getDiscounts,
  updateDiscount,
} from "../controllers/discount.controller";
import { verifyAdmin, verifyUser } from "../middleware/verifyUser";

const router = express.Router();

router.get("/", getDiscounts);
router.post("/", verifyUser, verifyAdmin, createDiscount);
router.put("/:id", verifyUser, verifyAdmin, updateDiscount);
router.delete("/:id", verifyUser, verifyAdmin, deleteDiscount);

const discountRoutes = router;
export default discountRoutes;
