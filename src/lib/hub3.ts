// HUB3 2D barkod (PDF417) za uplatu u hrvatskom mobilnom bankarstvu.
// Generira se pri izradi stranice kao SVG, bez vanjskih servisa.
import bwipjs from 'bwip-js/node';

// HUB3 traži kodnu stranicu ISO 8859-2; pretvaramo hrvatske znakove u te bajtove.
const ISO_8859_2: Record<string, number> = {
  Č: 0xc8, č: 0xe8, Ć: 0xc6, ć: 0xe6, Đ: 0xd0, đ: 0xf0, Š: 0xa9, š: 0xb9, Ž: 0xae, ž: 0xbe,
};
const uBajtove = (t: string) =>
  [...t].map((z) => (ISO_8859_2[z] ? String.fromCharCode(ISO_8859_2[z]) : z.charCodeAt(0) < 256 ? z : '?')).join('');

const skrati = (t: string, max: number) => t.trim().slice(0, max);

export interface Uplata {
  iban: string;
  primatelj: string;
  ulica: string;
  mjesto: string; // "44210 Sunja"
  opis: string;
  iznos?: number; // u eurima; prazno = platitelj sam upisuje iznos
  model?: string;
  pozivNaBroj?: string;
  sifraNamjene?: string;
}

export function hub3Tekst(u: Uplata) {
  const iznos = u.iznos ? String(Math.round(u.iznos * 100)).padStart(15, '0') : '000000000000000';
  return [
    'HRVHUB30',
    'EUR',
    iznos,
    '', '', '', // platitelj: upisuje banka
    skrati(u.primatelj, 25),
    skrati(u.ulica, 25),
    skrati(u.mjesto, 27),
    u.iban.replace(/\s+/g, ''),
    u.model ?? 'HR99',
    u.pozivNaBroj ?? '',
    u.sifraNamjene ?? 'CHAR',
    skrati(u.opis, 35),
  ].join('\n') + '\n';
}

export function hub3Svg(u: Uplata): string {
  return bwipjs.toSVG({
    bcid: 'pdf417',
    text: uBajtove(hub3Tekst(u)),
    binarytext: true,
    eclevel: 4,
    columns: 9,
    rowmult: 3,
    scale: 2,
  } as any);
}
