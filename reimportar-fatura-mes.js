// Lê de novo do Gmail só a fatura de UM mês de vencimento (ex.: 2026-11), voltando as compras que você tinha apagado
// e desfazendo divisões dessa fatura. As outras faturas não mudam. Faz cópia de segurança antes.
// Uso: node reimportar-fatura-mes.js 2026-11   (depois reinicie o app)
const fs = require('fs'), path = require('path');
const mes = process.argv[2]; if (!/^\d{4}-\d{2}$/.test(mes || '')) { console.log('Uso: node reimportar-fatura-mes.js 2026-11'); process.exit(1); }
const arq = path.join(process.env.FIN_DATA || path.join(process.env.HOME, 'financas-data'), 'financas.json');
const db = JSON.parse(fs.readFileSync(arq, 'utf8'));
fs.copyFileSync(arq, arq.replace(/\.json$/, `-antes-reimportar-${mes}-${Date.now()}.json`));
const daFatura = g => g.fonte === 'fatura' && (g.mes || String(g.data || '').slice(0, 7)) === mes;
const sai = db.gastos.filter(daFatura); const chaves = new Set(sai.map(g => g.chave).filter(Boolean));
const prefixos = new Set(sai.map(g => String(g.chave || '').split('|')[0]).filter(Boolean));
for (const b of db.boletos || []) if (String(b.venc || '').startsWith(mes)) { if (b.msgId) prefixos.add(b.msgId); if (b.codigo) prefixos.add(b.codigo); }
db.gastos = db.gastos.filter(g => !daFatura(g));
// libera as compras apagadas dessa fatura (mesmo e-mail) para voltarem
db.removidos = (db.removidos || []).filter(k => !chaves.has(k) && !prefixos.has(String(k).split('|')[0]));
db.gmail = Object.assign({}, db.gmail, { versao: 0, lastUid: 0, restaurarMes: mes });
fs.writeFileSync(arq, JSON.stringify(db, null, 2));
console.log(`Fatura com vencimento em ${mes}: ${sai.length} compra(s) tirada(s) para ler de novo. Reinicie o app.`);
