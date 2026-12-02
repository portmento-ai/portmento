import Image from "next/image";
import { ArrowUpRight, Hand, MoveDown, Smile, UsersRound } from "lucide-react";
import { HeroLogo } from "@/components/hero-logo";
import { SiteMenu } from "@/components/site-menu";
import { ContactForm } from "@/components/contact-form";

const companyLogos = [
  {
    name: "City of Melbourne",
    src: "/brands/Picture 1.png-1.png",
    width: 779,
    height: 265,
  },
  {
    name: "Prospa",
    src: "/brands/Picture 1.png-2.png",
    width: 957,
    height: 261,
  },
  {
    name: "AFS Logistics",
    src: "/brands/Picture 1.png-3.png",
    width: 449,
    height: 261,
  },
  { name: "Mint", src: "/brands/Picture 1.png-4.png", width: 907, height: 265 },
];

function SectionTag({
  children,
  tone = "orange",
}: {
  children: React.ReactNode;
  tone?: "orange" | "purple" | "blue";
}) {
  const Icon = tone === "orange" ? Hand : tone === "blue" ? Smile : UsersRound;
  return (
    <h2 className={"section-tag section-tag--" + tone}>
      <Icon aria-hidden="true" size={16} strokeWidth={1.7} />
      {children}
    </h2>
  );
}

export default function Home() {
  return (
    <div id="top" className="site-shell">
      <header className="site-header">
        <div className="header-brand-group">
          <a
            href="#top"
            className="header-logo"
            aria-label="Portmento, back to top"
          >
            <Image
              src="/logos/logo.svg"
              alt="Portmento"
              width={340}
              height={96}
              priority
            />
          </a>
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

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <h1 id="hero-title" className="sr-only">
            Portmento — AI enablement and transformation
          </h1>
          <HeroLogo />
          <div className="hero-copy">
            <p>
              We do AI enablement &amp; transformation
              <br />
              <span>*and we build cool stuff too.</span>
            </p>
            <div className="hero-actions">
              <a className="pill-button pill-button--dark" href="#about">
                <MoveDown aria-hidden="true" size={17} /> Our work
              </a>
              <a className="pill-button pill-button--light" href="/events">
                <ArrowUpRight aria-hidden="true" size={16} /> AI Events
              </a>
            </div>
          </div>
        </section>

        <div className="header-image">
          <Image
            src="/images/workshop.webp"
            alt="People gathered around tables at an AI workshop"
            width={2200}
            height={918}
            priority
            sizes="100vw"
          />
        </div>

        <section id="about" className="intro-section">
          <div className="content-wrap">
            <div className="section-heading section-heading--center">
              <SectionTag>We are an</SectionTag>
            </div>
            <p className="intro-statement">
              Australian based AI consultancy specialising in AI enablement
              &amp; education and development of bespoke technical products.
              Including Agents &amp; full stack software.
            </p>
          </div>
        </section>

        <section id="work" className="work-section content-wrap">
          <div className="section-heading">
            <SectionTag tone="purple">We work with</SectionTag>
          </div>
          <div className="work-copy">
            <p className="work-statement">
              Organisations of less than 200 people are our sweet spot, we have
              a small team and prefer to embed during delivery.
            </p>
            <p className="companies-intro">
              Our team has worked with companies such as:
            </p>
          </div>
          <ul
            className="company-grid"
            aria-label="Companies our team has worked with"
          >
            {companyLogos.map((company) => (
              <li className="company-logo" key={company.name}>
                <Image
                  src={company.src}
                  alt={company.name}
                  width={company.width}
                  height={company.height}
                  sizes="(max-width: 520px) calc(100vw - 92px), (max-width: 800px) calc(50vw - 62px), 360px"
                />
              </li>
            ))}
          </ul>
        </section>

        <section id="team" className="team-section content-wrap">
          <div className="section-heading">
            <SectionTag tone="purple">Our team</SectionTag>
          </div>
          <div className="team-list">
            <article className="team-member">
              <div className="team-photo team-photo--morgan">
                <Image
                  src="/images/morgan.webp"
                  alt="Morgan Kinder"
                  width={910}
                  height={1435}
                  sizes="(max-width: 800px) 85vw, 400px"
                />
              </div>
              <div className="team-bio">
                <h3>Morgan Kinder</h3>
                <p className="team-experience">
                  Morgan has six years of experience within strategy and
                  technology consulting. He has managed technical AI software
                  projects, in addition to AI transformation, education, and
                  strategy.
                </p>
                <h4>Experience</h4>
                <ul>
                  <li>
                    AI Strategic Product Manager <span>Propel Ventures</span>
                  </li>
                  <li>
                    Strategy Consultant <span>Monitor Deloitte</span>
                  </li>
                  <li>
                    Bachelors of Engineering &amp; Finance{" "}
                    <span>Monash University</span>
                  </li>
                </ul>
              </div>
            </article>
            <article className="team-member">
              <div className="team-photo team-photo--ashman">
                <Image
                  src="/images/ashman-v2.webp"
                  alt="Ashman Kumar"
                  width={910}
                  height={1104}
                  sizes="(max-width: 800px) 85vw, 400px"
                />
              </div>
              <div className="team-bio">
                <h3>Ashman Kumar</h3>
                <p className="team-experience">
                  Ashman has seven years of experience in Software Development
                  and architecture. He has led local and overseas software
                  delivery teams and brings expertise in Microsoft Cloud
                  services, software design, and AI agent development.
                </p>
                <h4>Previous experience</h4>
                <ul>
                  <li>
                    Software Architect <span>AFS</span>
                  </li>
                  <li>
                    Senior Software Engineer <span>E-Store</span>
                  </li>
                  <li>
                    Bachelors of Engineering &amp; Marketing{" "}
                    <span>Monash University</span>
                  </li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        <section id="contact" className="contact-section">
          <div className="content-wrap">
            <div className="section-heading section-heading--center">
              <SectionTag tone="blue">Get in touch</SectionTag>
            </div>
            <p className="contact-intro">
              Have an idea, a challenge, or a team ready to learn? Leave your
              details and let&apos;s talk.
            </p>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Image
              src="/logos/logo.svg"
              alt="Portmento"
              width={340}
              height={96}
            />
            <p>Good ideas, thoughtfully built.</p>
          </div>
          <div className="footer-links">
            <span>Explore</span>
            <a href="#about">About</a>
            <a href="#work">Who we work with</a>
            <a href="#team">Our team</a>
            <a href="#contact">Get in touch</a>
          </div>
          <div className="footer-links">
            <span>Connect</span>
            <a href="mailto:hello@portmento.co">
              Email <ArrowUpRight size={13} />
            </a>
            <a
              href="https://www.linkedin.com/company/portmento"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight size={13} />
            </a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Portmento</span>
          <span>AI enablement &amp; transformation</span>
        </div>
      </footer>
    </div>
  );
}
