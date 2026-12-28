export interface SearchFilters {
  city: string;
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  rooms: number;
}

export interface Listing {
  city: string;
  guests: number;
  rooms: number;
}

export const EMPTY_SEARCH: SearchFilters = { city: "", checkIn: null, checkOut: null, guests: 0, rooms: 0 };

export const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"] as const;

const normalize = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export function matches(listing: Listing, { city, guests, rooms }: SearchFilters): boolean {
  return normalize(listing.city).includes(normalize(city)) && listing.guests >= guests && listing.rooms >= rooms;
}

export function isActive({ city, checkIn, checkOut, guests, rooms }: SearchFilters): boolean {
  return Boolean(city || (checkIn && checkOut) || guests || rooms);
}

/** Primeiro clique escolhe a entrada; o segundo, a saída. Data anterior à entrada recomeça a escolha. */
export function pickDate({ checkIn, checkOut }: Pick<SearchFilters, "checkIn" | "checkOut">, day: Date): Pick<SearchFilters, "checkIn" | "checkOut"> {
  if (!checkIn || checkOut || day <= checkIn) return { checkIn: day, checkOut: null };
  return { checkIn, checkOut: day };
}

export const shortDate = (day: Date) => `${String(day.getDate()).padStart(2, "0")}/${String(day.getMonth() + 1).padStart(2, "0")}`;

export const plural = (count: number, singular: string, many: string) => `${count} ${count === 1 ? singular : many}`;
