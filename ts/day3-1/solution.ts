import { fileURLToPath } from 'url'
import { open } from 'node:fs/promises'

const DEFAULT_INPUT_FILENAME = 'ts/day3-1/inputPuzzle.txt'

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
  const answer = computeNaive2(forest)
  console.log({ forest, answer })
}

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
function parseInput(lines: string[]): number[][] {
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
 * - Worst-case:
 *   1. Suppose a medium-density map (roughly 50% or more of all slots
 *      are filled in with #.)
 *   2. For every candidate edge we check 2 points, O(1).
 *   3. We check candidate edges O(n^2 / 2) => O(n^2) times in a single row.
 *   4. We repeat this until we've done O(n - k) = O(n) rows.
 *   5. So this complexity in the WORST CASE is also about O(n^3).
 *
 * - However, this is clearly multiple times more efficient than
 *   computeNaive1, because a quick glance at the puzzle imput shows that there
 *   is no way the map is nearly that dense. Importantly, the claim for 3), that
 *   we'd be checking O(n^2 / 2) worth of edges for each row, is the most overblown;
 *   we'll likely be checking no more than O(k^2 / 2) where k is between 15 and 25
 *   per row. This would put us at O(n * k^2) where k is trees per row.
 *  **This program should be fast.**
 *
 * @returns The number of unique 'squares' of 4 trees from the map.
 */
function computeNaive2(forest: number[][]): number {
  const height = forest.length
  if (height === 0) {
    return 0
  }

  /**
   * All top edges we have seen before.
   *
   * Our algorithm should not pass over an edge as a top edge more than once,
   * so we COULD just keep count instead of this.
   * But we don't know what day3-2 will hold,
   * so we'll be slightly more expensive and keep track of top edges.
   * We'll use it as proof of our due diligence when we invoice the Elves later!
   */
  type TopEdge = [x: number, y1: number, y2: number]
  /** JSON-stringified TopEdge. */
  const seenTopEdges = new Set<string>()
  const candidateTopEdges: TopEdge[] = []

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

// A special note on computeNaive2:
// If we KNOW the forest is sparse, we can do an optimization trick here:
// first, do a pass into a map { x: [y1, y2... yk] } that stores the coordinates
// of every actual tree.
// However, if the forest is dense, this is generally a waste of space AND
// time compared to the traditional algo referenced in the fn-level doc-comment.

/**
 * Algorithm:
 * - Pick a square size (minimum 2:
 * ##
 * ##.)
 * - Brute force check for this square everywhere.
 * - Repeat with 3, 4, ... n, where n is the width of the map itself.
 *
 * Complexity:
 * - For a single pass of checking all A(n, size=2): O(n^2), where n is width of map.
 * - For checking all squares: O(n^3).
 */
function computeNaive1(): void {
  throw new Error('unimplemented')
}

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
