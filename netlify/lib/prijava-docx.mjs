// Izrada Word dokumenta (.docx) iz ispunjene prijavnice.
import {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, Packer, Paragraph, ShadingType,
  Table, TableCell, TableRow, TextRun, WidthType,
} from 'docx';

const AKCENT = '7A1F2B';
const ZLATNA = 'A5822F';
const SIVA = '5A5049';
const FONT = 'Calibri';

const prazno = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

function datum(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v).trim());
  return m ? `${Number(m[3])}. ${Number(m[2])}. ${m[1]}.` : String(v);
}

/** Vrijednost polja u tekst za dokument. */
export function vrijednost(polje, v) {
  if (prazno(v)) return polje.vrsta === 'kvacica' ? 'Ne' : '—';
  if (polje.vrsta === 'datoteka') {
    const ime = typeof v === 'object' ? v.filename || v.name || 'prilog' : String(v);
    return `${ime} (priložen uz e-mail / u Netlifyju pod Forms)`;
  }
  if (polje.vrsta === 'datum') return datum(v);
  if (polje.vrsta === 'kvacica') return v ? 'Da ✓' : 'Ne';
  return String(v);
}

/** Ime i prezime iz prvog dijela (za naslov i naziv datoteke). */
export function osoba(opis, data) {
  const prvi = opis.sekcije[0]?.polja ?? [];
  const nadji = (rx) => prvi.find((p) => rx.test(p.oznaka.trim()));
  const ime = data[nadji(/^ime$/i)?.ime] ?? '';
  const prezime = data[nadji(/^prezime$/i)?.ime] ?? '';
  return `${ime} ${prezime}`.trim();
}

const tekst = (t, o = {}) => new TextRun({ text: t, font: FONT, ...o });
const crta = { style: BorderStyle.SINGLE, size: 4, color: 'E5DCCF' };
const bezCrte = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };

function red(oznaka, odgovor) {
  return new TableRow({
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: 42, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: 'FBF8F3', color: 'auto' },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [tekst(oznaka, { color: SIVA, size: 20 })] })],
      }),
      new TableCell({
        width: { size: 58, type: WidthType.PERCENTAGE },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: String(odgovor).split(/\r?\n/).map((l) => new Paragraph({ children: [tekst(l, { bold: true, size: 22 })] })),
      }),
    ],
  });
}

/** @returns {Promise<Buffer>} */
export async function izradiDocx(opis, data, primljeno = new Date()) {
  const kada = primljeno.toLocaleString('hr-HR', { timeZone: 'Europe/Zagreb', dateStyle: 'long', timeStyle: 'short' });
  const djeca = [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [tekst(opis.zupa.toUpperCase(), { color: ZLATNA, bold: true, size: 20, characterSpacing: 40 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [tekst([opis.adresa, opis.telefon].filter(Boolean).join(' · '), { color: SIVA, size: 18 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, heading: HeadingLevel.TITLE, children: [tekst(opis.naslov, { color: AKCENT, bold: true, size: 36, font: 'Cambria' })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [tekst(`Prijava primljena putem mrežne stranice: ${kada}`, { color: SIVA, size: 18, italics: true })] }),
  ];

  for (const s of opis.sekcije) {
    const polja = s.polja.filter((p) => !(p.uvjetno && prazno(data[p.ime])));
    if (!polja.length) continue;
    djeca.push(new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 280, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ZLATNA, space: 2 } },
      children: [tekst(s.naslov, { color: AKCENT, bold: true, size: 26, font: 'Cambria' })],
    }));
    djeca.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: { top: crta, bottom: crta, left: bezCrte, right: bezCrte, insideHorizontal: crta, insideVertical: crta },
      rows: polja.map((p) => red(p.oznaka, vrijednost(p, data[p.ime]))),
    }));
  }

  djeca.push(new Paragraph({ spacing: { before: 600 }, children: [tekst('Bilješke župnog ureda:', { color: SIVA, size: 20 })] }));
  for (let i = 0; i < 3; i++) djeca.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BBBBBB', space: 12 } }, children: [tekst(' ')] }));
  djeca.push(new Paragraph({ spacing: { before: 500 }, alignment: AlignmentType.RIGHT, children: [tekst('Potpis roditelja: ______________________________', { size: 20 })] }));

  const doc = new Document({
    creator: opis.zupa,
    title: opis.naslov,
    styles: { default: { document: { run: { font: FONT, size: 22 } } } },
    sections: [{
      properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [tekst(`${opis.zupa} · Osobni podaci, čuvati u župnom uredu`, { color: SIVA, size: 16 })] })] }) },
      children: djeca,
    }],
  });
  return Packer.toBuffer(doc);
}

export function nazivDatoteke(opis, data, primljeno = new Date()) {
  const ime = osoba(opis, data) || 'prijava';
  const dan = primljeno.toISOString().slice(0, 10);
  const cisto = (t) => t.replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `Prijava-${cisto(opis.id)}-${cisto(ime)}-${dan}.docx`;
}
