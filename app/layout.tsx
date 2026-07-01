import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "海南 AI 国际文旅官",
  description: "让 AI 带世界看见海南"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
