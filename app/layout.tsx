import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Repair Report — สร้างรายงานงานซ่อม",
  description: "กรอกข้อมูลงบประมาณและความคืบหน้า แล้วสร้างรายงานพร้อมดาวน์โหลดเป็นรูปภาพ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
