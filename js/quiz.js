export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }
  async getQuestions() {
    const url = this.buildApiUrl();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch questions");
    }
    const data = await response.json();
    if (data.response_code !== 0) {
      throw new Error("No questions found");
    }
    this.questions = data.results;
    return this.questions;
  }
  buildApiUrl() {
    const params = new URLSearchParams();
    params.append("amount", this.numberOfQuestions);
    params.append("difficulty", this.difficulty);
    if (this.category) {
      params.append("category", this.category);
    }
    return `https://opentdb.com/api.php?${params.toString()}`;
  }
  incrementScore() {
    this.score++;
  }
  getCurrentQuestion() {
    if (
      this.currentQuestionIndex < 0 ||
      this.currentQuestionIndex >= this.questions.length
    ) {
      return null;
    }
    return this.questions[this.currentQuestionIndex];
  }
  nextQuestion() {
    this.currentQuestionIndex++;
    return !this.isComplete();
  }
  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }
  getScorePercentage() {
    if (this.numberOfQuestions === 0) {
      return 0;
    }
    return Math.round(
      (this.score / this.numberOfQuestions) * 100
    );
  }
  getHighScores() {
    try {
      const savedScores =
        localStorage.getItem("quizHighScores");
      if (!savedScores) {
        return [];
      }
      return JSON.parse(savedScores);
    } catch (error) {
      return [];
    }
  }
  isHighScore() {
    const highScores = this.getHighScores();
    if (highScores.length < 10) {
      return true;
    }
    const lowestScore =
      highScores[highScores.length - 1];
    return (
      this.getScorePercentage() >
      lowestScore.percentage
    );
  }
  saveHighScore() {
    const highScores = this.getHighScores();
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString(),
    };
    highScores.push(newScore);
    highScores.sort(
      (a, b) => b.percentage - a.percentage
    );
    const topScores = highScores.slice(0, 10);
    localStorage.setItem(
      "quizHighScores",
      JSON.stringify(topScores)
    );
  }
  endQuiz() {
    const percentage = this.getScorePercentage();
    const highScore = this.isHighScore();
    if (highScore) {
      this.saveHighScore();
    }
    const highScores = this.getHighScores();
    return `
      <div class="game-card results-card">
        <h2 class="results-title">
          Quiz Complete!
        </h2>
        <p class="results-score-display">
          ${this.score}/${this.numberOfQuestions}
        </p>
        <p class="results-percentage">
          ${percentage}% Accuracy
        </p>
        ${
          highScore
            ? `
              <div class="new-record-badge">
                <i class="fa-solid fa-star"></i>
                New High Score!
              </div>
            `
            : ""
        }
        <div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i>
            Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${highScores
              .map((score, index) => {
                let rankClass = "";
                if (index === 0) {
                  rankClass = "gold";
                } else if (index === 1) {
                  rankClass = "silver";
                } else if (index === 2) {
                  rankClass = "bronze";
                }
                return `
                  <li class="leaderboard-item ${rankClass}">
                    <span class="leaderboard-rank">
                      #${index + 1}
                    </span>
                    <span class="leaderboard-name">
                      ${score.name}
                    </span>
                    <span class="leaderboard-score">
                      ${score.percentage}%
                    </span>
                  </li>
                `;
              })
              .join("")}
          </ul>
        </div>
        <div class="action-buttons">
          <button
            type="button"
            class="btn-restart"
          >
            <i class="fa-solid fa-rotate-right"></i>
            Play Again
          </button>
        </div>
      </div>
    `;
  }
}