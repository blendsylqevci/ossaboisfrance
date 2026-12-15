"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Locale } from "@/lib/i18n";

type Project = {
  id: string;
  title: string | Record<Locale, string>;
  category: string;
  location?: string;
  images: string[];
  mapUrl?: string;
  video?: string;
};

type RealisationsPageClientProps = {
  locale: Locale;
  dict: any;
};

const projectsData: Project[] = [{
  id: "cottage-en-bois",
  title: {
    fr: "Cottage en bois",
    en: "Timber cottage",
    de: "Landhaus aus Holz",
    nl: "Houten cottage",
  },
  category: "Projet finie",
  images: [
    "/images/realisations/cottage-en-bois/vue-ensemble.avif",
    "/images/realisations/cottage-en-bois/facade.avif",
    "/images/realisations/cottage-en-bois/pignon.avif",
    "/images/realisations/cottage-en-bois/porte-laterale.avif",
  ],
}, {
  id: "cottage-avec-terrasse",
  title: {
    fr: "Cottage avec terrasse couverte",
    en: "Cottage with a covered terrace",
    de: "Landhaus mit überdachter Terrasse",
    nl: "Cottage met overdekt terras",
  },
  category: "Projet finie",
  images: [
    "/images/realisations/cottage-avec-terrasse/vue-ensemble.avif",
    "/images/realisations/cottage-avec-terrasse/angle.avif",
    "/images/realisations/cottage-avec-terrasse/terrasse.avif",
    "/images/realisations/cottage-avec-terrasse/facade.avif",
  ],
}, {
  id: "maison-en-l",
  title: {
    fr: "Maison en L à bardage bois",
    en: "L-shaped house with timber cladding",
    de: "L-förmiges Haus mit Holzfassade",
    nl: "L-vormige woning met houten gevelbekleding",
  },
  category: "Projet finie",
  images: [
    "/images/realisations/maison-en-l/vue-ensemble.avif",
    "/images/realisations/maison-en-l/toiture.avif",
    "/images/realisations/maison-en-l/facade-laterale.avif",
    "/images/realisations/maison-en-l/cour.avif",
  ],
}, {
  id: "ecurie-en-bois",
  title: {
    fr: "Écurie en bois",
    en: "Timber stable",
    de: "Pferdestall aus Holz",
    nl: "Houten paardenstal",
  },
  category: "Projet finie",
  images: [
    "/images/realisations/ecurie-en-bois/vue-ensemble.avif",
    "/images/realisations/ecurie-en-bois/facade.avif",
    "/images/realisations/ecurie-en-bois/entree.avif",
    "/images/realisations/ecurie-en-bois/boxes.avif",
    "/images/realisations/ecurie-en-bois/allee.avif",
  ],
}, {
  id: "maison-laurent",
  title: "MAISON LAURENT",
  category: "Projet finie",
  images: [
    "/images/realisations/maison-laurent/vue-ensemble.avif",
    "/images/realisations/maison-laurent/terrasse.avif",
    "/images/realisations/maison-laurent/facade-laterale.avif",
    "/images/realisations/maison-laurent/entree.avif",
    "/images/realisations/maison-laurent/detail-toiture.avif",
  ],
}, {
  id: "maison-bois-et-enduit",
  title: {
    fr: "Maison à façade bois et enduit",
    en: "House with timber cladding and render",
    de: "Haus mit Holz- und Putzfassade",
    nl: "Woning met hout en pleisterwerk",
  },
  category: "Projet finie",
  images: [
    "/images/realisations/maison-bois-et-enduit/facade-jardin.avif",
    "/images/realisations/maison-bois-et-enduit/entree.avif",
    "/images/realisations/maison-bois-et-enduit/facade-laterale.avif",
    "/images/realisations/maison-bois-et-enduit/pignons.avif",
    "/images/realisations/maison-bois-et-enduit/vue-ensoleillee.avif",
  ],
}, {
  id: "charbonie",
  title: "CHARBONIE",
  category: "Projet finie",
  images: [
    "/images/realisations/charbonie/vue-rue.avif",
    "/images/realisations/charbonie/facade.avif",
    "/images/realisations/charbonie/angle-rue.avif",
    "/images/realisations/charbonie/balcon.avif",
  ],
}, {
  id: "gomes",
  title: "GOMES",
  category: "Projet finie",
  images: [
    "/images/realisations/gomes/vue-ensemble.avif",
    "/images/realisations/gomes/entree.avif",
    "/images/realisations/gomes/vue-laterale.avif",
    "/images/realisations/gomes/garage.avif",
  ],
}, {
  id: "maison-bardage-bois",
  title: { fr: "Maison à bardage bois", en: "Timber-clad house", de: "Haus mit Holzfassade", nl: "Woning met houten gevelbekleding" },
  category: "Projet finie",
  images: [
    "/images/realisations/maison-bardage-bois/terrasse.avif",
    "/images/realisations/maison-bardage-bois/facade-jardin.avif",
    "/images/realisations/maison-bardage-bois/vue-laterale.avif",
    "/images/realisations/maison-bardage-bois/angle.avif",
  ],
}, {
  id: "maison-enduit-blanc",
  title: { fr: "Maison à enduit blanc", en: "White-rendered house", de: "Haus mit weißer Putzfassade", nl: "Woning met wit pleisterwerk" },
  category: "Projet finie",
  images: [
    "/images/realisations/maison-enduit-blanc/garage.avif",
    "/images/realisations/maison-enduit-blanc/entree.avif",
    "/images/realisations/maison-enduit-blanc/baie-vitree.avif",
  ],
}, {
  id: "maison-avec-veranda",
  title: "Maison avec véranda",
  category: "Projet finie",
  images: [
    "/images/realisations/maison-avec-veranda/facade-veranda.webp",
    "/images/realisations/maison-avec-veranda/porche-couvert.webp",
    "/images/realisations/maison-avec-veranda/detail-veranda.webp",
  ],
}, {
  id: "geneve",
  title: "Project A Geneve",
  category: "Projet finie",
  location: "Genève",
  images: ["01", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17"].map(
    (number) => `/images/realisations/geneve/${number}.jpg`
  ),
}, {
  id: "chantier-de",
  title: "Montage sur chantier",
  location: "49.306007, 9.138114",
  category: "Montage sur le site",
  mapUrl: "https://maps.google.com/?q=49.306007,9.138114",
  video: "/images/realisations/chantier-de/montage.mp4",
  images: Array.from({ length: 8 }, (_, index) =>
    `/images/realisations/chantier-de/${String(index + 1).padStart(2, "0")}.webp`
  ),
}];

export function RealisationsPageClient({ locale, dict }: RealisationsPageClientProps) {
  const [activeCategory, setActiveCategory] = useState("Projet finie");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const t = dict?.realisations || {};

  const categoryLabels: Record<string, Record<Locale, string>> = {
    "Projet finie": { fr: "Projet finie", en: "Completed project", de: "Abgeschlossenes Projekt", nl: "Afgerond project" },
    "Projet en cours": { fr: "Projet en cours", en: "Project in progress", de: "Laufendes Projekt", nl: "Lopend project" },
    "Montage sur le site": { fr: "Montage sur le site", en: "On-site assembly", de: "Montage vor Ort", nl: "Montage op locatie" },
    "Fabrication en usine": { fr: "Fabrication en usine", en: "Factory production", de: "Fertigung im Werk", nl: "Productie in de fabriek" },
    "Certification des nos produits": { fr: "Certification des nos produits", en: "Product certification", de: "Produktzertifizierung", nl: "Productcertificering" },
  };

  const categories = Object.keys(categoryLabels);
  const translateCategory = (category: string) => categoryLabels[category][locale];

  // Helper function to translate model titles and details
  const translateTitle = (title: Project["title"]) => {
    if (typeof title !== "string") return title[locale];
    if (title === "Maison avec véranda") {
      return { fr: title, en: "House with a glass veranda", de: "Haus mit Wintergarten", nl: "Woning met serre" }[locale] || title;
    }
    if (title === "Montage sur chantier") {
      return { en: "On-site assembly", de: "Montage vor Ort", nl: "Montage op locatie", fr: title }[locale] || title;
    }
    let output = title;
    if (locale === "en") {
      output = output.replace("Maison ", "House ");
      output = output.replace(" avec Attique", " with Penthouse");
    } else if (locale === "de") {
      output = output.replace("Maison ", "Haus ");
      output = output.replace(" avec Attique", " mit Attika");
    } else if (locale === "nl") {
      output = output.replace("Maison ", "Huis ");
      output = output.replace(" avec Attique", " met Attiek");
    }
    return output;
  };

  const translateLocation = (loc: string) => {
    let output = loc;
    if (locale !== "fr") {
      output = output.replace(", France", "");
    }
    return output;
  };

  const trans = {
    title: t.title || (locale === "en" ? "Our Creations" : locale === "de" ? "Unsere Umsetzungen" : locale === "nl" ? "Onze Realisaties" : "Nos réalisations"),
    subtitle: t.subtitle || (locale === "en"
      ? "Discover our modular timber frame house projects, engineered with precision in our prefabrication factory and assembled across the region."
      : locale === "de" ? "Entdecken Sie unsere modularen Holzrahmenhaus-Projekte, präzise in unserem Werk gefertigt und in der gesamten Region montiert."
      : locale === "nl" ? "Ontdek onze modulaire houtskeletbouwprojecten, met precisie gebouwd in onze fabriek en gemonteerd in de hele regio."
      : "Découvrez nos projets de maisons modulaires à ossature bois, conçues avec précision dans notre usine de préfabrication et installées à travers la France."),
    viewAlbum: locale === "en" ? "View album" : locale === "de" ? "Album ansehen" : locale === "nl" ? "Bekijk album" : "Voir l'album",
    photosCount: (count: number) => locale === "en" ? `${count} photos` : locale === "de" ? `${count} Fotos` : locale === "nl" ? `${count} foto's` : `${count} photos`,
    closeLabel: locale === "en" ? "Close" : locale === "de" ? "Schließen" : locale === "nl" ? "Sluiten" : "Fermer",
    prevLabel: locale === "en" ? "Previous image" : locale === "de" ? "Vorheriges Bild" : locale === "nl" ? "Vorige afbeelding" : "Image précédente",
    nextLabel: locale === "en" ? "Next image" : locale === "de" ? "Nächstes Bild" : locale === "nl" ? "Volgende afbeelding" : "Image suivante"
  };

  const filteredProjects = projectsData.filter((project) => project.category === activeCategory);

  useEffect(() => {
    document.body.style.overflow = selectedProject ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProject]);

  const openLightbox = (project: Project) => {
    setSelectedProject(project);
    setCurrentImageIndex(0);
  };

  const closeLightbox = () => {
    setSelectedProject(null);
  };

  const showNextImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!selectedProject) return;
    setCurrentImageIndex((prev) =>
      prev === selectedProject.images.length - 1 ? 0 : prev + 1
    );
  };

  const showPrevImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!selectedProject) return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? selectedProject.images.length - 1 : prev - 1
    );
  };

  // Keyboard navigation
  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        showNextImage();
      } else if (e.key === "ArrowLeft") {
        showPrevImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  return (
    <section className="realisations-page">
      <div className="container">
        <h1>{trans.title}</h1>
        <p className="realisations-subtitle">
          {trans.subtitle}
        </p>

        {/* ─── CATEGORY FILTERS ─── */}
        <div className="portfolio-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {translateCategory(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* ─── GALLERY GRID ─── */}
      <div className="container gallery-grid">
        {filteredProjects.map((project) => (
          <div
            className="gallery-item clickable"
            key={project.id}
            onClick={() => openLightbox(project)}
          >
            <Image
              src={project.images[0]}
              alt={translateTitle(project.title)}
              width={800}
              height={530}
              sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 30vw"
              quality={90}
              preload={project.id === "australe"}
            />
            <div className="gallery-item-overlay">
              <span className="gallery-item-category">{translateCategory(project.category)}</span>
              <h3 className="gallery-item-title">{translateTitle(project.title)}</h3>
              {project.location && (
                <div className="gallery-item-meta">
                  <span>{translateLocation(project.location)}</span>
                </div>
              )}
              <span className="gallery-view-album">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="album-icon">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                {trans.viewAlbum} ({trans.photosCount(project.images.length)}{project.video && (locale === "fr" ? " + 1 vidéo" : " + 1 video")})
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── PORTFOLIO LIGHTBOX MODAL ─── */}
      {selectedProject && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
            
            {/* Close button */}
            <button className="lightbox-close" onClick={closeLightbox} aria-label={trans.closeLabel}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>

            {/* Main Stage Image */}
            <div className="lightbox-stage">
              {/* Left Nav Arrow */}
              <button className="lightbox-nav prev" onClick={showPrevImage} aria-label={trans.prevLabel}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>

              {/* Standard img tag avoids absolute positioning bugs inside flex layout */}
              <img
                src={selectedProject.images[currentImageIndex]}
                alt={`${translateTitle(selectedProject.title)} - Photo ${currentImageIndex + 1}`}
                className="lightbox-main-img"
              />

              {/* Right Nav Arrow */}
              <button className="lightbox-nav next" onClick={showNextImage} aria-label={trans.nextLabel}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            </div>

            {/* Info Panel: Titles, stats, pagination */}
            <div className="lightbox-info-bar">
              <div className="lightbox-info-left">
                <h2>{translateTitle(selectedProject.title)}</h2>
                <p className="lightbox-meta-details">
                  <span>{translateCategory(selectedProject.category)}</span>
                  {(selectedProject.mapUrl || selectedProject.location) && <span className="dot-sep">•</span>}
                  {selectedProject.mapUrl ? (
                    <a href={selectedProject.mapUrl} target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
                  ) : selectedProject.location && <span>{translateLocation(selectedProject.location)}</span>}
                  {selectedProject.video && (
                    <a href={selectedProject.video} target="_blank" rel="noopener noreferrer">▶ {locale === "fr" ? "Vidéo" : "Video"}</a>
                  )}
                </p>
              </div>
              <div className="lightbox-info-right">
                <span className="lightbox-counter">
                  {currentImageIndex + 1} / {selectedProject.images.length}
                </span>
              </div>
            </div>

            {/* Thumbnails bar (only displays if project has multiple photos) */}
            {selectedProject.images.length > 1 && (
              <div className="lightbox-thumbnails-container">
                <div className="lightbox-thumbnails-list">
                  {selectedProject.images.map((img, idx) => (
                    <button
                      key={idx}
                      className={`lightbox-thumb-btn ${currentImageIndex === idx ? "active" : ""}`}
                      onClick={() => setCurrentImageIndex(idx)}
                    >
                      <div className="lightbox-thumb-img-wrapper">
                        <Image
                          src={img}
                          alt={`Miniature ${idx + 1}`}
                          width={72}
                          height={48}
                          className="lightbox-thumb-img"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </section>
  );
}
