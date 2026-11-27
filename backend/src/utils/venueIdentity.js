import { cleanText } from "../ingestion/cleanCsv.js";

export function normalizeVenueComponent(value) {
  return (cleanText(value) || "").normalize("NFKC").toLocaleLowerCase("en-US").replace(/\s+/g, " ");
}

export function normalizePlaceKey(city, countryCode) {
  return `${normalizeVenueComponent(city)}|${normalizeVenueComponent(countryCode)}`;
}

export function createVenueIdentity({ matchId, stadiumName, city, countryCode }) {
  const name = cleanText(stadiumName);
  if (!name) return null;

  const normalizedCity = cleanText(city);
  const normalizedCountryCode = cleanText(countryCode)?.toUpperCase() ?? null;
  const locationIsComplete = Boolean(normalizedCity && normalizedCountryCode);
  const key = [
    normalizeVenueComponent(name),
    normalizeVenueComponent(normalizedCity),
    normalizeVenueComponent(normalizedCountryCode),
  ].join("|");

  return {
    key: locationIsComplete ? key : `${key}|match:${matchId}`,
    stadiumName: name,
    city: normalizedCity,
    countryCode: normalizedCountryCode,
  };
}
