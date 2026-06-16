export type GameScreen = 'levels' | 'quiz' | 'result'
export type TerrainType =
  | 'meadow'
  | 'fields'
  | 'mountains'
  | 'forest'
  | 'wasteland'
  | 'pineForest'
  | 'rocks'
  | 'pastures'
  | 'desert'

export interface LevelTile {
  id: number
  topAsset: string
  label: string
  terrain: TerrainType
  neighbors: number[]
}

export type BoardRow = readonly number[]

export interface QuizQuestion {
  id: number
  title: string
  image: string
  options: string[]
  correctAnswer: string
}
