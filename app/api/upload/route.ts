import { createHash } from "node:crypto";
import { requireAdmin } from "@/lib/auth";

/** Signs a direct browser-to-Cloudinary upload. Files skip our server because Vercel caps request bodies at 4.5 MB. */
export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.CLOUDINARY_URL)
    return Response.json({ error: "Uploads aren't set up yet. Paste a link instead." }, { status: 503 });

  // cloudinary://<api key>:<api secret>@<cloud name>
  const { username: apiKey, password: secret, hostname: cloud } = new URL(process.env.CLOUDINARY_URL);
  const signed = {
    allowed_formats: "jpg,png,webp,avif,gif,mp4,webm,mov",
    folder: "beyond-creative",
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  // Cloudinary signs the parameters in alphabetical order, which is how they are written above.
  const payload = Object.entries(signed).map(([name, value]) => `${name}=${value}`).join("&");
  const signature = createHash("sha1").update(payload + secret).digest("hex");
  return Response.json({
    url: `https://api.cloudinary.com/v1_1/${cloud}/auto/upload`,
    fields: { ...signed, api_key: apiKey, signature },
  });
}
