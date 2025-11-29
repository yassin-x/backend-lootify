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
    message: "تم الحصول على جميع الخصومات بنجاح",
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
      message: "جميع الحقول مطلوبة",
    });
  }

  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);

  if (startDateObj >= endDateObj) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "يجب ان يكون تاريخ البدء قبل تاريخ النهاية",
    });
  }

  const product = await db.product.findUnique({ where: { id: product_id } });
  if (!product) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "المنتج غير موجود",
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
    message: "تم انشاء الخصم بنجاح",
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
      message: "جميع الحقول مطلوبة",
    });
  }

  // Find discount by id
  const discount = await db.discount.findUnique({ where: { id } });
  if (!discount) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "الخصم غير موجود",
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
        message: "يجب ان يكون تاريخ النهاية بعد تاريخ البدء",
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
    message: "تم تحديث الخصم بنجاح",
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
      message: "الخصم غير موجود",
    });
  }
  await db.discount.delete({ where: { id } });
  res.status(200).json({
    success: true,
    status: "success",
    message: "تم حذف الخصم بنجاح",
  });
});
