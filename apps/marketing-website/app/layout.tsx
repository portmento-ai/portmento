import type { Metadata } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { absoluteSiteUrl, siteUrl } from "@/lib/site-url";

const jetbrainsMonoHeading = JetBrains_Mono({subsets:['latin'],variable:'--font-heading'});

const figtree = Figtree({subsets:['latin'],variable:'--font-sans'});

const siteTitle = "Portmento — AI enablement & transformation";
const siteDescription = "Australian AI consultancy specialising in AI enablement, education and bespoke technical products.";
const isProductionDeployment = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: siteTitle,
  description: siteDescription,
  alternates: {
    canonical: absoluteSiteUrl("/"),
  },
  robots: {
    index: isProductionDeployment,
    follow: isProductionDeployment,
  },
  openGraph: {
    type: "website",
    siteName: "Portmento",
    url: absoluteSiteUrl("/"),
    title: siteTitle,
    description: siteDescription,
    locale: "en_AU",
    images: [
      {
        url: "/images/portmento-preview.png",
        width: 1200,
        height: 630,
        alt: "Portmento wordmark above a monochrome photo of people at an AI workshop.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/images/portmento-preview.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans", figtree.variable, jetbrainsMonoHeading.variable)}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
