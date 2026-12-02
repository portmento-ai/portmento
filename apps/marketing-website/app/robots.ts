import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/site-url";

const isProductionDeployment = process.env.VERCEL_ENV === "production";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(isProductionDeployment ? { allow: "/" } : { disallow: "/" }),
    },
    ...(isProductionDeployment
      ? { sitemap: absoluteSiteUrl("/sitemap.xml") }
      : {}),
  };
}
