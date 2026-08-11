import Quiz from "./quiz.js";
import Question from "./question.js";
const quizOptionsForm = document.getElementById("quizOptions");
const playerNameInput = document.getElementById("playerName");
const categoryInput = document.getElementById("categoryMenu");
const difficultyOptions = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startQuizBtn = document.getElementById("startQuiz");
const questionsContainer =
  document.querySelector(".questions-container");
let currentQuiz = null;
function showLoading() {
  questionsContainer.innerHTML = `
    <div class="game-card loading-card">
      <div class="loader"></div>
      <p>Loading questions...</p>
    </div>
  `;
}
function hideLoading() {
  const loadingCard =
    questionsContainer.querySelector(".loading-card");
  if (loadingCard) {
    loadingCard.remove();
  }
}
function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">
        Oops! Something went wrong
      </h3>
      <p class="error-message">
        ${message}
      </p>
      <button
        type="button"
        class="btn-play retry-btn"
      >
        <i class="fa-solid fa-rotate-right"></i>
        Try Again
      </button>
    </div>
  `;
  const retryButton =
    questionsContainer.querySelector(".retry-btn");
  retryButton.addEventListener("click", () => {
    resetToStart();
  });
}
function validateForm() {
  const value = questionsNumber.value.trim();
  if (!value) {
    return {
      isValid: false,
      error: "Please enter the number of questions.",
    };
  }
  const number = Number(value);
  if (number < 1) {
    return {
      isValid: false,
      error: "Number of questions must be at least 1.",
    };
  }
  if (number > 50) {
    return {
      isValid: false,
      error: "Number of questions cannot exceed 50.",
    };
  }
  return {
    isValid: true,
    error: null,
  };
}
function showFormError(message) {
  const existingError =
    quizOptionsForm.querySelector(".form-error");
  if (existingError) {
    existingError.remove();
  }
  const errorElement =
    document.createElement("div");
  errorElement.className = "form-error";
  errorElement.innerHTML = `
    <i class="fa-solid fa-circle-exclamation"></i>
    ${message}
  `;
  startQuizBtn.before(errorElement);
  setTimeout(() => {
    errorElement.classList.add("fade-out");
    setTimeout(() => {
      errorElement.remove();
    }, 300);
  }, 3000);
}
function resetToStart() {
  questionsContainer.innerHTML = "";
  quizOptionsForm.reset();
  quizOptionsForm.classList.remove("hidden");
  currentQuiz = null;
}
async function startQuiz() {
  const validation = validateForm();
  if (!validation.isValid) {
    showFormError(validation.error);
    return;
  }
  const playerName =
    playerNameInput.value.trim() || "Player";
  const category = categoryInput.value;
  const difficulty = difficultyOptions.value;
  const numberOfQuestions =
    Number(questionsNumber.value);
  currentQuiz = new Quiz(
    category,
    difficulty,
    numberOfQuestions,
    playerName
  );
  quizOptionsForm.classList.add("hidden");
  showLoading();
  try {
    await currentQuiz.getQuestions();
    hideLoading();
    if (!currentQuiz.questions.length) {
      throw new Error("No questions found.");
    }
    const firstQuestion = new Question(
      currentQuiz,
      questionsContainer,
      () => {
        resetToStart();
      }
    );
    firstQuestion.displayQuestion();
  } catch (error) {
    hideLoading();
    showError(
      error.message ||
        "Failed to load questions. Please try again."
    );
  }
}
startQuizBtn.addEventListener("click", () => {
  startQuiz();
});
questionsNumber.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    startQuiz();
  }
});