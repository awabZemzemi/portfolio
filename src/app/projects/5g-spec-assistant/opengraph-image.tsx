import { projectShareImage, shareImageSize } from "@/lib/og-image";

export const alt = projectShareImage.alt("5g-spec-assistant");
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return projectShareImage.render("5g-spec-assistant");
}
