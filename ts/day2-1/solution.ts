import { fileURLToPath } from 'url'
import { open } from 'node:fs/promises'
import assert from 'node:assert/strict'

const DEFAULT_INPUT_FILENAME = 'ts/day2-1/puzzleInput.txt'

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

  const answer = computeAnswer(input)
  console.log({ input, answer })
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

function computeAnswer(input: string): number {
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

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
