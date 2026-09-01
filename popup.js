document.addEventListener("DOMContentLoaded", () => {

    const B = chrome;

    const scoreEl = document.getElementById("score");
    const highEl = document.getElementById("highscore");
    const startButton = document.getElementById("startGame");
    const gameSpeedInput = document.getElementById("gamespeed");

    function loadScores() {
        B.storage.local.get(["snakeScore", "snakeHighscore"], data => {
            scoreEl.textContent = data.snakeScore || 0;
            highEl.textContent = data.snakeHighscore || 0;
        });
    }
    loadScores();

    B.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;
        if (changes.snakeScore)
            scoreEl.textContent = changes.snakeScore.newValue;
        if (changes.snakeHighscore)
            highEl.textContent = changes.snakeHighscore.newValue;
    });


    startButton.addEventListener("click", async () => {
        const gameSpeed = parseInt(gameSpeedInput.value, 10) || 135;

        const [tab] = await B.tabs.query({ active: true, currentWindow: true });

        
        await B.scripting.executeScript({
            target: { tabId: tab.id },
            func: (cfg) => { window.__SNAKE_CONFIG = cfg; },
            args: [{ gameSpeed }]
        });

        
        await B.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["snake.js"]
        });

        console.log("Snake injected!");
    });

});
