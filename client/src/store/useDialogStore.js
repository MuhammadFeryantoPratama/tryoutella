import { create } from 'zustand';

const SKIP_PREFIX = 'tryoutella_skip_dialog_';

export const useDialogStore = create((set, get) => ({
  open: false,
  type: 'alert', // 'alert' | 'confirm'
  title: 'Informasi',
  message: '',
  confirmText: 'Ya, Lanjutkan',
  cancelText: 'Batal',
  variant: 'primary', // 'primary' | 'danger'
  skipKey: null,
  dontShowAgain: false,
  resolve: null,

  setDontShowAgain: (val) => set({ dontShowAgain: val }),

  showAlert: ({ title = 'Informasi', message = '', confirmText = 'Mengerti' }) =>
    new Promise((resolve) => {
      set({
        open: true,
        type: 'alert',
        title,
        message,
        confirmText,
        cancelText: '',
        variant: 'primary',
        skipKey: null,
        dontShowAgain: false,
        resolve,
      });
    }),

  showConfirm: ({
    title = 'Konfirmasi',
    message = '',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    variant = 'primary',
    skipKey = null,
  }) => {
    if (skipKey && localStorage.getItem(`${SKIP_PREFIX}${skipKey}`) === '1') {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      set({
        open: true,
        type: 'confirm',
        title,
        message,
        confirmText,
        cancelText,
        variant,
        skipKey,
        dontShowAgain: false,
        resolve,
      });
    });
  },

  close: (result) => {
    const { resolve, skipKey, dontShowAgain, type } = get();
    if (type === 'confirm' && result === true && skipKey && dontShowAgain) {
      localStorage.setItem(`${SKIP_PREFIX}${skipKey}`, '1');
    }
    set({ open: false, resolve: null, dontShowAgain: false });
    if (resolverIsFn(resolve)) resolve(result);
  },
}));

function resolverIsFn(fn) {
  return typeof fn === 'function';
}
