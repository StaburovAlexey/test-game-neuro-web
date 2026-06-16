<script setup lang="ts">
import { Clock3 } from '@lucide/vue'
import { computed } from 'vue'
import type { QuizQuestion } from '../../types/game'

const props = defineProps<{
  question: QuizQuestion
  questionNumber: number
  totalQuestions: number
  selectedAnswer: string | null
  timerProgress: string
  timerLabel: string
  isTimerDanger: boolean
}>()

const emit = defineEmits<{
  selectAnswer: [answer: string]
  next: []
}>()

const canContinue = computed(() => props.selectedAnswer !== null)

function getOptionClass(option: string) {
  if (!props.selectedAnswer) {
    return ''
  }

  if (option === props.question.correctAnswer) {
    return 'quiz-card__option--correct'
  }

  if (option === props.selectedAnswer) {
    return 'quiz-card__option--wrong'
  }

  return ''
}
</script>

<template>
  <section class="quiz-card" aria-live="polite">
    <img class="quiz-card__image" :src="question.image" :alt="question.title" />

    <p class="quiz-card__count">Вопрос {{ questionNumber }} из {{ totalQuestions }}</p>

    <div class="quiz-card__timer" :aria-label="`Осталось ${timerLabel}`">
      <span
        class="quiz-card__timer-fill"
        :class="{ 'quiz-card__timer-fill--danger': isTimerDanger }"
        :style="{ width: timerProgress }"
        aria-hidden="true"
      ></span>
      <span class="quiz-card__timer-label">
        {{ timerLabel }}
      </span>
      <Clock3 class="quiz-card__timer-icon" :size="18" :stroke-width="3" aria-hidden="true" />
    </div>

    <h2 class="quiz-card__question">{{ question.title }}</h2>

    <div class="quiz-card__options">
      <button
        v-for="option in question.options"
        :key="option"
        class="quiz-card__option"
        :class="getOptionClass(option)"
        type="button"
        :disabled="selectedAnswer !== null"
        @click="emit('selectAnswer', option)"
      >
        {{ option }}
      </button>
    </div>

    <button
      class="quiz-card__next"
      type="button"
      :disabled="!canContinue"
      @click="emit('next')"
    >
      Далее
    </button>
  </section>
</template>

<style scoped>
.quiz-card {
  width: 100%;
  max-height: 100%;
  display: grid;
  grid-template-rows: auto auto auto minmax(0, auto) auto auto;
  gap: clamp(8px, 1.4svh, 14px);
  overflow: hidden;
  padding: clamp(10px, 2svh, 18px);
  border-radius: 28px;
  background: linear-gradient(180deg, rgba(2, 51, 61, 0.98), rgba(3, 56, 56, 0.96));
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.46);
  animation: quiz-card-enter 260ms ease-out both;
}

.quiz-card__image {
  width: 100%;
  height: clamp(96px, 22svh, 154px);
  display: block;
  border-radius: 18px;
  object-fit: cover;
}

.quiz-card__count {
  margin: 0;
  font-size: clamp(15px, 2.4svh, 19px);
  font-weight: 800;
}

.quiz-card__timer {
  position: relative;
  height: 22px;
  overflow: hidden;
  border-radius: 999px;
  background: #ffffff;
}

.quiz-card__timer-fill {
  position: absolute;
  inset: 0 auto 0 0;
  height: 100%;
  border-radius: 999px;
  background: #afe600;
}

.quiz-card__timer-fill--danger {
  background: #d33232;
}

.quiz-card__timer-label {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  color: #000000;
  font-size: 14px;
  font-weight: 900;
  pointer-events: none;
}

.quiz-card__timer-icon {
  position: absolute;
  z-index: 2;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  color: #ff5b13;
}

.quiz-card__question {
  margin: 0;
  font-size: clamp(19px, min(6vw, 3.7svh), 31px);
  line-height: 1.12;
  letter-spacing: 0;
}

.quiz-card__options {
  display: grid;
  gap: clamp(8px, 1.5svh, 14px);
  min-height: 0;
}

.quiz-card__option,
.quiz-card__next {
  min-height: clamp(48px, 8.2svh, 72px);
  border-radius: 17px;
  color: #ffffff;
  font: inherit;
  font-size: clamp(18px, min(6vw, 3.6svh), 30px);
  font-weight: 800;
}

.quiz-card__option {
  border: 0;
  background: rgba(97, 135, 136, 0.66);
  animation: quiz-option-enter 280ms ease-out both;
}

.quiz-card__option:nth-child(1) {
  animation-delay: 60ms;
}

.quiz-card__option:nth-child(2) {
  animation-delay: 110ms;
}

.quiz-card__option:nth-child(3) {
  animation-delay: 160ms;
}

.quiz-card__option--correct {
  background: #29b735;
}

.quiz-card__option--wrong {
  background: #c93a3d;
}

.quiz-card__next {
  width: 100%;
  border: 3px solid #ffffff;
  background: #2d96c7;
}

.quiz-card__next:disabled {
  color: rgba(255, 255, 255, 0.48);
  border-color: rgba(255, 255, 255, 0.58);
  background: rgba(45, 150, 199, 0.56);
}

@keyframes quiz-card-enter {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes quiz-option-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
