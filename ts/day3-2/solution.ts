import { open } from 'node:fs/promises'

const DEFAULT_INPUT_FILENAME = 'ts/day3-2/inputPuzzle.txt'

/*
FYI:
petrichor:
- earthy scent often associated with rain falling on dry soil or rock
- an odor released from rock or soil materials after dry conditions when they
  are exposed to moisture
*/

/**
 * @returns Tree map as matrix of 0 and 1, where 1 = tree, 0 = empty space
 */
export function parseInput(lines: string[]): number[][] {
  const output = []
  for (let i = 0; i < lines.length; i++) {
    const rowString = lines[i]
    // Handle trailing whitespace
    if (i === lines.length - 1 && rowString === '') {
      break
    }

    const row = []
    for (let j = 0; j < rowString.length; j++) {
      row.push(rowString[j] === '#' ? 1 : 0)
    }
    output.push(row)
  }
  return output
}

/**
 * Algorithm: every time we see a #.....#, that edge becomes a candidate. Check
 * if they are the upper left and upper right corners for a new square, by checking
 * the last two points.
 *
 * Complexity:
 * - Worst-case is a DENSE input:
 *   1. Suppose a medium-density map (roughly 50% or more of all slots
 *      are filled in with #.)
 *   2. For every candidate edge we check 2 points, O(1).
 *   3. We check candidate edges O(n^2 / 2) => O(n^2) times in a single row.
 *   4. We repeat this until we've done O(n - k) = O(n) rows.
 *   So worst-case complexity is also about O(n^3).
 *
 * - However, a quick glance at the puzzle imput shows that the input is sparse.
 *   The claim for 3), that we'd be checking O(n^2 / 2) worth of edges for each
 *   row, is the most overblown; we'll likely be checking no more than O(k^2 / 2)
 *   where k is 15-25 per row. This would put us at O(n * k^2) where k is trees
 * per row.
 *
 * @returns The number of unique 'squares' of 4 trees from the map.
 */
function computePart1(forest: number[][]): number {
  const height = forest.length
  if (height === 0) {
    return 0
  }

  /**
   * All top edges we have seen before.
   * Our algorithm should not pass over an edge as a top edge more than once,
   * so the set-ness is an unneeded expense that's only useful for debugging.
   */
  type Part1TopEdge = [x: number, y1: number, y2: number]
  /** JSON-stringified TopEdge. */
  const seenTopEdges = new Set<string>()
  const candidateTopEdges: Part1TopEdge[] = []

  // Our coordinate system will be [x, y] where top-left is [0, 0], top-right is [0, n].
  for (let i = 0; i < forest.length; i++) {
    const topRow = forest[i]
    for (let j1 = 0; j1 < topRow.length; j1++) {
      if (topRow[j1]) {
        for (let j2 = j1 + 1; j2 < topRow.length; j2++) {
          if (topRow[j2]) {
            candidateTopEdges.push([i, j1, j2])
          }
        }
      }
    }
  }

  // Check every candidateTopEdge.
  for (const [x, y1, y2] of candidateTopEdges) {
    const edgeSize = y2 - y1 + 1
    if (x + edgeSize - 1 >= height) {
      continue
    }
    if (forest[x + edgeSize - 1][y1] && forest[x + edgeSize - 1][y2]) {
      seenTopEdges.add(JSON.stringify([x, y1, y2]))
    }
  }

  // console.log({ numTopEdges: seenTopEdges.size, seenTopEdges })
  return seenTopEdges.size
}

/** x2 >= x1 and y2 > y1. */
type TopEdge = [x1: number, y1: number, x2: number, y2: number]
type Coord = [number, number]

/** @returns `false` when input is out of bounds. Assumes forest is non-empty. */
export function checkValidCoord(forest: number[][], [x, y]: [number, number]): boolean {
  return x >= 0 && y >= 0 && x < forest.length && y < forest[0].length
}

export function checkHasTree(forest: number[][], [x, y]: [number, number]): boolean {
  return checkValidCoord(forest, [x, y]) && !!forest[x][y]
}

/** @returns Whether the candiate top edge is part of a valid square. */
export function checkValidTopEdge(
  forest: number[][],
  [x1, y1, x2, y2]: TopEdge,
): boolean {
  const edgeXDistance = x2 - x1
  const edgeYDistance = y2 - y1

  // WARNING: We should check bot-left and bot-y for bounds on all 4 sides.
  // Example: we could have a square rotated 60 degrees clockwise on the top-left
  // corner, and the bot-left corner would have an x-value < x1.

  // To reason about this, consider edgeXLength = 4, edgeYLength = 2.
  const botRightCorner: Coord = [x2 + edgeYDistance, y2 - edgeXDistance]
  const botLeftCorner: Coord = [x1 + edgeYDistance, y1 - edgeXDistance]
  // console.log([x1, y1], [x2, y2], botRightCorner, botLeftCorner)
  const result =
    checkHasTree(forest, botRightCorner) && checkHasTree(forest, botLeftCorner)
  // if (result) {
  //   console.log('YIPPEE')
  // }
  return result
}

export function computePart2(forest: number[][]): number {
  const height = forest.length
  if (height === 0) {
    return 0
  }

  /**
   * All the JSON-stringified TopEdges we have seen before.
   * Our algorithm should not pass over an edge as a top edge more than once,
   * so keeping edge coords is an expense we pay to get easier debugging.
   */
  const seenTopEdges = new Set<string>()
  const candidateTopEdges: TopEdge[] = []

  // Our coordinate system will be [x, y] where top-left is [0, 0], top-right is [0, n].
  for (let i1 = 0; i1 < forest.length; i1++) {
    // TODO: Submit more than just 90-degree candidate top edges.
    const topRow = forest[i1]
    for (let j1 = 0; j1 < topRow.length; j1++) {
      if (forest[i1][j1]) {
        // Look for top-right corner.
        // console.log('Looking for top-right corner, from', i1, j1)
        for (let i2 = i1; i2 < forest.length; i2++) {
          for (let j2 = j1 + 1; j2 < topRow.length; j2++) {
            if (forest[i2][j2]) {
              candidateTopEdges.push([i1, j1, i2, j2])
            }
          }
        }
      }
    }
  }
  // return 0

  // Check every candidateTopEdge.
  // console.log(candidateTopEdges)
  for (const [x1, y1, x2, y2] of candidateTopEdges) {
    if (checkValidTopEdge(forest, [x1, y1, x2, y2])) {
      // console.log('YIPPEE')
      seenTopEdges.add(JSON.stringify([x1, y1, x2, y2]))
    }
  }

  console.log({ numTopEdges: seenTopEdges.size, seenTopEdges })
  return seenTopEdges.size
}

async function main() {
  const args = process.argv.slice(2)
  console.log(args)

  const inputFilename = args[0] ?? DEFAULT_INPUT_FILENAME
  if (args[0]) {
    console.log(`Reading from ${inputFilename}...`)
  }

  /** Open the file & read lines */
  const file = await open(inputFilename)
  const lines = []
  try {
    for await (const line of file.readLines()) {
      lines.push(line)
    }
  } finally {
    await file.close()
  }

  const forest = parseInput(lines)
  const answer = computePart2(forest)
  console.log({ forest, answer })
}

// Equivalent to if __name__ == '__main__':
if (import.meta.main) {
  main()
}
