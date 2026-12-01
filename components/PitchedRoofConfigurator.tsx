"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HouseTitleDispatcher } from "@/components/HouseTitleDispatcher";
import type { Locale } from "@/lib/i18n";

export function PitchedRoofConfigurator({ model, locale, back, price, quote }: {
  model: { title: string; imagePrefix: string };
  locale: Locale;
  back: string;
  price: string;
  quote: string;
}) {
  const [facade, setFacade] = useState<"enduit" | "bardage">("enduit");
  const labels = {
    fr: ["Façade", "Enduit blanc", "Bardage bois"],
    en: ["Facade", "White render", "Timber cladding"],
    de: ["Fassade", "Weißer Putz", "Holzverkleidung"],
    nl: ["Gevel", "Wit pleisterwerk", "Houten gevelbekleding"],
  }[locale];
  return (
    <section className="house-detail-shell">
      <HouseTitleDispatcher title={model.title} />
      <div className="container house-detail-back">
        <Link href={`/${locale}/maisons`}>← {back}</Link>
      </div>
      <div className="container house-detail-hero">
        <div className="house-detail-media">
          <Image src={`/images/marketing/${model.imagePrefix}-toiture-${facade}.webp`} alt={model.title + " — " + labels[facade === "bardage" ? 2 : 1]} width={1800} height={1013} preload />
        </div>
        <div className="house-detail-copy">
          <h1>{model.title}</h1>
          <h2>{labels[0]}</h2>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {(["enduit", "bardage"] as const).map((value, index) => (
              <button type="button" key={value} onClick={() => setFacade(value)}
                aria-pressed={facade === value}
                style={{ fontWeight: facade === value ? 700 : 400, textDecoration: facade === value ? "underline" : "none" }}>
                {labels[index + 1]}
              </button>
            ))}
          </div>
          <p>{price}</p>
          <Link className="house-detail-cta" href={`/${locale}/contact`}>{quote}</Link>
        </div>
      </div>
    </section>
  );
}
