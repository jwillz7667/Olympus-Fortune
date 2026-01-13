import { Application } from './core/Application';
import { AssetLoader } from './core/AssetLoader';
import { Game } from './Game';

async function bootstrap(): Promise<void> {
  const loadingBar = document.getElementById('loading-bar') as HTMLDivElement;
  const loadingText = document.getElementById('loading-text') as HTMLDivElement;
  const loadingScreen = document.getElementById('loading-screen') as HTMLDivElement;
  const gameContainer = document.getElementById('game-container') as HTMLDivElement;

  try {
    // Initialize PixiJS application
    loadingText.textContent = 'Initializing...';
    loadingBar.style.width = '10%';

    const app = Application.getInstance();
    await app.initialize(gameContainer);

    // Load assets
    loadingText.textContent = 'Loading assets...';
    loadingBar.style.width = '30%';

    const assetLoader = AssetLoader.getInstance();
    await assetLoader.loadAssets((progress) => {
      const percent = 30 + progress.progress * 50;
      loadingBar.style.width = `${percent}%`;
      loadingText.textContent = `Loading assets... ${Math.round(progress.progress * 100)}%`;
    });

    // Initialize game
    loadingText.textContent = 'Starting game...';
    loadingBar.style.width = '90%';

    const game = new Game();
    await game.initialize();

    // Complete loading
    loadingBar.style.width = '100%';
    loadingText.textContent = 'Ready!';

    // Hide loading screen
    setTimeout(() => {
      loadingScreen.classList.add('hidden');

      // Remove loading screen after fade
      setTimeout(() => {
        loadingScreen.remove();
      }, 500);
    }, 300);

    // Expose game instance for debugging
    (window as unknown as { game: Game }).game = game;

    console.log('Olympus Fortune loaded successfully!');
    console.log('Access game via window.game for debugging');
  } catch (error) {
    console.error('Failed to initialize game:', error);
    loadingText.textContent = 'Error loading game. Please refresh.';
    loadingBar.style.backgroundColor = '#ff4444';
  }
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
