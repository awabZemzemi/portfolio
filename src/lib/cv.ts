import { statSync } from "node:fs";
import path from "node:path";
import { links } from "@/config/portfolio";

/** The CV's public path, or undefined when the file has not been added to public/. */
export function cvPath() {
  return links.cv && statSync(path.join(process.cwd(), "public", links.cv), { throwIfNoEntry: false })?.isFile() ? links.cv : undefined;
}
