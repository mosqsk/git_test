import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { pripremiSekcije } from '../../../lib/prijavnica';
import { postavke } from '../../../lib/sadrzaj';

// Opis prijavnice (bez osobnih podataka) koji koristi funkcija za izradu Word dokumenta.
export async function getStaticPaths() {
  return (await getCollection('prijavnice')).map((prijavnica) => ({ params: { id: prijavnica.id }, props: { prijavnica } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { prijavnica } = props as { prijavnica: Awaited<ReturnType<typeof getCollection<'prijavnice'>>>[number] };
  const p = await postavke();
  const sekcije = pripremiSekcije(prijavnica.data).map((s) => ({
    naslov: s.naslov,
    polja: s.polja.map((f) => ({ ime: f.ime, oznaka: f.oznaka, vrsta: f.vrsta, uvjetno: Boolean(f.uvjet) })),
  }));
  return new Response(
    JSON.stringify({ id: prijavnica.id, naslov: prijavnica.data.naslov, zupa: p.naziv, adresa: `${p.adresa.ulica}, ${p.adresa.postanski_broj} ${p.adresa.mjesto}`.trim(), telefon: p.telefon, email: p.email, sekcije }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
};
