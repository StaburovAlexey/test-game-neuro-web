import { computed, onUnmounted, readonly, shallowRef } from 'vue'
import desertImage from '../../assets/desert.png'
import meadowImage from '../../assets/meadow.png'
import pasturesImage from '../../assets/pastures.png'
import playerImage from '../../assets/player.png'
import gexSelectImage from '../../assets/gex-select.png'
import gexDefaultImage from '../../assets/gexDefault.png'
import gexOneImage from '../../assets/gex-1.png'
import gexTwoImage from '../../assets/gex-2.png'
import gexThreeImage from '../../assets/gex-3.png'
import gexFourImage from '../../assets/gex-4.png'
import gexFiveImage from '../../assets/gex-5.png'
import gexSixImage from '../../assets/gex-6.png'
import gexSevenImage from '../../assets/gex-7.png'
import gexEightImage from '../../assets/gex-8.png'
import type { BoardRow, GameScreen, LevelTile, QuizQuestion, TerrainType } from '../types/game'

const QUESTION_DURATION_SECONDS = 11
const MAP_PAUSE_AFTER_MOVE_MS = 2300

const levelTiles: LevelTile[] = [
  { id: 0, topAsset: gexOneImage, label: 'Старт', terrain: 'meadow', neighbors: [1] },
  { id: 1, topAsset: gexSevenImage, label: 'Песок', terrain: 'desert', neighbors: [0, 2, 5] },
  { id: 2, topAsset: gexFiveImage, label: 'Земля', terrain: 'wasteland', neighbors: [1, 3, 5, 6] },
  { id: 3, topAsset: gexSixImage, label: 'Камни', terrain: 'rocks', neighbors: [2, 6, 7] },
  { id: 4, topAsset: gexTwoImage, label: 'Поля', terrain: 'fields', neighbors: [5, 8] },
  { id: 5, topAsset: gexThreeImage, label: 'Горы', terrain: 'mountains', neighbors: [1, 2, 4, 6, 8, 9] },
  { id: 6, topAsset: gexEightImage, label: 'Дюны', terrain: 'desert', neighbors: [2, 3, 5, 7, 9, 10] },
  { id: 7, topAsset: gexOneImage, label: 'Луг', terrain: 'meadow', neighbors: [3, 6, 10] },
  { id: 8, topAsset: gexOneImage, label: 'Луг', terrain: 'meadow', neighbors: [4, 5, 11, 12] },
  { id: 9, topAsset: gexTwoImage, label: 'Поля', terrain: 'fields', neighbors: [5, 6, 12, 13] },
  { id: 10, topAsset: gexSevenImage, label: 'Песок', terrain: 'desert', neighbors: [6, 7, 13, 14] },
  { id: 11, topAsset: gexFourImage, label: 'Лес', terrain: 'forest', neighbors: [8, 12, 15] },
  { id: 12, topAsset: gexFiveImage, label: 'Земля', terrain: 'wasteland', neighbors: [8, 9, 11, 13, 15, 16] },
  { id: 13, topAsset: gexFourImage, label: 'Лес', terrain: 'forest', neighbors: [9, 10, 12, 14, 16, 17] },
  { id: 14, topAsset: gexSixImage, label: 'Камни', terrain: 'rocks', neighbors: [10, 13, 17] },
  { id: 15, topAsset: gexOneImage, label: 'Луг', terrain: 'meadow', neighbors: [11, 12, 16] },
  { id: 16, topAsset: gexTwoImage, label: 'Поля', terrain: 'fields', neighbors: [12, 13, 15, 17] },
  { id: 17, topAsset: gexThreeImage, label: 'Горы', terrain: 'mountains', neighbors: [13, 14, 16] },
]

const boardRows: BoardRow[] = [
  [15, 16, 17],
  [11, 12, 13, 14],
  [8, 9, 10],
  [4, 5, 6, 7],
  [1, 2, 3],
  [0],
]

const storyPath = [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 14, 13, 12, 11, 15, 16, 17]

const terrainImages: Record<TerrainType, string> = {
  meadow: meadowImage,
  fields: pasturesImage,
  mountains: meadowImage,
  forest: meadowImage,
  wasteland: desertImage,
  pineForest: meadowImage,
  rocks: desertImage,
  pastures: pasturesImage,
  desert: desertImage,
}

const questionsByTerrain: Record<TerrainType, QuizQuestion[]> = {
  meadow: [
    {
      id: 1,
      title: 'Какое животное чаще всего обитает на лугах и пастбищах?',
      image: meadowImage,
      options: ['Корова', 'Пингвин', 'Верблюд'],
      correctAnswer: 'Корова',
    },
    {
      id: 2,
      title: 'Что обычно растет на лугу?',
      image: meadowImage,
      options: ['Трава', 'Коралл', 'Лед'],
      correctAnswer: 'Трава',
    },
    {
      id: 3,
      title: 'Какой цвет чаще всего у здорового луга?',
      image: meadowImage,
      options: ['Зеленый', 'Черный', 'Фиолетовый'],
      correctAnswer: 'Зеленый',
    },
  ],
  fields: [
    {
      id: 1,
      title: 'Что лучше всего растет на плодородной земле?',
      image: pasturesImage,
      options: ['Мох тундры', 'Пшеница', 'Кактус'],
      correctAnswer: 'Пшеница',
    },
    {
      id: 2,
      title: 'Что нужно полю для хорошего урожая?',
      image: pasturesImage,
      options: ['Влага', 'Соль', 'Снег круглый год'],
      correctAnswer: 'Влага',
    },
    {
      id: 3,
      title: 'Кто чаще всего работает в поле?',
      image: pasturesImage,
      options: ['Фермер', 'Водолаз', 'Пилот'],
      correctAnswer: 'Фермер',
    },
  ],
  mountains: [
    {
      id: 1,
      title: 'Что чаще всего встречается в горах?',
      image: meadowImage,
      options: ['Скалы', 'Пальмы', 'Камыши'],
      correctAnswer: 'Скалы',
    },
    {
      id: 2,
      title: 'Какая обувь лучше подходит для гор?',
      image: meadowImage,
      options: ['Ботинки', 'Ласты', 'Коньки'],
      correctAnswer: 'Ботинки',
    },
    {
      id: 3,
      title: 'Что помогает подниматься по крутой тропе?',
      image: meadowImage,
      options: ['Трость', 'Зонт', 'Ведро'],
      correctAnswer: 'Трость',
    },
  ],
  forest: [
    {
      id: 1,
      title: 'Что является главным растением леса?',
      image: meadowImage,
      options: ['Дерево', 'Кактус', 'Водоросль'],
      correctAnswer: 'Дерево',
    },
    {
      id: 2,
      title: 'Что можно услышать в лесу?',
      image: meadowImage,
      options: ['Пение птиц', 'Шум метро', 'Сирену корабля'],
      correctAnswer: 'Пение птиц',
    },
    {
      id: 3,
      title: 'Что часто растет под деревьями?',
      image: meadowImage,
      options: ['Грибы', 'Кораллы', 'Ракушки'],
      correctAnswer: 'Грибы',
    },
  ],
  wasteland: [
    {
      id: 1,
      title: 'Чего обычно мало в пустоши?',
      image: desertImage,
      options: ['Растений', 'Камней', 'Пыли'],
      correctAnswer: 'Растений',
    },
    {
      id: 2,
      title: 'Какая поверхность часто бывает в пустоши?',
      image: desertImage,
      options: ['Сухая земля', 'Лед', 'Болото'],
      correctAnswer: 'Сухая земля',
    },
    {
      id: 3,
      title: 'Что важнее взять в путь по пустоши?',
      image: desertImage,
      options: ['Воду', 'Санки', 'Аквариум'],
      correctAnswer: 'Воду',
    },
  ],
  pineForest: [
    {
      id: 1,
      title: 'Какое дерево чаще всего растет в хвойном лесу?',
      image: meadowImage,
      options: ['Сосна', 'Пальма', 'Баобаб'],
      correctAnswer: 'Сосна',
    },
    {
      id: 2,
      title: 'Что можно найти на хвойной ветке?',
      image: meadowImage,
      options: ['Иголки', 'Яблоки', 'Колосья'],
      correctAnswer: 'Иголки',
    },
    {
      id: 3,
      title: 'Какой запах часто бывает в хвойном лесу?',
      image: meadowImage,
      options: ['Смола', 'Бензин', 'Море'],
      correctAnswer: 'Смола',
    },
  ],
  rocks: [
    {
      id: 1,
      title: 'Что лежит на каменистой земле?',
      image: desertImage,
      options: ['Камни', 'Сено', 'Снег'],
      correctAnswer: 'Камни',
    },
    {
      id: 2,
      title: 'Какая поверхность у камней?',
      image: desertImage,
      options: ['Твердая', 'Пушистая', 'Жидкая'],
      correctAnswer: 'Твердая',
    },
    {
      id: 3,
      title: 'Что лучше надеть на каменистую тропу?',
      image: desertImage,
      options: ['Прочную обувь', 'Тапочки', 'Ласты'],
      correctAnswer: 'Прочную обувь',
    },
  ],
  pastures: [
    {
      id: 1,
      title: 'Кто чаще всего пасется на пастбище?',
      image: pasturesImage,
      options: ['Корова', 'Дельфин', 'Попугай'],
      correctAnswer: 'Корова',
    },
    {
      id: 2,
      title: 'Что едят животные на пастбище?',
      image: pasturesImage,
      options: ['Траву', 'Камни', 'Песок'],
      correctAnswer: 'Траву',
    },
    {
      id: 3,
      title: 'Для чего используют пастбище?',
      image: pasturesImage,
      options: ['Для выпаса', 'Для плавания', 'Для добычи льда'],
      correctAnswer: 'Для выпаса',
    },
  ],
  desert: [
    {
      id: 1,
      title: 'Что важнее всего для выживания в пустыне?',
      image: desertImage,
      options: ['Вода', 'Теплая куртка', 'Лыжи'],
      correctAnswer: 'Вода',
    },
    {
      id: 2,
      title: 'Какое растение лучше переносит засуху?',
      image: desertImage,
      options: ['Кактус', 'Кувшинка', 'Ель'],
      correctAnswer: 'Кактус',
    },
    {
      id: 3,
      title: 'Что часто встречается в пустыне?',
      image: desertImage,
      options: ['Песок', 'Ледник', 'Болото'],
      correctAnswer: 'Песок',
    },
  ],
}

export function useGame() {
  const screen = shallowRef<GameScreen>('levels')
  const storyStepIndex = shallowRef(0)
  const previousPlayerTileId = shallowRef(storyPath[0])
  const availableMoveIds = shallowRef<number[]>([])
  const selectedAnswer = shallowRef<string | null>(null)
  const score = shallowRef(0)
  const isStoryRunning = shallowRef(false)
  const remainingSeconds = shallowRef(QUESTION_DURATION_SECONDS)
  const questionTimerId = shallowRef<ReturnType<typeof window.setInterval> | null>(null)
  const mapPauseTimerId = shallowRef<ReturnType<typeof window.setTimeout> | null>(null)

  const playerTileId = computed(() => storyPath[storyStepIndex.value] ?? storyPath[0])
  const currentTile = computed(() => {
    return levelTiles.find((tile) => tile.id === playerTileId.value) ?? levelTiles[0]
  })
  const currentQuestions = computed(() => questionsByTerrain[currentTile.value.terrain])
  const currentQuestion = computed(() => {
    return currentQuestions.value[storyStepIndex.value % currentQuestions.value.length]
  })
  const questionNumber = computed(() => storyStepIndex.value + 1)
  const totalQuestions = computed(() => storyPath.length)
  const isAnswerSelected = computed(() => selectedAnswer.value !== null)
  const isLastQuestion = computed(() => storyStepIndex.value === storyPath.length - 1)
  const timerProgress = computed(() => `${(remainingSeconds.value / QUESTION_DURATION_SECONDS) * 100}%`)
  const timerLabel = computed(() => `0:${remainingSeconds.value.toString().padStart(2, '0')}`)
  const isTimerDanger = computed(() => remainingSeconds.value <= 3)
  const canMove = computed(() => availableMoveIds.value.length > 0)

  function clearQuestionTimer() {
    if (!questionTimerId.value) {
      return
    }

    window.clearInterval(questionTimerId.value)
    questionTimerId.value = null
  }

  function clearMapPauseTimer() {
    if (!mapPauseTimerId.value) {
      return
    }

    window.clearTimeout(mapPauseTimerId.value)
    mapPauseTimerId.value = null
  }

  function showCurrentQuestion() {
    screen.value = 'quiz'
    selectedAnswer.value = null
    startQuestionTimer()
  }

  function completeQuestion() {
    if (isLastQuestion.value) {
      screen.value = 'result'
      isStoryRunning.value = false
      clearQuestionTimer()
      return
    }

    previousPlayerTileId.value = playerTileId.value
    storyStepIndex.value += 1
    selectedAnswer.value = null
    clearQuestionTimer()
    screen.value = 'levels'
    mapPauseTimerId.value = window.setTimeout(() => {
      showCurrentQuestion()
    }, MAP_PAUSE_AFTER_MOVE_MS)
  }

  function handleTimeExpired() {
    clearQuestionTimer()
    selectedAnswer.value = null
    completeQuestion()
  }

  function startQuestionTimer() {
    clearQuestionTimer()
    remainingSeconds.value = QUESTION_DURATION_SECONDS

    questionTimerId.value = window.setInterval(() => {
      remainingSeconds.value = Math.max(remainingSeconds.value - 1, 0)

      if (remainingSeconds.value === 0) {
        handleTimeExpired()
      }
    }, 1000)
  }

  function startQuiz() {
    clearMapPauseTimer()
    screen.value = 'quiz'
    isStoryRunning.value = true
    availableMoveIds.value = []
    storyStepIndex.value = 0
    previousPlayerTileId.value = storyPath[0]
    selectedAnswer.value = null
    score.value = 0
    startQuestionTimer()
  }

  function selectAnswer(answer: string) {
    if (selectedAnswer.value !== null) {
      return
    }

    clearQuestionTimer()
    selectedAnswer.value = answer
    if (answer === currentQuestion.value.correctAnswer) {
      score.value += 1
    }
  }

  function nextQuestion() {
    if (!selectedAnswer.value) {
      return
    }

    completeQuestion()
  }

  function resetGame() {
    clearQuestionTimer()
    clearMapPauseTimer()
    screen.value = 'levels'
    isStoryRunning.value = false
    storyStepIndex.value = 0
    previousPlayerTileId.value = storyPath[0]
    availableMoveIds.value = []
    selectedAnswer.value = null
    score.value = 0
    remainingSeconds.value = QUESTION_DURATION_SECONDS
  }

  function movePlayer(tileId: number) {
    clearMapPauseTimer()
    const nextStepIndex = storyPath.indexOf(tileId)
    if (nextStepIndex === -1) {
      return
    }

    previousPlayerTileId.value = playerTileId.value
    storyStepIndex.value = nextStepIndex
    availableMoveIds.value = []
    selectedAnswer.value = null
    score.value = 0
    isStoryRunning.value = false
    remainingSeconds.value = QUESTION_DURATION_SECONDS
  }

  onUnmounted(() => {
    clearQuestionTimer()
    clearMapPauseTimer()
  })

  return {
    screen: readonly(screen),
    levelTiles,
    boardRows,
    baseTileAsset: gexDefaultImage,
    selectTileAsset: gexSelectImage,
    playerAsset: playerImage,
    playerTileId: readonly(playerTileId),
    previousPlayerTileId: readonly(previousPlayerTileId),
    storyStepIndex: readonly(storyStepIndex),
    storyPath,
    availableMoveIds: readonly(availableMoveIds),
    currentTile,
    currentTerrainImage: computed(() => terrainImages[currentTile.value.terrain]),
    currentQuestions,
    currentQuestion,
    questionNumber,
    totalQuestions,
    selectedAnswer: readonly(selectedAnswer),
    score: readonly(score),
    isStoryRunning: readonly(isStoryRunning),
    shouldAnimateMap: computed(() => !isStoryRunning.value && storyStepIndex.value === 0),
    isAnswerSelected,
    isLastQuestion,
    canMove,
    timerProgress,
    timerLabel,
    isTimerDanger,
    remainingSeconds: readonly(remainingSeconds),
    startQuiz,
    selectAnswer,
    nextQuestion,
    resetGame,
    movePlayer,
  }
}
