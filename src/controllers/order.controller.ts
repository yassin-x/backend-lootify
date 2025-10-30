import { OrderItem } from "@prisma/client";
import { db } from "../lib/prisma";
import { catchError } from "../utils/CatchError";

export const getUserOrders = catchError(async (req, res) => {
  const user = req.user;

  const orders = await db.order.findMany({
    where: { userID: user?.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return res.status(200).json({
    success: true,
    status: "success",
    message: "Orders retrieved successfully",
    data: orders,
  });
});

export const getOrderById = catchError(async (req, res) => {
  const user = req.user;
  const { orderId } = req.params;

  const order = await db.order.findUnique({
    where: { id: orderId, userID: user?.id },
    include: { items: true },
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Order not found",
    });
  }

  return res.status(200).json({
    success: true,
    status: "success",
    message: "Order retrieved successfully",
    data: order,
  });
});

export const createOrder = catchError(async (req, res) => {
  const user = req.user;
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "All fields are required",
    });
  }

  const products = await db.product.findMany({
    where: { id: { in: items.map((item: OrderItem) => item.productID) } },
  });

  const totalPrice = items.reduce((total: number, item: OrderItem) => {
    const product = products.find((p) => p.id === item.productID);

    if (product && product.price) {
      return total + product.price * item.quantity;
    }

    return total;
  }, 0);

  const newOrder = await db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        totalPrice,
        user: { connect: { id: user?.id } },
      },
    });

    const orderItems = await tx.orderItem.createMany({
      data: items.map((item: OrderItem) => ({
        quantity: item.quantity,
        priceAtOrder: products.find((p) => p.id === item.productID)?.price || 0,
        productID: item.productID,
        orderID: order.id,
      })),
    });

    return { order, orderItems };
  });

  return res.status(201).json({
    success: true,
    status: "success",
    message: "Order created successfully",
    data: newOrder,
  });
});

export const updateOrderStatus = catchError(async (req, res) => {
  const user = req.user;
  const { orderId } = req.params;
  const { status } = req.body;

  const order = await db.order.findUnique({
    where: { id: orderId, userID: user?.id },
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Order not found",
    });
  }

  const updatedOrder = await db.order.update({
    where: { id: orderId },
    data: { status },
  });
  return res.status(200).json({
    success: true,
    status: "success",
    message: "Order status updated successfully",
    data: updatedOrder,
  });
});
