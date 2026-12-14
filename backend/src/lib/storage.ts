import { createClient } from "@supabase/supabase-js";

export function isStorageConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export function supabaseStorage() {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required for storage.");
  }
  return createClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  }).storage;
}

export function storageBucketName(): string {
  return process.env.SUPABASE_STORAGE_BUCKET ?? "vehicle-images";
}

export function publicImageUrl(storagePath: string): string {
  if (storagePath.startsWith("/")) return storagePath;
  const url = process.env.SUPABASE_URL;
  if (!url) throw new Error("SUPABASE_URL must be configured to serve stored images.");
  const bucket = storageBucketName();
  return `${url.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/${storagePath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export function safePublicImageUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath) return null;
  if (storagePath.startsWith("/")) return storagePath;
  if (!process.env.SUPABASE_URL) return null;
  return publicImageUrl(storagePath);
}

/** Upload an image to a public Supabase bucket, creating the bucket once if missing. */
export async function uploadImageToBucket(
  bucket: string,
  storagePath: string,
  image: Buffer,
  contentType: string,
) {
  const client = supabaseStorage();
  const options = { contentType, cacheControl: "3600", upsert: false } as const;
  let { error: uploadError } = await client.from(bucket).upload(storagePath, image, options);
  if (uploadError && /bucket not found/i.test(uploadError.message)) {
    const { error: createError } = await client.createBucket(bucket, {
      public: true,
      fileSizeLimit: "8MB",
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    });
    if (!createError || /already exists/i.test(createError.message)) {
      ({ error: uploadError } = await client.from(bucket).upload(storagePath, image, options));
    }
  }
  return { storage: client.from(bucket), uploadError };
}

export function isSupportedImage(type: string, buffer: Buffer): boolean {
  if (type === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (type === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return (
    type === "image/webp" &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}
