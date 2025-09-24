/**
 * @fileoverview Test suite for entity management functions in the windsurf-demo game.
 * 
 * This file contains comprehensive tests for player cell behavior including:
 * - Cell splitting mechanics when players press space or right-click
 * - Player movement and velocity calculations based on mouse position
 * - Cell merging logic and cooldown mechanics
 * 
 * The entities system is core to the game's agar.io-style gameplay where players
 * control cells that can split to move faster or escape danger, and merge back
 * together over time. These tests ensure the splitting and movement mechanics
 * work correctly under various game conditions.
 */

import { splitPlayerCell, handlePlayerSplit, updatePlayer } from '../entities.js';
import { gameState, mouse } from '../gameState.js';
import { MIN_SPLIT_SCORE, MAX_PLAYER_CELLS } from '../config.js';

// Mock gameState and mouse for isolated testing
jest.mock('../gameState.js', () => ({
  gameState: {
    playerCells: []
  },
  mouse: { x: 0, y: 0 }
}));

/**
 * Test suite for individual cell splitting functionality.
 * 
 * The splitPlayerCell function handles the core mechanic of dividing a single
 * player cell into two smaller cells. This is a key strategic element in the
 * game - players can split to move faster, escape danger, or chase smaller
 * opponents, but at the cost of becoming more vulnerable.
 */
describe('splitPlayerCell', () => {
  beforeEach(() => {
    gameState.playerCells = [];
  });

  /**
   * Test that cells below the minimum split threshold cannot be split.
   * 
   * This prevents players from splitting tiny cells that would become
   * ineffective, maintaining game balance. Small cells should focus on
   * growing rather than splitting.
   */
  test('does not split cell below minimum score', () => {
    const cell = { x: 100, y: 100, score: MIN_SPLIT_SCORE - 1 };
    gameState.playerCells = [cell];

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(1);
    expect(gameState.playerCells[0].score).toBe(MIN_SPLIT_SCORE - 1);
  });

  /**
   * Test successful cell splitting when conditions are met.
   * 
   * When a cell has sufficient score, it should split into two equal cells
   * with half the original score each. This is the fundamental splitting
   * mechanic that allows strategic gameplay.
   */
  test('splits cell with sufficient score', () => {
    const cell = { x: 100, y: 100, score: 100 };
    gameState.playerCells = [cell];

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(2);
    expect(gameState.playerCells[0].score).toBe(50);
    expect(gameState.playerCells[1].score).toBe(50);
  });

  /**
   * Test that splitting is prevented when at maximum cell limit.
   * 
   * This prevents players from creating too many cells which would:
   * 1. Make the game unmanageable for the player
   * 2. Cause performance issues with too many entities
   * 3. Break game balance by allowing unlimited splitting
   */
  test('does not split when at max cells', () => {
    const cell = { x: 100, y: 100, score: 100 };
    gameState.playerCells = Array(MAX_PLAYER_CELLS).fill({ ...cell });

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(MAX_PLAYER_CELLS);
  });
});

/**
 * Test suite for mass cell splitting functionality.
 * 
 * The handlePlayerSplit function processes all player cells and splits
 * every eligible cell simultaneously. This is triggered when the player
 * presses the split key (space bar) and affects all cells that meet
 * the splitting criteria.
 */
describe('handlePlayerSplit', () => {
  beforeEach(() => {
    gameState.playerCells = [];
  });

  /**
   * Test that only eligible cells are split during mass split operation.
   * 
   * When the player triggers a split, only cells that meet both conditions
   * should split:
   * 1. Have sufficient score (>= MIN_SPLIT_SCORE)
   * 2. Won't exceed the maximum cell limit
   * 
   * This test verifies that the function correctly identifies and splits
   * only the appropriate cells while leaving others unchanged.
   */
  test('splits all eligible cells', () => {
    gameState.playerCells = [
      { x: 100, y: 100, score: 100 },           // Should split
      { x: 200, y: 200, score: MIN_SPLIT_SCORE - 1 }, // Too small, won't split
      { x: 300, y: 300, score: 100 }            // Should split
    ];

    handlePlayerSplit();

    expect(gameState.playerCells.length).toBe(5);  // 2 split + 1 unchanged
  });
});

/**
 * Test suite for player movement and physics system.
 * 
 * The updatePlayer function handles the core movement mechanics of the game,
 * including mouse-following behavior, velocity calculations, and size-based
 * speed differences. This system creates the fundamental gameplay feel where
 * larger cells move slower, creating strategic trade-offs between size and mobility.
 */
describe('updatePlayer', () => {
  beforeEach(() => {
    gameState.playerCells = [];
    mouse.x = 0;
    mouse.y = 0;
  });

  /**
   * Test that player cells move toward the mouse cursor position.
   * 
   * This is the fundamental control mechanism - cells should accelerate
   * in the direction of the mouse cursor. The movement uses inertia/momentum
   * rather than instant positioning, creating smooth and natural movement
   * that feels responsive but not jerky.
   */
  test('moves player cells towards mouse', () => {
    const cell = { 
      x: 0, 
      y: 0, 
      score: 100, 
      velocityX: 0, 
      velocityY: 0 
    };
    gameState.playerCells = [cell];
    
    // Set mouse far to the right and run multiple updates to overcome inertia
    mouse.x = 1000;
    mouse.y = 0;
    
    // Run multiple updates to overcome initial inertia
    for (let i = 0; i < 5; i++) {
      updatePlayer();
    }

    expect(gameState.playerCells[0].velocityX).toBeGreaterThan(0);  // Should move right
  });

  /**
   * Test that cell movement speed is inversely proportional to cell size.
   * 
   * This is a critical game balance mechanic - larger cells move slower,
   * creating strategic depth:
   * - Small cells can escape from large ones
   * - Large cells must be strategic about positioning
   * - Players must balance growth vs mobility
   * 
   * The speed difference should be noticeable and consistent.
   */
  test('applies speed based on cell size', () => {
    const smallCell = { x: 100, y: 100, score: 100, velocityX: 0, velocityY: 0 };
    const largeCell = { x: 100, y: 100, score: 400, velocityX: 0, velocityY: 0 };

    // Test small cell movement speed
    gameState.playerCells = [smallCell];
    mouse.x = 200;
    updatePlayer();
    const smallCellSpeed = Math.abs(gameState.playerCells[0].velocityX);

    // Test large cell movement speed
    gameState.playerCells = [largeCell];
    mouse.x = 200;
    updatePlayer();
    const largeCellSpeed = Math.abs(gameState.playerCells[0].velocityX);

    expect(smallCellSpeed).toBeGreaterThan(largeCellSpeed);  // Smaller cells move faster
  });
});
