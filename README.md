# 🎮 Super Jogo da Velha

Uma versão turbinada do clássico Jogo da Velha, com **9 tabuleiros na mesma tela**, multiplayer local (2 jogadores no mesmo dispositivo) e **instalável como aplicativo** (PWA) no celular ou no computador.

Feito com **HTML, CSS e JavaScript puro** (sem frameworks, sem servidor, sem back-end).

---

## 📑 Índice

- [Como jogar](#-como-jogar)
- [Regras do jogo](#-regras-do-jogo)
- [Funcionalidades](#-funcionalidades)
- [Como executar localmente](#-como-executar-localmente)
- [Como instalar o jogo (PWA)](#-como-instalar-o-jogo-pwa)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Detalhes de construção](#-detalhes-de-construção)
- [Tecnologias utilizadas](#-tecnologias-utilizadas)

---

## 🕹 Como jogar

1. Abra o jogo e clique em **▶ Jogar Agora!**.
2. Dois jogadores (**X** e **O**) jogam na **mesma tela**, revezando a vez.
3. O jogador só pode jogar no **tabuleiro destacado** (o tabuleiro "ativo").
4. Após cada jogada, o jogo **sorteia aleatoriamente** outro tabuleiro para o próximo jogador.
5. Quem completar mais tabuleiros vence!

---

## 📜 Regras do jogo

- O tabuleiro é formado por uma grade **3×3 de mini-tabuleiros** (9 no total).
- A cada rodada, apenas **um** mini-tabuleiro fica ativo (destacado). O jogador da vez precisa jogar nele.
- Ao terminar a jogada, o próximo tabuleiro ativo é **escolhido de forma aleatória** entre os que ainda não foram finalizados.
- Um mini-tabuleiro é **conquistado** quando um jogador faz 3 em linha nele (regra normal do Jogo da Velha). Se lotar sem vencedor, vira **empate**.
- **Vitória do jogo:**
  - Fazer **3 mini-tabuleiros conquistados em linha** (linha, coluna ou diagonal na grade principal); **ou**
  - Quando todos os tabuleiros forem finalizados, vence quem tiver **conquistado mais tabuleiros**.

---

## ✨ Funcionalidades

- ✅ **Multiplayer local** — 2 jogadores na mesma tela, sem servidor nem internet.
- 🎲 **Sorteio de tabuleiro** a cada jogada, deixando o jogo imprevisível.
- 🎨 **3 temas**: Claro, Contraste (cores fortes) e Escuro — a escolha fica salva no navegador.
- 🔊 **Efeitos sonoros distintos** para X e O, além de sons de conquista e vitória (gerados por código, funcionam offline).
- 📲 **Instalável (PWA)** — vai para a área de trabalho / tela inicial do celular.
- 📴 **Funciona offline** depois de aberto uma vez.
- 🏆 **Placar ao vivo** e tela de fim de jogo.

---

## 💻 Como executar localmente

O jogo é um PWA, então precisa ser servido por **HTTP(S)** — abrir o `index.html` direto pelo `file://` **não** registra o Service Worker.

Escolha uma das opções abaixo, dentro da pasta do projeto:

```bash
# Opção 1 — Node
npx serve .

# Opção 2 — Python 3
python -m http.server 8000
```

Depois acesse `http://localhost:8000` (ou a porta indicada no terminal).

---

## 📲 Como instalar o jogo (PWA)

O jogo pode ser hospedado gratuitamente no **GitHub Pages** (que já serve por HTTPS, requisito do PWA).

1. Envie o projeto para um repositório no GitHub (com o `index.html` na raiz).
2. No repositório: **Settings → Pages → Source: Deploy from a branch → `main` / `/root`**.
3. Aguarde ~1 minuto e acesse `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
4. Clique no botão **⬇ Instalar Jogo** (ou no ícone de instalar da barra de endereço, no Chrome/Edge).

> Ao atualizar arquivos depois de publicado, incremente a versão do cache em `service-worker.js` (`super-velha-v1` → `v2`) para forçar a atualização nos dispositivos.

---

## 📁 Estrutura do projeto

```
Super-Jogo-da-Velha/
├── index.html              # Estrutura das telas (inicial, jogo e fim)
├── service-worker.js       # Cache/offline e suporte a instalação (fica na RAIZ)
├── css/
│   └── estilo.css          # Estilos e os 3 temas
├── js/
│   └── jogo.js             # Toda a lógica do jogo
├── SRC/
│   ├── manifest.json       # Configuração do PWA (nome, ícones, cores)
│   ├── icones/
│   │   ├── icone.svg       # Ícone vetorial
│   │   ├── icone-192.png   # Ícone p/ instalação
│   │   └── icone-512.png   # Ícone p/ instalação
│   └── sons/
│       └── LEIA-ME.txt     # Explica como os sons são gerados
├── .gitignore
└── README.md
```

> ℹ️ Todo o código (tags, classes, ids e funções) está em **português**, com comentários explicativos, pois o projeto foi feito para ser apresentado em sala de aula.

---

## 🔧 Detalhes de construção

### Estado do jogo (`js/jogo.js`)
O jogo mantém um objeto `estado` com: o jogador atual, os 9 tabuleiros (cada um com suas 9 células e seu vencedor), o placar de conquistas, o tabuleiro ativo e se o jogo terminou. A tela é sempre redesenhada a partir desse estado pela função `desenharGrade()`.

### Sorteio do próximo tabuleiro
A função `sortearTabuleiroLivre()` monta a lista de tabuleiros ainda não finalizados e escolhe um aleatoriamente com `Math.random()`. É isso que faz cada partida ser diferente.

### Verificação de vitória
A função `verificarVencedor()` reutiliza as 8 combinações vencedoras (`LINHAS_VENCEDORAS`) tanto para os mini-tabuleiros quanto para a grade principal (o "macro tabuleiro"), evitando repetição de código.

### Sons por código (Web Audio API)
Em vez de depender de arquivos de áudio, os efeitos são gerados na hora com a **Web Audio API** (osciladores). Cada jogador tem um timbre e frequência diferentes:
- **X** → som agudo e curto (onda quadrada, 660 Hz)
- **O** → som mais grave (onda triangular, 330 Hz)

Isso mantém o jogo leve e funcionando offline. (Veja `SRC/sons/LEIA-ME.txt` para trocar por arquivos próprios.)

### Temas
São três conjuntos de **variáveis CSS** (`--cor-x`, `--cor-o`, `--cor-fundo`, etc.). Trocar de tema apenas troca a classe do `<body>`, e a preferência é guardada no `localStorage`.

### PWA (instalação + offline)
- O `SRC/manifest.json` descreve o app (nome, ícones, cores, modo `standalone`).
- O `service-worker.js` (na raiz, para controlar todo o app) guarda os arquivos em cache no evento `install` e responde às requisições a partir do cache.
- O botão **Instalar** usa o evento `beforeinstallprompt` do navegador.

---

## 🛠 Tecnologias utilizadas

- **HTML5** — estrutura das telas
- **CSS3** — layout com Grid, variáveis CSS e temas
- **JavaScript (ES6+)** — lógica do jogo, sem bibliotecas
- **Web Audio API** — efeitos sonoros
- **PWA** (Manifest + Service Worker) — instalação e uso offline

---

## 👨‍💻 Autor

Projeto desenvolvido para fins educacionais, para apresentação em sala de aula.

Sinta-se à vontade para clonar, estudar e modificar! 🚀
