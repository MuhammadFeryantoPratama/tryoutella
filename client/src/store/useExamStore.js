import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useExamStore = create(
  persist(
    (set) => ({
      packageId: null,
      answers: {}, // { [questionId]: 'A'..'E' }
      flagged: {}, // { [questionId]: boolean }
      currentIndex: 0,
      secondsLeft: 30 * 60,

      startExam: (packageId, durationSeconds = 30 * 60) =>
        set((state) => {
          if (state.packageId === packageId) return state; // resume if refresh
          return {
            packageId,
            answers: {},
            flagged: {},
            currentIndex: 0,
            secondsLeft: durationSeconds,
          };
        }),

      setAnswer: (questionId, option) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: option },
        })),

      toggleFlag: (questionId) =>
        set((state) => ({
          flagged: { ...state.flagged, [questionId]: !state.flagged[questionId] },
        })),

      setCurrentIndex: (idx) => set({ currentIndex: idx }),

      tick: () =>
        set((state) => ({
          secondsLeft: state.secondsLeft > 0 ? state.secondsLeft - 1 : 0,
        })),

      resetExam: () =>
        set({
          packageId: null,
          answers: {},
          flagged: {},
          currentIndex: 0,
          secondsLeft: 30 * 60,
        }),
    }),
    {
      name: 'tryoutella-exam-session',
    }
  )
);
