const cover = element("cover");
const reader = element("reader");
const game = element("game");
const shot = element("shot");
const advance = element("advance");
const previous = element("previous");
const reply = element("reply");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const illustrations = {
  arrival: "A câmera desce do sol até um slime verde no meio da clareira.",
  grazing: "O slime se esparrama na grama e mastiga um tufo de folhas.",
  alert: "O slime para de mastigar com uma folha ainda na boca.",
  hello: "O slime vira de frente e sorri para você.",
  close: "O rostinho de Juan bem de perto.",
  suspicious: "Juan encara você com os olhos semicerrados.",
  deadpan: "Juan olha fixamente para a câmera, sem nenhuma expressão.",
  wide: "Juan, a roda de slimes, uma trilha e uma criatura de muitos olhos na grama alta.",
  friends: "Sete slimes coloridos conversam em roda.",
  hunters: "Três caçadores espiam cinco slimes por entre as folhas.",
  end: "O sol sobre as montanhas do vale.",
};

const pages = [
  {
    art: "arrival",
    speaker: "Clareira do Musgo",
    line: "O sol espreita entre as nuvens. Lá embaixo, além das copas das árvores, uma bolinha verde se mexe na grama.",
    action: "Chegar mais perto",
  },
  {
    art: "grazing",
    speaker: "Um pequeno slime",
    line: "Nhac, nhac… O truque é amassar a grama primeiro. Aí você pega as pontinhas mais macias e…",
    action: "Continuar observando",
  },
  {
    art: "alert",
    speaker: "Um pequeno slime",
    line: "Peraí. Tem alguma coisa esquisita. Eu tô sentindo que tem alguém me olhando…",
    action: "Ficar bem quietinho",
  },
  {
    art: "hello",
    speaker: "Um pequeno slime",
    line: "Ah! Oi! É você aí do outro lado! Faz tempo que você tá me vendo comer?",
    action: "Acabei de chegar",
    alternative: "Desde a primeira mordida",
  },
  {
    art: "close",
    speaker: "Juan",
    line: "Ufa! Ainda bem. Eu tava com uma folha enorme presa na cara. Hehehe! Eu sou o Juan. Prazer!",
    otherLine: "Desde a primeira?! E você nem me avisou da folha presa na minha cara? Hehehe! Eu sou o Juan. Prazer!",
    action: "Como você veio parar aqui?",
  },
  {
    art: "hello",
    speaker: "Juan",
    line: "A última coisa que eu lembro é de ter deitado pra tirar um cochilo. Acordei aqui com o sol na cara. Fui esfregar os olhos… Cadê as minhas mãos?",
    action: "E aí?",
  },
  {
    art: "wide",
    speaker: "Juan",
    line: "Rolei morro abaixo, caí numa poça e vi meu reflexo. Eu tinha virado um slime! Foi ali que encontrei essa turma. Tá vendo a rodinha?",
    action: "Olhar a roda de perto",
  },
  {
    art: "friends",
    speaker: "Juan",
    line: "São meus amigos. O azul faz “ploc”, o rosa responde “plip” e todo mundo cai na risada. Eles se entendem direitinho. Só que, quando eu falo…",
    action: "Escutar",
  },
  {
    art: "friends",
    speaker: "Juan",
    line: "…silêncio. Já tentei “oi”, “ploc” e até “plip”. Nada. É a primeira vez que alguém me responde desde que eu virei slime. Valeu por isso.",
    action: "Vocês ficam aqui sozinhos?",
  },
  {
    art: "hello",
    speaker: "Juan",
    line: "A gente reveza a vigia. Dizem que tem caçadores de slimes por aqui. Eu, por exemplo, nunca vi um. Quer saber o segredo?",
    action: "Qual é?",
  },
  {
    art: "close",
    speaker: "Juan",
    line: "Eu sempre confiro a trilha, as pedras e cada arbusto antes de comer. Comigo de olho, ninguém chega perto sem eu perceber.",
    action: "Olhar atrás dos arbustos",
  },
  {
    art: "hunters",
    speaker: "Juan, narrando",
    line: "Enquanto isso, três caçadores se escondem à sombra de uma árvore. Por uma fresta entre as folhas, Torin, Marcos e Cássia observam cinco slimes na clareira…",
    action: "Continuar",
  },
  {
    art: "hunters",
    speaker: "Juan",
    line: "Pera. Três o quê?! Como é que eu sei o nome deles? Eu nem consigo ver atrás dessa árvore!",
    action: "Voltar para Juan",
  },
  {
    art: "suspicious",
    speaker: "Juan",
    line: "Ah, saquei. Eu tô dentro de uma história e ainda por cima sou o narrador. Acabei de dizer que nunca vi um caçador e você corta logo pra três?",
    action: "Continuar",
  },
  {
    art: "deadpan",
    speaker: "Juan",
    line: "Aí é foda, roteirista.",
    action: "Encerrar episódio",
  },
  {
    art: "end",
    speaker: "Fim do episódio 0",
    line: "Tem alguém aí?",
    action: "Jogar o episódio 1",
    alternative: "Rever a abertura",
  },
];

let page = 0;
let sawFirstBite = false;
let flight;

function openScreen(screen) {
  for (const section of [cover, reader, game]) section.hidden = section !== screen;
  cancelAnimationFrame(flight);
  window.scrollTo(0, 0);
}

function readPage(index) {
  page = index;
  const entry = pages[page];
  if (shot.dataset.art !== entry.art) {
    shot.dataset.art = entry.art;
    element("frame").setAttribute("aria-label", illustrations[entry.art]);
  }
  element("page").textContent = (page + 1) + " / " + pages.length;
  element("speaker").textContent = entry.speaker;
  element("line").textContent = sawFirstBite && entry.otherLine ? entry.otherLine : entry.line;
  previous.disabled = page === 0;
  advance.textContent = entry.art === "end" && scene ? "Continuar episódio 1" : entry.action;
  reply.hidden = !entry.alternative;
  reply.textContent = entry.alternative || "";
  if (document.activeElement !== previous || previous.disabled) {
    advance.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

function startStory() {
  sawFirstBite = false;
  openScreen(reader);
  readPage(0);
}

function playDuels() {
  openScreen(game);
  if (!scene) {
    startEpisodeOne();
    element("duels").textContent = "Continuar episódio 1";
  } else {
    element("scene-title").focus({ preventScroll: true });
  }
}

function showCover() {
  openScreen(cover);
  element("begin").focus({ preventScroll: true });
  flyAcrossSky();
}

function turnPage(alternative = false) {
  const current = pages[page];
  if (current.art === "end") {
    if (alternative) showCover();
    else playDuels();
    return;
  }
  if (current.alternative) sawFirstBite = alternative;
  readPage(page + 1);
}

// Cada pássaro percorre o céu em uma altura e num ritmo diferente.
function flyAcrossSky() {
  cancelAnimationFrame(flight);
  const canvas = element("birds");
  const pen = canvas.getContext("2d");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  pen.scale(density, density);
  pen.fillStyle = "#343044";

  const birds = [
    { delay: 0, altitude: .24, size: 1.1 },
    { delay: .38, altitude: .18, size: .8 },
    { delay: .61, altitude: .29, size: 1 },
    { delay: .93, altitude: .21, size: .7 },
    { delay: 1.33, altitude: .31, size: .78 },
  ];
  const start = performance.now();
  function draw(time) {
    const seconds = (time - start) / 1000;
    pen.clearRect(0, 0, width, height);
    for (const bird of birds) {
      const progress = (seconds - bird.delay) / 3.4;
      if (progress < 0 || progress > 1) continue;
      const x = width * (progress * 1.2 - .1);
      const y = height * (bird.altitude - progress * .16) + Math.sin(progress * 8) * 7;
      const wing = 5 + 6 * Math.cos(13 * seconds + bird.delay * 7);
      pen.save();
      pen.translate(x, y);
      pen.scale(bird.size, bird.size);
      pen.rotate(-.16);
      pen.beginPath();
      pen.moveTo(-15, -wing);
      pen.quadraticCurveTo(-6, -wing - 2, 0, -1);
      pen.quadraticCurveTo(5, -wing - 3, 14, -wing);
      pen.quadraticCurveTo(5, -wing + 2, 1, 2);
      pen.lineTo(-1, 2);
      pen.quadraticCurveTo(-7, -wing + 1, -15, -wing);
      pen.fill();
      pen.restore();
    }
    if (seconds < 5) flight = requestAnimationFrame(draw);
  }
  if (!reducedMotion.matches) flight = requestAnimationFrame(draw);
}

element("begin").addEventListener("click", startStory);
element("duels").addEventListener("click", playDuels);
document.querySelectorAll(".home").forEach(button => button.addEventListener("click", showCover));
previous.addEventListener("click", () => readPage(page - 1));
advance.addEventListener("click", () => turnPage());
reply.addEventListener("click", () => turnPage(true));
document.addEventListener("keydown", event => {
  if (reader.hidden || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft") previous.click();
  if (event.key === "ArrowRight") advance.click();
});
flyAcrossSky();
