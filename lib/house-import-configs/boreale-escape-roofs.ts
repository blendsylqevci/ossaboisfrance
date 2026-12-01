import type { HouseImportConfig, HouseFileMappingEntry } from "@/lib/house-import";
import { DEFAULT_STRUCTURE_INFO_FR, FRANCE_KULM_ENABLE_FLAGS, PLACEHOLDER_WINDOWS } from "@/lib/house-import-shared";

function roofImport(title: string, folder: string, rainScreen: string, exteriorWool: string): HouseImportConfig {
  const defaultImageFile = folder + " 7.jpg";
  const finalImageFile = folder + " 10.jpg";
  const layers = [
    [folder.startsWith("boreale") ? "1. Prapavija.png" : "1. prapavija.png", "backgroundLayer", "Arrière-plan"],
    ["2. kons.png", "constructionLayer", "Structure bois"],
    ["3. lesh guri.png", "iso_inter_roche", "Laine de roche intérieure"],
    ["4. lesh druri.png", "iso_inter_bois", "Laine de bois"],
    ["5. lesh xhami.png", "iso_inter_verre", "Laine de verre"],
    ["6. stiropori.png", "iso_ext_polystyrene", "Polystyrène extérieur"],
    [exteriorWool, "iso_ext_roche_comprimee", "Laine de roche extérieure"],
    ["8. fibra.png", "iso_ext_fibre", "Fibre de bois"],
    [rainScreen, "couverture_pare_pluie_lattage", "Pare-pluie et lattage"],
    ["10. fasada e bardhe.png", "facade_blanche", "Enduit blanc"],
    ["11. fasada arish.png", "facade_bardage", "Bardage bois"],
    ["12. dritaret alumin.png", "windows_aluminium", "Fenêtres aluminium"],
    ["13. dritaret pvc.png", "windows_pvc", "Fenêtres PVC"],
    ["14. qeremidet.png", "couverture_tuiles_gouttieres", "Couverture en tuiles"],
    ["15. llamarina.png", "couverture_bac_acier_gouttieres", "Couverture en bac acier"],
  ];
  const fileMapping: Record<string, HouseFileMappingEntry> = {
    [defaultImageFile]: { field: "defaultImage", mediaType: "hero", alt: title + " — enduit" },
    [finalImageFile]: { field: "finalImage", mediaType: "final_render", alt: title + " — bardage" },
  };
  for (const [filename, field, label] of layers) {
    const mediaType = field === "backgroundLayer" ? "hero" : field === "constructionLayer" ? "construction_layer" : "material_layer";
    fileMapping[filename] = { field, mediaType, alt: title + " — " + label };
  }
  return {
    slug: folder.replaceAll(" ", "-"), layersFolderName: folder, logLabel: "Import " + title,
    categorySlug: "maison-plein-pied", defaultImageFile, finalImageFile, fileMapping,
    requiredLayerFields: layers.map(([, field]) => field), preservePricingOnUpdate: true,
    buildHousePayload: (category) => ({
      title, category, description: title + " est une maison de plain-pied à ossature bois et toiture à deux pans.",
      specification: "Fiche technique disponible sur demande.",
      price60x160: 1, price60x200: 1,
      enableFlags: { ...FRANCE_KULM_ENABLE_FLAGS }, windows: { ...PLACEHOLDER_WINDOWS },
      structureInfo: DEFAULT_STRUCTURE_INFO_FR,
    }),
  };
}

export const borealeRoofImport = roofImport("Boréale avec toiture", "boreale me kulm", "9. folia dhe listelt.png", "7. lesh guri jashte.png");
export const escapeVillaRoofImport = roofImport("Escape Villa avec toiture", "escape villa me kulm", "9. folia dhe listelat.png", "7.lesh guri jashte.png");
