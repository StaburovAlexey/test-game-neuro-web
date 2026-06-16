<script setup lang="ts">
import { computed } from 'vue'
import type { LevelTile, TerrainType } from '../../types/game'

const terrainTopClassNames: Record<TerrainType, string> = {
  meadow: 'hex-tile__top--terrain-meadow',
  fields: 'hex-tile__top--terrain-fields',
  mountains: 'hex-tile__top--terrain-mountains',
  forest: 'hex-tile__top--terrain-forest',
  wasteland: 'hex-tile__top--terrain-wasteland',
  pineForest: 'hex-tile__top--terrain-pine-forest',
  rocks: 'hex-tile__top--terrain-rocks',
  pastures: 'hex-tile__top--terrain-pastures',
  desert: 'hex-tile__top--terrain-desert',
}

const props = defineProps<{
  tile: LevelTile
  revealIndex: number
  baseTileAsset: string
  selectTileAsset: string
  hasPlayer: boolean
  isAvailable: boolean
  shouldAnimate: boolean
}>()

const emit = defineEmits<{
  select: [tileId: number]
}>()

const tileClasses = computed(() => ({
  'hex-tile--player': props.hasPlayer,
  'hex-tile--available': props.isAvailable,
  'hex-tile--animated': props.shouldAnimate,
}))

const topClasses = computed(() => terrainTopClassNames[props.tile.terrain])
const tileStyle = computed(() => ({
  '--hex-reveal-delay': `${props.revealIndex * 45}ms`,
}))

function selectTile() {
  if (!props.isAvailable) {
    return
  }

  emit('select', props.tile.id)
}
</script>

<template>
  <button
    class="hex-tile"
    :class="tileClasses"
    :style="tileStyle"
    type="button"
    :aria-label="tile.label"
    @click="selectTile"
  >
    <img class="hex-tile__base" :src="baseTileAsset" alt="" aria-hidden="true" />
    <img class="hex-tile__top" :class="topClasses" :src="tile.topAsset" :alt="tile.label" />
    <img
      v-if="hasPlayer"
      class="hex-tile__select"
      :src="selectTileAsset"
      alt=""
      aria-hidden="true"
    />
  </button>
</template>

<style scoped>
.hex-tile {
  position: relative;
  width: var(--hex-width);
  aspect-ratio: 179 / 157;
  flex: 0 0 var(--hex-width);
  border: 0;
  padding: 0;
  background: transparent;
  filter: drop-shadow(0 9px 12px rgba(0, 0, 0, 0.28));
  cursor: default;
}

.hex-tile--animated {
  animation: hex-tile-reveal 460ms ease-out both;
  animation-delay: var(--hex-reveal-delay);
}

.hex-tile--available,
.hex-tile--player {
  cursor: pointer;
}

.hex-tile__base,
.hex-tile__top,
.hex-tile__select {
  position: absolute;
  inset: 0;
  width: 100%;
  object-fit: contain;
}

.hex-tile__base {
  z-index: 0;
}

.hex-tile__top {
  z-index: 1;
}

.hex-tile__select {
  top: -2px;
  z-index: 4;
  transform: scale(1.2);
  pointer-events: none;
}

.hex-tile__top--terrain-meadow {
}

.hex-tile__top--terrain-fields {
}

.hex-tile__top--terrain-mountains {
  top: -22px;
}

.hex-tile__top--terrain-forest {
  top: -7px;
}

.hex-tile__top--terrain-wasteland {
}

.hex-tile__top--terrain-pine-forest {
}

.hex-tile__top--terrain-rocks {
}

.hex-tile__top--terrain-pastures {
}

.hex-tile__top--terrain-desert {
}

@keyframes hex-tile-reveal {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.92);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
