export type SubmitGuard = {
  run: (fn: () => Promise<void>) => Promise<boolean>;
};

export function createSubmitGuard(): SubmitGuard {
  let locked = false;

  return {
    async run(fn) {
      if (locked) return false;
      locked = true;
      try {
        await fn();
        return true;
      } finally {
        locked = false;
      }
    },
  };
}
