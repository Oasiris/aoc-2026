import { fileURLToPath } from 'url'
import { open, type FileHandle } from 'node:fs/promises'

/*
IO
*/

const DEFAULT_INPUT_FILENAME = 'ts/day1-1/in/my-input.txt'

async function main() {
  const args = process.argv.slice(2)
  console.log(args)

  const inputFilename = args[0] ?? DEFAULT_INPUT_FILENAME
  console.log(inputFilename)

  /** Open the file and tally the frequency of each given number. */
  let numCounts: { [n: string]: number } = {}

  const file = await open(inputFilename)
  try {
    for await (const line of file.readLines()) {
      if (!numCounts[line]) {
        numCounts[line] = 1
      } else {
        numCounts[line]++
      }
    }
  } finally {
    await file.close()
  }

  const keysSortedByMostNumerous = getHighestCountKeys(numCounts)
  const mostFrequentThreeKeys = keysSortedByMostNumerous
    .slice(0, 3)
    .map(([key, _count]) => parseInt(key))
  const answer = mostFrequentThreeKeys.reduce((acc, curr) => acc * curr, 1)

  console.log({ mostFrequentThreeKeys, answer })
}

/**
 * * Taking a list of { key: count }, return a list of [key, count][] sorted from highest to lowest.
 */
function getHighestCountKeys(numCounts: { [k: string]: number }): [string, number][] {
  const entries = Object.entries(numCounts)
  entries.sort((a, b) => b[1] - a[1])
  return entries
}

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Hello world')
  main()
}
