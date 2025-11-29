
import { GRID_SIZE } from "../constants";
import { ItemType, Tile } from "../types";

/**
 * Checks if a target tile is covered by any other tile in the provided list.
 * A tile is covered if another tile is on a higher layer and overlaps its grid position.
 */
export const isCovered = (target: Tile, allTiles: Tile[]): boolean => {
  return allTiles.some((other) => {
    if (other.isRemoved) return false;
    if (other.id === target.id) return false;
    
    // Only tiles on higher layers can cover
    if (other.layer <= target.layer) return false;

    // Check intersection
    // Tiles are roughly 1x1 on the grid. 
    // We use a slightly smaller hitbox (0.9) to make "clicking edges" feel fair,
    // but blocking logic must be strict. Any overlap > 0.1 should block.
    const xOverlap = Math.abs(target.x - other.x) < 0.95;
    const yOverlap = Math.abs(target.y - other.y) < 0.95;

    return xOverlap && yOverlap;
  });
};

/**
 * Core logic to place a list of item types onto the grid randomly.
 * Used by both initial generation and shuffling.
 */
export const generateLayoutFromTypes = (typeList: ItemType[]): Tile[] => {
    // 3. Place Tiles
  const tiles: Tile[] = [];
  
  // Define pile centers to create the "dense/obscured" look
  const numPiles = 5 + Math.floor(Math.random() * 3); // 5-7 piles
  const pileCenters = Array.from({length: numPiles}, () => ({
    x: 1 + Math.random() * (GRID_SIZE - 2),
    y: 1 + Math.random() * (GRID_SIZE - 2)
  }));

  typeList.forEach((type, index) => {
    let x, y, layer = 0;
    
    // High probability to stack on piles to create height/obscurity
    if (Math.random() < 0.85) {
        const center = pileCenters[Math.floor(Math.random() * pileCenters.length)];
        // Add random spread around center
        // Spread of 2.0 ensures they overlap but not perfectly, creating complexity
        x = center.x + (Math.random() - 0.5) * 2.0;
        y = center.y + (Math.random() - 0.5) * 2.0;
    } else {
        // Random scatter
        x = Math.random() * (GRID_SIZE - 1);
        y = Math.random() * (GRID_SIZE - 1);
    }

    // Clamp to grid boundaries
    x = Math.max(0.2, Math.min(GRID_SIZE - 1.2, x));
    y = Math.max(0.2, Math.min(GRID_SIZE - 1.2, y));
    
    // Snap to quarter-grid for messy but structured look
    x = Math.round(x * 4) / 4;
    y = Math.round(y * 4) / 4;

    // Calculate Layer: Stack on top of whatever is already there
    const overlapping = tiles.filter(t => 
        Math.abs(t.x - x) < 0.95 && Math.abs(t.y - y) < 0.95
    );
    
    if (overlapping.length > 0) {
        layer = Math.max(...overlapping.map(t => t.layer)) + 1;
    }

    tiles.push({
      id: `tile-${Math.random().toString(36).substr(2, 9)}`, // Generate new unique ID to force re-render
      type,
      x,
      y,
      layer,
      isRemoved: false,
      zIndex: index // Use creation order as base zIndex
    });
  });

  // Sort by layer for consistent rendering order logic if needed
  return tiles.sort((a, b) => a.layer - b.layer);
}

/**
 * Generates a level using RANDOMIZED placement.
 * - Ensures strict triplet counts (multiples of 3).
 * - Shuffles types completely randomly across the piles.
 * - This creates high difficulty as matching items may be buried deep in different piles.
 */
export const generateLevel = (level: number): Tile[] => {
  // 1. Setup Types
  const allTypes = Object.values(ItemType);
  // Start with at least 10 types to ensure storage pressure (User requirement)
  // Cap at max available types.
  const numTypes = Math.min(10 + Math.floor(level / 2), allTypes.length);
  
  // Pick a random set of active types for this level
  const shuffledTypeOptions = [...allTypes].sort(() => Math.random() - 0.5);
  const activeTypes = shuffledTypeOptions.slice(0, numTypes);

  // 2. Setup Count
  // Increase tile count with level. 
  // Level 1 starts with ~18 triplets (54 tiles).
  const numTriplets = 18 + (level * 2); 
  
  // Create the pool of types: 3 of each type, cycled through activeTypes
  let typePool: ItemType[] = [];
  for (let i = 0; i < numTriplets; i++) {
    const type = activeTypes[i % activeTypes.length];
    typePool.push(type, type, type);
  }
  
  // CRITICAL: Shuffle the pool completely. 
  // This removes the "solvability guarantee" and makes it a true random puzzle.
  typePool.sort(() => Math.random() - 0.5);

  return generateLayoutFromTypes(typePool);
};

export const checkMatches = (boxItems: Tile[]): string[] => {
  const idsToRemove: string[] = [];
  if (boxItems.length < 3) return idsToRemove;

  for (let i = 0; i <= boxItems.length - 3; i++) {
    const t1 = boxItems[i];
    const t2 = boxItems[i+1];
    const t3 = boxItems[i+2];
    
    if (t1.type === t2.type && t2.type === t3.type) {
      idsToRemove.push(t1.id, t2.id, t3.id);
      return idsToRemove; // Return immediately to handle one match at a time if preferred, or continue
    }
  }
  return idsToRemove;
};