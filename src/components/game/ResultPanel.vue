<script setup lang="ts">
defineProps<{
  score: number
  totalQuestions: number
}>()

const emit = defineEmits<{
  restart: []
}>()
</script>

<template>
  <section class="result-panel" aria-live="polite">
    <p class="result-panel__label">Результат</p>
    <h1 class="result-panel__score">{{ score }} из {{ totalQuestions }}</h1>
    <button class="result-panel__button" type="button" @click="emit('restart')">
      К уровням
    </button>
  </section>
</template>

<style scoped>
.result-panel {
  width: 100%;
  margin: auto 0;
  display: grid;
  gap: 18px;
  padding: 32px 20px;
  border-radius: 28px;
  text-align: center;
  background: rgba(2, 51, 61, 0.98);
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.46);
}

.result-panel__label,
.result-panel__score {
  margin: 0;
}

.result-panel__label {
  font-size: 22px;
  font-weight: 800;
}

.result-panel__score {
  font-size: 52px;
  line-height: 1;
}

.result-panel__button {
  min-height: 72px;
  border: 5px solid #ffffff;
  border-radius: 20px;
  color: #ffffff;
  background: #188328;
  font: inherit;
  font-size: 28px;
  font-weight: 800;
}
</style>
