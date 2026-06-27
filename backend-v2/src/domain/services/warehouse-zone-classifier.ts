/**
 * Domain Service: Warehouse Zone Classifier
 * Maps products to warehouse zones based on category/title matching.
 * Used when dispatching orders to the warehouse robotics orchestrator.
 */

export type WarehouseZone =
  | "statii-radio"
  | "sisteme-supraveghere-video"
  | "electrice-si-electronice"
  | "sisteme-securitate"
  | "smart-home"
  | "electronice-auto"
  | "foto-video-audio"
  | "casa-si-gradina"
  | "telefoane-si-tablete"
  | "sanatate-si-wellness"
  | "bricolaj-si-scule"
  | "diverse";

interface ZoneRule {
  zone: WarehouseZone;
  patterns: RegExp[];
}

const ZONE_RULES: ZoneRule[] = [
  {
    zone: "statii-radio",
    patterns: [/statie|radio|walkie|talkie|antena|pmr|uhf|vhf|emisie|receptie/i],
  },
  {
    zone: "sisteme-supraveghere-video",
    patterns: [/camera|supraveghere|dvr|nvr|cctv|video.*securitate|ip.*cam/i],
  },
  {
    zone: "electrice-si-electronice",
    patterns: [/sursa|alimentare|cablu|conector|adaptor|convertor|invertor|transformator/i],
  },
  {
    zone: "sisteme-securitate",
    patterns: [/alarma|senzor|detector|sirena|securitate|control.*acces/i],
  },
  {
    zone: "smart-home",
    patterns: [/smart|inteligent|wifi.*priza|automatizare|domotica/i],
  },
  {
    zone: "electronice-auto",
    patterns: [/auto|masina|vehicul|gps.*auto|dashcam|car/i],
  },
  {
    zone: "foto-video-audio",
    patterns: [/foto|video|audio|camera.*foto|microfon|difuzor|boxa|casti/i],
  },
  {
    zone: "casa-si-gradina",
    patterns: [/casa|gradina|bucatarie|baie|iluminat|led.*banda|bec/i],
  },
  {
    zone: "telefoane-si-tablete",
    patterns: [/telefon|tableta|smartphone|husa|folie|incarcator.*telefon/i],
  },
  {
    zone: "sanatate-si-wellness",
    patterns: [/sanatate|wellness|medical|tensiune|termometru|puls/i],
  },
  {
    zone: "bricolaj-si-scule",
    patterns: [/scul[ae]|bormasina|fierastrau|cheie|surubelnita|multimetru|tester/i],
  },
];

export class WarehouseZoneClassifier {
  /**
   * Classify a product into a warehouse zone based on its title and category.
   * Falls back to "diverse" if no pattern matches.
   */
  static classify(title: string, categoryName?: string | null): WarehouseZone {
    const searchText = `${title} ${categoryName ?? ""}`.toLowerCase();
    for (const rule of ZONE_RULES) {
      if (rule.patterns.some((pattern) => pattern.test(searchText))) {
        return rule.zone;
      }
    }
    return "diverse";
  }

  /**
   * Classify multiple items and group by zone.
   */
  static classifyItems(
    items: Array<{ title: string; categoryName?: string | null; quantity: number }>
  ): Map<WarehouseZone, typeof items> {
    const grouped = new Map<WarehouseZone, typeof items>();
    for (const item of items) {
      const zone = this.classify(item.title, item.categoryName);
      const existing = grouped.get(zone) ?? [];
      existing.push(item);
      grouped.set(zone, existing);
    }
    return grouped;
  }
}
