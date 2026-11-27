/* ============================================================
   Carlos TT Studio — interações do site
   ------------------------------------------------------------
   Tudo roda no navegador (sem banco de dados). Cada bloco é
   uma função independente, iniciada no final do arquivo.
   Depende de: config.js (objeto CONFIG).
   ============================================================ */

/* ---------- Utilidades ---------- */

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => Array.from(raiz.querySelectorAll(seletor));

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Aviso flutuante (toast). tipo: "sucesso" | "erro" | "info"
function mostrarToast(mensagem, tipo = "info") {
  let container = $("#toastContainer");

  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.setAttribute("role", "status");
  toast.textContent = mensagem;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("visivel"));

  setTimeout(() => {
    toast.classList.remove("visivel");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
  }, 4000);
}

function diaDaSemana(dataISO) {
  const dias = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira",
    "Quinta-feira", "Sexta-feira", "Sábado"];
  return dias[new Date(dataISO + "T00:00:00").getDay()];
}

function formatarData(dataISO) {
  return dataISO.split("-").reverse().join("/");
}

function linkWhatsApp(texto = "") {
  const base = `https://wa.me/${CONFIG.whatsapp}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/* ---------- Marca, links e ano (vindos do CONFIG) ---------- */

function iniciarMarca() {
  $$(".js-nome-estudio").forEach((el) => (el.textContent = CONFIG.nomeEstudio));
  $$(".js-whatsapp").forEach((a) => (a.href = linkWhatsApp()));
  $$(".js-instagram").forEach((a) => (a.href = CONFIG.instagram));
  $$(".js-ano").forEach((el) => (el.textContent = new Date().getFullYear()));
}

/* ---------- Tela de abertura ---------- */

function iniciarPreloader() {
  const preloader = $("#preloader");
  if (!preloader) return;

  const esconder = () => preloader.classList.add("oculto");
  window.addEventListener("load", esconder);
  setTimeout(esconder, 2000); // não deixa a tela presa se o vídeo demorar
}

/* ---------- Menu mobile ----------
   O item da página atual já vem marcado no HTML (class="ativo"). */

function iniciarMenu() {
  const botao = $("#menuToggle");
  const menu = $("#menu");
  if (!botao || !menu) return;

  const alternar = (abrir) => {
    menu.classList.toggle("aberto", abrir);
    botao.setAttribute("aria-expanded", String(abrir));
    botao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  };

  botao.addEventListener("click", () => alternar(!menu.classList.contains("aberto")));
  $$("a", menu).forEach((link) => link.addEventListener("click", () => alternar(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && alternar(false));
}

/* ---------- Animação de entrada das seções ---------- */

function iniciarReveal() {
  const itens = $$(".reveal");

  if (reduzirMovimento || !("IntersectionObserver" in window)) {
    itens.forEach((el) => el.classList.add("visivel"));
    return;
  }

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        obs.unobserve(entrada.target);
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });

  itens.forEach((el) => obs.observe(el));
}

/* ---------- Contadores animados (bio) ---------- */

function iniciarContadores() {
  const contadores = $$(".contador");
  if (!contadores.length) return;

  const animar = (el) => {
    const alvo = Number(el.dataset.valor) || 0;
    const prefixo = el.dataset.prefixo || "";
    const sufixo = el.dataset.sufixo || "";

    if (reduzirMovimento) {
      el.textContent = `${prefixo}${alvo}${sufixo}`;
      return;
    }

    const inicio = performance.now();
    const duracao = 1400;

    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracao, 1);
      el.textContent = `${prefixo}${Math.round(alvo * progresso)}${sufixo}`;
      if (progresso < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  if (!("IntersectionObserver" in window)) return;

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        animar(entrada.target);
        obs.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.5 });

  contadores.forEach((c) => obs.observe(c));
}

/* ---------- Portfólio: filtros + "Carregar mais" ----------
   A grade (data-por-pagina="15") mostra N fotos por vez; o botão
   "Carregar mais" só aparece quando há mais fotos do filtro atual. */

function iniciarPortfolio() {
  const grade = $(".portfolio-grid[data-por-pagina]");
  if (!grade) return; // só na página Portfólio

  const botoes = $$(".filtro");
  const carregarMais = $("#carregarMais");
  const porPagina = Number(grade.dataset.porPagina) || 15;

  let filtro = "todos";
  let limite = porPagina;

  const aplicar = () => {
    let exibidas = 0;
    let total = 0;

    $$(".portfolio-card", grade).forEach((card) => {
      const combina = filtro === "todos" || card.dataset.category === filtro;
      if (combina) total++;
      const mostrar = combina && exibidas < limite;
      if (mostrar) exibidas++;
      card.hidden = !mostrar;
    });

    if (carregarMais) carregarMais.hidden = total <= limite;
  };

  const filtrar = (novo) => {
    filtro = novo;
    limite = porPagina;
    botoes.forEach((b) => {
      const ativo = b.dataset.filter === novo;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", String(ativo));
    });
    aplicar();
  };

  botoes.forEach((b) => b.addEventListener("click", () => filtrar(b.dataset.filter)));

  if (carregarMais) {
    carregarMais.addEventListener("click", () => {
      limite += porPagina;
      aplicar();
    });
  }

  // Vindo da home (ex.: portfolio.html?estilo=blackwork), já abre filtrado.
  const inicial = new URLSearchParams(location.search).get("estilo");
  filtrar(botoes.some((b) => b.dataset.filter === inicial) ? inicial : "todos");
}

/* ---------- Portfólio: lightbox (galeria) ---------- */

function iniciarLightbox() {
  const modal = $("#lightbox"); // só existe em portfolio.html
  const imagem = $("#lightboxImg");
  const anterior = $("#lightboxPrev");
  const proxima = $("#lightboxNext");
  const fechar = $("#lightboxFechar");
  const grade = $(".portfolio-grid");
  if (!modal || !grade) return;

  let indice = 0;
  let ultimoFoco = null;

  const visiveis = () => $$(".portfolio-card:not([hidden]) img");

  const mostrar = (novo) => {
    const lista = visiveis();
    if (!lista.length) return;
    indice = (novo + lista.length) % lista.length;
    imagem.src = lista[indice].src;
    imagem.alt = lista[indice].alt;
  };

  const abrir = (img) => {
    ultimoFoco = document.activeElement;
    const lista = visiveis();
    mostrar(lista.indexOf(img));
    const varias = lista.length > 1;
    anterior.hidden = !varias;
    proxima.hidden = !varias;
    modal.classList.add("aberto");
    document.body.classList.add("sem-rolagem");
    fechar.focus();
  };

  const fecharModal = () => {
    modal.classList.remove("aberto");
    document.body.classList.remove("sem-rolagem");
    imagem.src = "";
    if (ultimoFoco) ultimoFoco.focus();
  };

  grade.addEventListener("click", (e) => {
    const img = e.target.closest(".portfolio-card img");
    if (img) abrir(img);
  });

  grade.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const img = e.target.closest(".portfolio-card img");
    if (img) {
      e.preventDefault();
      abrir(img);
    }
  });

  anterior.addEventListener("click", () => mostrar(indice - 1));
  proxima.addEventListener("click", () => mostrar(indice + 1));
  fechar.addEventListener("click", fecharModal);
  modal.addEventListener("click", (e) => e.target === modal && fecharModal());

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("aberto")) return;
    if (e.key === "Escape") fecharModal();
    if (e.key === "ArrowLeft") mostrar(indice - 1);
    if (e.key === "ArrowRight") mostrar(indice + 1);
  });

  // Deslizar (swipe) no celular.
  let toqueX = null;
  modal.addEventListener("touchstart", (e) => (toqueX = e.changedTouches[0].screenX), { passive: true });
  modal.addEventListener("touchend", (e) => {
    if (toqueX === null) return;
    const delta = e.changedTouches[0].screenX - toqueX;
    if (Math.abs(delta) > 50) mostrar(delta < 0 ? indice + 1 : indice - 1);
    toqueX = null;
  }, { passive: true });
}

/* ---------- Agendamento (envia pelo WhatsApp) ---------- */

function iniciarAgendamento() {
  const form = $("#formAgendamento");
  if (!form) return;

  const telefone = $("#telefone");
  const data = $("#data");

  // Não permite escolher datas passadas.
  const hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  data.min = hoje.toISOString().slice(0, 10);

  // Máscara: (54) 99999-9999
  telefone.addEventListener("input", () => {
    const d = telefone.value.replace(/\D/g, "").slice(0, 11);
    if (d.length > 6) telefone.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    else if (d.length > 2) telefone.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else telefone.value = d ? `(${d}` : "";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const campos = {
      nome: $("#nome").value.trim(),
      telefone: telefone.value,
      estilo: $("#estilo").value,
      data: data.value,
      periodo: $("#periodo").value,
      descricao: $("#descricao").value.trim()
    };

    const digitos = campos.telefone.replace(/\D/g, "");
    if (digitos.length < 10 || digitos.length > 13) {
      mostrarToast("Informe um WhatsApp válido com DDD.", "erro");
      telefone.focus();
      return;
    }

    if (!$("#confirmarIdade").checked) {
      mostrarToast("Confirme que tem 18 anos ou mais.", "erro");
      return;
    }

    const mensagem = [
      "Olá! Quero agendar uma tatuagem.",
      "",
      `*Nome:* ${campos.nome}`,
      `*WhatsApp:* ${campos.telefone}`,
      `*Estilo:* ${campos.estilo}`,
      `*Data preferida:* ${diaDaSemana(campos.data)}, ${formatarData(campos.data)} (${campos.periodo})`,
      `*Ideia:* ${campos.descricao}`,
      "",
      "Vou enviar a imagem de referência aqui na conversa."
    ].join("\n");

    const url = linkWhatsApp(mensagem);
    const janela = window.open(url, "_blank");
    if (!janela) location.href = url; // pop-up bloqueado: abre na mesma aba

    mostrarToast("Tudo certo! Finalize a conversa pelo WhatsApp.", "sucesso");
    form.reset();
  });
}

/* ---------- Cabeçalho: fica mais sólido ao rolar ---------- */

function iniciarCabecalho() {
  const header = $(".header");
  if (!header) return;

  const atualizar = () => header.classList.toggle("rolado", window.scrollY > 10);
  window.addEventListener("scroll", atualizar, { passive: true });
  atualizar();
}

/* ---------- Botão voltar ao topo ---------- */

function iniciarVoltarTopo() {
  const botao = $("#voltarTopo");
  if (!botao) return;

  window.addEventListener("scroll", () => {
    botao.classList.toggle("visivel", window.scrollY > 500);
  }, { passive: true });

  botao.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduzirMovimento ? "auto" : "smooth" })
  );
}

/* ---------- PWA (cache offline) ---------- */

function registrarServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

/* ---------- Início ---------- */

document.addEventListener("DOMContentLoaded", () => {
  iniciarMarca();
  iniciarPreloader();
  iniciarMenu();
  iniciarCabecalho();
  iniciarReveal();
  iniciarContadores();
  iniciarPortfolio();
  iniciarLightbox();
  iniciarAgendamento();
  iniciarVoltarTopo();
  registrarServiceWorker();
});
