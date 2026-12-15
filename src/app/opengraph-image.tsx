import { renderShareImage, shareImageSize } from "@/lib/og-image";
import { profile } from "@/config/portfolio";

export const alt = `${profile.name} — AI engineering portfolio`;
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareImage({
    eyebrow: "AI engineering · Software systems",
    title: profile.name,
    description: profile.introduction,
    footer: profile.availability,
    piece: "knight",
  });
}
