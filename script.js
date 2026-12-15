// Add topic script paths here. Questions from every configured topic are mixed together.
const topicFiles = [
  { name: "pokemon", file: "topics/pokemon.js" }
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
const restartButton = document.querySelector("#restart-button");
const deckPile = document.querySelector("#deck-pile");
const deckCount = document.querySelector("#deck-count");
const discardPile = document.querySelector("#discard-pile");
const discardCount = document.querySelector("#discard-count");
const discardImage = document.querySelector("#discard-image");
const handElement = document.querySelector("#hand");
const handCards = document.querySelector("#hand-cards");
const deckButton = document.querySelector("#deck-button");
const discardButton = document.querySelector("#discard-button");
const collectionModal = document.querySelector("#collection-modal");
const collectionTitle = document.querySelector("#collection-title");
const collectionCards = document.querySelector("#collection-cards");
const cardPreview = document.querySelector("#card-preview");
const previewTitle = document.querySelector("#preview-title");
const previewImage = document.querySelector("#preview-image");
const musicToggle = document.querySelector("#music-toggle");
const musicStatus = document.querySelector("#music-status");
const resetGameButton = document.querySelector("#reset-game");

const musicTracks = [
  "assets/appix_lab.mp3",
  "assets/appix_lab_2.mp3",
  "assets/tio_beto.mp3",
  "assets/tio_beto_2.mp3"
];
let musicIndex = Math.floor(Math.random() * musicTracks.length);
const music = new Audio(musicTracks[musicIndex]);
music.preload = "metadata";
let musicStarted = false;
let musicPlayPending = false;

const difficultySettings = {
  0: { lives: 3, questions: 15, handLimit: 5 },
  1: { lives: 2, questions: 20, handLimit: 4 },
  2: { lives: 1, questions: 30, handLimit: 3 }
};
const pixelSizePerQuestion = 1.5;
const cardDefinitions = [
  { id: "card-1", name: "Carta 1", image: "assets/front_1.png" },
  { id: "card-2", name: "Carta 2", image: "assets/front_1.png" },
  { id: "card-3", name: "Carta 3", image: "assets/front_1.png" },
  { id: "card-4", name: "Carta 4", image: "assets/front_1.png" },
  { id: "card-5", name: "Carta 5", image: "assets/front_1.png" },
  { id: "card-6", name: "Carta 6", image: "assets/front_1.png" },
  { id: "card-7", name: "Carta 7", image: "assets/front_1.png" },
  { id: "card-8", name: "Carta 8", image: "assets/front_1.png" },
  { id: "card-9", name: "Carta 9", image: "assets/front_1.png" },
  { id: "card-10", name: "Carta 10", image: "assets/front_1.png" },
  { id: "card-11", name: "Carta 11", image: "assets/front_1.png" }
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
      questions: saved?.version === 2 && Array.isArray(saved.questions) ? saved.questions : [],
      cards: saved?.version === 2 ? saved.cards : null,
      currentQuestionIndex: saved?.version === 2 && Number.isInteger(saved.currentQuestionIndex)
        ? saved.currentQuestionIndex : 0,
      status: saved?.version === 2 && ["playing", "lost", "completed"].includes(saved.status)
        ? saved.status : "playing"
    };
  } catch (error) {
    console.error("No se pudo leer el progreso:", error);
    notice.hidden = false;
    notice.textContent = "No se pudo leer el progreso guardado.";
    return { version: 2, difficulty: null, questions: [], cards: null, currentQuestionIndex: 0, status: "playing" };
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
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function formatAnswer(answer) {
  return answer
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function dealCards() {
  const shuffled = shuffle(cardDefinitions.map((card) => card.id));
  const handLimit = difficultySettings[progress.difficulty].handLimit;
  return {
    hand: shuffled.slice(0, handLimit),
    deck: shuffled.slice(handLimit),
    discarded: [],
    usedOnQuestion: null
  };
}

function validCards(cards) {
  if (!cards || !Array.isArray(cards.hand) || !Array.isArray(cards.deck) || !Array.isArray(cards.discarded)) return false;
  const allCards = [...cards.hand, ...cards.deck, ...cards.discarded];
  return allCards.length === cardDefinitions.length &&
    new Set(allCards).size === cardDefinitions.length &&
    allCards.every((id) => cardsById.has(id)) &&
    cards.hand.length + cards.discarded.length === difficultySettings[progress.difficulty].handLimit &&
    (cards.usedOnQuestion === null ||
      (Number.isInteger(cards.usedOnQuestion) && cards.usedOnQuestion >= 0 &&
        cards.usedOnQuestion <= currentQuestionIndex && cards.discarded.length > 0));
}

function prepareQuestions() {
  const distinctEntries = Array.from(new Map(allEntries.map((entry) => [entry.answer, entry])).values());
  const count = difficultySettings[progress.difficulty].questions;
  if (distinctEntries.length < count + 3) {
    throw new Error(`Se necesitan al menos ${count + 3} respuestas distintas para esta dificultad.`);
  }
  const selectedEntries = shuffle(distinctEntries).slice(0, count);
  const previousAnswers = new Set();
  questions = selectedEntries.map((entry) => {
    const candidates = distinctEntries
      .map((candidate) => candidate.answer)
      .filter((answer) => answer !== entry.answer && !previousAnswers.has(answer));
    const options = shuffle([entry.answer, ...shuffle(candidates).slice(0, 3)]);
    previousAnswers.add(entry.answer);
    return { ...entry, options, selected: null };
  });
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
      return entry && entry.answer === saved.answer && Array.isArray(saved.options) &&
        (saved.options.length === 2 || saved.options.length === 4) &&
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
    questions = savedQuestions.map((saved) => ({ ...saved, image: entriesById.get(saved.id).image }));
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
  }
}

function getResults() {
  const answered = questions.filter((question) => question.selected !== null);
  const correct = answered.filter((question) => question.selected === question.answer).length;
  const lostLives = answered.filter((question) =>
    question.selected !== question.answer && !question.protected
  ).length;
  return { answered: answered.length, correct, incorrect: answered.length - correct, lostLives };
}

function renderLives() {
  livesElement.replaceChildren();
  if (progress.difficulty === null) return;
  const maximum = difficultySettings[progress.difficulty].lives;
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
  const distinctEntries = Array.from(new Map(allEntries.map((entry) => [entry.answer, entry])).values());
  const existingAnswers = new Set(questions.map((question) => question.answer));
  const candidates = distinctEntries.filter((entry) => !existingAnswers.has(entry.answer));
  if (!candidates.length) {
    notice.hidden = false;
    notice.textContent = "No hay más preguntas disponibles para sustituir esta pregunta.";
    return false;
  }

  const entry = shuffle(candidates)[0];
  const previousAnswers = new Set(questions.slice(0, currentQuestionIndex).map((question) => question.answer));
  const alternatives = distinctEntries
    .map((candidate) => candidate.answer)
    .filter((answer) => answer !== entry.answer && !previousAnswers.has(answer));
  if (alternatives.length < 3) {
    notice.hidden = false;
    notice.textContent = "No hay suficientes respuestas disponibles para sustituir esta pregunta.";
    return false;
  }

  const updatedQuestions = [...questions];
  updatedQuestions[currentQuestionIndex] = {
    ...entry,
    options: shuffle([entry.answer, ...shuffle(alternatives).slice(0, 3)]),
    selected: null
  };
  previousAnswers.add(entry.answer);

  for (let index = currentQuestionIndex + 1; index < updatedQuestions.length; index += 1) {
    const question = updatedQuestions[index];
    const options = question.options.filter((answer) =>
      answer === question.answer || !previousAnswers.has(answer)
    );
    if (options.length !== question.options.length) {
      const available = distinctEntries
        .map((candidate) => candidate.answer)
        .filter((answer) => !previousAnswers.has(answer) && !options.includes(answer));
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
    previousAnswers.add(question.answer);
  }

  questions = updatedQuestions;
  progress.questions = questions;
  return true;
}

function useCard(id) {
  const cards = progress.cards;
  const question = questions[currentQuestionIndex];
  if (id === "card-1" || progress.status !== "playing" || question.selected !== null ||
      cards.usedOnQuestion === currentQuestionIndex || !cards.hand.includes(id)) return;

  if (id === "card-2") {
    if (currentQuestionIndex < Math.ceil((questions.length - 1) / 2)) {
      question.selected = question.answer;
    } else if (!replaceCurrentQuestion()) {
      return;
    }
  } else if (id === "card-3") {
    const wrongOptions = shuffle(question.options.filter((option) => option !== question.answer));
    const removed = new Set(wrongOptions.slice(0, 2));
    question.options = question.options.filter((option) => !removed.has(option));
  } else if (id === "card-4") {
    question.unpixelated = true;
  }

  cards.hand.splice(cards.hand.indexOf(id), 1);
  cards.discarded.push(id);
  cards.usedOnQuestion = currentQuestionIndex;
  if (id === "card-2") {
    if (question.selected !== null) {
      currentQuestionIndex += 1;
      progress.currentQuestionIndex = currentQuestionIndex;
    } else {
      cards.usedOnQuestion = null;
    }
  }
  saveProgress();
  renderQuestion();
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
  collectionTitle.textContent = isDeck ? "Todas las cartas" : "Cartas descartadas";
  collectionCards.replaceChildren();
  const displayedCards = isDeck
    ? [...cardDefinitions].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))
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
    if (isDeck) {
      const location = document.createElement("span");
      const inHand = cards.hand.includes(card.id);
      const discarded = cards.discarded.includes(card.id);
      location.textContent = inHand ? "En mano" : discarded ? "Descartada" : "En el mazo";
      button.classList.toggle("unavailable", inHand || discarded);
      button.append(location);
    }
    button.addEventListener("click", () => showCardPreview(card));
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

function renderCards() {
  const cards = progress.cards;
  deckPile.hidden = !cards;
  discardPile.hidden = !cards;
  handElement.hidden = !cards || progress.status !== "playing";
  if (!cards) return;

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

  cards.hand.forEach((id) => {
    const card = cardsById.get(id);
    const wrapper = document.createElement("div");
    const button = document.createElement("button");
    const image = document.createElement("img");
    const previewButton = document.createElement("button");
    wrapper.className = "hand-card-wrap";
    button.type = "button";
    button.className = "hand-card";
    const unavailable = id === "card-1" || progress.status !== "playing" ||
      questions[currentQuestionIndex].selected !== null ||
      cards.usedOnQuestion === currentQuestionIndex;
    button.setAttribute("aria-disabled", String(unavailable));
    button.setAttribute("aria-label", id === "card-1" ? card.name : `Usar ${card.name}`);
    image.src = card.image;
    image.alt = "";
    button.append(image, document.createTextNode(card.name));
    button.addEventListener("click", () => useCard(id));
    previewButton.type = "button";
    previewButton.className = "preview-button";
    previewButton.textContent = "Ver";
    previewButton.setAttribute("aria-label", `Ver ${card.name}`);
    previewButton.addEventListener("click", () => showCardPreview(card));
    addCardPreviewContextMenu(wrapper, card);
    wrapper.append(button, previewButton);
    handCards.append(wrapper);
  });
}

function renderPixelatedImage() {
  if (!questionImage.complete || !questionImage.naturalWidth || progress.status !== "playing") return;

  const pixelSize = questions[currentQuestionIndex].unpixelated ? 1 : 1 + pixelSizePerQuestion * currentQuestionIndex;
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
  renderLives();
  renderCards();
  resetGameButton.hidden = false;
  const finished = progress.status !== "playing";
  gameContent.hidden = finished;
  summary.hidden = !finished;
  if (finished) {
    const results = getResults();
    summaryTitle.textContent = progress.status === "lost" ? "Te quedaste sin vidas" : "¡Reto completado!";
    summaryResults.textContent = `Respondidas: ${results.answered} de ${questions.length}. Aciertos: ${results.correct}. Errores: ${results.incorrect}.`;
    return;
  }

  const question = questions[currentQuestionIndex];
  questionElement.textContent = "¿Quién es ese Pokémon?";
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
    button.setAttribute("aria-pressed", String(question.selected === option));
    letter.className = "answer-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = String.fromCharCode(65 + index);
    button.append(letter, document.createTextNode(formatAnswer(option)));
    button.addEventListener("click", () => {
      if (question.selected !== null || progress.status !== "playing") return;
      question.selected = option;
      if (option !== question.answer && progress.cards.hand.includes("card-1")) {
        question.protected = true;
        progress.cards.hand.splice(progress.cards.hand.indexOf("card-1"), 1);
        progress.cards.discarded.push("card-1");
      }
      if (getResults().lostLives >= difficultySettings[progress.difficulty].lives) {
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
    currentQuestionIndex += 1;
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

async function loadTopics() {
  const topicResults = await Promise.all(topicFiles.map(async (topic) => {
    await loadTopicScript(topic.file);
    const topicData = window.TOPICS?.[topic.name];
    if (!topicData) throw new Error(`No se pudieron cargar los datos de ${topic.name}`);
    return Object.entries(topicData).map(([answer, image]) => ({
      id: `${topic.name}:${answer}`,
      answer,
      image
    }));
  }));

  allEntries = topicResults.flat();
  if (allEntries.length < 4) {
    throw new Error("Cada combinación necesita al menos 4 respuestas.");
  }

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
