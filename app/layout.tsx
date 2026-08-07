import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

const title = "FaceFizz.fun｜实时趣味相机";
const description = "免费在线趣味相机：60种实时鬼脸滤镜、贴纸、节日装扮、趣味相框与AI背景替换。无需注册，画面默认只在浏览器本地处理。";
const canonicalUrl = "https://facefizz.fun/";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  return {
    metadataBase: new URL(origin),
    title,
    description,
    applicationName: "FaceFizz",
    keywords: ["在线趣味相机", "鬼脸滤镜", "在线拍照", "自拍特效", "节日相机", "AI背景替换", "funny camera", "face filters", "photo booth", "selfie effects"],
    alternates: { canonical: canonicalUrl },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "32x32" },
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-512.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
    openGraph: { title, description, type: "website", url: canonicalUrl, siteName: "FaceFizz", locale: "zh_CN", images: [`${origin}/og.png`] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og.png`] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${canonicalUrl}#website`,
        url: canonicalUrl,
        name: "FaceFizz",
        alternateName: "FaceFizz.fun",
        description,
        inLanguage: ["zh-CN", "zh-TW", "en", "ja", "ko", "th", "ms"],
      },
      {
        "@type": "WebApplication",
        "@id": `${canonicalUrl}#app`,
        name: "FaceFizz",
        url: canonicalUrl,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any modern web browser",
        browserRequirements: "Requires JavaScript and camera permission",
        description,
        image: `${canonicalUrl}og.png`,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: ["60 real-time camera effects", "Face warps", "Festival themes", "AI background replacement", "Local browser processing", "Seven interface languages"],
        isAccessibleForFree: true,
      },
    ],
  };

  return <html lang="zh-CN"><body className={`${geist.variable} ${mono.variable}`}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />{children}</body></html>;
}
