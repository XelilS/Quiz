// Redesigned Scoring System: main.js

import Quiz from './Quiz.js'
import HighScore from './Highscore.js'

console.log('main.js is running!')

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM fully loaded and parsed.')

  const quiz = new Quiz('https://courselab.lnu.se/quiz/question/1')
  const highScore = new HighScore()
  let timer
  let correctAnswers = 0

  document.getElementById('start-btn').addEventListener('click', () => {
    const nicknameInput = document.getElementById('nickname')
    if (nicknameInput.value.trim() === '') {
      alert('Please enter a nickname to start!')
      return
    }
    console.log('Nickname entered:', nicknameInput.value)
    startGame()
  })

  document.getElementById('restart-btn').addEventListener('click', () => {
    resetGame()
  })

  document.getElementById('show-highscores-btn').addEventListener('click', () => {
    showHighScores()
  })

  document.getElementById('reset-highscores-btn').addEventListener('click', () => {
    highScore.resetScores()
    alert('High scores have been reset.')
  })

  /**
   * show the scores.
   */
  function showHighScores () {
    const scores = highScore.getScores()
    const highScoreList = document.getElementById('highscore-list')

    highScoreList.innerHTML = `
      <h3>High Scores</h3>
      <ul>
        ${scores.length
          ? scores.map((score) => `<li>${score.nickname}: ${score.points} points</li>`).join('')
          : '<li>No high scores yet!</li>'}
      </ul>
    `

    document.getElementById('start-screen').classList.add('hidden')
    document.getElementById('game-over').classList.remove('hidden')
    document.getElementById('restart-btn').classList.add('hidden')

    const backButton = document.createElement('button')
    backButton.textContent = 'Back'
    backButton.addEventListener('click', () => {
      document.getElementById('game-over').classList.add('hidden')
      document.getElementById('start-screen').classList.remove('hidden')
      document.getElementById('restart-btn').classList.remove('hidden')
    })
    highScoreList.appendChild(backButton)
  }

  /**
   * start game.
   */
  async function startGame () {
    console.log('Game started!')
    correctAnswers = 0 

    document.getElementById('start-screen').classList.add('hidden')
    document.getElementById('get-ready-screen').classList.remove('hidden')

    let countdown = 5
    const countdownElement = document.getElementById('countdown')

    const countdownInterval = setInterval(() => {
      countdown--
      countdownElement.textContent = countdown

      if (countdown === 0) {
        clearInterval(countdownInterval)
        document.getElementById('get-ready-screen').classList.add('hidden')
        document.getElementById('quiz-area').classList.remove('hidden')
        loadQuestion()
      }
    }, 1000)
  }

  /**
   * Load questions.
   */
  async function loadQuestion () {
    console.log('Loading question...')
    if (timer) clearInterval(timer)

    await quiz.fetchQuestion()

    if (!quiz.currentQuestion) {
      alert('Failed to fetch question from the server.')
      return
    }

    const questionContainer = document.getElementById('question')
    const questionData = quiz.currentQuestion

    if (questionData.alternatives) {
      questionContainer.innerHTML = `
        <h2>${questionData.question}</h2>
        ${Object.entries(questionData.alternatives)
          .map(([key, value]) => `<label>
            <input type="radio" name="answer" value="${key}">${value}
          </label><br>`).join('')}
        <button id="submit-answer">Submit Answer</button>
      `
    } else {
      questionContainer.innerHTML = `
        <h2>${questionData.question}</h2>
        <input type="text" id="text-answer" placeholder="Your answer" />
        <button id="submit-answer">Submit Answer</button>
      `
    }

    startTimer()

    document.getElementById('submit-answer').addEventListener('click', async () => {
      let answer

      if (questionData.alternatives) {
        answer = document.querySelector('input[name="answer"]:checked')?.value
      } else {
        answer = document.getElementById('text-answer').value
      }

      if (!answer) {
        alert('Please select or write an answer!')
        return
      }

      if (timer) clearInterval(timer)
      await handleAnswer(answer)
    })
  }

  /**
   * Checks answers.
   * @param answer
   */
  async function handleAnswer (answer) {
    try {
      const result = await quiz.submitAnswer(answer)
      console.log('Answer result:', result)

      if (result.correct) {
        correctAnswers++
        console.log('Correct answer! Total correct answers:', correctAnswers)
      }

      if (result.nextURL) {
        quiz.apiURL = result.nextURL
        await loadQuestion()
      } else {
        endGame()
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
      alert('An error occurred. Please try again.')
    }
  }

  /**
   * Start the timer.
   */
  function startTimer () {
    const timerContainer = document.getElementById('timer')
    if (timer) clearInterval(timer)

    let remaining = 10
    timerContainer.textContent = `Time Remaining: ${remaining}s`

    timer = setInterval(() => {
      remaining--
      timerContainer.textContent = `Time Remaining: ${remaining}s`
      if (remaining <= 0) {
        clearInterval(timer)
        endGame()
      }
    }, 1000)
  }

  /**
   * end thee game.
   */
  function endGame () {
    document.getElementById('quiz-area').classList.add('hidden')
    document.getElementById('game-over').classList.remove('hidden')

    const nicknameInput = document.getElementById('nickname')
    const playerNickname = nicknameInput.value.trim()

    if (playerNickname) {
      highScore.saveScore(playerNickname, correctAnswers) // save.
    }

    const scores = highScore.getScores()
    const highScoreList = document.getElementById('highscore-list')

    highScoreList.innerHTML = `
      <h3>High Scores</h3>
      <ul>
        ${scores
          .map((score) => `<li>${score.nickname}: ${score.points} points</li>`)
          .join('')}
      </ul>
    `
  }

  /**
   * reset the game.
   */
  function resetGame () {
    document.getElementById('game-over').classList.add('hidden')
    document.getElementById('quiz-area').classList.add('hidden')
    document.getElementById('start-screen').classList.remove('hidden')

    quiz.apiURL = 'https://courselab.lnu.se/quiz/question/1'
    correctAnswers = 0
    if (timer) clearInterval(timer)
  }
})
