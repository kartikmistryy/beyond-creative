import Image, { type ImageProps } from "next/image";
import type { Media } from "@/lib/db";

type Props = Omit<ImageProps, "src" | "alt" | "fill"> & { media: Media | null; alt?: string };

/** A CMS image that fills its frame. Links to hosts outside next.config.ts are shown as they are. */
export default function CoverImage({ media, alt, ...rest }: Props) {
  if (!media) return null;
  return <Image src={media.url} alt={alt ?? media.alt ?? ""} fill unoptimized={!/^(\/|https:\/\/res\.cloudinary\.com\/)/.test(media.url)} {...rest} />;
}
