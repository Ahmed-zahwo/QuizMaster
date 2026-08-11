export default class Question {
  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.question = this.decodeHtml(
      this.questionData.question
    );
    this.correctAnswer = this.decodeHtml(
      this.questionData.correct_answer
    );
    this.category = this.decodeHtml(
      this.questionData.category
    );
    this.wrongAnswers =
      this.questionData.incorrect_answers.map(
        (answer) => this.decodeHtml(answer)
      );
    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
    this.handleKeyDown = null;
  }
  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(
      html,
      "text/html"
    );
    return doc.documentElement.textContent;
  }
  shuffleAnswers() {
    const answers = [
      this.correctAnswer,
      ...this.wrongAnswers,
    ];
    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [
        answers[j],
        answers[i],
      ];
    }
    return answers;
  }
  getProgress() {
    return Math.round(
      ((this.index + 1) /
        this.quiz.numberOfQuestions) *
        100
    );
  }
  displayQuestion() {
    const progress = this.getProgress();
    const answersHTML = this.allAnswers
      .map((answer, index) => {
        return `
          <button
            class="answer-btn"
            type="button"
            data-answer="${answer}"
          >
            <span class="answer-key">
              ${index + 1}
            </span>
            <span class="answer-text">
              ${answer}
            </span>
          </button>
        `;
      })
      .join("");
    this.container.innerHTML = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label">
              <i class="fa-solid fa-bolt"></i>
              Progress
            </span>
            <span class="xp-value">
              Question ${this.index + 1}/${
                this.quiz.numberOfQuestions
              }
            </span>
          </div>
          <div class="xp-bar">
            <div
              class="xp-bar-fill"
              style="width: ${progress}%"
            ></div>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>
              ${this.category}
            </span>
          </div>
          <div
            class="stat-badge difficulty ${this.quiz.difficulty}"
          >
            <i class="fa-solid fa-face-smile"></i>
            <span>
              ${this.quiz.difficulty}
            </span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">
              ${this.timeRemaining}
            </span>
            s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>
              ${this.index + 1}/${
                this.quiz.numberOfQuestions
              }
            </span>
          </div>
        </div>
        <h2 class="question-text">
          ${this.question}
        </h2>
        <div class="answers-grid">
          ${answersHTML}
        </div>
        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i>
          Press 1-4 to select
        </p>
        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">
              Score
            </div>
            <div class="score-item-value">
              ${this.quiz.score}
            </div>
          </div>
        </div>
      </div>
    `;
    this.addEventListeners();
    this.startTimer();
  }
  addEventListeners() {
    const answerButtons =
      this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach((button) => {
      button.addEventListener("click", () => {
        this.checkAnswer(button);
      });
    });
    this.handleKeyDown = (event) => {
      const validKeys = ["1", "2", "3", "4"];
      if (!validKeys.includes(event.key)) {
        return;
      }
      const answerIndex = Number(event.key) - 1;
      const buttons =
        this.container.querySelectorAll(
          ".answer-btn"
        );
      if (buttons[answerIndex]) {
        this.checkAnswer(buttons[answerIndex]);
      }
    };
    document.addEventListener(
      "keydown",
      this.handleKeyDown
    );
  }
  removeEventListeners() {
    if (this.handleKeyDown) {
      document.removeEventListener(
        "keydown",
        this.handleKeyDown
      );
      this.handleKeyDown = null;
    }
  }
  startTimer() {
    const timerDisplay =
      this.container.querySelector(".timer-value");
    const timerBadge =
      this.container.querySelector(
        ".stat-badge.timer"
      );
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      if (timerDisplay) {
        timerDisplay.textContent =
          this.timeRemaining;
      }

      if (
        this.timeRemaining <= 10 &&
        timerBadge
      ) {
        timerBadge.classList.add("warning");
      }
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
  handleTimeUp() {
    if (this.answered) {
      return;
    }
    this.answered = true;
    this.removeEventListeners();
    this.highlightCorrectAnswer();
    const questionCard =
      this.container.querySelector(
        ".question-card"
      );
    if (questionCard) {
      const timeUpMessage =
        document.createElement("div");
      timeUpMessage.className =
        "time-up-message";
      timeUpMessage.innerHTML = `
        <i class="fa-solid fa-clock"></i>
        TIME'S UP!
      `;
      questionCard.appendChild(
        timeUpMessage
      );
    }
    this.disableAnswers();
    this.animateQuestion(500);
  }
  checkAnswer(choiceElement) {
    if (this.answered) {
      return;
    }
    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();
    const selectedAnswer =
      choiceElement.dataset.answer;
    const isCorrect =
      selectedAnswer.toLowerCase() ===
      this.correctAnswer.toLowerCase();
    if (isCorrect) {
      choiceElement.classList.add(
        "correct"
      );
      this.quiz.incrementScore();
      const correctSound =
        new Audio(
          "./sounds/correct.mp3"
        );
      correctSound.play();
    } else {
      choiceElement.classList.add(
        "wrong"
      );
      this.highlightCorrectAnswer();
      const wrongSound =
        new Audio(
          "./sounds/wrong.mp3"
        );
      wrongSound.play();
    }
    this.disableAnswers();
    this.animateQuestion(500);
  }
  disableAnswers() {
    const answerButtons =
      this.container.querySelectorAll(
        ".answer-btn"
      );
    answerButtons.forEach((button) => {
      button.classList.add("disabled");
    });
  }
  highlightCorrectAnswer() {
    const answerButtons =
      this.container.querySelectorAll(
        ".answer-btn"
      );
    answerButtons.forEach((button) => {
      const answer =
        button.dataset.answer;
      if (
        answer.toLowerCase() ===
        this.correctAnswer.toLowerCase()
      ) {
        button.classList.add(
          "correct-reveal"
        );
      }
    });
  }
  getNextQuestion() {
    const hasNextQuestion =
      this.quiz.nextQuestion();
    if (hasNextQuestion) {
      const nextQuestion =
        new Question(
          this.quiz,
          this.container,
          this.onQuizEnd
        );
      nextQuestion.displayQuestion();
    } else {
      this.stopTimer();
      this.removeEventListeners();
      this.container.innerHTML =
        this.quiz.endQuiz();
      const restartButton =
        this.container.querySelector(
          ".btn-restart"
        );
      if (restartButton) {
        restartButton.addEventListener(
          "click",
          () => {
            this.onQuizEnd();
          }
        );
      }
    }
  }
  animateQuestion(duration = 500) {
    setTimeout(() => {
      const questionCard =
        this.container.querySelector(
          ".question-card"
        );
      if (questionCard) {
        questionCard.classList.add(
          "exit"
        );
      }
      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}