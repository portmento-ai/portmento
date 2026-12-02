"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const variants = [
  { src: "/logos/Portmento-7.svg", width: 1239, height: 124, displayWidth: 94 },
  { src: "/logos/Portmento-2.svg", width: 801, height: 132, displayWidth: 74 },
  { src: "/logos/Portmento-3.svg", width: 730, height: 156, displayWidth: 65 },
  { src: "/logos/Portmento-4.svg", width: 678, height: 116, displayWidth: 72 },
  { src: "/logos/Portmento-5.svg", width: 825, height: 93, displayWidth: 89 },
  { src: "/logos/Portmento-6.svg", width: 517, height: 98, displayWidth: 69 },
];

export function HeroLogo() {
  const [variant, setVariant] = useState(0);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
  }, []);

  function queueSwap() {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setVariant((current) => (current + 1) % variants.length);
      hoverTimer.current = null;
    }, 150);
  }

  function cancelSwap() {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  }

  return (
    <div className="hero-logo" onPointerEnter={(event) => { if (event.pointerType === "mouse" || event.pointerType === "pen") queueSwap(); }} onPointerLeave={cancelSwap}>
      {variants.map(({ src, width, height, displayWidth }, index) => (
        <Image
          key={src}
          className={index === variant ? "hero-logo-image hero-logo-image--active" : "hero-logo-image"}
          src={src}
          alt={index === variant ? "Portmento" : ""}
          aria-hidden={index !== variant}
          width={width}
          height={height}
          loading="eager"
          style={{ width: `${displayWidth}%` }}
        />
      ))}
    </div>
  );
}
