// Um valor depositado na poupança que NÃO deve contar como "guardado" no mês (o saldo continua igual).
// Uso: node fora-poupanca.js 63500 [2026-11]   (sem o mês: usa o mês do último saldo lançado)
const fs = require('fs'), path = require('path');
const valor = Number(process.argv[2]); if (!valor) { console.log('Uso: node fora-poupanca.js 63500 [AAAA-MM]'); process.exit(1); }
const arq = path.join(process.env.FIN_DATA || path.join(process.env.HOME, 'financas-data'), 'financas.json');
const db = JSON.parse(fs.readFileSync(arq, 'utf8'));
fs.copyFileSync(arq, arq.replace(/\.json$/, `-antes-fora-poupanca-${Date.now()}.json`));
const saldos = (db.reserva || []).filter(r => !/xp/i.test(r.nota || '') && r.tipo !== 'soma').map(r => r.mes).sort();
const mes = process.argv[3] || saldos[saldos.length - 1];
db.foraGuardado = db.foraGuardado || {}; db.foraGuardado[mes] = valor;
fs.writeFileSync(arq, JSON.stringify(db, null, 2));
console.log(`${mes}: R$ ${valor} não conta como guardado. Reinicie o app.`);
