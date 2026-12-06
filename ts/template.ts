import { fileURLToPath } from 'url'
import { open } from 'node:fs/promises'

const DEFAULT_INPUT_FILENAME = 'ts/dayX-1/puzzleInput.txt'

async function main() {
  const args = process.argv.slice(2)
  console.log(args)

  const inputFilename = args[0] ?? DEFAULT_INPUT_FILENAME
  console.log(inputFilename)

  /** Open the file and read the lines. */
  const file = await open(inputFilename)
  try {
    for await (const line of file.readLines()) {
      console.log(line)
    }
  } finally {
    await file.close()
  }

  const answer = computeAnswer()
  console.log({ answer })
}

function computeAnswer(): void {
  throw new Error('unimplemented')
}

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
