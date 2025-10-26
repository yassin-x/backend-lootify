import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;

export const uploadImage = async (filePath: string, folder: string) => {
  try {
    const res = await cloudinary.uploader.upload(filePath, {
      folder: folder,
    });

    if (!res.secure_url) {
      throw new Error("Image upload failed");
    }
    return {
      success: true,
      status: "success",
      url: res.secure_url,
      public_id: res.public_id,
      message: "Image uploaded successfully",
    };
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    return {
      success: false,
      status: "error",
      message: "Error uploading image to Cloudinary",
    };
  }
};

export const deleteImage = async (publicId: string, folder: string) => {
  try {
    const fullPublicId = `${folder}/${publicId}`;
    const res = await cloudinary.uploader.destroy(fullPublicId);
    if (res.result === "ok") {
      return {
        success: true,
        status: "success",
        message: "Image deleted successfully",
      };
    }
  } catch (error) {
    console.error("Error deleting image of Cloudinary:", error);
    return {
      success: false,
      status: "error",
      message: "Error deleting image of Cloudinary",
    };
  }
};
