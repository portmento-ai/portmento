import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { House } from "lucide-react";
import { SiteMenu } from "@/components/site-menu";

export const metadata: Metadata = {
  title: "Page under development | Portmento",
  description: "This Portmento page is under development.",
};

export default function NotFound() {
  return (
    <div id="top" className="site-shell not-found-shell">
      <header className="site-header">
        <div className="header-brand-group">
          <Link href="/" className="header-logo" aria-label="Portmento home">
            <Image
              src="/logos/logo.svg"
              alt="Portmento"
              width={340}
              height={96}
            />
          </Link>
          <a
            href="/events"
            className="header-event-logo"
            aria-label="Build by Night events"
          >
            <Image
              src="/logos/build by night logo black.svg"
              alt="Build by Night"
              width={505}
              height={137}
            />
          </a>
        </div>
        <SiteMenu />
      </header>

      <main className="not-found-page" aria-labelledby="not-found-title">
        <section className="not-found-copy">
          <Image
            className="not-found-wordmark"
            src="/404/under development.svg"
            alt="Under development"
            width={945}
            height={133}
            priority
            sizes="(max-width: 800px) 90vw, 48vw"
          />
          <p>
            We’re working on this part of the site. In the meantime, head back
            to Portmento’s home page.
          </p>
          <Link className="not-found-home" href="/">
            Back to home <House aria-hidden="true" size={16} strokeWidth={1.8} />
          </Link>
        </section>

        <div className="not-found-image-frame">
          <Image
            className="not-found-image"
            src="/404/under development image.jpg"
            alt="Workers repairing Melbourne tram tracks"
            fill
            priority
            sizes="(max-width: 800px) 90vw, 44vw"
          />
        </div>
      </main>
    </div>
  );
}
