import type { CollectionEntry } from 'astro:content';

type Prijavnica = CollectionEntry<'prijavnice'>['data'];
type Polje = Prijavnica['sekcije'][number]['polja'][number];

export type PripremljenoPolje = Polje & { ime: string; htmlId: string; uvjet?: { ime: string; vrijednost: string } };

/** "Župa krštenja" -> "zupa-krstenja" (sigurno ime polja za obrazac i e-mail). */
const NEBITNE = new Set(['i', 'ili', 'u', 'o', 'za', 'je', 'li', 'na', 'od', 'se', 'da', 'to', 'a']);

export function kljucIzTeksta(tekst: string, rijeci = 6) {
  return tekst
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((r) => r && !NEBITNE.has(r))
    .slice(0, rijeci)
    .join('-');
}

/** Svakom polju dodijeli jedinstveno ime i razriješi uvjet prikaza ("prikaži samo ako..."). */
export function pripremiSekcije(prijavnica: Prijavnica) {
  const zauzeta = new Set<string>();
  const sekcije = prijavnica.sekcije.map((sekcija, si) => {
    const predmetak = kljucIzTeksta(sekcija.naslov, 1) || `dio-${si + 1}`;
    const polja = sekcija.polja.map((polje, pi) => {
      let ime = polje.kljuc ? kljucIzTeksta(polje.kljuc, 12) : `${predmetak}-${kljucIzTeksta(polje.oznaka) || pi + 1}`;
      while (zauzeta.has(ime)) ime += `-${pi + 1}`;
      zauzeta.add(ime);
      return { ...polje, ime, htmlId: `p-${ime}` } as PripremljenoPolje;
    });
    return { ...sekcija, polja };
  });

  const svaPolja = sekcije.flatMap((s) => s.polja);
  const nadji = (oznaka: string, sekcija: PripremljenoPolje[]) => {
    const t = oznaka.trim().toLowerCase();
    const jednako = (p: PripremljenoPolje) => p.oznaka.trim().toLowerCase() === t || p.ime === kljucIzTeksta(oznaka, 12);
    return sekcija.find(jednako) ?? svaPolja.find(jednako);
  };
  for (const s of sekcije) {
    for (const p of s.polja) {
      if (!p.ovisi_o) continue;
      const izvor = nadji(p.ovisi_o, s.polja);
      if (izvor && izvor !== p) p.uvjet = { ime: izvor.ime, vrijednost: p.ovisi_vrijednost || 'Da' };
    }
  }
  return sekcije;
}

export const imeObrasca = (id: string) => `prijava-${id}`;
