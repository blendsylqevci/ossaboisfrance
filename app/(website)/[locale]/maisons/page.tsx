import { getPayload } from "payload";
import config from "@/payload.config";
import { HousesArchive, CMSHouseItem, CMSCategoryItem } from "@/components/HousesArchive";
import { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/dictionary";
import { translateText, translateHouseDescription } from "@/lib/translation-helper";
import { Metadata } from "next";
import { getPlanimetryRooms } from "@/lib/planimetry-rooms";
import { getPlanimetryImageCropRight } from "@/lib/planimetry-visual-crop";
import { getHouseMarketingImage, getHouseMarketingBardageImage } from "@/lib/house-marketing-image";


// ISR: cached and revalidated on a 600s safety window; Payload house/option
// edits trigger on-demand revalidation (see lib/revalidate-house.ts).
export const revalidate = 600;
export const dynamicParams = true;

type HousesPageProps = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: HousesPageProps): Promise<Metadata> {
  const { locale } = await params;
  
  const titles = {
    fr: "Modèles de Maisons Ossature Bois | Ossa Bois France",
    en: "Timber Frame House Models | Ossa Bois France",
    de: "Holzrahmenhaus-Modelle | Ossa Bois France",
    nl: "Houtskelet Huismodellen | Ossa Bois France",
  };

  const descriptions = {
    fr: "Découvrez nos modèles de maisons modulaires contemporaines à ossature bois de haute performance thermique conformes à la RE2020.",
    en: "Discover our high thermal performance modular timber frame contemporary house models conforming to RE2020.",
    de: "Entdecken Sie unsere energieeffizienten modularen Holzrahmenhäuser nach dem aktuellen Energiestandard RE2020.",
    nl: "Ontdek onze hoogwaardige modulaire houtskeletwoningmodellen conform de RE2020-normen.",
  };

  const title = titles[locale] || titles.fr;
  const description = descriptions[locale] || descriptions.fr;

  return {
    title,
    description,
    alternates: {
      canonical: `https://ossaboisfrance.com/${locale}/maisons`,
      languages: {
        fr: `https://ossaboisfrance.com/fr/maisons`,
        en: `https://ossaboisfrance.com/en/maisons`,
        de: `https://ossaboisfrance.com/de/maisons`,
        nl: `https://ossaboisfrance.com/nl/maisons`,
      }
    },
    openGraph: {
      title,
      description,
      url: `https://ossaboisfrance.com/${locale}/maisons`,
      type: "website",
    }
  };
}

export default async function HousesPage({ params }: HousesPageProps) {
  const { locale } = await params;
  const [dict, payload] = await Promise.all([
    getDictionary(locale),
    getPayload({ config }),
  ]);
  
  const categoriesPromise = payload.find({
    collection: 'house-categories',
    limit: 100,
    locale: locale,
  });

  const housesPromise = payload.find({
    collection: 'houses',
    limit: 100,
    depth: 1,
    locale: locale,
  });

  const [categoriesRes, housesRes] = await Promise.all([
    categoriesPromise,
    housesPromise,
  ]);

  const categoryOrder = [
    "maison-plein-pied",
    "maison-combles-ammenageable",
    "maison-sans-faitage",
    "maison-toitu-terrasse",
    "maison-avec-etage"
  ];

  const categorySlugToKey: Record<string, string> = {
    "maison-toitu-terrasse": "terrace",
    "maison-sans-faitage": "terraceEtage",
    "maison-plein-pied": "plainPied",
    "maison-combles-ammenageable": "combles",
    "maison-avec-etage": "etage"
  };

  // Map to client-friendly props
  const categories: CMSCategoryItem[] = categoriesRes.docs
    .map((doc) => {
      const key = categorySlugToKey[doc.slug];
      const categoriesObj = dict.header?.categories as Record<string, string> | undefined;
      const translatedTitle = key && categoriesObj?.[key] ? categoriesObj[key] : translateText(doc.name, locale);
      return {
        id: doc.slug,
        title: translatedTitle,
        slug: doc.slug,
      };
    })
    .sort((a, b) => {
      const idxA = categoryOrder.indexOf(a.id);
      const idxB = categoryOrder.indexOf(b.id);
      return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
    });

  const houses: CMSHouseItem[] = housesRes.docs.map((doc) => {
    const imageUrl = typeof doc.defaultImage === 'object' ? doc.defaultImage?.url : '';
    const finalImageUrl = typeof doc.finalImage === 'object' ? doc.finalImage?.url : '';
    const planimetryUrl = typeof doc.planimetry === 'object' ? doc.planimetry?.url : '';
    const planimetryVisualUrl =
      typeof doc.planimetryVisual === 'object' ? doc.planimetryVisual?.url : '';
    const catObj = typeof doc.category === 'object' ? doc.category : null;
    
    return {
      slug: doc.slug,
      title: translateText(doc.title, locale),
      categoryName: translateText(catObj?.name || 'Maison', locale),
      categorySlug: catObj?.slug || '',
      description: translateHouseDescription(doc.description || doc.subheading || '', doc.slug, locale),
      image: getHouseMarketingImage(doc.slug, imageUrl || ''),
      imageBardage: getHouseMarketingBardageImage(doc.slug, finalImageUrl || ''),
      neto: doc.perdhesa?.neto || null,
      bruto: doc.perdhesa?.bruto || null,
      planimetry: planimetryUrl || null,
      planimetryVisual: planimetryVisualUrl || null,
      planimetryImageCropRight: getPlanimetryImageCropRight(doc.slug),
      planimetryRooms: getPlanimetryRooms(doc.slug, doc.planimetryDetails, locale),
    };
  });

  const plainPied = categories.find((category) => category.slug === "maison-plein-pied");
  const roofDescription = {
    fr: "Maison de plain-pied à toiture à deux pans, présentée en enduit blanc et en bardage bois.",
    en: "Single-storey home with a pitched roof, shown in white render and timber cladding.",
    de: "Eingeschossiges Haus mit Satteldach, in weißem Putz und mit Holzfassade dargestellt.",
    nl: "Gelijkvloerse woning met zadeldak, afgebeeld met wit pleisterwerk en houten gevelbekleding.",
  };
  if (plainPied) {
    for (const [model, title] of [["boreale", "Boréale"], ["escape-villa", "Escape Villa"]]) {
      const slug = model + "-me-kulm";
      if (houses.some((house) => house.slug === slug)) continue;
      houses.push({
        slug, title, categorySlug: plainPied.slug, categoryName: plainPied.title,
        description: roofDescription[locale],
        image: `/images/marketing/${model}-toiture-enduit.webp`,
        imageBardage: `/images/marketing/${model}-toiture-bardage.webp`,
        catalogOnly: true,
      });
    }
  }

  return (
    <HousesArchive 
      locale={locale} 
      initialHouses={houses} 
      initialCategories={categories} 
      dict={dict.archive}
    />
  );
}
