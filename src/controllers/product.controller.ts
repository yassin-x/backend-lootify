import { CloudinaryFolders } from "../constants/enums";
import { deleteImage, uploadImage } from "../lib/cloudinary";
import { db } from "../lib/prisma";
import redis from "../lib/redis";
import { catchError } from "../utils/CatchError";

// get all products controller
export const getAllProducts = catchError(async (req, res) => {
  const products = await redis.get("products");

  if (!products) {
    const productsDB = await db.product.findMany({
      include: {
        Discount: true,
      },
    });

    await redis.set("products", JSON.stringify(productsDB));
  }

  res.status(200).json({
    success: true,
    status: "success",
    data: products,
    message: "Products retrieved successfully",
  });
});

// Get Product by ID Controller
export const getProductById = catchError(async (req, res) => {
  const { id } = req.params;
  const product = await db.product.findUnique({
    where: { id },
    include: { Discount: true },
  });
  res.status(200).json({
    success: true,
    status: "success",
    data: product,
    message: "Product retrieved successfully",
  });
});

// Create Product Controller
export const createProduct = catchError(async (req, res) => {
  const { name, description, price, image, stock, subDescription } = req.body;

  if (!image || !name || !description || !price || !stock) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "All fields are required",
    });
  }
  // upload image to Cloudinary
  const upload = await uploadImage(image, CloudinaryFolders.PRODUCTS);

  if (!upload.success) {
    return res.status(500).json({
      success: false,
      status: "error",
      message: upload.message,
    });
  }

  // Here you would typically save the product to your database
  const newProduct = await db.product.create({
    data: {
      name,
      description,
      price,
      image: upload.url as string,
      stock,
      subDescription,
    },
  });

  await redis.set("products", JSON.stringify(await db.product.findMany()));

  res.status(201).json({
    success: true,
    status: "success",
    data: newProduct,
    message: "Product created successfully",
  });
});

// Update Product Controller
export const updateProduct = catchError(async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, subDescription } = req.body;

  const product = await db.product.findUnique({
    where: { id },
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Product not found",
    });
  }

  const updatedProduct = await db.product.update({
    where: { id },
    data: {
      name,
      description,
      price,
      stock,
      subDescription,
    },
  });

  await redis.set("products", JSON.stringify(await db.product.findMany()));

  res.status(200).json({
    success: true,
    status: "success",
    data: updatedProduct,
    message: "Product updated successfully",
  });
});

// Delete Product Controller
export const deleteProduct = catchError(async (req, res) => {
  const { id } = req.params;

  const product = await db.product.findUnique({
    where: { id },
  });
  if (!product) {
    return res.status(404).json({
      success: false,
      status: "error",
      message: "Product not found",
    });
  }

  const publicId = product.image.split("/").pop()?.split(".")[0] as string;
  await deleteImage(publicId, CloudinaryFolders.PRODUCTS);

  await db.product.delete({
    where: { id },
  });

  await redis.set("products", JSON.stringify(await db.product.findMany()));

  res.status(200).json({
    success: true,
    status: "success",
    message: "Product deleted successfully",
  });
});
