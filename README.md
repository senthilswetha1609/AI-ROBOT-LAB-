# AI Robot Lab

AI Robot Lab is a futuristic, browser-based 2D training game that introduces
players to core artificial intelligence concepts through an interactive
laboratory environment. Guide RX-07 through training challenges, answer
concept questions, manage a countdown, avoid moving hazards, and progress
through five increasingly difficult levels.

## Game Description

The experience begins at an animated laboratory title screen. Start Game
opens the training chamber, where players control RX-07 in an interactive
robot workspace. The Training Station combines AI operations such as data
collection, model training, testing, and prediction with concept challenges
that test the player's understanding.

The campaign contains five levels:

1. Easy AI basics
2. Advanced AI concepts
3. Expert AI operations
4. Master-level AI concepts
5. Final AI certification

Each level must be completed before the next one becomes available.

## Objectives

- Move RX-07 safely within the laboratory workspace.
- Complete the concept tasks for the active level.
- Select all correct concepts for each question.
- Earn points by submitting correct answers.
- Complete all required tasks before the countdown expires.
- Avoid laboratory obstacles in higher levels.
- Complete Level 5 to achieve final victory.

## Controls

| Action | Control |
|---|---|
| Move robot up | `W` or `Arrow Up` |
| Move robot down | `S` or `Arrow Down` |
| Move robot left | `A` or `Arrow Left` |
| Move robot right | `D` or `Arrow Right` |
| Pause gameplay | `Pause` button |
| Resume gameplay | `Resume` button |
| Reset robot position | `Reset Unit` button |
| Select answers | Click the concept option buttons |
| Submit a question | `Submit Answer` button |
| Toggle sound | `Sound On` or `Sound Off` button |

## Main Features

- Five progressive levels with a sequential unlock system
- Easy-to-master to final-certification AI questions
- Moving laboratory obstacles in advanced levels
- Keyboard and arrow-key robot movement
- Robot walking, idle, data-collection, correct-answer, and completion animations
- Live score and countdown timer
- Correct/incorrect answer feedback and robot reactions
- Level completion and final victory screens
- Game-over, retry, and back-to-menu flows
- AI Training Station modes:
  - Data Collection
  - Training
  - Testing
  - Prediction
- Synthesized sound effects for correct answers, incorrect answers,
  data collection, and level completion
- Futuristic laboratory interface with responsive layouts

## Technologies

- HTML5
- CSS3
- JavaScript
- HTML Canvas 2D
- Web Audio API
- Local Storage
- Python Simple HTTP Server for local development

No external JavaScript packages or build tools are required.

## Project Structure

```text
AI ROBOT LAB/
|-- index.html     # Futuristic title screen
|-- styles.css     # Title-screen styling
|-- script.js      # Title-screen navigation
|-- game.html      # Laboratory and gameplay screen
|-- game.css       # Laboratory and responsive game styling
|-- game.js        # Gameplay, levels, controls, timers, and interactions
`-- README.md      # Project documentation
```

## Run the Game

### Option 1: Python HTTP server

1. Open a terminal or PowerShell window.
2. Change to the project directory:

   ```powershell
   cd "C:\Users\SWETHA\Desktop\AI ROBOT LAB"
   ```

3. Start a local server:

   ```powershell
   python -m http.server 8000
   ```

4. Open `http://localhost:8000` in a browser.
5. Select **Start Game** to open the training chamber.

### Option 2: VS Code Live Server

1. Open the project folder in VS Code.
2. Install and enable the Live Server extension.
3. Open `index.html`.
4. Select **Open with Live Server**.

### GitHub Pages

1. Push the project repository to GitHub.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose the repository branch and `/ (root)` folder.
5. Save and open the generated GitHub Pages URL.

The project uses relative asset paths and includes `.nojekyll`, so `index.html`
can be used as the root entry point without a build step.

## Level Unlocking

Level 1 begins unlocked. Completing a level unlocks the next level. Progress
is stored in browser local storage when available. The campaign ends at Level
5; there is no Level 6.

## Timer and Pause Behavior

Each level has a countdown. The timer stops while the game is paused and
resumes from the remaining time when gameplay resumes. If time reaches zero,
the Game Over screen appears with the player's final score and Retry and Back
to Menu actions.

## Browser Support

Use an updated browser such as Microsoft Edge, Google Chrome, Mozilla Firefox,
or Safari. JavaScript and Canvas support are required.

## Future Development

Possible extensions include:

- Additional AI topics and questions
- Saved score history
- Difficulty settings
- Touch controls for mobile devices
- More laboratory rooms and missions
- New robot abilities and power-ups
