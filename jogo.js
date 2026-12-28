const xpPerWin = 10;
const xpPerLevel = 20;

const diceFaces = [
  { name: "Guarda", description: "bloqueia 3 de dano.", block: 3 },
  { name: "Corte", description: "causa 4 de dano.", damage: 4 },
  { name: "Cura", description: "recupera até 6 PV.", healing: 6 },
  { name: "Contra-ataque", description: "causa 6 de dano e bloqueia 2.", damage: 6, block: 2 },
  { name: "Atordoamento", description: "causa 5 de dano e impede a reação.", damage: 5, stun: true },
  { name: "Golpe crítico", description: "causa 10 de dano.", damage: 10 },
];

const scenes = {
  despertar: {
    title: "Vale dos Slimes",
    location: "Vale das Montanhas",
    text: "Juan ouve um galho estalar atrás dele. Na trilha, a grama alta se mexe e uma porção de olhos pisca ao mesmo tempo. Melhor voltar para a roda!",
    next: ["Seguir os pulinhos", "clareira"],
  },
  clareira: {
    title: "Entre outros slimes",
    location: "Clareira do Musgo",
    text: "O slime lilás bate no chão duas vezes e assume posição de combate. Dessa vez, Juan entende o convite. Um treino rápido antes de investigar o barulho!",
    next: ["Aceitar o treino", "treino"],
  },
  treino: {
    title: "Seu primeiro duelo",
    location: "Clareira do Musgo",
    text: "Role o dado. A face decide sua ação, e o outro slime pode reagir em seguida.",
    enemy: { name: "Slime lilás", hp: 24, damage: 4, sprite: "rival" },
    next: ["Seguir pela trilha", "trilha"],
  },
  trilha: {
    title: "Passos na trilha",
    location: "Trilha da Montanha",
    text: "Torin, Marcos e Cássia saem de trás dos arbustos. Torin ergue o escudo e bloqueia a trilha. Os slimes procuram abrigo entre as pedras.",
    next: ["Enfrentar o escudeiro", "duelo"],
    alternate: ["Guiar os slimes até o abrigo", "abrigo"],
  },
  duelo: {
    title: "Defesa da clareira",
    location: "Trilha da Montanha",
    text: "Você fica entre os aventureiros e o grupo de slimes. O escudeiro aceita um duelo para decidir quem passa.",
    enemy: { name: "Torin", hp: 30, damage: 4, sprite: "party" },
    next: ["Voltar para os slimes", "vitoria"],
  },
  abrigo: {
    title: "A trilha escondida",
    location: "Clareira do Musgo",
    text: "Você conduz os slimes por baixo de um tronco caído. Os aventureiros seguem viagem, e o grupo volta à clareira quando os passos somem.",
    next: ["Rejogar episódio 1", "despertar"],
  },
  vitoria: {
    title: "Uma clareira a salvo",
    location: "Clareira do Musgo",
    text: "O escudeiro cumpre sua palavra e o grupo volta pela trilha. Quando você retorna à clareira, os slimes recebem você com uma roda de pulinhos.",
    next: ["Rejogar episódio 1", "despertar"],
  },
};

const element = (id) => document.getElementById(id);
const rollButton = element("roll");
const nextButton = element("next");
const alternateButton = element("alternate");

let scene;
let level = 1;
let xp = 0;
let playerHp = 30;
let battle;

function maxHp() {
  return 30 + (level - 1) * 5;
}

function renderStats() {
  element("player-bar").max = maxHp();
  element("player-bar").value = playerHp;
  element("player-hp").textContent = playerHp + " / " + maxHp() + " PV";
  element("level").textContent = "Nível " + level;
  element("xp").textContent = xp + " / " + xpPerLevel + " XP";
  element("xp-bar").max = xpPerLevel;
  element("xp-bar").value = xp;
}

function renderBattle(message) {
  const finished = playerHp === 0 || battle.hp === 0;
  element("enemy-bar").value = battle.hp;
  element("enemy-hp").textContent = battle.hp + " / " + scene.enemy.hp + " PV";
  element("turn").textContent = "Turno " + (battle.turn || 1);
  element("battle-points").textContent = "Pontos do duelo: " + battle.points;
  element("die").textContent = battle.roll || "–";
  element("hero").classList.toggle("fallen", playerHp === 0);
  element("rival").classList.toggle("fallen", scene.enemy.sprite === "rival" && battle.hp === 0);
  element("message").textContent = message;
  nextButton.hidden = !finished;
  nextButton.textContent = playerHp === 0 ? "Tentar duelo de novo" : scene.next[0];
  element("dice-controls").hidden = finished;
  renderStats();
  if (finished) nextButton.focus();
}

function showScene(id, moveFocus = true) {
  scene = scenes[id];
  const { title, text, location, enemy, next, alternate } = scene;
  const stage = element("stage");
  stage.dataset.scene = id;
  stage.dataset.location = id === "trilha" || id === "duelo" ? "trilha" : "vale";
  element("location").textContent = location;
  element("scene-title").textContent = title;
  element("scene-text").textContent = text;
  element("hero").classList.remove("fallen");
  element("rival").classList.remove("fallen");

  const showsFriends = ["clareira", "treino", "abrigo", "vitoria"].includes(id);
  element("friend").hidden = !showsFriends;
  element("friend-alt").hidden = !showsFriends;
  element("rival").hidden = !showsFriends;
  element("party").hidden = id !== "trilha" && id !== "duelo";
  element("enemy-stats").hidden = !enemy;
  element("dice-controls").hidden = !enemy;
  alternateButton.hidden = !alternate;
  if (alternate) alternateButton.textContent = alternate[0];

  element("message").textContent = "";
  nextButton.textContent = next[0];
  nextButton.hidden = Boolean(enemy);
  battle = null;

  if (enemy) {
    playerHp = maxHp();
    battle = { hp: enemy.hp, points: 0, turn: 0, roll: 0 };
    element("enemy-name").textContent = enemy.name;
    element("enemy-bar").max = enemy.hp;
    renderBattle("");
  } else {
    renderStats();
  }

  if (moveFocus) element("scene-title").focus();
}

function rewardVictory() {
  xp += xpPerWin;
  if (xp < xpPerLevel) return " Você ganhou " + xpPerWin + " XP!";
  xp -= xpPerLevel;
  level += 1;
  return " Você ganhou " + xpPerWin + " XP e chegou ao nível " + level + "! Vida máxima +5 PV.";
}

function animateTurn(spriteId, className) {
  const sprite = element(spriteId);
  sprite.classList.remove(className);
  void sprite.offsetWidth;
  sprite.classList.add(className);
}

function takeTurn() {
  if (!battle || playerHp === 0 || battle.hp === 0) return;

  battle.turn += 1;
  battle.roll = 1 + Math.floor(Math.random() * diceFaces.length);
  battle.points += battle.roll;
  const { name, damage = 0, healing = 0, block = 0, stun } = diceFaces[battle.roll - 1];
  const damageDealt = Math.min(damage, battle.hp);
  const healed = Math.min(healing, maxHp() - playerHp);
  battle.hp -= damageDealt;
  playerHp += healed;
  animateTurn("hero", "hop");

  let message = "Dado " + battle.roll + " · " + name + ".";
  if (damageDealt) {
    message += " Você causou " + damageDealt + " de dano.";
    const sprite = scene.enemy.sprite;
    animateTurn(sprite, sprite === "party" ? "hit" : "hop");
  }
  if (healing) message += healed ? " Você recuperou " + healed + " PV." : " Sua vida já está cheia.";

  if (battle.hp === 0) {
    renderBattle(message + " Você venceu!" + rewardVictory());
    return;
  }

  const response = stun ? 0 : Math.max(0, scene.enemy.damage - block);
  const damageTaken = Math.min(playerHp, response);
  playerHp -= damageTaken;
  if (stun) message += " O oponente perdeu a vez.";
  else if (damageTaken) message += " Você recebeu " + damageTaken + " de dano.";
  if (playerHp === 0) message += " Você caiu!";
  renderBattle(message);
}

for (const { name, description } of diceFaces) {
  const item = document.createElement("li");
  item.textContent = name + " · " + description;
  element("dice-faces").append(item);
}

rollButton.addEventListener("click", takeTurn);
nextButton.addEventListener("click", () => {
  const current = element("stage").dataset.scene;
  if (battle && playerHp === 0) {
    showScene(current);
    return;
  }

  const destination = scene.next[1];
  if (destination === "despertar") startEpisodeOne();
  else showScene(destination);
});
alternateButton.addEventListener("click", () => showScene(scene.alternate[1]));

function startEpisodeOne() {
  level = 1;
  xp = 0;
  playerHp = maxHp();
  showScene("despertar");
}
