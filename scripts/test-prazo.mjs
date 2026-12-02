// Testes da conta do prazo do salario-maternidade (src/prazo-salario-maternidade.js). Uso: npm run test:prazo
import fs from 'node:fs';
import {calcularPrazo} from '../src/prazo-salario-maternidade.js';

// Textos aprovados (conteudo/calculadora-prazo.md)
const md = fs.readFileSync('conteudo/calculadora-prazo.md', 'utf8');
const texto = (rotulo) => md.match(new RegExp(`^- ${rotulo}: (.*)$`, 'm'))[1].trim();

const falhas = [];
const caso = (nome, nascimento, hoje, esperado) => {
  const r = calcularPrazo(nascimento, hoje);
  for (const [k, v] of Object.entries(esperado)) {
    if ((r || {})[k] !== v) falhas.push(`${nome}: ${k} esperado ${JSON.stringify(v)}, veio ${JSON.stringify((r || {})[k])}`);
  }
};

caso('dentro do prazo', '2024-03-15', '2026-12-02', {tipo: 'dentro', limite: '2029-03-15', mensagem: texto('Dentro do prazo').replace('{data}', '15/03/2029')});
caso('fora do prazo', '2021-03-15', '2026-12-02', {tipo: 'fora', limite: '2026-03-15', mensagem: texto('Fora do prazo').replace('{data}', '15/03/2026')});
caso('ultimo dia ainda vale', '2021-12-02', '2026-12-02', {tipo: 'dentro', limite: '2026-12-02'});
caso('um dia depois ja passou', '2021-12-01', '2026-12-02', {tipo: 'fora', limite: '2026-12-01'});
caso('29 de fevereiro vira 28', '2024-02-29', '2026-12-02', {tipo: 'dentro', limite: '2029-02-28'});
caso('data no futuro', '2027-01-10', '2026-12-02', {tipo: 'futuro', mensagem: texto('Data no futuro')});
caso('nasceu hoje', '2026-12-02', '2026-12-02', {tipo: 'dentro', limite: '2031-12-02'});
if (calcularPrazo('', '2026-12-02') !== null) falhas.push('data vazia deveria dar null');
if (calcularPrazo('2026-02-30', '2026-12-02') !== null) falhas.push('data inexistente deveria dar null');

if (falhas.length) { console.error(`FALHOU (${falhas.length}):\n- ` + falhas.join('\n- ')); process.exit(1); }
console.log('OK: testes da calculadora de prazo passaram');
