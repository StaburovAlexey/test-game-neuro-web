<script setup lang="ts">
import { computed } from 'vue'
import HexBoard from './HexBoard.vue'
import type { BoardRow, LevelTile } from '../../types/game'

const props = defineProps<{
  tiles: readonly LevelTile[]
  boardRows: readonly BoardRow[]
  baseTileAsset: string
  selectTileAsset: string
  playerTileId: number
  previousPlayerTileId: number
  playerAsset: string
  availableMoveIds: readonly number[]
  isStoryRunning: boolean
  shouldAnimateMap: boolean
}>()

const emit = defineEmits<{
  start: []
  selectTile: [tileId: number]
}>()

const canStartQuiz = computed(() => props.availableMoveIds.length === 0 && !props.isStoryRunning)
</script>

<template>
  <section class="level-select" aria-labelledby="level-select-title">
    <h1 id="level-select-title" class="level-select__title">
      Тыкни по гексу,<br />
      чтобы выбрать уровень
    </h1>

    <HexBoard
      :tiles="tiles"
      :board-rows="boardRows"
      :base-tile-asset="baseTileAsset"
      :select-tile-asset="selectTileAsset"
      :player-tile-id="playerTileId"
      :previous-player-tile-id="previousPlayerTileId"
      :player-asset="playerAsset"
      :available-move-ids="availableMoveIds"
      :should-animate-map="shouldAnimateMap"
      @select-tile="emit('selectTile', $event)"
    />

    <button
      class="level-select__start"
      type="button"
      :disabled="!canStartQuiz"
      @click="emit('start')"
    >
      Играть
    </button>
  </section>
</template>

<style scoped>
.level-select {
  flex: 1 1 auto;
  display: grid;
  grid-template-rows: auto 1fr auto;
  align-items: center;
  gap: 20px;
  padding: 54px 0 46px;
}

.level-select__title {
  margin: 0;
  text-align: center;
  font-size: clamp(26px, 8vw, 36px);
  line-height: 1.04;
  letter-spacing: 0;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.32);
}

.level-select__start {
  width: min(100%, 280px);
  min-height: 72px;
  justify-self: center;
  border: 5px solid #ffffff;
  border-radius: 20px;
  color: #ffffff;
  background: #188328;
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.22);
  font: inherit;
  font-size: 28px;
  font-weight: 800;
}

.level-select__start:disabled {
  opacity: 0.62;
}
</style>
