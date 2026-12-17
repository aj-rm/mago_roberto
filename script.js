// Add topic script paths here. Questions from every configured topic are mixed together.
const topicFiles = [
  { name: "pokemon", label: "Pokémon", file: "topics/pokemon.js", question: "¿Quién es ese Pokémon?" },
  { name: "pixar", label: "Pixar", file: "topics/pixar.js", question: "¿Qué película de Pixar es?" },
  { name: "disney", label: "Disney", file: "topics/disney.js", question: "¿Qué película de Disney es?" },
  { name: "anime", label: "Anime", file: "topics/anime.js", question: "¿Qué anime es?" },
  { name: "games", label: "Videojuegos", file: "topics/games.js", question: "¿Qué videojuego es?" },
  { name: "movies", label: "Películas", file: "topics/movies.js", question: "¿Qué película es?" }
];

const storageKey = "reto-del-tio-beto";
const difficultyBadge = document.querySelector("#difficulty-badge");
const difficultyModal = document.querySelector("#difficulty-modal");
const difficultyOptions = document.querySelectorAll("[data-difficulty]");
const questionElement = document.querySelector("#question");
const questionCount = document.querySelector("#question-count");
const answersElement = document.querySelector("#answers");
const feedback = document.querySelector("#feedback");
const questionImage = document.querySelector("#question-image");
const questionCanvas = document.querySelector("#question-canvas");
const imageCaption = document.querySelector("#image-caption");
const nextButton = document.querySelector("#next-button");
const livesElement = document.querySelector("#lives");
const notice = document.querySelector("#notice");
const gameContent = document.querySelector("#game-content");
const summary = document.querySelector("#summary");
const summaryTitle = document.querySelector("#summary-title");
const summaryResults = document.querySelector("#summary-results");
const endingMessage = document.querySelector("#ending-message");
const endingImage = document.querySelector("#ending-image");
const endingChest = document.querySelector("#ending-chest");
const endingVideoModal = document.querySelector("#ending-video-modal");
const endingVideo = document.querySelector("#ending-video");
const endingVideoStatus = document.querySelector("#ending-video-status");
let resumeMusicAfterVideo = false;
const restartButton = document.querySelector("#restart-button");
const deckPile = document.querySelector("#deck-pile");
const deckCount = document.querySelector("#deck-count");
const discardPile = document.querySelector("#discard-pile");
const discardCount = document.querySelector("#discard-count");
const discardImage = document.querySelector("#discard-image");
const handElement = document.querySelector("#hand");
const handCards = document.querySelector("#hand-cards");
const collapseHand = document.querySelector("#collapse-hand");
const expandHand = document.querySelector("#expand-hand");

function setHandCollapsed(collapsed) {
  handElement.classList.toggle("collapsed", collapsed);
  document.querySelector("#hand-content").hidden = collapsed;
  collapseHand.hidden = collapsed;
  expandHand.hidden = !collapsed;
  (collapsed ? expandHand : collapseHand).focus();
}

collapseHand.addEventListener("click", () => setHandCollapsed(true));
expandHand.addEventListener("click", () => setHandCollapsed(false));
const deckButton = document.querySelector("#deck-button");
const discardButton = document.querySelector("#discard-button");
const collectionModal = document.querySelector("#collection-modal");
const collectionTitle = document.querySelector("#collection-title");
const collectionCards = document.querySelector("#collection-cards");
const cardPreview = document.querySelector("#card-preview");
const previewTitle = document.querySelector("#preview-title");
const previewImage = document.querySelector("#preview-image");
const musicToggle = document.querySelector("#music-toggle");
const musicVolume = document.querySelector("#music-volume");
const musicVolumeValue = document.querySelector("#music-volume-value");
const musicStatus = document.querySelector("#music-status");
const resetGameButton = document.querySelector("#reset-game");
const categoryForm = document.querySelector("#category-form");
const categoryOptions = document.querySelector("#category-options");
const categoryStatus = document.querySelector("#category-status");

const musicTracks = [
  "assets/appix_lab.mp3",
  "assets/appix_lab_2.mp3",
  "assets/tio_beto.mp3",
  "assets/tio_beto_2.mp3"
];
let musicIndex = Math.floor(Math.random() * musicTracks.length);
const music = new Audio(musicTracks[musicIndex]);
music.preload = "metadata";
music.volume = musicVolume.valueAsNumber / 100;
let musicStarted = false;
let musicPlayPending = false;

const difficultySettings = {
  0: { lives: 3, questions: 15, handLimit: 5 },
  1: { lives: 2, questions: 20, handLimit: 4 },
  2: { lives: 1, questions: 30, handLimit: 3 }
};
const pixelSizePerQuestion = 1.5;
const cardDefinitions = [
  { id: "card-1", name: "", image: "assets/deck/card_1.png" },
  { id: "card-2", name: "", image: "assets/deck/card_2.png" },
  { id: "card-3", name: "", image: "assets/deck/card_3.png" },
  { id: "card-4", name: "", image: "assets/deck/card_4.png" },
  { id: "card-5", name: "", image: "assets/deck/card_5.png" },
  { id: "card-6", name: "", image: "assets/deck/card_6.png" },
  { id: "card-7", name: "", image: "assets/deck/card_7.png" },
  { id: "card-8", name: "", image: "assets/deck/card_8.png" },
  { id: "card-9", name: "", image: "assets/deck/card_9.png" },
  { id: "card-10", name: "", image: "assets/deck/card_10.png" },
  { id: "card-11", name: "", image: "assets/deck/card_11.png" },
  { id: "card-12", name: "", image: "assets/deck/card_12.png", generatedOnly: true }
];
const cardsById = new Map(cardDefinitions.map((card) => [card.id, card]));

let allEntries = [];
let questions = [];
let currentQuestionIndex = 0;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const difficulty = [0, 1, 2].includes(saved?.difficulty) ? saved.difficulty : null;
    if (saved && saved.version !== 2 && saved.questionIds?.length) {
      notice.hidden = false;
      notice.textContent = "La partida anterior se reinició para aplicar las nuevas reglas.";
    }
    return {
      version: 2,
      difficulty,
      babyMode: saved?.babyMode === true,
      selectedTopics: Array.isArray(saved?.selectedTopics)
        ? topicFiles.filter((topic) => saved.selectedTopics.includes(topic.name)).map((topic) => topic.name)
        : topicFiles.map((topic) => topic.name),
      questions: saved?.version === 2 && Array.isArray(saved.questions) ? saved.questions : [],
      cards: saved?.version === 2 ? saved.cards : null,
      currentQuestionIndex: saved?.version === 2 && Number.isInteger(saved.currentQuestionIndex)
        ? saved.currentQuestionIndex : 0,
      status: saved?.version === 2 && ["playing", "lost", "completed", "true-ending"].includes(saved.status)
        ? saved.status : "playing"
    };
  } catch (error) {
    console.error("No se pudo leer el progreso:", error);
    notice.hidden = false;
    notice.textContent = "No se pudo leer el progreso guardado.";
    return {
      version: 2, difficulty: null, babyMode: false, selectedTopics: topicFiles.map((topic) => topic.name),
      questions: [], cards: null, currentQuestionIndex: 0, status: "playing"
    };
  }
}

const progress = loadProgress();
const difficultyNames = {
  0: "Normie",
  1: "Empleado de Appix",
  2: "Robert"
};
const difficultyClasses = {
  0: "difficulty-easy",
  1: "difficulty-medium",
  2: "difficulty-hard"
};

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch (error) {
    console.error("No se pudo guardar el progreso:", error);
    notice.hidden = false;
    notice.textContent = "No se pudo guardar el progreso; se perderá al cerrar la página.";
  }
}

function shuffle(items) {
  const shuffled = [...items];
  const randomValue = new Uint32Array(1);
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const range = index + 1;
    const limit = 2 ** 32 - (2 ** 32 % range);
    // Reject the incomplete range so every index has the same probability.
    do {
      crypto.getRandomValues(randomValue);
    } while (randomValue[0] >= limit);
    const randomIndex = randomValue[0] % range;
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function formatAnswer(answer) {
  return answer
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function isCardAvailable(card) {
  return card.id !== "card-11" || progress.difficulty === 2 || progress.babyMode;
}

function dealCards() {
  const shuffled = shuffle(cardDefinitions.filter((card) => !card.generatedOnly && isCardAvailable(card)).map((card) => card.id));
  const handLimit = difficultySettings[progress.difficulty].handLimit;
  return {
    hand: shuffled.slice(0, handLimit),
    deck: shuffled.slice(handLimit),
    discarded: [],
    cloned: [],
    gainedLives: 0,
    lostLives: 0,
    generatedTwelfths: 0,
    twelfthCharges: [],
    usedOnQuestion: null
  };
}

function validCards(cards) {
  if (!cards || !Array.isArray(cards.hand) || !Array.isArray(cards.deck) || !Array.isArray(cards.discarded)) return false;
  const allCards = [...cards.hand, ...cards.deck, ...cards.discarded];
  const cloned = cards.cloned === undefined ? [] : cards.cloned;
  const gainedLives = cards.gainedLives === undefined ? 0 : cards.gainedLives;
  const lostLives = cards.lostLives === undefined ? 0 : cards.lostLives;
  const generated = cards.generatedTwelfths === undefined ? 0 : cards.generatedTwelfths;
  const charges = cards.twelfthCharges === undefined ? [] : cards.twelfthCharges;
  const cardElevenBaseCount = Array.isArray(cloned)
    ? allCards.filter((id) => id === "card-11").length - cloned.filter((id) => id === "card-11").length
    : -1;
  return Array.isArray(cloned) && cloned.every((id) => cardsById.has(id) && !cardsById.get(id).generatedOnly) &&
    [0, 1].includes(cardElevenBaseCount) &&
    Number.isInteger(generated) && generated >= 0 &&
    Array.isArray(charges) && charges.length === cards.hand.filter((id) => id === "card-12").length &&
    charges.every((charge) => Number.isInteger(charge) && charge >= -1 &&
      charge <= difficultySettings[progress.difficulty].handLimit) &&
    Number.isInteger(gainedLives) && gainedLives >= 0 &&
    Number.isInteger(lostLives) && lostLives >= 0 &&
    allCards.length === cardDefinitions.filter((card) => !card.generatedOnly).length - 1 +
      cardElevenBaseCount + cloned.length + generated &&
    allCards.every((id) => cardsById.has(id)) &&
    cardDefinitions.every((card) =>
      allCards.filter((id) => id === card.id).length ===
        (card.generatedOnly ? generated : (card.id === "card-11" ? cardElevenBaseCount : 1) +
          cloned.filter((id) => id === card.id).length)
    ) &&
    new Set(cards.deck).size === cards.deck.length &&
    !cards.deck.includes("card-12") &&
    cards.hand.length <= difficultySettings[progress.difficulty].handLimit &&
    (cards.usedOnQuestion === null ||
      (Number.isInteger(cards.usedOnQuestion) && cards.usedOnQuestion >= 0 &&
        cards.usedOnQuestion <= currentQuestionIndex && cards.discarded.length > 0));
}

function updateCardEleven() {
  const cards = progress.cards;
  if (!cards) return;
  if (isCardAvailable(cardsById.get("card-11"))) {
    if (![...cards.hand, ...cards.deck, ...cards.discarded].includes("card-11")) {
      cards.deck = shuffle([...cards.deck, "card-11"]);
    }
  } else {
    cards.hand = cards.hand.filter((id) => id !== "card-11");
    cards.deck = cards.deck.filter((id) => id !== "card-11");
    cards.discarded = cards.discarded.filter((id) => id !== "card-11");
    cards.cloned = cards.cloned.filter((id) => id !== "card-11");
    if (!cards.discarded.length) cards.usedOnQuestion = null;
  }
}

function getAnswerCandidates(entry, previousIds) {
  return allEntries.filter((candidate) =>
    candidate.topic === entry.topic && candidate.id !== entry.id && !previousIds.has(candidate.id)
  );
}

function prepareQuestions(selectedTopics = progress.selectedTopics) {
  const count = difficultySettings[progress.difficulty].questions;
  const categoryPools = shuffle(topicFiles.filter((topic) => selectedTopics.includes(topic.name)))
    .map((topic) => {
      const entries = shuffle(allEntries.filter((entry) => entry.topic === topic.name));
      return entries.slice(0, Math.max(0, entries.length - 3));
    });
  const capacity = categoryPools.reduce((total, pool) => total + pool.length, 0);
  if (!selectedTopics.length || capacity < count) {
    throw new Error(`No hay suficientes preguntas para esta dificultad (${count}). Selecciona más categorías; se reservan tres distractores por categoría.`);
  }
  const selectedEntries = [];
  while (selectedEntries.length < count) {
    for (const pool of categoryPools) {
      if (pool.length) selectedEntries.push(pool.pop());
      if (selectedEntries.length === count) break;
    }
  }
  const previousAnswers = new Set();
  questions = shuffle(selectedEntries).map((entry) => {
    const candidates = getAnswerCandidates(entry, previousAnswers).map((candidate) => candidate.answer);
    const options = shuffle([entry.answer, ...shuffle(candidates).slice(0, 3)]);
    previousAnswers.add(entry.id);
    return { ...entry, options, selected: null };
  });
  progress.selectedTopics = [...selectedTopics];
  progress.questions = questions;
  currentQuestionIndex = 0;
  progress.currentQuestionIndex = 0;
  progress.status = "playing";
  progress.cards = dealCards();
  saveProgress();
}

function restoreQuestions() {
  const entriesById = new Map(allEntries.map((entry) => [entry.id, entry]));
  const savedQuestions = progress.questions;
  const valid = savedQuestions.length === difficultySettings[progress.difficulty].questions &&
    savedQuestions.every((saved) => {
      const entry = entriesById.get(saved.id);
      return entry && progress.selectedTopics.includes(entry.topic) &&
        entry.answer === saved.answer && Array.isArray(saved.options) &&
        [1, 2, 3, 4].includes(saved.options.length) &&
        saved.options.every((answer) => allEntries.some((candidate) =>
          candidate.topic === entry.topic && candidate.answer === answer
        )) &&
        saved.options.includes(entry.answer) &&
        (saved.selected === null || saved.options.includes(saved.selected));
    });
  if (!valid) {
    if (savedQuestions.length) {
      notice.hidden = false;
      notice.textContent = "La partida guardada ya no coincide con los topics y se ha reiniciado.";
    }
    prepareQuestions();
  } else {
    questions = savedQuestions.map((saved) => ({ ...saved, ...entriesById.get(saved.id) }));
    progress.questions = questions;
    currentQuestionIndex = Math.max(0, Math.min(progress.currentQuestionIndex, questions.length - 1));
    if (!validCards(progress.cards)) {
      if (progress.cards != null) {
        notice.hidden = false;
        notice.textContent = "No se pudo recuperar el mazo guardado; se han repartido cartas nuevas.";
      }
      progress.cards = dealCards();
      saveProgress();
    }
    if (progress.cards.cloned === undefined) progress.cards.cloned = [];
    if (progress.cards.gainedLives === undefined) progress.cards.gainedLives = 0;
    if (progress.cards.lostLives === undefined) progress.cards.lostLives = 0;
    if (progress.cards.generatedTwelfths === undefined) progress.cards.generatedTwelfths = 0;
    if (progress.cards.twelfthCharges === undefined) progress.cards.twelfthCharges = [];
    updateCardEleven();
    saveProgress();
  }
}

function getResults() {
  const answered = questions.filter((question) => question.selected !== null);
  const correct = answered.filter((question) => question.selected === question.answer).length;
  const lostLives = answered.filter((question) =>
    question.selected !== question.answer && !question.protected
  ).length + (progress.cards ? progress.cards.lostLives : 0);
  return { answered: answered.length, correct, incorrect: answered.length - correct, lostLives };
}

function renderLives() {
  livesElement.replaceChildren();
  if (progress.difficulty === null) return;
  const maximum = difficultySettings[progress.difficulty].lives + progress.cards.gainedLives;
  const remaining = Math.max(0, maximum - getResults().lostLives);
  livesElement.setAttribute("aria-label", `${remaining} de ${maximum} vidas restantes`);
  for (let index = 0; index < maximum; index += 1) {
    const heart = document.createElement("span");
    heart.textContent = "♥";
    heart.setAttribute("aria-hidden", "true");
    if (index >= remaining) heart.className = "heart-lost";
    livesElement.append(heart);
  }
}

function replaceCurrentQuestion() {
  const existingIds = new Set(questions.map((question) => question.id));
  const previousAnswers = new Set(questions.slice(0, currentQuestionIndex).map((question) => question.id));
  const reservedIds = new Set([...existingIds, ...previousAnswers]);
  const candidates = allEntries.filter((entry) =>
    progress.selectedTopics.includes(entry.topic) &&
    !existingIds.has(entry.id) && getAnswerCandidates(entry, reservedIds).length >= 3
  );
  if (!candidates.length) {
    notice.hidden = false;
    notice.textContent = "No hay más preguntas disponibles para sustituir esta pregunta.";
    return false;
  }

  const entry = shuffle(candidates)[0];
  const alternatives = getAnswerCandidates(entry, previousAnswers).map((candidate) => candidate.answer);
  if (alternatives.length < 3) {
    notice.hidden = false;
    notice.textContent = "No hay suficientes respuestas disponibles para sustituir esta pregunta.";
    return false;
  }

  const updatedQuestions = [...questions];
  updatedQuestions[currentQuestionIndex] = {
    ...entry,
    options: shuffle([entry.answer, ...shuffle(alternatives).slice(0, 3)]),
    selected: null,
    revealAnswer: questions[currentQuestionIndex].revealAnswer === true
  };
  previousAnswers.add(entry.id);

  for (let index = currentQuestionIndex + 1; index < updatedQuestions.length; index += 1) {
    const question = updatedQuestions[index];
    const answerCandidates = getAnswerCandidates(question, previousAnswers).map((candidate) => candidate.answer);
    const options = question.options.filter((answer) => answer === question.answer || answerCandidates.includes(answer));
    if (options.length !== question.options.length) {
      const available = answerCandidates.filter((answer) => !options.includes(answer));
      const missing = question.options.length - options.length;
      if (available.length < missing) {
        notice.hidden = false;
        notice.textContent = "No hay suficientes respuestas disponibles para sustituir esta pregunta.";
        return false;
      }
      updatedQuestions[index] = {
        ...question,
        options: shuffle([...options, ...shuffle(available).slice(0, missing)])
      };
    }
    previousAnswers.add(question.id);
  }

  questions = updatedQuestions;
  progress.questions = questions;
  return true;
}

function removeWrongOptions(question, count) {
  const wrongOptions = shuffle(question.options.filter((option) => option !== question.answer));
  const removed = new Set(wrongOptions.slice(0, count));
  question.options = question.options.filter((option) => !removed.has(option));
}

function protectLife() {
  const cards = progress.cards;
  const index = cards.hand.indexOf("card-1");
  if (index === -1) return false;
  cards.hand.splice(index, 1);
  cards.discarded.push("card-1");
  return true;
}

function generateTwelfth() {
  progress.cards.hand.push("card-12");
  progress.cards.twelfthCharges.push(-1);
  progress.cards.generatedTwelfths += 1;
}

function advanceQuestion() {
  const cards = progress.cards;
  const maximum = difficultySettings[progress.difficulty].handLimit;
  cards.twelfthCharges = cards.twelfthCharges.map((charge) => Math.min(maximum, charge + 1));
  currentQuestionIndex += 1;
  progress.currentQuestionIndex = currentQuestionIndex;
}

function useCard(id, cloneId, handIndex) {
  const cards = progress.cards;
  const question = questions[currentQuestionIndex];
  const index = handIndex === undefined ? cards.hand.indexOf(id) : handIndex;
  const twelfthIndex = cards.hand.slice(0, index).filter((cardId) => cardId === "card-12").length;
  let result = null;
  if (id === "card-1" || progress.status !== "playing" || question.selected !== null ||
      cards.usedOnQuestion === currentQuestionIndex || index < 0 || cards.hand[index] !== id ||
      (id === "card-12" && cards.twelfthCharges[twelfthIndex] <= 0)) return;

  if (id === "card-7") {
    if (cloneId === undefined) {
      showCardCollection("clone");
      return;
    }
    if (!cardsById.has(cloneId) || ["card-11", "card-12"].includes(cloneId) ||
        cards.hand.includes(cloneId)) return;
  }

  if (id === "card-2") {
    // if (currentQuestionIndex < Math.ceil((questions.length - 1) / 2)) {
    // if (currentQuestionIndex < questions.length - 1) {
    if (false) {
      question.selected = question.answer;
    } else if (!replaceCurrentQuestion()) {
      return;
    }
  } else if (id === "card-3") {
    removeWrongOptions(question, 2);
  } else if (id === "card-4") {
    question.unpixelated = true;
  }

  const isFirstCard = cards.discarded.length === 0;
  const charge = id === "card-12" ? cards.twelfthCharges.splice(twelfthIndex, 1)[0] : 0;
  cards.hand.splice(index, 1);
  cards.discarded.push(id);
  cards.usedOnQuestion = currentQuestionIndex;
  if (id === "card-5") {
    const drawCount = Math.min(2, difficultySettings[progress.difficulty].handLimit - cards.hand.length);
    cards.hand.push(...cards.deck.splice(0, drawCount));
    cards.usedOnQuestion = null;
  } else if (id === "card-6") {
    if (cards.hand.length > 0) cards.gainedLives += 1;
    const discarded = cards.hand.splice(0);
    cards.discarded.push(...discarded);
    cards.twelfthCharges = [];
    discarded.filter((cardId) => cardId === "card-10").forEach(() => generateTwelfth());
  } else if (id === "card-7") {
    cards.hand.push(cloneId);
    cards.cloned.push(cloneId);
    cards.usedOnQuestion = null;
  } else if (id === "card-8") {
    const roll = Math.random();
    const previousOptionCount = question.options.length;
    result = { emoji: "😴", message: "No hizo nada." };
    if (roll < 0.05) {
      if (protectLife()) {
        result = { emoji: "🫠", message: "La carta 1 evitó que perdieras una vida." };
      } else {
        cards.lostLives += 1;
        result = { emoji: "🥺", message: "Perdiste una vida." };
      }
    } else if (roll < 0.10) {
      cards.gainedLives += 1;
      result = { emoji: "😍", message: "Ganaste una vida." };
    } else if (roll < 0.25) {
      removeWrongOptions(question, 3);
    } else if (roll < 0.65) {
      removeWrongOptions(question, 2);
    } else if (roll < 0.85) {
      removeWrongOptions(question, 1);
    }
    const removed = previousOptionCount - question.options.length;
    if (removed > 0) {
      let current_emoji = "😉";
      if (removed === 1) {
        current_emoji = "🫩";
      } else if (removed === 3) {
        current_emoji = "😎";
      }
      result = {
        emoji: current_emoji,
        message: removed === 1 ? "Se quitó una respuesta incorrecta." : `Se quitaron ${removed} respuestas incorrectas.`
      };
    }
  } else if (id === "card-9") {
    if (cards.hand.length === 0) {
      cards.lostLives += 1;
    } else if (currentQuestionIndex + 1 < questions.length) {
      questions[currentQuestionIndex + 1].maxPixelated = true;
    }
  } else if (id === "card-10") {
    if (cards.hand.length > 0 && !protectLife()) cards.lostLives += 1;
    generateTwelfth();
  } else if (id === "card-11") {
    if (isFirstCard && currentQuestionIndex >= questions.length - 1 - 4) {
      progress.status = "true-ending";
    } else {
      cards.hand.push(...cards.deck.splice(0, 1));
      cards.usedOnQuestion = null;
    }
  } else if (id === "card-12") {
    questions.slice(currentQuestionIndex, currentQuestionIndex + charge).forEach((item) => {
      item.revealAnswer = true;
    });
  }
  if (getResults().lostLives >= difficultySettings[progress.difficulty].lives + cards.gainedLives) {
    progress.status = "lost";
  }
  if (id === "card-2") {
    if (question.selected !== null) {
      advanceQuestion();
    } else {
      cards.usedOnQuestion = null;
    }
  }
  saveProgress();
  renderQuestion();
  if (result) {
    document.querySelector("#card-result-emoji").textContent = result.emoji;
    document.querySelector("#card-result-message").textContent = result.message;
    showDialog(document.querySelector("#card-result"));
  }
}

function showDialog(dialog) {
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

document.querySelector("#close-card-result").addEventListener("click", () => {
  closeDialog(document.querySelector("#card-result"));
});

function showCardPreview(card) {
  previewTitle.textContent = card.name;
  previewImage.src = card.image;
  previewImage.alt = card.name;
  showDialog(cardPreview);
}

function addCardPreviewContextMenu(element, card) {
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    showCardPreview(card);
  });
}

function showCardCollection(pile) {
  const cards = progress.cards;
  if (!cards) return;
  const isDeck = pile === "deck";
  const isClone = pile === "clone";
  collectionTitle.textContent = isClone ? "Selecciona una carta" : isDeck ? "Todas las cartas" : "Cartas descartadas";
  collectionCards.replaceChildren();
  const displayedCards = isDeck || isClone
    ? cardDefinitions
      .filter((card) => isCardAvailable(card) && (!isClone || !["card-11", "card-12"].includes(card.id)))
      .slice().sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))
    : cards.discarded.map((id) => cardsById.get(id));

  if (!displayedCards.length) {
    const empty = document.createElement("p");
    empty.textContent = "Aún no has descartado cartas.";
    collectionCards.append(empty);
  }

  displayedCards.forEach((card) => {
    const button = document.createElement("button");
    const image = document.createElement("img");
    button.type = "button";
    button.className = "collection-card";
    image.src = card.image;
    image.alt = "";
    button.append(image, document.createTextNode(card.name));
    if (isDeck || isClone) {
      const location = document.createElement("span");
      const inHand = cards.hand.includes(card.id);
      const discarded = cards.discarded.includes(card.id);
      location.textContent = inHand ? "En mano" : discarded ? "Descartada" : card.generatedOnly ? "Fuera del mazo" : "En el mazo";
      button.classList.toggle("unavailable", inHand || (!isClone && (discarded || card.generatedOnly)));
      if (isClone) button.setAttribute("aria-disabled", String(inHand));
      button.append(location);
    }
    button.addEventListener("click", () => {
      if (!isClone) {
        showCardPreview(card);
      } else if (!cards.hand.includes(card.id)) {
        useCard("card-7", card.id);
        closeDialog(collectionModal);
      }
    });
    addCardPreviewContextMenu(button, card);
    collectionCards.append(button);
  });
  showDialog(collectionModal);
}

deckButton.addEventListener("click", () => showCardCollection("deck"));
discardButton.addEventListener("click", () => showCardCollection("discard"));
discardButton.addEventListener("contextmenu", (event) => {
  const discarded = progress.cards?.discarded;
  if (!discarded?.length) return;
  event.preventDefault();
  showCardPreview(cardsById.get(discarded[discarded.length - 1]));
});
document.querySelector("#close-collection").addEventListener("click", () => closeDialog(collectionModal));
document.querySelector("#close-preview").addEventListener("click", () => closeDialog(cardPreview));

let logoClicks = 0;
const babyModeModal = document.querySelector("#baby-mode-modal");
document.querySelector("#floating-logo").addEventListener("click", () => {
  if (!progress.babyMode) {
    logoClicks += 1;
    if (logoClicks < 5) return;
  }
  progress.babyMode = !progress.babyMode;
  logoClicks = 0;
  if (questions.length) {
    updateCardEleven();
    renderCards();
  }
  saveProgress();
  document.querySelector("#baby-mode-title").textContent =
    progress.babyMode ? "¡Baby Mode activado!" : "Baby Mode desactivado";
  document.querySelector("#baby-mode-message").textContent = progress.babyMode
    ? "La carta 11 ya está disponible en cualquier dificultad."
    : "La carta 11 vuelve a estar disponible solo en la dificultad Robert.";
  showDialog(babyModeModal);
});
document.querySelector("#close-baby-mode").addEventListener("click", () => closeDialog(babyModeModal));

function renderCards() {
  const cards = progress.cards;
  deckPile.hidden = !cards;
  discardPile.hidden = !cards;
  handElement.hidden = !cards || progress.status !== "playing";
  if (!cards) return;

  document.querySelector("#hand-title").textContent =
    `Tu mano: ${cards.hand.length} / ${difficultySettings[progress.difficulty].handLimit}`;
  deckCount.textContent = String(cards.deck.length);
  discardCount.textContent = String(cards.discarded.length);
  const lastDiscarded = cards.discarded[cards.discarded.length - 1];
  discardImage.src = lastDiscarded ? cardsById.get(lastDiscarded).image : "assets/front_1.png";
  handCards.replaceChildren();

  if (cards.hand.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hand-empty";
    empty.textContent = "No te quedan cartas en la mano.";
    handCards.append(empty);
    return;
  }

  cards.hand.forEach((id, handIndex) => {
    const card = cardsById.get(id);
    const wrapper = document.createElement("div");
    const button = document.createElement("button");
    const image = document.createElement("img");
    wrapper.className = "hand-card-wrap";
    button.type = "button";
    button.className = "hand-card";
    const charge = id === "card-12" ? cards.twelfthCharges[cards.hand.slice(0, handIndex)
      .filter((cardId) => cardId === "card-12").length] : null;
    const unavailable = id === "card-1" || progress.status !== "playing" ||
      questions[currentQuestionIndex].selected !== null ||
      cards.usedOnQuestion === currentQuestionIndex ||
      (id === "card-12" && charge <= 0);
    button.setAttribute("aria-disabled", String(unavailable));
    const chargeDescription = charge === -1 ? "dormida" : `carga ${charge}`;
    button.setAttribute("aria-label", id === "card-12" ? `Carta 12, ${chargeDescription}` :
      id === "card-1" ? card.name : `Usar ${card.name}`);
    image.src = card.image;
    image.alt = "";
    button.append(image, document.createTextNode(card.name));
    if (id === "card-12") {
      const chargeLabel = document.createElement("span");
      chargeLabel.className = "card-charge";
      chargeLabel.setAttribute("aria-hidden", "true");
      chargeLabel.textContent = charge === -1 ? "😴" : `Carga: ${charge}`;
      button.append(chargeLabel);
    }
    button.addEventListener("click", () => useCard(id, undefined, handIndex));
    addCardPreviewContextMenu(wrapper, card);
    wrapper.append(button);
    handCards.append(wrapper);
  });
}

function renderPixelatedImage() {
  if (!questionImage.complete || !questionImage.naturalWidth || progress.status !== "playing") return;

  const question = questions[currentQuestionIndex];
  const pixelationIndex = question.maxPixelated ? (questions.length - 1) * 2 : currentQuestionIndex;
  const pixelSize = question.unpixelated ? 1 : 1 + pixelSizePerQuestion * pixelationIndex;
  const bounds = questionCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  questionCanvas.width = Math.max(1, Math.round(bounds.width / pixelSize));
  questionCanvas.height = Math.max(1, Math.round(bounds.height / pixelSize));

  const context = questionCanvas.getContext("2d");
  if (!context) {
    imageCaption.textContent = "No se pudo mostrar la imagen pixelada";
    return;
  }
  context.imageSmoothingEnabled = false;
  const scale = Math.min(
    questionCanvas.width / questionImage.naturalWidth,
    questionCanvas.height / questionImage.naturalHeight
  );
  const width = questionImage.naturalWidth * scale;
  const height = questionImage.naturalHeight * scale;
  context.drawImage(questionImage, (questionCanvas.width - width) / 2, (questionCanvas.height - height) / 2, width, height);
  imageCaption.textContent = "";
}

function renderQuestion() {
  const cards = progress.cards;
  if (progress.status === "playing" && cards.hand.length === 1 && cards.hand[0] === "card-9") {
    cards.discarded.push(...cards.hand.splice(0));
    cards.lostLives += 1;
    if (getResults().lostLives >= difficultySettings[progress.difficulty].lives + cards.gainedLives) {
      progress.status = "lost";
    }
    saveProgress();
  }
  renderLives();
  renderCards();
  resetGameButton.hidden = false;
  const finished = progress.status !== "playing";
  gameContent.hidden = finished;
  summary.hidden = !finished;
  if (finished) {
    const results = getResults();
    const trueEnding = progress.status === "true-ending";
    summaryTitle.textContent = trueEnding ? "¡True Ending: el secreto del Tío Beto!" :
      progress.status === "lost" ? "Te quedaste sin vidas" : "¡Reto completado!";
    endingMessage.textContent = trueEnding
      ? "Guardaste tu carta hasta el momento indicado y descubriste el verdadero final. El Tío Beto te reconoce como su sucesor."
      : progress.status === "lost"
        ? "El Tío Beto no vio tu potencial y finalizó tu proceso."
        : "El Tío Beto está feliz con tu desempeño. ¡Ahora eres parte del Staff!";
    endingImage.hidden = trueEnding;
    if (!trueEnding) {
      const lost = progress.status === "lost";
      endingImage.src = lost ? "assets/robert_sad.gif" : "assets/robert_happy.gif";
      endingImage.alt = lost ? "Robert triste" : "Robert feliz";
    }
    endingChest.hidden = !trueEnding;
    summaryResults.textContent = `Respondidas: ${results.answered} de ${questions.length}. Aciertos: ${results.correct}. Errores: ${results.incorrect}.`;
    return;
  }

  const question = questions[currentQuestionIndex];
  questionElement.textContent = question.question;
  questionCount.textContent = `${String(currentQuestionIndex + 1).padStart(2, "0")} / ${String(questions.length).padStart(2, "0")}`;
  questionCanvas.hidden = false;
  if (questionImage.getAttribute("src") !== question.image) {
    questionCanvas.width = 1;
    questionCanvas.height = 1;
    imageCaption.textContent = "Cargando imagen...";
    questionImage.src = question.image;
  } else {
    renderPixelatedImage();
  }
  answersElement.replaceChildren();

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    const letter = document.createElement("span");
    button.type = "button";
    button.className = "answer";
    if (question.revealAnswer && option === question.answer) {
      button.classList.add("revealed-answer");
      button.setAttribute("aria-label", `${formatAnswer(option)}: respuesta correcta`);
    }
    button.setAttribute("aria-pressed", String(question.selected === option));
    letter.className = "answer-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = String.fromCharCode(65 + index);
    button.append(letter, document.createTextNode(formatAnswer(option)));
    button.addEventListener("click", () => {
      if (question.selected !== null || progress.status !== "playing") return;
      question.selected = option;
      if (option !== question.answer) {
        question.protected = protectLife();
      }
      if (getResults().lostLives >= difficultySettings[progress.difficulty].lives + progress.cards.gainedLives) {
        progress.status = "lost";
      }
      saveProgress();
      renderQuestion();
    });
    answersElement.append(button);
  });

  updateAnswerState();
}

function updateAnswerState() {
  const question = questions[currentQuestionIndex];
  if (!question) return;

  const selected = question.selected;
  Array.from(answersElement.children).forEach((button, index) => {
    button.setAttribute("aria-pressed", String(selected === question.options[index]));
    button.disabled = selected !== null;
  });

  const hasAnswer = typeof selected === "string" && question.options.includes(selected);
  nextButton.hidden = !hasAnswer;
  nextButton.textContent = currentQuestionIndex === questions.length - 1 ? "Finalizar" : "Siguiente";
  feedback.textContent = hasAnswer
    ? selected === question.answer ? "¡Correcto! Muy bien." : `Incorrecto. La respuesta era ${formatAnswer(question.answer)}.`
    : "";
  feedback.classList.toggle("incorrect", hasAnswer && selected !== question.answer);
}

function renderDifficulty() {
  difficultyBadge.classList.remove("difficulty-easy", "difficulty-medium", "difficulty-hard");
  if (progress.difficulty === null) {
    difficultyBadge.textContent = "Selecciona dificultad";
    return;
  }
  difficultyBadge.textContent = `Modo ${difficultyNames[progress.difficulty]}`;
  difficultyBadge.classList.add(difficultyClasses[progress.difficulty]);
}

function openDifficultyModal() {
  if (typeof difficultyModal.showModal === "function") {
    difficultyModal.showModal();
  } else {
    difficultyModal.setAttribute("open", "");
  }
}

difficultyOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const difficulty = Number(option.dataset.difficulty);
    if (difficulty !== progress.difficulty) {
      if (progress.difficulty !== null && progress.status === "playing" &&
          (getResults().answered > 0 || progress.cards?.discarded.length > 0) &&
          !window.confirm("Cambiar la dificultad reiniciará toda la partida. ¿Deseas continuar?")) {
        return;
      }
      const previousDifficulty = progress.difficulty;
      progress.difficulty = difficulty;
      try {
        prepareQuestions();
      } catch (error) {
        progress.difficulty = previousDifficulty;
        notice.hidden = false;
        notice.textContent = error.message;
        return;
      }
      renderQuestion();
    }
    renderDifficulty();
    if (difficultyModal.open && typeof difficultyModal.close === "function") {
      difficultyModal.close();
    } else {
      difficultyModal.removeAttribute("open");
    }
  });
});

difficultyBadge.addEventListener("click", openDifficultyModal);
difficultyModal.addEventListener("cancel", (event) => {
  if (progress.difficulty === null) {
    event.preventDefault();
  }
});

nextButton.addEventListener("click", () => {
  if (progress.status !== "playing" || questions[currentQuestionIndex].selected === null) return;
  if (currentQuestionIndex < questions.length - 1) {
    advanceQuestion();
  } else {
    progress.status = "completed";
  }
  progress.currentQuestionIndex = currentQuestionIndex;
  saveProgress();
  renderQuestion();
});

restartButton.addEventListener("click", () => {
  prepareQuestions();
  renderQuestion();
});

resetGameButton.addEventListener("click", () => {
  if (progress.status === "playing" &&
      !window.confirm("Se reiniciarán las preguntas, las vidas y las cartas. ¿Deseas continuar?")) return;
  prepareQuestions();
  renderQuestion();
});

endingChest.addEventListener("click", () => {
  if (progress.status !== "true-ending") return;
  showDialog(endingVideoModal);
  resumeMusicAfterVideo = !music.paused;
  music.pause();
  endingVideoStatus.hidden = true;
  endingVideo.currentTime = 0;
  endingVideo.play().catch((error) => {
    console.error("No se pudo reproducir el video:", error);
    endingVideoStatus.textContent = "No se pudo iniciar el video. Usa los controles para reintentarlo.";
    endingVideoStatus.hidden = false;
  });
});
document.querySelector("#close-ending-video").addEventListener("click", () => closeDialog(endingVideoModal));
endingVideoModal.addEventListener("close", () => {
  endingVideo.pause();
  if (resumeMusicAfterVideo) playMusic();
  resumeMusicAfterVideo = false;
});
endingVideo.addEventListener("error", () => {
  endingVideoStatus.textContent = "No se pudo cargar el video.";
  endingVideoStatus.hidden = false;
});

function updateMusicButton() {
  musicToggle.textContent = !musicStarted ? "Activar música" : music.muted ? "Activar sonido" : "Silenciar música";
}

function playMusic() {
  if (musicPlayPending) return;
  musicPlayPending = true;
  music.play().then(() => {
    musicStarted = true;
    musicStatus.hidden = true;
    updateMusicButton();
  }).catch((error) => {
    musicStarted = false;
    updateMusicButton();
    musicStatus.hidden = false;
    if (error.name === "NotAllowedError") {
      musicStatus.textContent = "Interactúa con la página para activar la música.";
    } else {
      console.error("No se pudo reproducir la música:", error);
      musicStatus.textContent = "No se pudo reproducir la música. Inténtalo de nuevo.";
    }
  }).finally(() => {
    musicPlayPending = false;
  });
}

musicVolume.addEventListener("input", () => {
  music.volume = musicVolume.valueAsNumber / 100;
  musicVolumeValue.value = `${musicVolume.value}%`;
});

musicToggle.addEventListener("click", () => {
  if (!musicStarted) {
    music.muted = false;
    playMusic();
  } else {
    music.muted = !music.muted;
    updateMusicButton();
  }
});

function startMusicOnInteraction(event) {
  if (!musicStarted && !musicToggle.contains(event.target)) playMusic();
}

document.addEventListener("pointerdown", startMusicOnInteraction);
document.addEventListener("keydown", startMusicOnInteraction);
music.addEventListener("ended", () => {
  musicIndex = (musicIndex + 1) % musicTracks.length;
  music.src = musicTracks[musicIndex];
  playMusic();
});
music.addEventListener("error", () => {
  musicStarted = false;
  updateMusicButton();
  musicStatus.hidden = false;
  musicStatus.textContent = "No se pudo cargar la música. Inténtalo de nuevo.";
});
playMusic();

function loadTopicScript(file) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${file}"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = file;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`No se pudo cargar ${file}`));
    document.head.append(script);
  });
}

function renderCategoryOptions() {
  categoryOptions.replaceChildren();
  topicFiles.forEach((topic) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "category";
    checkbox.value = topic.name;
    checkbox.checked = progress.selectedTopics.includes(topic.name);
    label.append(checkbox, document.createTextNode(topic.label));
    categoryOptions.append(label);
  });
  document.querySelector("#category-settings").disabled = false;
}

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  categoryStatus.hidden = false;
  if (progress.difficulty === null) {
    categoryStatus.textContent = "Selecciona primero una dificultad y después guarda las categorías.";
    openDifficultyModal();
    return;
  }
  const selectedTopics = Array.from(categoryOptions.querySelectorAll("input:checked"), (input) => input.value);
  try {
    prepareQuestions(selectedTopics);
  } catch (error) {
    categoryStatus.textContent = error.message;
    return;
  }
  renderQuestion();
  categoryStatus.textContent = "Categorías guardadas. Se ha reiniciado la partida.";
});

async function loadTopics() {
  const topicResults = await Promise.all(topicFiles.map(async (topic) => {
    await loadTopicScript(topic.file);
    const topicData = window.TOPICS?.[topic.name];
    if (!topicData) throw new Error(`No se pudieron cargar los datos de ${topic.name}`);
    return Object.entries(topicData).map(([answer, image]) => ({
      id: `${topic.name}:${answer}`,
      topic: topic.name,
      question: topic.question,
      answer,
      image
    }));
  }));

  allEntries = topicResults.flat();
  if (allEntries.length < 4) {
    throw new Error("Cada combinación necesita al menos 4 respuestas.");
  }

  renderCategoryOptions();
  renderDifficulty();
  if (progress.difficulty === null) {
    openDifficultyModal();
  } else {
    restoreQuestions();
    renderQuestion();
  }
}

questionImage.addEventListener("load", renderPixelatedImage);
questionImage.addEventListener("error", () => {
  imageCaption.textContent = "No se pudo cargar la imagen";
});
window.addEventListener("resize", renderPixelatedImage);

loadTopics().catch((error) => {
  questionElement.textContent = "No se pudieron cargar las preguntas";
  imageCaption.textContent = error.message;
  questionCount.textContent = "";
  renderDifficulty();
});
