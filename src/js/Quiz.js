// Quiz.js adjustment

export default class Quiz {
  constructor (apiURL) {
    this.apiURL = apiURL
    this.currentQuestion = null
  }

  /**
   * Fetch the next question from the API.
   */
  async fetchQuestion () {
    try {
      const response = await fetch(this.apiURL)
      if (!response.ok) {
        throw new Error(`Failed to fetch question: ${response.statusText}`)
      }
      this.currentQuestion = await response.json()
      console.log('Fetched question:', this.currentQuestion)
    } catch (error) {
      console.error('Error fetching question:', error)
    }
  }

  /**
   * Submit an answer to the current question.
   * @param {string} answer - The user answer
   * @returns {object} Result from the API
   */
  async submitAnswer (answer) {
    try {
      if (!this.currentQuestion || !this.currentQuestion.nextURL) {
        throw new Error('No question available or nextURL missing.')
      }
      const response = await fetch(this.currentQuestion.nextURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer })
      })
      if (!response.ok) {
        throw new Error(`Failed to submit answer: ${response.statusText}`)
      }
      const result = await response.json()
      console.log('Submitted answer result:', result)
      return result
    } catch (error) {
      console.error('Error submitting answer:', error)
      return { correct: false, nextURL: null } // Return a default result on error
    }
  }
}
