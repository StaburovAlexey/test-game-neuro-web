<script setup lang="ts">
</script>

<template>
  <section class="game-frame">
    <slot />
  </section>
</template>

<style scoped>
.game-frame {
  position: relative;
  isolation: isolate;
  width: min(100vw, 430px);
  height: 100svh;
  max-height: 100svh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: max(12px, env(safe-area-inset-top)) clamp(12px, 5vw, 22px) max(12px, env(safe-area-inset-bottom));
}
</style>
