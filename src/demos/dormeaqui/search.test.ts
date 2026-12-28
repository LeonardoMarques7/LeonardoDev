import { describe, expect, it } from "vitest";
import { EMPTY_SEARCH, isActive, matches, pickDate } from "./search";

const listing = { city: "Campos do Jordão", guests: 6, rooms: 3 };
const day = (number: number) => new Date(2027, 0, number);

describe("busca de hospedagem", () => {
  it("encontra a cidade sem acento e em minúsculas", () => {
    expect(matches(listing, { ...EMPTY_SEARCH, city: "campos do jordao" })).toBe(true);
    expect(matches(listing, { ...EMPTY_SEARCH, city: "Lisboa" })).toBe(false);
  });

  it("exige espaço para os hóspedes e os quartos pedidos", () => {
    expect(matches(listing, { ...EMPTY_SEARCH, guests: 6, rooms: 3 })).toBe(true);
    expect(matches(listing, { ...EMPTY_SEARCH, guests: 7 })).toBe(false);
  });

  it("só conta datas quando entrada e saída foram escolhidas", () => {
    expect(isActive({ ...EMPTY_SEARCH, checkIn: day(10) })).toBe(false);
    expect(isActive({ ...EMPTY_SEARCH, checkIn: day(10), checkOut: day(14) })).toBe(true);
  });
});

describe("escolha de datas", () => {
  it("entrada, depois saída", () => {
    const first = pickDate(EMPTY_SEARCH, day(10));
    expect(first).toEqual({ checkIn: day(10), checkOut: null });
    expect(pickDate(first, day(14))).toEqual({ checkIn: day(10), checkOut: day(14) });
  });

  it("recomeça com data anterior ou com o período já completo", () => {
    expect(pickDate({ checkIn: day(10), checkOut: null }, day(5))).toEqual({ checkIn: day(5), checkOut: null });
    expect(pickDate({ checkIn: day(10), checkOut: day(14) }, day(20))).toEqual({ checkIn: day(20), checkOut: null });
  });
});
