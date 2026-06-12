const QUESTIONS = [
  {
    category: "Science",
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    answer: 2,
  },
  {
    category: "Geography",
    question: "What is the capital of Japan?",
    options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
    answer: 2,
  },
  {
    category: "History",
    question: "In what year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    answer: 2,
  },
  {
    category: "Culture",
    question: "Who painted the Mona Lisa?",
    options: ["Michelangelo", "Raphael", "Donatello", "Leonardo da Vinci"],
    answer: 3,
  },
  {
    category: "Science",
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1,
  },
  {
    category: "Geography",
    question: "Which is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    answer: 3,
  },
  {
    category: "History",
    question: "Who was the first person to walk on the Moon?",
    options: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "John Glenn"],
    answer: 1,
  },
  {
    category: "Culture",
    question: "Which film won Best Picture at the 2020 Oscars?",
    options: ["1917", "Joker", "Parasite", "Once Upon a Time in Hollywood"],
    answer: 2,
  },
  {
    category: "Science",
    question: "What gas do plants absorb from the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    answer: 2,
  },
  {
    category: "Geography",
    question: "Which country has the most natural lakes?",
    options: ["Russia", "USA", "Canada", "Finland"],
    answer: 2,
  },
];

const CONFIG = {
  timePerQuestion: 15,
  feedbackDelay: 1200,
};

const state = {
  index: 0,
  score: 0,
  correct: 0,
  wrong: 0,
  answered: false,
  timeLeft: CONFIG.timePerQuestion,
  timerId: null,
};

const $ = (id) => document.getElementById(id);

const dom = {
  screens: {
    start: $("screen-start"),
    quiz: $("screen-quiz"),
    results: $("screen-results"),
  },
  startBtn: $("start-btn"),
  restartBtn: $("restart-btn"),
  currentQuestion: $("current-question"),
  totalQuestions: $("total-questions"),
  score: $("score"),
  timerBar: $("timer-bar"),
  categoryLabel: $("category-label"),
  questionText: $("question-text"),
  optionsGrid: $("options-grid"),
  feedbackBar: $("feedback-bar"),
  feedbackIcon: $("feedback-icon"),
  feedbackText: $("feedback-text"),
  resultsIcon: $("results-icon"),
  resultsTitle: $("results-title"),
  resultsSubtitle: $("results-subtitle"),
  finalScore: $("final-score"),
  correctCount: $("correct-count"),
  wrongCount: $("wrong-count"),
  accuracy: $("accuracy"),
};

const showScreen = (name) => {
  Object.values(dom.screens).forEach((screen) => screen.classList.remove("active"));
  dom.screens[name].classList.add("active");
};

const resetState = () => {
  state.index = 0;
  state.score = 0;
  state.correct = 0;
  state.wrong = 0;
  state.answered = false;
  state.timeLeft = CONFIG.timePerQuestion;
};

const stopTimer = () => {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
};

const updateTimerBar = () => {
  const percent = (state.timeLeft / CONFIG.timePerQuestion) * 100;
  dom.timerBar.style.width = `${percent}%`;
  dom.timerBar.classList.toggle("warn", state.timeLeft <= 5 && state.timeLeft > 3);
  dom.timerBar.classList.toggle("critical", state.timeLeft <= 3);
};

const hideFeedback = () => {
  dom.feedbackBar.classList.remove("visible", "is-correct", "is-wrong");
};

const showFeedback = (isCorrect) => {
  dom.feedbackBar.classList.remove("is-correct", "is-wrong");
  dom.feedbackBar.classList.add("visible", isCorrect ? "is-correct" : "is-wrong");
  dom.feedbackIcon.textContent = isCorrect ? "✓" : "✗";
  dom.feedbackText.textContent = isCorrect ? "Correct!" : "Wrong!";
};

const highlightOptions = (selectedIndex, correctIndex) => {
  [...dom.optionsGrid.children].forEach((button, index) => {
    button.disabled = true;

    if (index === correctIndex) {
      button.classList.add("reveal-correct");
    }

    if (index === selectedIndex && selectedIndex !== correctIndex) {
      button.classList.add("selected-wrong");
    }

    if (index === selectedIndex && selectedIndex === correctIndex) {
      button.classList.remove("reveal-correct");
      button.classList.add("selected-correct");
    }
  });
};

const registerAnswer = (selectedIndex) => {
  if (state.answered) return;

  state.answered = true;
  stopTimer();

  const question = QUESTIONS[state.index];
  const isCorrect = selectedIndex === question.answer;

  if (isCorrect) {
    state.score += 1;
    state.correct += 1;
    dom.score.textContent = state.score;
  } else {
    state.wrong += 1;
  }

  highlightOptions(selectedIndex, question.answer);
  showFeedback(isCorrect);

  setTimeout(advanceQuiz, CONFIG.feedbackDelay);
};

const handleTimeout = () => {
  if (state.answered) return;

  state.answered = true;
  stopTimer();
  state.wrong += 1;

  const question = QUESTIONS[state.index];
  highlightOptions(-1, question.answer);
  showFeedback(false);
  dom.feedbackText.textContent = "Time's up!";

  setTimeout(advanceQuiz, CONFIG.feedbackDelay);
};

const startTimer = () => {
  stopTimer();
  state.timeLeft = CONFIG.timePerQuestion;
  updateTimerBar();

  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    updateTimerBar();

    if (state.timeLeft <= 0) {
      handleTimeout();
    }
  }, 1000);
};

const renderOptions = (question) => {
  dom.optionsGrid.innerHTML = "";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-btn";
    button.textContent = option;
    button.addEventListener("click", () => registerAnswer(index));
    dom.optionsGrid.appendChild(button);
  });
};

const renderQuestion = () => {
  const question = QUESTIONS[state.index];

  dom.currentQuestion.textContent = state.index + 1;
  dom.totalQuestions.textContent = QUESTIONS.length;
  dom.categoryLabel.textContent = question.category;
  dom.questionText.textContent = question.question;

  hideFeedback();
  renderOptions(question);
  startTimer();
};

const getResultMessage = (score) => {
  const ratio = score / QUESTIONS.length;

  if (ratio >= 0.9) {
    return { icon: "🏆", title: "Excellent!", subtitle: "You really know your stuff." };
  }

  if (ratio >= 0.7) {
    return { icon: "🎯", title: "Great job!", subtitle: "Solid knowledge across the board." };
  }

  if (ratio >= 0.5) {
    return { icon: "👍", title: "Good effort!", subtitle: "Keep learning and try again." };
  }

  return { icon: "📚", title: "Keep practicing!", subtitle: "Review the topics and play again." };
};

const showResults = () => {
  const accuracy = Math.round((state.correct / QUESTIONS.length) * 100);
  const message = getResultMessage(state.score);

  dom.resultsIcon.textContent = message.icon;
  dom.resultsTitle.textContent = message.title;
  dom.resultsSubtitle.textContent = message.subtitle;
  dom.finalScore.textContent = state.score;
  dom.correctCount.textContent = state.correct;
  dom.wrongCount.textContent = state.wrong;
  dom.accuracy.textContent = `${accuracy}%`;

  showScreen("results");
};

const advanceQuiz = () => {
  state.index += 1;

  if (state.index >= QUESTIONS.length) {
    showResults();
    return;
  }

  state.answered = false;
  renderQuestion();
};

const startQuiz = () => {
  resetState();
  dom.score.textContent = "0";
  showScreen("quiz");
  renderQuestion();
};

const bindEvents = () => {
  dom.startBtn.addEventListener("click", startQuiz);
  dom.restartBtn.addEventListener("click", startQuiz);
};

const init = () => {
  dom.totalQuestions.textContent = QUESTIONS.length;
  bindEvents();
  showScreen("start");
};

init();
