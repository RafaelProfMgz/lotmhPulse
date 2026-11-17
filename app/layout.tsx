import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "LotmhPulse — O pulso da sua stack",
  description:
    "Status dos serviços que movem a internet. Acompanhe sua stack, incidentes e atualizações em um só lugar.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
