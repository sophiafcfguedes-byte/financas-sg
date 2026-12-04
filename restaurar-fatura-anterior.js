// Depois do reimportar: volta as compras da fatura dos meses anteriores como estavam antes (com o que você tinha apagado/dividido),
// mantendo reimportada só a fatura do mês informado. Usa a cópia feita pelo reimportar-fatura.js. Faz nova cópia antes.
// Uso: node restaurar-fatura-anterior.js 2026-12   (mês de VENCIMENTO da fatura que fica reimportada)
const fs = require('fs'), path = require('path');
const manter = process.argv[2]; if (!/^\d{4}-\d{2}$/.test(manter || '')) { console.log('Uso: node restaurar-fatura-anterior.js 2026-12'); process.exit(1); }
const dir = process.env.FIN_DATA || path.join(process.env.HOME, 'financas-data');
const arq = path.join(dir, 'financas.json');
const bks = fs.readdirSync(dir).filter(f => /^financas-antes-reimportar-\d+\.json$/.test(f)).sort();
if (!bks.length) { console.log('Não achei a cópia do reimportar.'); process.exit(1); }
const antigo = JSON.parse(fs.readFileSync(path.join(dir, bks[bks.length - 1]), 'utf8'));
const db = JSON.parse(fs.readFileSync(arq, 'utf8'));
fs.copyFileSync(arq, arq.replace(/\.json$/, `-antes-restaurar-${Date.now()}.json`));
const mesDe = g => g.mes || String(g.data || '').slice(0, 7);
const ehFat = g => g.fonte === 'fatura';
const atuais = db.gastos.filter(g => ehFat(g) && mesDe(g) === manter);
const velhos = antigo.gastos.filter(g => ehFat(g) && mesDe(g) !== manter);
const outros = db.gastos.filter(g => !ehFat(g));
db.gastos = [...outros, ...velhos, ...atuais];
// o que você tinha apagado nos meses anteriores continua apagado
db.removidos = [...new Set([...(db.removidos || []), ...(antigo.removidos || [])])];
db.parceladas = antigo.parceladas || db.parceladas;
fs.writeFileSync(arq, JSON.stringify(db, null, 2));
console.log(`Fatura de ${manter}: ${atuais.length} compra(s) reimportada(s). Meses anteriores voltaram como antes: ${velhos.length} compra(s).`);
