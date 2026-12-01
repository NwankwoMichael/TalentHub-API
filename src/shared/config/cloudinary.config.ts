import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { BadRequestError } from "../errors/badRequestError.js";
import { env } from "./env.js";

cloudinary.config({
  cloud_name: env.cloudinaryName,
  api_key: env.cloudinaryApiKey,
  api_secret: env.cloudinaryApiSecret,
});

export async function uploadResumeToCloudinary(
  fileBuffer: Buffer,
  userId: string,
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "talenthub/resumes",
        public_id: `resume_${userId}`,
        resource_type: "auto",
        overwrite: true,
        invalidate: true,
      },
      (error, result: UploadApiResponse | undefined) => {
        if (error || !result) {
          return reject(
            new BadRequestError(
              error?.message || "Failed to upload resume to Cloudinary",
            ),
          );
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(fileBuffer);
  });
}

export async function deleteResumeFromCloudinary(
  userId: string,
  resumeUrl: string,
): Promise<void> {
  const resourceType = resumeUrl.includes("/raw/upload/") ? "raw" : "image";

  await cloudinary.uploader.destroy(`talenthub/resumes/resume_${userId}`, {
    resource_type: resourceType,
    invalidate: true,
  });
}

export { cloudinary };
