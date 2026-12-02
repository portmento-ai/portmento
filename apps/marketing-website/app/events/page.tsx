import type { Metadata } from "next";
import Image from "next/image";
import { SiteMenu } from "@/components/site-menu";
import { absoluteSiteUrl } from "@/lib/site-url";

const pageTitle = "Events | Portmento";
const pageDescription = "Upcoming Portmento events and gatherings.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: absoluteSiteUrl("/events"),
  },
  openGraph: {
    type: "website",
    siteName: "Portmento",
    url: absoluteSiteUrl("/events"),
    title: pageTitle,
    description: pageDescription,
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
    title: pageTitle,
    description: pageDescription,
    images: ["/images/portmento-preview.png"],
  },
};

export default function EventsPage() {
  return (
    <div id="top" className="site-shell events-shell">
      <header className="site-header">
        <div className="header-brand-group">
          <a href="/" className="header-logo" aria-label="Portmento home">
            <Image
              src="/logos/logo.svg"
              alt="Portmento"
              width={340}
              height={96}
            />
          </a>
          <a
            href="/events"
            className="header-event-logo"
            aria-label="Build by Night events"
          >
            <Image
              src="/logos/build by night logo.svg"
              alt="Build by Night"
              width={842}
              height={181}
            />
          </a>
        </div>
        <SiteMenu />
      </header>

      <main className="events-page">
        <div className="events-layout">
          <div className="events-left-column">
            <section className="events-story" aria-labelledby="events-heading">
              <h1 id="events-heading">Events</h1>
              <div className="events-copy">
                <p>
                  We started Build by Night out of our passion for educating and
                  making AI accessible.
                </p>
                <p>
                  Our events are beginner friendly, low cost (free when we can),
                  and come with zero strings attached.
                </p>
              </div>
            </section>

            <figure
              className="events-photo-collage"
              aria-label="Photos from Build by Night events"
            >
              <Image
                className="events-photo events-photo--group"
                src="/event photos/event photo 3.png"
                alt="Attendees at a Build by Night event"
                width={386}
                height={356}
                sizes="(max-width: 520px) 60vw, 30vw"
              />
              <Image
                className="events-photo events-photo--speaker"
                src="/event photos/event photo 2.png"
                alt="A speaker presenting an AI project"
                width={262}
                height={391}
                sizes="(max-width: 520px) 44vw, 22vw"
              />
              <Image
                className="events-photo events-photo--workshop"
                src="/event photos/event photo 1.png"
                alt="Workshop participants sharing their work"
                width={295}
                height={343}
                sizes="(max-width: 520px) 48vw, 24vw"
              />
            </figure>
          </div>

          <div className="events-right-column">
            <div className="events-image-frame">
              <Image
                className="events-image"
                src="/images/melbourne image square.png.webp"
                alt="Black and white view of a busy historic Melbourne street"
                fill
                priority
                sizes="(max-width: 520px) 100vw, 46vw"
              />
              <Image
                className="events-partner-logo"
                src="/logos/build by night logo.svg"
                alt="Build by Night"
                width={842}
                height={181}
                priority
                sizes="(max-width: 520px) 88vw, 40vw"
              />
            </div>

            <aside
              className="events-calendar-panel"
              aria-label="Upcoming events"
            >
              <iframe
                className="events-calendar"
                src="https://luma.com/embed/calendar/cal-GbE95syS4sJAG8m/events"
                title="Portmento events calendar"
                allowFullScreen
                aria-hidden="false"
                tabIndex={0}
              />
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
