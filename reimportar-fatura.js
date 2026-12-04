// Apaga as compras da fatura que estão no app (inclusive as que você excluiu) e faz o app ler a fatura de novo do Gmail.
// As categorias que o app aprendeu continuam. Faz cópia de segurança antes.
// Uso: node reimportar-fatura.js   (depois reinicie o app)
const fs = require('fs'), path = require('path');
const arq = process.argv[2] || path.join(process.env.FIN_DATA || path.join(process.env.HOME, 'financas-data'), 'financas.json');
const db = JSON.parse(fs.readFileSync(arq, 'utf8'));
fs.copyFileSync(arq, arq.replace(/\.json$/, `-antes-reimportar-${Date.now()}.json`));
const antes = (db.gastos || []).filter(g => g.fonte === 'fatura').length;
db.gastos = (db.gastos || []).filter(g => g.fonte !== 'fatura');
db.removidos = [];
db.gmail = Object.assign({}, db.gmail, { versao: 0, lastUid: 0 });
fs.writeFileSync(arq, JSON.stringify(db, null, 2));
console.log(`${antes} compra(s) da fatura apagada(s). Reinicie o app para ler a fatura de novo.`);
