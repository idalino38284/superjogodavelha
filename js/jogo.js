/* =========================================================
   Super Jogo da Velha - Lógica do Jogo
   -----------------------------------------------------------
   Regras implementadas:
   - Existem 9 mini-tabuleiros (grade 3x3 de tabuleiros).
   - Dois jogadores na mesma tela: X e O.
   - O jogador só pode jogar no tabuleiro "ativo" (destacado).
   - Após cada jogada, o jogo SORTEIA aleatoriamente outro
     tabuleiro (ainda não finalizado) para o próximo jogador.
   - Quem vence um mini-tabuleiro "conquista" aquele tabuleiro.
   - Vence o jogo quem fizer 3 tabuleiros em linha OU, quando
     todos acabarem, quem tiver conquistado mais tabuleiros.
   ========================================================= */

// -------------------- SONS (gerados por código, Web Audio) --------------------
// Usamos a Web Audio API para criar efeitos sonoros diferentes para X e O,
// evitando depender de arquivos externos. (Arquivos de exemplo ficam em SRC/sons.)
let contextoAudio = null;
const soundTrack = new Audio("SRC/sons/soundtrack.mp3");


function garantirAudio() {
  // O navegador exige que o áudio seja criado a partir de um clique do usuário.
  if (!contextoAudio) {
    contextoAudio = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function tocarBip(frequencia, duracao, tipo) {
  if (!contextoAudio) return;
  const oscilador = contextoAudio.createOscillator();
  const ganho = contextoAudio.createGain();
  oscilador.type = tipo;               // formato da onda (som)
  oscilador.frequency.value = frequencia;
  ganho.gain.setValueAtTime(0.2, contextoAudio.currentTime);
  ganho.gain.exponentialRampToValueAtTime(0.001, contextoAudio.currentTime + duracao);
  oscilador.connect(ganho);
  ganho.connect(contextoAudio.destination);
  oscilador.start();
  oscilador.stop(contextoAudio.currentTime + duracao);
}

// Som agudo e curto para o X
function somX() { garantirAudio(); tocarBip(660, 0.15, "square"); }
// Som mais grave para o O
function somO() { garantirAudio(); tocarBip(330, 0.18, "triangle"); }
// Som de conquistar um tabuleiro
function somVitoriaTabuleiro() { garantirAudio(); tocarBip(880, 0.25, "sawtooth"); }
// Som de iniciar o jogo / vitória final
function somInicio() { garantirAudio(); tocarBip(520, 0.12, "sine"); setTimeout(() => tocarBip(780, 0.2, "sine"), 120); }

// -------------------- ESTADO DO JOGO --------------------
const TOTAL_TABULEIROS = 9;
const TOTAL_CELULAS = 9;

// Combinações vencedoras (índices) para o jogo da velha comum
const LINHAS_VENCEDORAS = [
  [0,1,2],[3,4,5],[6,7,8], // linhas
  [0,3,6],[1,4,7],[2,5,8], // colunas
  [0,4,8],[2,4,6]          // diagonais
];

let estado = {}; // será preenchido em iniciarPartida()

// -------------------- REFERÊNCIAS DA TELA --------------------
const telaInicial = document.getElementById("telaInicial");
const telaJogo = document.getElementById("telaJogo");
const gradePrincipal = document.getElementById("gradePrincipal");
const avisoVez = document.getElementById("avisoVez");
const pontosX = document.getElementById("pontosX");
const pontosO = document.getElementById("pontosO");
const modalFim = document.getElementById("modalFim");
const tituloFim = document.getElementById("tituloFim");
const mensagemFim = document.getElementById("mensagemFim");

// -------------------- CONTROLE DE TELAS --------------------
function irParaJogo() {
  somInicio();
  telaInicial.hidden = true;
  telaJogo.hidden = false;
  iniciarPartida();
  soundTrack.play();
  soundTrack.volume = 0.7;
}

function irParaInicio() {
  telaJogo.hidden = true;
  telaInicial.hidden = false;
  modalFim.hidden = true;
}

// -------------------- INÍCIO DE UMA PARTIDA --------------------
function iniciarPartida() {
  estado = {
    jogadorAtual: "X",
    // Para cada tabuleiro guardamos suas 9 células e quem o venceu (ou null).
    tabuleiros: Array.from({ length: TOTAL_TABULEIROS }, () => ({
      celulas: Array(TOTAL_CELULAS).fill(null),
      vencedor: null // "X", "O", "empate" ou null
    })),
    conquistas: { X: 0, O: 0 },
    tabuleiroAtivo: 0, // primeiro tabuleiro sorteado
    fim: false
  };

  // Sorteia o primeiro tabuleiro ativo
  estado.tabuleiroAtivo = sortearTabuleiroLivre();

  modalFim.hidden = true;
  pontosX.textContent = "0";
  pontosO.textContent = "0";
  desenharGrade();
  atualizarAviso();
}

// -------------------- SORTEIO DE TABULEIRO --------------------
// Escolhe aleatoriamente um tabuleiro que ainda não foi finalizado.
function sortearTabuleiroLivre() {
  const livres = [];
  estado.tabuleiros.forEach((t, indice) => {
    if (t.vencedor === null) livres.push(indice);
  });
  if (livres.length === 0) return -1; // não há mais tabuleiros
  const sorteado = Math.floor(Math.random() * livres.length);
  return livres[sorteado];
}

// -------------------- DESENHAR A GRADE --------------------
function desenharGrade() {
  gradePrincipal.innerHTML = "";

  estado.tabuleiros.forEach((tabuleiro, indiceTab) => {
    const divTab = document.createElement("div");
    divTab.className = "tabuleiro";
    divTab.dataset.indice = indiceTab;

    // Cria as 9 células (botões) do mini-tabuleiro
    tabuleiro.celulas.forEach((valor, indiceCel) => {
      const botaoCel = document.createElement("button");
      botaoCel.className = "celula";
      botaoCel.textContent = valor || "";
      if (valor === "X") botaoCel.classList.add("marca-x");
      if (valor === "O") botaoCel.classList.add("marca-o");

      // Só habilita a célula se ela estiver vazia, no tabuleiro ativo e o jogo não acabou
      const habilitada = !estado.fim && valor === null &&
                         indiceTab === estado.tabuleiroAtivo &&
                         tabuleiro.vencedor === null;
      botaoCel.disabled = !habilitada;

      botaoCel.addEventListener("click", () => jogar(indiceTab, indiceCel));
      divTab.appendChild(botaoCel);
    });

    // Marca visualmente o tabuleiro ativo
    if (indiceTab === estado.tabuleiroAtivo && tabuleiro.vencedor === null && !estado.fim) {
      divTab.classList.add("ativo");
    }

    // Mostra o resultado se o tabuleiro já foi finalizado
    if (tabuleiro.vencedor !== null) {
      divTab.classList.add("vencido");
      if (tabuleiro.vencedor === "X") { divTab.classList.add("vencido-x"); divTab.dataset.vencedor = "X"; }
      else if (tabuleiro.vencedor === "O") { divTab.classList.add("vencido-o"); divTab.dataset.vencedor = "O"; }
      else { divTab.classList.add("vencido-empate"); divTab.dataset.vencedor = "Empate"; }
    }

    gradePrincipal.appendChild(divTab);
  });
}

// -------------------- JOGADA --------------------
function jogar(indiceTab, indiceCel) {
  const tabuleiro = estado.tabuleiros[indiceTab];

  // Validações de segurança
  if (estado.fim) return;
  if (indiceTab !== estado.tabuleiroAtivo) return;
  if (tabuleiro.vencedor !== null) return;
  if (tabuleiro.celulas[indiceCel] !== null) return;

  // Registra a marca do jogador atual
  tabuleiro.celulas[indiceCel] = estado.jogadorAtual;

  // Toca o som correspondente ao jogador
  if (estado.jogadorAtual === "X") somX(); else somO();

  // Verifica se este tabuleiro foi vencido ou empatou
  const resultadoTab = verificarVencedor(tabuleiro.celulas);
  if (resultadoTab === "X" || resultadoTab === "O") {
    tabuleiro.vencedor = resultadoTab;
    estado.conquistas[resultadoTab]++;
    somVitoriaTabuleiro();
    atualizarPlacar();
  } else if (resultadoTab === "empate") {
    tabuleiro.vencedor = "empate";
  }

  // Verifica se o jogo inteiro terminou
  if (checarFimDeJogo()) {
    desenharGrade();
    return;
  }

  // Passa a vez para o outro jogador
  estado.jogadorAtual = estado.jogadorAtual === "X" ? "O" : "X";

  // SORTEIA o próximo tabuleiro para o próximo jogador
  estado.tabuleiroAtivo = sortearTabuleiroLivre();

  desenharGrade();
  atualizarAviso();
}

// -------------------- VERIFICAR VENCEDOR (jogo da velha comum) --------------------
function verificarVencedor(celulas) {
  for (const [a, b, c] of LINHAS_VENCEDORAS) {
    if (celulas[a] && celulas[a] === celulas[b] && celulas[a] === celulas[c]) {
      return celulas[a]; // "X" ou "O"
    }
  }
  // Se não há vencedor mas está tudo preenchido, é empate
  if (celulas.every(v => v !== null)) return "empate";
  return null; // ainda em andamento
}

// -------------------- CHECAR FIM DE JOGO --------------------
function checarFimDeJogo() {
  // Monta um "macro tabuleiro" com o vencedor de cada mini-tabuleiro
  const macro = estado.tabuleiros.map(t => (t.vencedor === "X" || t.vencedor === "O") ? t.vencedor : null);

  // Vitória por 3 tabuleiros em linha
  const vencedorLinha = verificarVencedor(macro.map(v => v)); // reusa a mesma lógica
  if (vencedorLinha === "X" || vencedorLinha === "O") {
    finalizarJogo(vencedorLinha, "conquistou 3 tabuleiros em linha!");
    return true;
  }

  // Se não há mais tabuleiros livres, vence quem tiver mais conquistas
  const aindaTemLivre = estado.tabuleiros.some(t => t.vencedor === null);
  if (!aindaTemLivre) {
    if (estado.conquistas.X > estado.conquistas.O) {
      finalizarJogo("X", `venceu por ter mais tabuleiros (${estado.conquistas.X} x ${estado.conquistas.O})!`);
    } else if (estado.conquistas.O > estado.conquistas.X) {
      finalizarJogo("O", `venceu por ter mais tabuleiros (${estado.conquistas.O} x ${estado.conquistas.X})!`);
    } else {
      finalizarJogo("empate", "Empate! Ninguém levou a melhor.");
    }
    return true;
  }

  return false;
}

// -------------------- FINALIZAR JOGO --------------------
function finalizarJogo(vencedor, detalhe) {
  estado.fim = true;
  somInicio(); // fanfarra de fim de jogo

  if (vencedor === "empate") {
    tituloFim.textContent = "Empate!";
    mensagemFim.textContent = detalhe;
  } else {
    tituloFim.textContent = `Jogador ${vencedor} venceu! 🏆`;
    mensagemFim.textContent = detalhe;
  }
  modalFim.hidden = false;
}

// -------------------- ATUALIZAÇÕES VISUAIS --------------------
function atualizarAviso() {
  const marca = estado.jogadorAtual === "X"
    ? '<b class="marca-x">X</b>'
    : '<b class="marca-o">O</b>';
  avisoVez.innerHTML = `Vez do jogador ${marca} — jogue no tabuleiro destacado!`;
}

function atualizarPlacar() {
  pontosX.textContent = estado.conquistas.X;
  pontosO.textContent = estado.conquistas.O;
}

// -------------------- TROCA DE TEMA --------------------
function aplicarTema(tema) {
  document.body.classList.remove("tema-claro", "tema-contraste", "tema-escuro");
  document.body.classList.add(tema);
  localStorage.setItem("temaSuperVelha", tema); // lembra a escolha
}

// Restaura o tema salvo anteriormente (se houver)
const temaSalvo = localStorage.getItem("temaSuperVelha");
if (temaSalvo) aplicarTema(temaSalvo);

// -------------------- EVENTOS DOS BOTÕES --------------------
document.getElementById("botaoJogarAgora").addEventListener("click", irParaJogo);
document.getElementById("botaoVoltar").addEventListener("click", irParaInicio);
document.getElementById("botaoReiniciar").addEventListener("click", iniciarPartida);
document.getElementById("botaoJogarNovamente").addEventListener("click", iniciarPartida);

document.querySelectorAll(".botao-tema").forEach(botao => {
  botao.addEventListener("click", () => aplicarTema(botao.dataset.tema));
});

// -------------------- INSTALAÇÃO DO PWA --------------------
// Captura o evento que permite instalar o jogo na área de trabalho / celular.
let eventoInstalacao = null;
const botaoInstalar = document.getElementById("botaoInstalar");

window.addEventListener("beforeinstallprompt", (evento) => {
  evento.preventDefault();
  eventoInstalacao = evento;
  botaoInstalar.hidden = false; // mostra o botão de instalar
});

botaoInstalar.addEventListener("click", async () => {
  if (!eventoInstalacao) return;
  eventoInstalacao.prompt();              // abre a janela de instalação
  await eventoInstalacao.userChoice;      // espera a escolha do usuário
  eventoInstalacao = null;
  botaoInstalar.hidden = true;
});

// Esconde o botão depois de instalado
window.addEventListener("appinstalled", () => { botaoInstalar.hidden = true; });

// -------------------- REGISTRO DO SERVICE WORKER --------------------
// O Service Worker permite que o jogo funcione offline e seja instalável.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Service Worker registrado: jogo instalável e offline."))
      .catch(erro => console.warn("Falha ao registrar Service Worker:", erro));
  });
}
