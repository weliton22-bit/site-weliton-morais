// Monta a secao "Checklist de documentos" do institucional a partir de conteudo/checklist-documentos.md.
// Reescreve o trecho entre <!-- CHECKLIST:INICIO --> e <!-- CHECKLIST:FIM --> no index.html.
// Uso: npm run checklist   (depois de alterar o arquivo de textos aprovado)
import fs from 'node:fs';

const MD = 'conteudo/checklist-documentos.md';
const HTML = 'index.html';
const INICIO = '<!-- CHECKLIST:INICIO -->';
const FIM = '<!-- CHECKLIST:FIM -->';

// Nome curto de cada aba (igual aos botoes do topo do site) e o endereco usado nas telas de beneficio
const BENEFICIOS = [
  {slug: 'salario-maternidade', aba: 'Salário-Maternidade', secao: 'Salário-maternidade'},
  {slug: 'bpc-loas', aba: 'BPC/LOAS', secao: 'BPC/LOAS'},
  {slug: 'auxilio-doenca', aba: 'Auxílio-Doença', secao: 'Auxílio-doença (incapacidade temporária)'},
  {slug: 'aposentadorias', aba: 'Aposentadorias', secao: 'Aposentadorias'},
  {slug: 'pensao-por-morte', aba: 'Pensão por Morte', secao: 'Pensão por morte'},
  {slug: 'auxilio-acidente', aba: 'Auxílio-Acidente', secao: 'Auxílio-acidente'},
  {slug: 'aposentadoria-por-invalidez', aba: 'Aposentadoria por Invalidez', secao: 'Aposentadoria por invalidez'},
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Le as secoes "## Nome" e seus itens "- texto"
const secoes = {};
let atual = null;
for (const linha of fs.readFileSync(MD, 'utf8').split(/\r?\n/)) {
  if (linha.startsWith('## ')) { atual = linha.slice(3).trim(); secoes[atual] = []; }
  else if (atual && linha.startsWith('- ')) secoes[atual].push(linha.slice(2).trim());
}
const comuns = secoes['Para todos os benefícios'];
const textos = Object.fromEntries((secoes['Textos da ferramenta'] || []).map((l) => {
  const i = l.indexOf(':');
  return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
}));
for (const b of BENEFICIOS) if (!secoes[b.secao]) throw new Error(`${MD}: falta a seção "## ${b.secao}"`);
for (const k of ['Título', 'Subtítulo', 'Aviso', 'Botão', 'Mensagem do WhatsApp']) if (!textos[k]) throw new Error(`${MD}: falta "${k}" em Textos da ferramenta`);

const item = (id, texto) => `              <li><label class="flex items-start gap-3 cursor-pointer"><input type="checkbox" data-doc="${id}" class="mt-0.5 w-5 h-5 shrink-0 accent-[#6E8B74] cursor-pointer"><span>${esc(texto)}</span></label></li>`;
const mensagem = (nome) => encodeURIComponent(textos['Mensagem do WhatsApp'].replace('[benefício]', nome));
const primeiro = BENEFICIOS[0];

const abas = BENEFICIOS.map((b, i) => `          <button type="button" role="tab" id="aba-${b.slug}" data-checklist="${b.slug}" aria-controls="painel-${b.slug}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="checklist-aba inline-flex items-center justify-center rounded-full border border-slate-200 bg-white text-ameixa text-sm font-semibold px-4 py-2.5 min-h-[44px] transition-colors hover:border-ameixa/40 aria-selected:bg-ameixa aria-selected:text-white aria-selected:border-ameixa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-salvia">${esc(b.aba)}</button>`).join('\n');

const paineis = BENEFICIOS.map((b, i) => `          <div id="painel-${b.slug}" role="tabpanel" aria-labelledby="aba-${b.slug}" data-painel="${b.slug}" data-nome="${esc(b.secao.replace(/ \(.*\)$/, ''))}"${i === 0 ? '' : ' hidden'}>
            <h3 class="font-serif text-xl text-ameixa">Para todos os benefícios</h3>
            <ul class="mt-3 space-y-3 text-texto">
${comuns.map((t, j) => item(`comum-${j}`, t)).join('\n')}
            </ul>
            <h3 class="mt-7 font-serif text-xl text-ameixa">${esc(b.secao)}</h3>
            <ul class="mt-3 space-y-3 text-texto">
${secoes[b.secao].map((t, j) => item(`${b.slug}-${j}`, t)).join('\n')}
            </ul>
          </div>`).join('\n');

const bloco = `${INICIO}
    <!-- Gerado por scripts/checklist.mjs a partir de conteudo/checklist-documentos.md. Edite o .md e rode "npm run checklist". -->
    <section id="documentos" class="py-14 sm:py-20 bg-fundo border-b border-slate-200/80 scroll-mt-20">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="font-serif text-2xl sm:text-3xl lg:text-[2.25rem] text-ameixa leading-snug">${esc(textos['Título'])}</h2>
        <p class="mt-3 text-base sm:text-lg text-texto leading-relaxed">${esc(textos['Subtítulo'])}</p>
        <div class="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Escolha o benefício">
${abas}
        </div>
        <div class="mt-6 rounded-2xl bg-white p-5 sm:p-8 shadow-card">
${paineis}
          <p class="mt-7 font-semibold text-ameixa" aria-live="polite">Você já tem <span class="checklist-marcados">0</span> de <span class="checklist-total">${comuns.length + secoes[primeiro.secao].length}</span> documentos.</p>
          <p class="mt-2 text-sm text-suave leading-relaxed">${esc(textos['Aviso'])}</p>
          <a
            id="btn-whatsapp-checklist"
            href="https://wa.me/5598991496231?text=${mensagem(primeiro.secao)}"
            target="_blank"
            rel="noopener noreferrer"
            data-local="checklist"
            data-benefit-name="${esc(primeiro.secao)}"
            class="cta-whatsapp mt-5 w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-full bg-zap hover:bg-zapEscuro text-white font-bold text-base px-7 py-4 min-h-[54px] shadow-cta transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-salvia/50"
          >
            <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>
            <span>${esc(textos['Botão'])}</span>
          </a>
        </div>
      </div>
    </section>
    <script>
      // Checklist: troca de beneficio, marcacoes guardadas no aparelho e mensagem do WhatsApp com o beneficio
      (function () {
        var sec = document.getElementById('documentos');
        if (!sec) return;
        var CHAVE = 'checklist_documentos';
        var MSG = ${JSON.stringify(textos['Mensagem do WhatsApp'])};
        var marcados = {};
        try { marcados = JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (e) {}
        var abas = Array.prototype.slice.call(sec.querySelectorAll('[data-checklist]'));
        var paineis = sec.querySelectorAll('[data-painel]');
        var botao = document.getElementById('btn-whatsapp-checklist');
        var atual = abas[0].getAttribute('data-checklist');
        function painel() { return sec.querySelector('[data-painel="' + atual + '"]'); }
        function contar() {
          var itens = painel().querySelectorAll('input[type=checkbox]');
          var n = 0;
          itens.forEach(function (i) { if (i.checked) n++; });
          sec.querySelector('.checklist-marcados').textContent = n;
          sec.querySelector('.checklist-total').textContent = itens.length;
        }
        function selecionar(slug, focar) {
          if (!sec.querySelector('[data-painel="' + slug + '"]')) return;
          atual = slug;
          abas.forEach(function (a) {
            var ativa = a.getAttribute('data-checklist') === slug;
            a.setAttribute('aria-selected', ativa ? 'true' : 'false');
            a.tabIndex = ativa ? 0 : -1;
            if (ativa && focar) a.focus();
          });
          paineis.forEach(function (p) { p.hidden = p.getAttribute('data-painel') !== slug; });
          var nome = painel().getAttribute('data-nome');
          botao.setAttribute('data-benefit-name', nome);
          botao.href = 'https://wa.me/5598991496231?text=' + encodeURIComponent(MSG.replace('[benefício]', nome));
          contar();
        }
        sec.querySelectorAll('input[data-doc]').forEach(function (i) {
          var id = i.getAttribute('data-doc');
          i.checked = !!marcados[id];
          i.addEventListener('change', function () {
            marcados[id] = i.checked;
            // Os documentos "para todos" ficam marcados em todas as abas
            sec.querySelectorAll('input[data-doc="' + id + '"]').forEach(function (o) { o.checked = i.checked; });
            try { localStorage.setItem(CHAVE, JSON.stringify(marcados)); } catch (e) {}
            contar();
          });
        });
        abas.forEach(function (a, idx) {
          a.addEventListener('click', function () { selecionar(a.getAttribute('data-checklist')); });
          a.addEventListener('keydown', function (ev) {
            var passo = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
            if (!passo) return;
            ev.preventDefault();
            var prox = abas[(idx + passo + abas.length) % abas.length];
            selecionar(prox.getAttribute('data-checklist'), true);
          });
        });
        window.selecionarChecklist = selecionar;
        contar();
      })();
    </script>
    ${FIM}`;

let html = fs.readFileSync(HTML, 'utf8');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
const novo = bloco.replace(/\n/g, nl);
if (html.includes(INICIO)) {
  html = html.slice(0, html.indexOf(INICIO)) + novo + html.slice(html.indexOf(FIM) + FIM.length);
} else {
  // Primeira vez: entra logo depois da secao "Nossas Especialidades"
  const ancora = '<!-- D. SEÇÃO: COMO FUNCIONA (3 PASSOS) -->';
  if (!html.includes(ancora)) throw new Error('index.html: nao achei onde inserir o checklist');
  html = html.replace(ancora, novo + nl + nl + '    ' + ancora);
}
fs.writeFileSync(HTML, html);
console.log('Checklist atualizado no index.html');
