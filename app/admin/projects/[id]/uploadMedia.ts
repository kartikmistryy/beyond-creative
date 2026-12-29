import type { Media } from "@/lib/db";

/** Sends the file straight from the browser to Cloudinary; our server only signs the request. */
export async function uploadMedia(file: File): Promise<Media> {
  const signed = await fetch("/api/upload", { method: "POST" });
  const { url, fields, error } = await signed.json();
  if (!signed.ok) throw new Error(error);

  const body = new FormData();
  for (const [name, value] of Object.entries<string>(fields)) body.append(name, value);
  body.append("file", file);
  const uploaded = await fetch(url, { method: "POST", body });
  const result = await uploaded.json();
  if (!uploaded.ok) throw new Error(result.error?.message ?? "Upload failed");

  if (result.resource_type === "video") return { url: result.secure_url, type: "video" };
  // Let Cloudinary pick the format and quality, and cap very large photos.
  return { url: result.secure_url.replace("/upload/", "/upload/f_auto,q_auto,c_limit,w_2400/"), type: "image" };
}
