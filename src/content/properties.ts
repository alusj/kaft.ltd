import type { Property } from "@/types/content";

/**
 * Real property listings only. Add a listing here (or later via the admin
 * dashboard / `properties` table) once it is confirmed and available.
 * Images go in /public/images/properties/.
 */
export const properties: Property[] = [];

export const listingTypeLabels: Record<Property["listingType"], string> = {
  sale: "For sale",
  rent: "For rent",
  lease: "For lease",
  land: "Land",
};

export const propertyTypeLabels: Record<Property["propertyType"], string> = {
  residential: "Residential",
  commercial: "Commercial",
  land: "Land",
};
