import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RobloxNews — Noticias, actualizaciones y eventos",
  description: "Sigue las actualizaciones, eventos y anuncios de tus experiencias favoritas de Roblox.",
  applicationName: "RobloxNews"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
