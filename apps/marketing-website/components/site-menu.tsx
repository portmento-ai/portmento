"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const links = [
  { label: "Home", icon: "🏠", href: "/", current: true },
  { label: "About", icon: "👋", href: "/#about" },
  { label: "Blog", icon: "📖", href: "/blog" },
  { label: "Events", icon: "📅", href: "/events" },
  { label: "Team", icon: "👥", href: "/#team" },
  { label: "Contact us", icon: "💬", href: "/#contact" },
];

export function SiteMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className="menu-button"
        size="icon"
        aria-label="Open navigation"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span
          className="menu-button-line menu-button-line--top"
          aria-hidden="true"
        />
        <span className="menu-button-line" aria-hidden="true" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="menu-sheet" side="right">
          <SheetHeader className="menu-sheet-header">
            <SheetTitle className="sr-only">Portmento navigation</SheetTitle>
            <a
              className="menu-sheet-logo"
              href="#top"
              onClick={() => setOpen(false)}
              aria-label="Portmento home"
            >
              <Image
                src="/logos/Portmento-logo-white.svg"
                alt="Portmento"
                width={340}
                height={96}
              />
            </a>
          </SheetHeader>
          <nav className="menu-links" aria-label="Main navigation">
            {links.map(({ label, icon, href, current }) => (
              <a
                className="menu-link"
                key={label}
                href={href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="menu-link-icon" aria-hidden="true">
                  {icon}
                </span>
                <span>{label}</span>
              </a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
