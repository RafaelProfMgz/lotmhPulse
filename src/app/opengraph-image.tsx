import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const runtime = "nodejs";
export const alt = "LotmhPulse — Status dos serviços de tecnologia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image() {
  const font = await readFile(
    join(process.cwd(), "src/app/fonts/JetBrainsMonoNLNerdFont-Social.ttf"),
  );
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 76,
        background: "#141813",
        color: "#e5ecd9",
        fontFamily: "JetBrains",
      }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 35 }}
      >
        <svg width="58" height="58" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="17" fill="#b9d59a" />
          <path
            d="M9 33h13l6-16 9 30 6-14h12"
            fill="none"
            stroke="#263d19"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>LotmhPulse</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 25 }}>
        <div style={{ fontSize: 68, letterSpacing: -2 }}>
          Status dos serviços
        </div>
        <div style={{ fontSize: 24, color: "#adbf9a" }}>
          Componentes, histórico e incidentes.
        </div>
      </div>
      <div style={{ fontSize: 20, color: "#adbf9a" }}>
        lotmhubpulse.lotmhub.com.br
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: "JetBrains", data: font, style: "normal", weight: 400 }],
    },
  );
}
