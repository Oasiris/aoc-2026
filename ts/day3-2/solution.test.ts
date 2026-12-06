import { describe, it, expect } from 'vitest'
import { parseInput, checkHasTree, computePart2 } from './solution.ts'

describe('checkHasTree', () => {
  it('simple test 1', () => {
    const forest = [
      [0, 0, 0],
      [0, 0, 1],
      [1, 0, 0],
    ]

    // Simple checks
    expect(checkHasTree(forest, [0, 0])).toBe(false)
    expect(checkHasTree(forest, [2, 2])).toBe(false)
    expect(checkHasTree(forest, [1, 2])).toBe(true)
    expect(checkHasTree(forest, [2, 1])).toBe(false)
    expect(checkHasTree(forest, [2, 0])).toBe(true)
    expect(checkHasTree(forest, [0, 2])).toBe(false)
    // Out of bounds: fails without throwing
    expect(checkHasTree(forest, [3, 2])).toBe(false)
    expect(checkHasTree(forest, [2, 3])).toBe(false)
    expect(checkHasTree(forest, [-1, 0])).toBe(false)
    expect(checkHasTree(forest, [0, -1])).toBe(false)
  })
})

const parseMultiStringInput = (multiLineString: string): number[][] =>
  parseInput(multiLineString.split('\n'))

describe('solution tests', () => {
  const examples: [example: string, expected: number][] = []
  examples.push([
    `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
    6,
  ])
  examples.push([
    `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
    6,
  ])
  examples.push([
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    5,
  ])
  examples.push([
    `#######
#######
#######
#######
#######
#######
#######`,
    196,
  ])

  for (let i = 0; i < examples.length; i++) {
    it(`example ${i}`, () => {
      const [input, expected] = examples[i]
      const forest = parseMultiStringInput(input)
      console.log(forest)
      // expect(true).toBe(true)
      expect(computePart2(forest)).toEqual(expected)
    })
  }
})
