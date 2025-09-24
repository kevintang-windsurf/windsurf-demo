/**
 * @fileoverview Test suite for utility functions used throughout the windsurf-demo game.
 * 
 * This file contains tests for core mathematical and utility functions that support
 * the game's physics, rendering, and gameplay mechanics:
 * - Size calculations for entity rendering and collision detection
 * - Distance calculations for collision detection and AI behavior
 * - Center of mass calculations for multi-cell player control
 * 
 * These utility functions are fundamental building blocks used across the entire
 * game system. Ensuring their accuracy is critical for proper game behavior,
 * fair collision detection, and smooth gameplay experience.
 */

import { getSize, getDistance, calculateCenterOfMass } from '../utils.js';

/**
 * Test suite for entity size calculation function.
 * 
 * The getSize function converts an entity's score into its visual radius,
 * which is used for both rendering and collision detection. The formula
 * (sqrt(score) + 20) creates a non-linear growth curve where size increases
 * more slowly as score gets higher, maintaining game balance.
 */
describe('getSize', () => {
  /**
   * Test size calculation for minimum score (0).
   * 
   * Even entities with zero score should have a minimum visible size
   * to ensure they can be seen and interacted with. The base size of 20
   * provides this minimum threshold for gameplay visibility.
   */
  test('returns correct size for score 0', () => {
    expect(getSize(0)).toBe(20);  // sqrt(0) + 20
  });

  /**
   * Test size calculation for moderate score values.
   * 
   * This tests the square root scaling behavior for typical gameplay
   * scores. A score of 100 should result in a size of 30 (sqrt(100) + 20),
   * demonstrating the non-linear growth that prevents entities from
   * becoming too large too quickly.
   */
  test('returns correct size for score 100', () => {
    expect(getSize(100)).toBe(30);  // sqrt(100) + 20
  });

  /**
   * Test size calculation for high score values.
   * 
   * This verifies the scaling behavior for larger entities. A score of 400
   * results in size 40, showing how the square root function keeps size
   * growth manageable even for high-scoring entities, maintaining game
   * balance and preventing screen domination.
   */
  test('returns correct size for score 400', () => {
    expect(getSize(400)).toBe(40);  // sqrt(400) + 20
  });
});

/**
 * Test suite for Euclidean distance calculation function.
 * 
 * The getDistance function calculates the straight-line distance between
 * two points using the Pythagorean theorem. This is essential for collision
 * detection, AI pathfinding, and determining interaction ranges between
 * entities in the 2D game world.
 */
describe('getDistance', () => {
  /**
   * Test distance calculation for identical points.
   * 
   * When two points occupy the same coordinates, the distance should be
   * exactly zero. This edge case is important for collision detection
   * when entities are perfectly overlapping.
   */
  test('returns 0 for same point', () => {
    const point = { x: 10, y: 10 };
    expect(getDistance(point, point)).toBe(0);
  });

  /**
   * Test distance calculation along horizontal axis.
   * 
   * This verifies basic distance calculation when points differ only
   * in the x-coordinate. The distance should equal the absolute
   * difference in x-coordinates, demonstrating correct handling of
   * axis-aligned measurements.
   */
  test('returns correct horizontal distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 3, y: 0 };
    expect(getDistance(point1, point2)).toBe(3);
  });

  /**
   * Test distance calculation along vertical axis.
   * 
   * This verifies distance calculation when points differ only in
   * the y-coordinate, ensuring the function works correctly for
   * vertical measurements and axis-aligned collision detection.
   */
  test('returns correct vertical distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 0, y: 4 };
    expect(getDistance(point1, point2)).toBe(4);
  });

  /**
   * Test distance calculation for diagonal movement.
   * 
   * This tests the full Pythagorean theorem implementation using the
   * classic 3-4-5 right triangle. This is the most common use case
   * in the game where entities move diagonally across the world,
   * requiring accurate distance calculations for collision detection.
   */
  test('returns correct diagonal distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 3, y: 4 };
    expect(getDistance(point1, point2)).toBe(5);  // 3-4-5 triangle
  });
});

/**
 * Test suite for center of mass calculation function.
 * 
 * The calculateCenterOfMass function determines the weighted center point
 * of multiple player cells, where larger cells (higher scores) have more
 * influence on the center position. This is used for camera positioning
 * and determining the overall "center" of the player's presence when
 * they have multiple cells from splitting.
 */
describe('calculateCenterOfMass', () => {
  /**
   * Test center of mass calculation for a single cell.
   * 
   * When there's only one cell, the center of mass should be exactly
   * at that cell's position, regardless of its score. This is the
   * simplest case and ensures the function works correctly when
   * the player hasn't split their cells.
   */
  test('returns center for single cell', () => {
    const cells = [{ x: 10, y: 20, score: 100 }];
    const center = calculateCenterOfMass(cells);
    expect(center).toEqual({ x: 10, y: 20 });
  });

  /**
   * Test weighted center calculation for multiple cells.
   * 
   * When multiple cells exist, the center should be weighted by each
   * cell's score (mass). Larger cells should pull the center toward
   * their position more than smaller cells. This test uses a 1:3 ratio
   * where the larger cell should dominate the center calculation,
   * resulting in a center closer to the larger cell's position.
   */
  test('returns weighted center for multiple cells', () => {
    const cells = [
      { x: 0, y: 0, score: 100 },    // Smaller cell at origin
      { x: 10, y: 10, score: 300 }   // Larger cell pulls center toward it
    ];
    const center = calculateCenterOfMass(cells);
    expect(center.x).toBeCloseTo(7.5);  // Weighted toward larger cell
    expect(center.y).toBeCloseTo(7.5);
  });

  /**
   * Test center of mass calculation for empty cell array.
   * 
   * This edge case handles the scenario where no cells exist (shouldn't
   * happen in normal gameplay, but important for robustness). The function
   * should return a default position rather than causing errors.
   */
  test('returns {x: 0, y: 0} for empty cells array', () => {
    expect(calculateCenterOfMass([])).toEqual({ x: 0, y: 0 });
  });

  /**
   * Test center of mass calculation when all cells have zero score.
   * 
   * This edge case handles cells with no mass/score. Since there's no
   * weight to calculate with, the function should return a default
   * position to avoid division by zero errors and maintain stability.
   */
  test('returns {x: 0, y: 0} for cells with zero total score', () => {
    const cells = [
      { x: 10, y: 20, score: 0 },
      { x: 30, y: 40, score: 0 }
    ];
    expect(calculateCenterOfMass(cells)).toEqual({ x: 0, y: 0 });
  });
});
