<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import HexTile from './HexTile.vue'
import type { BoardRow, LevelTile } from '../../types/game'

type PlayerPosition = {
  left: number
  top: number
  isReady: boolean
  isAnimated: boolean
}

const PLAYER_MOVE_DELAY_MS = 360
const HEX_REVEAL_DURATION_MS = 460
const HEX_REVEAL_STAGGER_MS = 45
const PLAYER_REVEAL_DELAY_MS = 120

const props = defineProps<{
  tiles: readonly LevelTile[]
  boardRows: readonly BoardRow[]
  baseTileAsset: string
  selectTileAsset: string
  playerTileId: number
  previousPlayerTileId: number
  playerAsset: string
  availableMoveIds: readonly number[]
  shouldAnimateMap: boolean
}>()

const emit = defineEmits<{
  selectTile: [tileId: number]
}>()

const boardRef = useTemplateRef<HTMLElement>('board')
const playerPosition = shallowRef<PlayerPosition>({
  left: 0,
  top: 0,
  isReady: false,
  isAnimated: false,
})

let animationFrameId: number | null = null
let playerTimerId: ReturnType<typeof window.setTimeout> | null = null

const availableMoveSet = computed(() => new Set(props.availableMoveIds))
const tileById = computed(() => new Map(props.tiles.map((tile) => [tile.id, tile])))
const rows = computed(() => {
  let revealIndex = 0

  return props.boardRows.map((row) => {
    return row
      .map((tileId) => tileById.value.get(tileId))
      .filter((tile): tile is LevelTile => tile !== undefined)
      .map((tile) => ({
        tile,
        revealIndex: revealIndex++,
    }))
  })
})
const tileCount = computed(() => rows.value.reduce((count, row) => count + row.length, 0))
const playerInitialRevealDelay = computed(() => {
  const lastTileRevealDelay = Math.max(tileCount.value - 1, 0) * HEX_REVEAL_STAGGER_MS

  return lastTileRevealDelay + HEX_REVEAL_DURATION_MS + PLAYER_REVEAL_DELAY_MS
})

function getRowClassName(row: readonly { tile: LevelTile; revealIndex: number }[]) {
  return {
    'hex-board__row--single-start': row.length === 1,
  }
}

const playerClasses = computed(() => ({
  'hex-board__player--ready': playerPosition.value.isReady,
  'hex-board__player--animated': playerPosition.value.isAnimated,
  'hex-board__player--revealing': props.shouldAnimateMap,
}))

const playerStyle = computed(() => ({
  left: `${playerPosition.value.left}px`,
  top: `${playerPosition.value.top}px`,
}))

function getTilePlayerPosition(tileId: number) {
  const boardElement = boardRef.value

  if (!boardElement) {
    return null
  }

  const tileElement = boardElement.querySelector<HTMLElement>(`.hex-tile[data-tile-id="${tileId}"]`)

  if (!tileElement) {
    return null
  }

  const tileOffset = getElementOffsetWithinBoard(tileElement, boardElement)

  return {
    left: tileOffset.left + tileElement.offsetWidth / 2,
    top: tileOffset.top + tileElement.offsetHeight / 2,
  }
}

function getElementOffsetWithinBoard(element: HTMLElement, boardElement: HTMLElement) {
  let left = 0
  let top = 0
  let currentElement: HTMLElement | null = element

  while (currentElement && currentElement !== boardElement) {
    left += currentElement.offsetLeft
    top += currentElement.offsetTop
    currentElement = currentElement.offsetParent as HTMLElement | null
  }

  if (currentElement === boardElement) {
    return { left, top }
  }

  const boardRect = boardElement.getBoundingClientRect()
  const elementRect = element.getBoundingClientRect()

  return {
    left: elementRect.left - boardRect.left,
    top: elementRect.top - boardRect.top,
  }
}

function cancelScheduledAnimation() {
  if (animationFrameId === null) {
    return
  }

  window.cancelAnimationFrame(animationFrameId)
  animationFrameId = null
}

function clearPlayerTimer() {
  if (playerTimerId === null) {
    return
  }

  window.clearTimeout(playerTimerId)
  playerTimerId = null
}

function cancelScheduledPlayerUpdates() {
  cancelScheduledAnimation()
  clearPlayerTimer()
}

function setPlayerPosition(
  position: { left: number; top: number },
  isAnimated: boolean,
  isReady = true,
) {
  playerPosition.value = {
    ...position,
    isReady,
    isAnimated,
  }
}

async function updatePlayerPosition(shouldAnimateMove: boolean) {
  cancelScheduledPlayerUpdates()
  await nextTick()

  const currentPosition = getTilePlayerPosition(props.playerTileId)

  if (!currentPosition) {
    return
  }

  const previousPosition = getTilePlayerPosition(props.previousPlayerTileId)

  if (shouldAnimateMove && previousPosition) {
    setPlayerPosition(previousPosition, false)
    playerTimerId = window.setTimeout(() => {
      playerTimerId = null
      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = window.requestAnimationFrame(() => {
          setPlayerPosition(currentPosition, true)
          animationFrameId = null
        })
      })
    }, PLAYER_MOVE_DELAY_MS)
    return
  }

  if (props.shouldAnimateMap) {
    setPlayerPosition(currentPosition, false, false)
    playerTimerId = window.setTimeout(() => {
      playerTimerId = null
      setPlayerPosition(currentPosition, false)
    }, playerInitialRevealDelay.value)
    return
  }

  setPlayerPosition(currentPosition, false)
}

function syncPlayerPositionWithoutAnimation() {
  void updatePlayerPosition(false)
}

watch(
  () => [props.playerTileId, props.previousPlayerTileId, props.shouldAnimateMap] as const,
  () => {
    const shouldAnimateMove =
      props.previousPlayerTileId !== props.playerTileId && !props.shouldAnimateMap

    void updatePlayerPosition(shouldAnimateMove)
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('resize', syncPlayerPositionWithoutAnimation)
})

onUnmounted(() => {
  cancelScheduledPlayerUpdates()
  window.removeEventListener('resize', syncPlayerPositionWithoutAnimation)
})
</script>

<template>
  <div ref="board" class="hex-board" aria-label="Выбор уровня">
    <div
      v-for="(row, rowIndex) in rows"
      :key="rowIndex"
      class="hex-board__row"
      :class="getRowClassName(row)"
    >
      <span
        v-if="row.length === 1"
        class="hex-board__slot"
        aria-hidden="true"
      ></span>
      <HexTile
        v-for="rowItem in row"
        :key="rowItem.tile.id"
        :tile="rowItem.tile"
        :reveal-index="rowItem.revealIndex"
        :base-tile-asset="baseTileAsset"
        :select-tile-asset="selectTileAsset"
        :data-tile-id="rowItem.tile.id"
        :has-player="rowItem.tile.id === playerTileId"
        :is-available="availableMoveSet.has(rowItem.tile.id)"
        :should-animate="shouldAnimateMap"
        @select="emit('selectTile', $event)"
      />
    </div>

    <img
      class="hex-board__player"
      :class="playerClasses"
      :style="playerStyle"
      :src="playerAsset"
      alt="Игрок"
    />
  </div>
</template>

<style scoped>
.hex-board {
  --hex-width: clamp(66px, 21vw, 104px);
  --hex-x-gap: clamp(-14px, 0vw, 0px);
  --hex-y-overlap: clamp(14px, 4vw, 19px);
  --hex-x-step: calc(var(--hex-width) + var(--hex-x-gap));
  --hex-max-row-width: calc(var(--hex-width) * 4 + var(--hex-x-gap) * 3);

  position: relative;
  width: min(100%, 388px);
  justify-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  /* padding-top: 10px; */
}

.hex-board__row {
  position: relative;
  width: var(--hex-max-row-width);
  display: flex;
  justify-content: center;
}

.hex-board__row--single-start {
  justify-content: flex-start;
}

.hex-board__slot {
  width: var(--hex-width);
  flex: 0 0 var(--hex-width);
  pointer-events: none;
}

.hex-board__row > * + * {
  margin-left: var(--hex-x-gap);
}

.hex-board__row + .hex-board__row {
  margin-top: calc(var(--hex-y-overlap) * -1);
}

.hex-board__player {
  position: absolute;
  z-index: 20;
  width: calc(var(--hex-width) * 0.62);
  max-width: 82px;
  transform: translate(-50%, -50%);
  opacity: 0;
  filter: drop-shadow(0 8px 8px rgba(0, 0, 0, 0.36));
  pointer-events: none;
}

.hex-board__player--ready {
  opacity: 1;
}

.hex-board__player--animated {
  transition:
    left 620ms cubic-bezier(0.22, 1, 0.36, 1),
    top 620ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms ease;
}

.hex-board__player--revealing {
  transition: opacity 280ms ease;
}

@media (max-width: 360px) {
  .hex-board {
    --hex-width: clamp(60px, 20vw, 72px);
    --hex-x-gap: 1px;
    --hex-y-overlap: 14px;
  }
}
</style>
