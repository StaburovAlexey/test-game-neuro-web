<script setup lang="ts">
import backgroundImage from '../assets/background.png'
import GameFrame from './components/game/GameFrame.vue'
import LevelSelect from './components/game/LevelSelect.vue'
import QuizCard from './components/game/QuizCard.vue'
import ResultPanel from './components/game/ResultPanel.vue'
import { useGame } from './composables/useGame'

const game = useGame()
</script>

<template>
  <main class="app" :style="{ backgroundImage: `url(${backgroundImage})` }">
    <GameFrame>
      <LevelSelect
        v-if="game.screen.value === 'levels'"
        :tiles="game.levelTiles"
        :board-rows="game.boardRows"
        :base-tile-asset="game.baseTileAsset"
        :select-tile-asset="game.selectTileAsset"
        :player-tile-id="game.playerTileId.value"
        :previous-player-tile-id="game.previousPlayerTileId.value"
        :player-asset="game.playerAsset"
        :available-move-ids="game.availableMoveIds.value"
        :is-story-running="game.isStoryRunning.value"
        :should-animate-map="game.shouldAnimateMap.value"
        @start="game.startQuiz"
        @select-tile="game.movePlayer"
      />

      <QuizCard
        v-else-if="game.screen.value === 'quiz'"
        :key="game.storyStepIndex.value"
        :question="game.currentQuestion.value"
        :question-number="game.questionNumber.value"
        :total-questions="game.totalQuestions.value"
        :selected-answer="game.selectedAnswer.value"
        :timer-progress="game.timerProgress.value"
        :timer-label="game.timerLabel.value"
        :is-timer-danger="game.isTimerDanger.value"
        @select-answer="game.selectAnswer"
        @next="game.nextQuestion"
      />

      <ResultPanel
        v-else
        :score="game.score.value"
        :total-questions="game.totalQuestions.value"
        @restart="game.resetGame"
      />
    </GameFrame>
  </main>
</template>

<style scoped>
.app {
  width: 100%;
  height: 100svh;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: #ffffff;
  background-color: #063a3b;
  background-position: center;
  background-size: cover;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.app::before {
  position: fixed;
  inset: 0;
  content: "";
  background: rgba(3, 12, 19, 0.12);
  pointer-events: none;
}
</style>
