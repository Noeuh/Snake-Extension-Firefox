
document.addEventListener("DOMContentLoaded", () => {

    
    const B = (typeof browser !== "undefined") ? browser :
              (typeof chrome !== "undefined") ? chrome : null;

    const scoreEl = document.getElementById("score");
    const highEl = document.getElementById("highscore");
    const startButton = document.getElementById("startGame");
    const gameSpeedInput = document.getElementById("gamespeed");

    
    function loadScores() {
        if (!B) return;

        const g = B.storage.local.get(["snakeScore", "snakeHighscore"]);

       
        if (g && typeof g.then === "function") {
            g.then(data => {
                scoreEl.textContent = data.snakeScore || 0;
                highEl.textContent = data.snakeHighscore || 0;
            });
        }
        
        else {
            B.storage.local.get(["snakeScore", "snakeHighscore"], data => {
                scoreEl.textContent = data.snakeScore || 0;
                highEl.textContent = data.snakeHighscore || 0;
            });
        }
    }

    loadScores();

    
    if (B && B.storage && B.storage.onChanged) {
        B.storage.onChanged.addListener((changes, area) => {
            if (area !== "local") return;

            if (changes.snakeScore)
                scoreEl.textContent = changes.snakeScore.newValue;

            if (changes.snakeHighscore)
                highEl.textContent = changes.snakeHighscore.newValue;
        });
    }

    
    startButton.addEventListener("click", () => {
        const gameSpeed = parseInt(gameSpeedInput.value, 10) || 135;
        console.log("Starting game at speed:", gameSpeed);

        
        const q = B.tabs.query({ active: true, currentWindow: true });

        if (q.then) {
            
            q.then(tabs => {
                const tab = tabs[0];
                B.tabs.executeScript(tab.id, {
                    code: `window.__SNAKE_CONFIG = ${JSON.stringify({ gameSpeed })};`
                });
                B.tabs.executeScript(tab.id, { file: "snake.js" });
            });
        } else {
            
            B.tabs.query({ active: true, currentWindow: true }, tabs => {
                const tab = tabs[0];
                B.tabs.executeScript(tab.id, {
                    code: `window.__SNAKE_CONFIG = ${JSON.stringify({ gameSpeed })};`
                }, () => {
                    B.tabs.executeScript(tab.id, { file: "snake.js" });
                });
            });
        }
    });

});
