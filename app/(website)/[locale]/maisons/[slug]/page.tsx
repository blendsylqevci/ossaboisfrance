import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getPayload } from "payload";
import config from "@/payload.config";
import { HouseConfigurator } from "@/components/HouseConfigurator";
import { mapHouseDocToConfiguratorData } from "@/lib/house-mapper";
import { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/dictionary";
import { translateText, translateHouseDescription } from "@/lib/translation-helper";
import { safeJsonLd } from "@/lib/json-ld";
import { HouseTitleDispatcher } from "@/components/HouseTitleDispatcher";
import { Metadata } from "next";
import { cache } from "react";

const slugRedirects: Record<string, string> = {
  "emeraude-toiture-terrasse": "emeraude-avec-attique",
  "emeraude-me-atike": "emeraude-avec-attique",
  "flora-me-atike": "flora-avec-attique",
  "france-etage-me-atike": "france-etage-avec-attique",
  "liberte-etage-me-atike": "liberte-etage-avec-attique",
  "enea-me-atike": "enea-avec-attique",
  "forest-side-cabin-me-atike": "forest-side-cabin-avec-attique",
  "monna-me-atike": "monna-avec-attique",
  "ambre-me-atike": "ambre-avec-attique",
  "boreale-me-atike": "boreale-avec-attique",
  "asebra-me-atike": "asebra-avec-attique",
  "maison-enea-me-kulm": "enea-avec-toit",
  "asebra-me-kulm": "asebra-avec-toit",
  "calme-me-atike": "calme-avec-attique",
  "maison-calme": "calme-avec-attique",
  "escape-villa-me-atike": "escape-villa-avec-attique",
  "melodie-me-atike": "melodie-avec-attique",
  "palma-etage-me-atike": "palma-etage-avec-attique",
  "regence-me-atike": "regence-avec-attique",
  "sira-me-atike": "sira-avec-attique",
  "symphonie-me-atike": "symphonie-avec-attique",
  "marinela-me-atike": "marinela-avec-attique",
  "maison-2-etage-me-atike": "maison-2-etages-avec-attique",
  "emmy-house-etage-toiture-terrasse": "maison-emmy",
  "mountain-valley-villa": "mountain-valley-villa-comble",
};

// ISR: pages are statically cached and revalidated. House/option edits in
// Payload trigger on-demand revalidation (see lib/revalidate-house.ts), so the
// 600s window is only a safety net. Media URLs are stable (public, unsigned).
export const revalidate = 600;
export const dynamicParams = true;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ossaboisfrance.com";

type HouseDetailPageProps = {
  params: Promise<{ locale: Locale; slug: string }>;
  searchParams: Promise<{ facade?: string }>;
};

const pitchedRoofModels = new Map([
  ["boreale-me-kulm", { title: "Boréale", imagePrefix: "boreale" }],
  ["escape-villa-me-kulm", { title: "Escape Villa", imagePrefix: "escape-villa" }],
]);

const getHouseBySlug = cache(async (locale: Locale, slug: string) => {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'houses',
    where: { slug: { equals: slug } },
    locale,
    limit: 1,
  });

  return result.docs[0] ?? null;
});

export async function generateMetadata({ params }: HouseDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  
  // Resolve redirected slugs for metadata to prevent indexing duplicate pages
  const resolvedSlug = slugRedirects[slug] || slug;

  try {
    const houseDoc = await getHouseBySlug(locale, resolvedSlug);
    if (!houseDoc) {
      const model = pitchedRoofModels.get(resolvedSlug);
      return model ? { title: model.title + " | Ossa Bois France" } : {};
    }
    const rawTitle = typeof houseDoc.title === 'string' ? houseDoc.title : 'Maison';
    const translatedTitle = translateText(rawTitle, locale);
    
    const pageTitle = `${translatedTitle} | Ossa Bois France`;
    const descriptionText = translateHouseDescription(
      houseDoc.description || houseDoc.subheading || '',
      resolvedSlug,
      locale
    );

    const imageUrl = typeof houseDoc.defaultImage === 'object' ? houseDoc.defaultImage?.url : '';

    return {
      title: pageTitle,
      description: descriptionText,
      alternates: {
        canonical: `https://ossaboisfrance.com/${locale}/maisons/${resolvedSlug}`,
        languages: {
          fr: `https://ossaboisfrance.com/fr/maisons/${resolvedSlug}`,
          en: `https://ossaboisfrance.com/en/maisons/${resolvedSlug}`,
          de: `https://ossaboisfrance.com/de/maisons/${resolvedSlug}`,
          nl: `https://ossaboisfrance.com/nl/maisons/${resolvedSlug}`,
        }
      },
      openGraph: {
        title: pageTitle,
        description: descriptionText,
        url: `https://ossaboisfrance.com/${locale}/maisons/${resolvedSlug}`,
        images: imageUrl ? [{ url: imageUrl }] : [],
        type: "website",
      }
    };
  } catch (e) {
    console.error('Failed to generate metadata:', e);
    return {};
  }
}

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config });
    const houses = await payload.find({
      collection: 'houses',
      limit: 100,
      select: { slug: true }
    });
    return houses.docs.map((doc) => ({
      slug: doc.slug,
    }));
  } catch (e) {
    console.error('Failed to generate static params:', e);
    return [];
  }
}

export default async function HouseDetailPage({ params, searchParams }: HouseDetailPageProps) {
  const { locale, slug } = await params;

  // Perform permanent 308 redirect if the requested slug is an old one
  const targetNewSlug = slugRedirects[slug];
  if (targetNewSlug) {
    permanentRedirect(`/${locale}/maisons/${targetNewSlug}`);
  }

  const payloadPromise = getPayload({ config });
  const globalOptionsPromise = payloadPromise.then((payload) =>
    payload
      .findGlobal({
        slug: 'house-options',
        locale,
        depth: 2,
      })
      .catch((error) => {
        console.error('Failed to fetch global house options:', error);
        return null;
      })
  );

  const [dict, payload, houseDoc, globalOptions] = await Promise.all([
    getDictionary(locale),
    payloadPromise,
    getHouseBySlug(locale, slug),
    globalOptionsPromise,
  ]);

  if (!houseDoc) {
    const model = pitchedRoofModels.get(slug);
    if (model) {
      const facade = (await searchParams).facade === "bardage" ? "bardage" : "enduit";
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
            <Link href={`/${locale}/maisons`}>← {dict.configurator.labels.backToModels}</Link>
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
                  <Link key={value} href={`/${locale}/maisons/${slug}?facade=${value}`} scroll={false}
                    aria-current={facade === value ? "true" : undefined}
                    style={{ fontWeight: facade === value ? 700 : 400, textDecoration: facade === value ? "underline" : "none" }}>
                    {labels[index + 1]}
                  </Link>
                ))}
              </div>
              <p>{dict.configurator.labels.priceOnRequest}</p>
              <Link className="house-detail-cta" href={`/${locale}/contact`}>{dict.configurator.labels.askQuote}</Link>
            </div>
          </div>
        </section>
      );
    }
    notFound();
  }

  // Pre-fetch house-specific overridden media URLs from dynamicFieldsConfig
  const mediaMap: Record<string, string> = {};
  const configObj = houseDoc.dynamicFieldsConfig
    ? typeof houseDoc.dynamicFieldsConfig === 'string'
      ? JSON.parse(houseDoc.dynamicFieldsConfig)
      : houseDoc.dynamicFieldsConfig
    : {};

  const mediaIds: string[] = [];
  for (const fieldSlug in configObj) {
    const fieldConf = configObj[fieldSlug];
    if (fieldConf && fieldConf.enabled && fieldConf.options) {
      for (const layerKey in fieldConf.options) {
        const mediaId = fieldConf.options[layerKey];
        if (mediaId && typeof mediaId === 'string') {
          mediaIds.push(mediaId);
        }
      }
    }
  }

  const uniqueMediaIds = Array.from(new Set(mediaIds));

  if (uniqueMediaIds.length > 0) {
    try {
      const mediaDocs = await payload.find({
        collection: 'media',
        where: {
          id: {
            in: uniqueMediaIds,
          },
        },
        limit: uniqueMediaIds.length,
        depth: 0,
      });
      if (mediaDocs && mediaDocs.docs) {
        mediaDocs.docs.forEach((doc: any) => {
          mediaMap[doc.id] = doc.url || '';
        });
      }
    } catch (err) {
      console.error('Failed to pre-fetch override media docs:', err);
    }
  }

  const configuratorConfig = mapHouseDocToConfiguratorData(houseDoc, globalOptions, mediaMap, locale);

  const seoTitle = translateText(houseDoc.title, locale);
  const seoImageUrl =
    typeof houseDoc.defaultImage === "object" ? houseDoc.defaultImage?.url : "";
  const canonicalUrl = `${SITE_URL}/${locale}/maisons/${slug}`;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: seoTitle,
    image: seoImageUrl ? [seoImageUrl] : undefined,
    description: translateHouseDescription(
      houseDoc.description || houseDoc.subheading || "",
      houseDoc.slug,
      locale
    ),
    brand: { "@type": "Brand", name: "Ossa Bois France" },
    category: "Maison à ossature bois",
    url: canonicalUrl,
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/${locale}` },
      { "@type": "ListItem", position: 2, name: "Maisons", item: `${SITE_URL}/${locale}/maisons` },
      { "@type": "ListItem", position: 3, name: seoTitle, item: canonicalUrl },
    ],
  };
  const JsonLd = (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
    </>
  );

  // If it's a configurator house, render the visual configurator component
  if (configuratorConfig) {
    return (
      <>
        {JsonLd}
        <HouseConfigurator config={configuratorConfig} locale={locale} dict={dict.configurator} />
      </>
    );
  }

  // Otherwise, render the standard house detail page
  const defaultImageUrl = typeof houseDoc.defaultImage === 'object' ? houseDoc.defaultImage?.url : '';
  const categoryName = typeof houseDoc.category === 'object' ? houseDoc.category?.name : '';

  const translatedCategoryName = translateText(categoryName, locale);
  const translatedTitle = translateText(houseDoc.title, locale);
  const translatedDescription = translateHouseDescription(houseDoc.description || houseDoc.subheading || '', houseDoc.slug, locale);

  return (
    <section className="house-detail-shell">
      {JsonLd}
      <HouseTitleDispatcher title={translatedTitle} />
      <div className="container house-detail-back">
        <Link href={`/${locale}/maisons`}>← {dict.configurator.labels.backToModels}</Link>
      </div>

      <div className="container house-detail-hero">
        <div className="house-detail-media">
          {defaultImageUrl && (
            <Image
              src={defaultImageUrl}
              alt={translatedTitle}
              width={1400}
              height={930}
              sizes="(max-width: 980px) 100vw, 58vw"
              quality={90}
              preload
            />
          )}
        </div>
        <div className="house-detail-copy">
          <p className="house-detail-category">{translatedCategoryName}</p>
          <h1>{translatedTitle}</h1>
          <p>{translatedDescription}</p>
          <div className="house-detail-price">
            <strong>{dict.configurator.labels.priceOnRequest}</strong>
          </div>
          <div className="house-detail-status">
            <strong>{dict.configurator.labels.configuratorPrep}</strong>
            <p>
              {dict.configurator.labels.configuratorPrepDesc}
            </p>
          </div>
          <Link className="house-detail-cta" href={`/${locale}/contact`}>
            {dict.configurator.labels.askQuote}
          </Link>
        </div>
      </div>
    </section>
  );
}
