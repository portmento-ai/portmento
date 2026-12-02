const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.portmento.ai";

export const siteUrl = new URL(configuredSiteUrl);

export function absoluteSiteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}
