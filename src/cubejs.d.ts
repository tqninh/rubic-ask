declare module 'cubejs' {
  export default class Cube {
    constructor(state?: Cube | object)
    move(algorithm: string): Cube
    randomize(): Cube
    asString(): string
    toJSON(): object
    solve(maxDepth?: number): string
    static fromString(str: string): Cube
    static random(): Cube
    static initSolver(): void
    static inverse(algorithm: string): string
    static asyncInit(workerPath: string, callback: () => void): void
    static asyncSolve(cube: Cube, callback: (algorithm: string) => void): void
  }
}
