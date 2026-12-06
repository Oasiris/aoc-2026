import { fileURLToPath } from 'url'
import { open } from 'node:fs/promises'

const DEFAULT_INPUT_FILENAME = 'ts/dayX-1/inputPuzzle.txt'

export function computeAnswer(): void {
  throw new Error('unimplemented')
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

// Equivalent to if __name__ == '__main__':
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
