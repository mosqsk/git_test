// Netlify ovu funkciju sam pokreće nakon svake poslane prijave (Netlify Forms).
// Izradi Word dokument (.docx) s prijavom i pošalje ga e-mailom župnom uredu.
//
// Potrebne varijable okoline (Netlify → Project configuration → Environment variables):
//   PRIJAVE_SMTP_USER  – Gmail adresa s koje se šalje (npr. župna adresa)
//   PRIJAVE_SMTP_PASS  – Gmailova "lozinka za aplikacije" (App password), NE obična lozinka
//   PRIJAVE_PRIMATELJ  – (neobavezno) kome stiže; zadano je e-mail iz Postavki župe
//   PRIJAVE_SMTP_HOST / PRIJAVE_SMTP_PORT – (neobavezno) ako se ne koristi Gmail
import nodemailer from 'nodemailer';
import { izradiDocx, nazivDatoteke, osoba } from '../lib/prijava-docx.mjs';

export const handler = async (event) => {
  const { payload } = JSON.parse(event.body || '{}');
  const formName = payload?.form_name || '';
  if (!formName.startsWith('prijava-')) return { statusCode: 200, body: 'Nije prijavnica.' };

  const { PRIJAVE_SMTP_USER: user, PRIJAVE_SMTP_PASS: pass } = process.env;
  if (!user || !pass) {
    console.log('PRIJAVE_SMTP_USER / PRIJAVE_SMTP_PASS nisu postavljeni – Word dokument se ne šalje.');
    return { statusCode: 200, body: 'Slanje nije podešeno.' };
  }

  const id = formName.slice('prijava-'.length);
  const site = process.env.URL || payload.site_url;
  const odg = await fetch(`${site}/prijava/${id}/polja.json`);
  if (!odg.ok) throw new Error(`Ne mogu učitati opis prijavnice ${id}: ${odg.status}`);
  const opis = await odg.json();

  const data = payload.data || {};
  const primljeno = payload.created_at ? new Date(payload.created_at) : new Date();
  const docx = await izradiDocx(opis, data, primljeno);

  // Prilozi koje je roditelj učitao (krsni list i sl.), ako ih se može preuzeti.
  const prilozi = [];
  for (const s of opis.sekcije) for (const p of s.polja) {
    const v = data[p.ime];
    if (p.vrsta !== 'datoteka' || !v || typeof v !== 'object' || !v.url) continue;
    try {
      const r = await fetch(v.url);
      if (r.ok) prilozi.push({ filename: v.filename || `${p.ime}`, content: Buffer.from(await r.arrayBuffer()) });
    } catch (e) { console.log('Prilog nije preuzet:', p.ime, e.message); }
  }

  const tko = osoba(opis, data);
  const transport = nodemailer.createTransport({
    host: process.env.PRIJAVE_SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.PRIJAVE_SMTP_PORT || 465),
    secure: Number(process.env.PRIJAVE_SMTP_PORT || 465) === 465,
    auth: { user, pass },
  });
  await transport.sendMail({
    from: `"${opis.zupa} – prijave" <${user}>`,
    to: process.env.PRIJAVE_PRIMATELJ || opis.email || user,
    subject: `Nova prijava: ${opis.naslov}${tko ? ` – ${tko}` : ''}`,
    text: `Stigla je nova prijava preko mrežne stranice.\n\n${opis.naslov}${tko ? `\n${tko}` : ''}\n\nU privitku je prijavnica kao Word dokument (otvara se u Wordu ili Google dokumentima).`,
    attachments: [{ filename: nazivDatoteke(opis, data, primljeno), content: docx }, ...prilozi],
  });
  return { statusCode: 200, body: 'Poslano.' };
};
