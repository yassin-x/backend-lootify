import { db } from "../lib/prisma";
import { catchError } from "../utils/CatchError";

// Get All Discounts Controller
export const getDiscounts = catchError(async (req, res) => {
  const discounts = await db.discount.findMany({
    include: {
      product: true,
    },
  });
  res.status(200).json({
    success: true,
    status: "success",
    data: discounts,
    message: "Discounts retrieved successfully",
  });
});

// Create Discount Controller
export const createDiscount = catchError(async (req, res) => {
  const { percentage, role, product_id, startDate, endDate } = req.body;

  // Validate input
  if (!percentage || !product_id || !startDate || !endDate) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "All fields are required",
    });
  }

  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);

  if (startDateObj >= endDateObj) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "End date must be after start date",
    });
  }

  const product = await db.product.findUnique({ where: { id: product_id } });
  if (!product) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Product not found",
    });
  }

  const newDiscount = await db.discount.create({
    data: {
      percentage,
      role,
      productID: product.id,
      startDate: startDateObj,
      endDate: endDateObj,
    },
  });

  res.status(201).json({
    success: true,
    status: "success",
    data: newDiscount,
    message: "Discount created successfully",
  });
});

// Update Discount Controller
export const updateDiscount = catchError(async (req, res) => {
  const { id } = req.params;
  const { percentage, role, product_id, startDate, endDate } = req.body;

  // required any field to update
  if (!percentage && !role && !product_id && !startDate && !endDate) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "At least one field is required to update",
    });
  }

  // Find discount by id
  const discount = await db.discount.findUnique({ where: { id } });
  if (!discount) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Discount not found",
    });
  }
  let startDateObj;
  let endDateObj;
  if (startDate || endDate) {
    startDateObj = new Date(startDate);
    endDateObj = new Date(endDate);

    if (startDateObj >= endDateObj) {
      return res.status(400).json({
        success: false,
        status: "error",
        message: "End date must be after start date",
      });
    }
  }
  const updatedDiscount = await db.discount.update({
    where: { id },
    data: {
      percentage,
      role,
      productID: product_id,
      startDate: startDateObj,
      endDate: endDateObj,
    },
  });

  res.status(200).json({
    success: true,
    status: "success",
    data: updatedDiscount,
    message: "Discount updated successfully",
  });
});

// Delete Discount Controller
export const deleteDiscount = catchError(async (req, res) => {
  const { id } = req.params;
  const discount = await db.discount.findUnique({ where: { id } });
  if (!discount) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Discount not found",
    });
  }
  await db.discount.delete({ where: { id } });
  res.status(200).json({
    success: true,
    status: "success",
    message: "Discount deleted successfully",
  });
});
