import { fileURLToPath } from 'url'
import { open } from 'node:fs/promises'
import assert from 'node:assert/strict'

const DEFAULT_INPUT_FILENAME = 'ts/day2-2/puzzleInput.txt'

async function main() {
  const args = process.argv.slice(2)
  console.log(args)

  const inputFilename = args[0] ?? DEFAULT_INPUT_FILENAME
  console.log(inputFilename)

  /** Open the file and read the lines. */
  const file = await open(inputFilename)
  const fileContents = []
  try {
    for await (const line of file.readLines()) {
      fileContents.push(line)
    }
  } finally {
    await file.close()
  }
  assert(
    fileContents.length === 1,
    `Expected fileContents length of 1, got ${fileContents.length}`,
  )

  const input = fileContents[0]

  const defaultPathLength = computeTravelDistance(input)
  const longestPath = getLongestPath(input)
  const longestPathLength = computeTravelDistance(longestPath)
  console.log({ input, defaultPathLength, longestPath, longestPathLength })
}

/**
 * We're going to use the ambiguously evil type Record<string, number> for
 * a const and this is OK because the program is so cheap and low in complexity.
 * Importantly, this map is exhaustive on all valid input keys.
 */
const LETTER_TO_POSITION_IDX: Record<string, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
}

/**
 * @returns The travel distance for the given input 'roygbv' path, if the
 * path is followed faithfully by the bot.
 */
function computeTravelDistance(input: string): number {
  let odometer = 0
  let position = 'r'
  let idx = 0
  while (idx < input.length) {
    const targetLetter = input[idx]
    let walkLength: number
    if (targetLetter === position) {
      walkLength = 6
    } else if (LETTER_TO_POSITION_IDX[targetLetter] > LETTER_TO_POSITION_IDX[position]) {
      walkLength = LETTER_TO_POSITION_IDX[targetLetter] - LETTER_TO_POSITION_IDX[position]
    } else {
      walkLength =
        6 + LETTER_TO_POSITION_IDX[targetLetter] - LETTER_TO_POSITION_IDX[position]
    }
    odometer += walkLength
    position = targetLetter
    console.log({ walkLength, idx, targetLetter })
    idx++
  }
  return odometer
}

type ColorCounts = { r: number; o: number; y: number; g: number; b: number; v: number }

function tallyKeys(input: string): ColorCounts {
  const map: ColorCounts = { r: 0, o: 0, y: 0, g: 0, b: 0, v: 0 }
  let idx = 0
  while (idx < input.length) {
    const curr = input[idx]
    if (!isNaN(map[curr as keyof ColorCounts])) {
      map[curr as keyof ColorCounts]++
    }
    idx++
  }
  return map
}

/**
 * For a given shuffled robot path (roygbv-style),
 * return the path whose letters
 * are rearranged such that the robot always takes the longest path.
 */
function getLongestPath(input: string): string {
  /*
  The algorithm is essentially:
  rrrr....vvv....bbb...ggg....yyy....ooo... .
  We like rrr first because it lets us start at the red waypoint which is
  leftmost on the band, and then immediately start jumping 6.
  */
  const keyCounts = tallyKeys(input)

  const LETTER_ORDER = 'rvbgyo'
  let orderIdx = 0
  const outputArr = []
  while (orderIdx < LETTER_ORDER.length) {
    const currLetter = LETTER_ORDER[orderIdx]
    for (let i = 0; i < keyCounts[currLetter as keyof ColorCounts]; i++) {
      outputArr.push(currLetter)
    }
    orderIdx++
  }
  return outputArr.join('')
}

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
