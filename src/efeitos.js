// Efeitos do site institucional. Pequenos, sem bibliotecas, e todos desligam para quem
// pediu ao celular/computador para reduzir movimento.
const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1 e 2: luz que segue o mouse no topo e na borda dos cartões (só computador)
if (mouseFino) {
  document.addEventListener(
    'pointermove',
    (ev) => {
      const alvo = ev.target instanceof Element ? ev.target.closest('.cartao-luz, .hero-escuro') : null;
      if (!alvo) return;
      const r = alvo.getBoundingClientRect();
      alvo.style.setProperty('--mx', `${ev.clientX - r.left}px`);
      alvo.style.setProperty('--my', `${ev.clientY - r.top}px`);
    },
    {passive: true},
  );
}

// 4: cada bloco das seções sobe ao aparecer na tela, uma vez só
if (!reduzir && 'IntersectionObserver' in window) {
  const blocos = document.querySelectorAll('#view-home > section:not(#home) > div > *');
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('visivel');
        observador.unobserve(e.target);
      }
    },
    {rootMargin: '0px 0px -6% 0px'},
  );
  blocos.forEach((b) => {
    // o que já está na tela ao abrir aparece direto, sem piscar
    if (b.getBoundingClientRect().top < window.innerHeight) b.classList.add('visivel');
    b.classList.add('revelar');
    observador.observe(b);
  });
  document.documentElement.classList.add('js-revelar');
}

// 5 e 10: menu encolhe ao rolar; botão de voltar ao topo aparece depois de um tempo
const cabecalho = document.getElementById('cabecalho');
const botaoTopo = document.getElementById('voltar-topo');
let agendado = false;
function aoRolar() {
  agendado = false;
  const y = window.scrollY;
  if (cabecalho) cabecalho.classList.toggle('rolado', y > 24);
  if (botaoTopo) botaoTopo.classList.toggle('visivel', y > 700);
}
window.addEventListener(
  'scroll',
  () => {
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(aoRolar);
    }
  },
  {passive: true},
);
aoRolar();
if (botaoTopo) {
  botaoTopo.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: reduzir ? 'auto' : 'smooth'});
    const marca = document.querySelector('#cabecalho a');
    if (marca) marca.focus({preventScroll: true});
  });
}

// 7: menu suspenso "Benefícios" (abre ao passar o mouse, ao clicar e pelo teclado; Esc fecha)
document.querySelectorAll('[data-menu]').forEach((menu) => {
  const botao = menu.querySelector('button');
  const lista = menu.querySelector('.menu-lista');
  if (!botao || !lista) return;
  const abrir = (sim) => {
    lista.hidden = !sim;
    botao.setAttribute('aria-expanded', String(sim));
  };
  botao.addEventListener('click', () => abrir(lista.hidden));
  if (mouseFino) {
    menu.addEventListener('mouseenter', () => abrir(true));
    menu.addEventListener('mouseleave', () => abrir(false));
  }
  menu.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      abrir(false);
      botao.focus();
    }
  });
  menu.addEventListener('focusout', (ev) => {
    if (!menu.contains(ev.relatedTarget)) abrir(false);
  });
  lista.addEventListener('click', () => abrir(false));
});
