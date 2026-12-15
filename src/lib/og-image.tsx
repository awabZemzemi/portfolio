import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { shapes, type PieceType } from "@/components/chess/pieces";
import type { Piece } from "@/components/piece-icon";
import { profile, projects } from "@/config/portfolio";

export const shareImageSize = { width: 1200, height: 630 };

// The palette of the site's dark theme. Share images are drawn outside the page, so CSS variables are not available.
const colors = { bg: "#121713", surface: "#191f1a", cream: "#f3efe5", secondary: "#bbc3b9", muted: "#b1bbaf", gold: "#c0a170", light: "#74927b", dark: "#2b3f31", border: "#343c34" };
const letters: Record<Piece, PieceType> = { rook: "r", knight: "n", bishop: "b", queen: "q", pawn: "p" };
const font = (file: string) => readFile(path.join(process.cwd(), "src/assets/fonts", file));

/** One 1200×630 card: a label, a title, a sentence and a footer, beside a corner of the board with the page's piece. */
export async function renderShareImage({ eyebrow, title, description, footer, piece }: { eyebrow: string; title: string; description: string; footer: string; piece: Piece }) {
  const [display, sans, mono] = await Promise.all([font("BricolageGrotesque-SemiBold.ttf"), font("IBMPlexSans-Regular.ttf"), font("IBMPlexMono-Regular.ttf")]);
  const square = 105;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: colors.bg, color: colors.cream, fontFamily: "Plex Sans" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 780, padding: "64px 0 60px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontFamily: "Bricolage" }}>
            <div style={{ display: "flex", flexWrap: "wrap", width: 34, height: 34, marginRight: 16 }}>
              {[colors.gold, colors.light, colors.light, colors.gold].map((color, index) => <div key={index} style={{ width: 15, height: 15, margin: 1, background: color }} />)}
            </div>
            {profile.name}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Plex Mono", fontSize: 22, letterSpacing: 2.5, color: colors.gold, textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ marginTop: 18, fontFamily: "Bricolage", fontSize: title.length > 14 ? 76 : 92, lineHeight: 1.04, letterSpacing: -3 }}>{title}</div>
            <div style={{ marginTop: 26, fontSize: description.length > 150 ? 25 : 29, lineHeight: 1.42, color: colors.secondary }}>{description}</div>
          </div>
          <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 21, color: colors.muted }}>{footer}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", flexGrow: 1, paddingRight: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", width: square * 3, height: square * 6 }}>
            {Array.from({ length: 18 }, (_, index) => {
              const lightSquare = (Math.floor(index / 3) + index % 3) % 2 === 0;
              return (
                <div key={index} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: square, height: square, background: lightSquare ? colors.light : colors.dark }}>
                  {index === 7 && (
                    <svg viewBox="0 0 40 40" width={square - 14} height={square - 14} fill={colors.gold} stroke={colors.bg} strokeWidth="1.4" strokeLinejoin="round">{shapes[letters[piece]]}</svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: [
        { name: "Bricolage", data: display, weight: 600, style: "normal" },
        { name: "Plex Sans", data: sans, weight: 400, style: "normal" },
        { name: "Plex Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}

/** Share image of a case study, drawn from the same entry as its card on the home page. */
export const projectShareImage = {
  alt: (id: string) => `${project(id).title} — case study by ${profile.name}`,
  render(id: string) {
    const { category, title, description, technologies, piece } = project(id);
    return renderShareImage({ eyebrow: `Case study · ${category.split(" · ")[0]}`, title, description, footer: technologies.join(" · "), piece });
  },
};

function project(id: string) {
  const entry = projects.find(item => item.id === id);
  if (!entry) throw new Error(`No project "${id}" for a share image.`);
  return entry;
}
