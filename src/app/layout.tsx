import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "时光线 — 人生时间线",
  description: "以时间顺序管理你的多媒体人生记忆",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
