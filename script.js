const questions = [
  {
    id: "ejemplo",
    question: "¿Cuál es la respuesta correcta?",
    options: ["Opción A", "Opción B", "Opción C", "Opción D"],
    correctAnswer: 0
  }
];

const storageKey = "reto-del-tio-beto";
const playerName = document.querySelector("#player-name");
const questionElement = document.querySelector("#question");
const questionCount = document.querySelector("#question-count");
const answersElement = document.querySelector("#answers");
const feedback = document.querySelector("#feedback");
const currentQuestion = questions[0];

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      name: typeof saved?.name === "string" ? saved.name : "",
      answers: saved?.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers)
        ? saved.answers : {}
    };
  } catch {
    return { name: "", answers: {} };
  }
}

const progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The game remains playable when storage is unavailable.
  }
}

function renderQuestion() {
  questionElement.textContent = currentQuestion.question;
  questionCount.textContent = `01 / ${String(questions.length).padStart(2, "0")}`;
  answersElement.replaceChildren();

  currentQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    const letter = document.createElement("span");
    button.type = "button";
    button.className = "answer";
    button.setAttribute("aria-pressed", String(progress.answers[currentQuestion.id] === index));
    letter.className = "answer-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = String.fromCharCode(65 + index);
    button.append(letter, document.createTextNode(option));
    button.addEventListener("click", () => {
      progress.answers[currentQuestion.id] = index;
      saveProgress();
      updateAnswerState();
    });
    answersElement.append(button);
  });

  updateAnswerState();
}

function updateAnswerState() {
  const selected = progress.answers[currentQuestion.id];
  Array.from(answersElement.children).forEach((button, index) => {
    button.setAttribute("aria-pressed", String(selected === index));
  });
  const hasAnswer = Number.isInteger(selected) && selected >= 0 && selected < currentQuestion.options.length;
  feedback.textContent = hasAnswer
    ? selected === currentQuestion.correctAnswer ? "¡Correcto! Muy bien." : "No es la respuesta correcta. ¡Inténtalo de nuevo!"
    : "";
  feedback.classList.toggle("incorrect", hasAnswer && selected !== currentQuestion.correctAnswer);
}

playerName.value = progress.name;
playerName.addEventListener("input", () => {
  progress.name = playerName.value;
  saveProgress();
});
renderQuestion();
