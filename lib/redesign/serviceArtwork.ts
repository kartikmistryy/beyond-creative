import services from "./data/services.data";

export default function serviceArtwork(service: (typeof services)[number]) {
  return `/images/services/${service.slug}.webp`;
}
