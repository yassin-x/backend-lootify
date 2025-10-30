import express from "express";
import { verifyUser } from "../middleware/verifyUser";
import {
  createOrder,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
} from "../controllers/order.controller";

const router = express.Router();

router.get("/", verifyUser, getUserOrders);
router.get("/:orderId", verifyUser, getOrderById);
router.post("/", verifyUser, createOrder);
router.put("/:orderId", verifyUser, updateOrderStatus);

const orderRoutes = router;
export default orderRoutes;
