import { projectShareImage, shareImageSize } from "@/lib/og-image";

export const alt = projectShareImage.alt("second-brain");
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return projectShareImage.render("second-brain");
}
