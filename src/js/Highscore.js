export default class HighScore {
  constructor() {
    this.key = 'highScores'; 
  }

  /**
   * Retrieve high scores from localStorage.
   * @returns {Array} List of high scores.
   */
  getScores() {
    return JSON.parse(localStorage.getItem(this.key)) || [];
  }

  /**
   * Save a new high score and sort by points.
   * @param {string} nickname - Player nickname.
   * @param {number} points - Points scored by the player.
   */
  saveScore(nickname, points) {
    const scores = this.getScores();
    scores.push({ nickname, points });
    scores.sort((a, b) => b.points - a.points); // Sort by points 
    localStorage.setItem(this.key, JSON.stringify(scores.slice(0, 5))); // Keep top 5 scores
  }

  /**
   * Reset all high scores.
   */
  resetScores() {
    localStorage.removeItem(this.key);
  }
}
