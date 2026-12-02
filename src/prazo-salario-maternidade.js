// Calculadora de prazo do salário-maternidade (seção #prazo do institucional).
// Textos aprovados em conteudo/calculadora-prazo.md. A conta roda só no aparelho da pessoa.

const MSG_DENTRO = 'Ainda dá tempo. Você pode pedir até {data}.';
const MSG_FORA = 'Pelo que você informou, o prazo de 5 anos terminou em {data}. Se tiver dúvida sobre as datas, me chame que eu confiro.';
const MSG_FUTURO = 'Se você está grávida, o pedido pode ser feito a partir de 28 dias antes do parto, com atestado médico.';

const doisDigitos = (n) => String(n).padStart(2, '0');
const paraBr = (iso) => iso.split('-').reverse().join('/');

function lerData(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(a, mes - 1, d));
  if (data.getUTCFullYear() !== a || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== d) return null;
  return {a, mes, d};
}

/**
 * Prazo de 5 anos a partir do parto ou da adoção (o último dia ainda vale).
 * 29 de fevereiro vira 28 de fevereiro quando o 5º ano não é bissexto (a data mais cedo, por segurança).
 * @param {string} nascimentoIso data do parto ou da adoção, AAAA-MM-DD
 * @param {string} hojeIso data de hoje, AAAA-MM-DD
 * @returns {{tipo: 'dentro'|'fora'|'futuro', limite: string|null, mensagem: string} | null} null se a data for inválida
 */
export function calcularPrazo(nascimentoIso, hojeIso) {
  const n = lerData(nascimentoIso);
  if (!n || !lerData(hojeIso)) return null;
  if (nascimentoIso > hojeIso) return {tipo: 'futuro', limite: null, mensagem: MSG_FUTURO};
  const ano = n.a + 5;
  const bissexto = (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
  const dia = n.mes === 2 && n.d === 29 && !bissexto ? 28 : n.d;
  const limite = `${ano}-${doisDigitos(n.mes)}-${doisDigitos(dia)}`;
  return hojeIso <= limite
    ? {tipo: 'dentro', limite, mensagem: MSG_DENTRO.replace('{data}', paraBr(limite))}
    : {tipo: 'fora', limite, mensagem: MSG_FORA.replace('{data}', paraBr(limite))};
}

// Ligação com a página (só no navegador)
if (typeof document !== 'undefined') {
  const form = document.getElementById('form-prazo');
  const campo = document.getElementById('data-prazo');
  const caixa = document.getElementById('resultado-prazo');
  if (form && campo && caixa) {
    const estilos = {
      dentro: 'bg-amber-50 border-salvia text-texto',
      fora: 'bg-emerald-50 border-ameixa text-texto',
      futuro: 'bg-fundo border-slate-300 text-texto',
    };
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const agora = new Date();
      const hoje = `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
      const r = calcularPrazo(campo.value, hoje);
      caixa.className = 'mt-5 rounded-2xl border-l-4 p-5 text-base sm:text-lg leading-relaxed';
      if (!r) {
        caixa.classList.add('bg-fundo', 'border-slate-300');
        caixa.textContent = 'Informe a data completa (dia, mês e ano).';
        campo.focus();
        return;
      }
      caixa.classList.add(...estilos[r.tipo].split(' '));
      caixa.textContent = r.mensagem;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event: 'calculo_prazo', origem_pagina: 'site_institucional', resultado: r.tipo});
    });
  }
}
