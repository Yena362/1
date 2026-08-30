import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "테모 채점기",
  description: "답지를 한 번 등록해 두고, 내 답만 찍어서 채점하는 자동 채점기.",
  appleWebApp: { capable: true, title: "채점기", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-base font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
