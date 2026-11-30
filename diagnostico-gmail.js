// Mostra o que o app enxerga nos e-mails de uma busca (ex.: cemig). Não altera nada.
// Uso: node diagnostico-gmail.js cemig
const g = require('./gmail.js');
const termo = process.argv[2] || 'cemig';
(async () => {
  const im = new g.Imap('imap.gmail.com', 993); await im.connect();
  try {
    await im.cmd('LOGIN ' + g.q(process.env.GMAIL_USER) + ' ' + g.q((process.env.GMAIL_APP_PASS || '').replace(/\s/g, '')));
    const lst = await im.cmd('LIST "" "*"');
    const todos = lst.map(p => /^\* LIST \(([^)]*)\) \S+ (.+)$/.exec(p[0].text)).find(m => m && /\\All\b/i.test(m[1]));
    await im.cmd('SELECT ' + (todos ? todos[2] : 'INBOX'));
    const r = await im.cmd('UID SEARCH X-GM-RAW ' + g.q(termo + ' newer_than:90d'));
    const uids = (r.map(p => /^\* SEARCH(.*)/.exec(p[0].text)).find(Boolean)?.[1] || '').trim().split(/\s+/).filter(Boolean).slice(-5);
    console.log(`Encontrados ${uids.length} e-mail(s) com "${termo}" (mostrando até 5)\n`);
    for (const uid of uids) {
      const f = await im.cmd(`UID FETCH ${uid} (BODY.PEEK[])`);
      const raw = f.find(p => p.some(x => x.literal)).find(x => x.literal).literal;
      const h = g.headers(g.splitHead(raw).head); const { texts, pdfs } = g.walk(raw);
      let texto = texts.join('\n'); const infoPdf = [];
      for (const p of pdfs) { let t = g.pdfParaTexto(p); if (!t.ok && process.env.FATURA_PDF_PASS) t = g.pdfParaTexto(p, process.env.FATURA_PDF_PASS); infoPdf.push(t.ok ? 'lido' : (t.semFerramenta ? 'sem pdftotext' : 'não abriu (senha?)')); if (t.ok) texto += '\n' + t.text; }
      const bs = g.acharBoletos(texto);
      console.log('---', h.date, '|', g.decodeWords(h.from), '|', g.decodeWords(h.subject));
      console.log('PDFs:', pdfs.length ? infoPdf.join(', ') : 'nenhum', '| códigos achados:', bs.length, bs.map(b => b.valor).join(' '), '| valor no texto:', g.acharValor(texto), '| vencimento:', g.acharVenc(texto));
      console.log('Trecho:', texto.replace(/\s+/g, ' ').replace(/\d{30,}/g, '[código]').slice(0, 500), '\n');
    }
  } finally { im.close(); }
})().catch(e => console.log('Erro:', e.message));
