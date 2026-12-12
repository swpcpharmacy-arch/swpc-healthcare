import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Sans_Thai, Sarabun, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import NavigationProgressBar from "@/components/ui/NavigationProgressBar";

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SWPC Healthcare — งานเภสัชกรรมปฐมภูมิและคุ้มครองผู้บริโภค",
  description:
    "ระบบสารสนเทศบริหารจัดการงานเภสัชกรรมปฐมภูมิ การเฝ้าระวังความคลาดเคลื่อนทางยา การคุ้มครองผู้บริโภค และเยี่ยมบ้านเภสัชกรรม INHOMESSS เครือข่ายอำเภอสวรรคโลก",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${ibmPlexSansThai.variable} ${sarabun.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased font-sans bg-[#F7FAF9] text-slate-900 selection:bg-teal-600/15 selection:text-teal-950">
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
