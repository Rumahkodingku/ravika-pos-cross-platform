import { describe, expect, it, jest } from '@jest/globals';

import { createSubmitGuard } from '@/features/sales/domain/submit-guard';

describe('submit guard', () => {
  it('runs one call while a previous call is pending', async () => {
    const guard = createSubmitGuard();
    let release: () => void = () => undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const fn = jest.fn(() => pending);

    const first = guard.run(fn);
    const second = guard.run(fn);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(await second).toBe(false);

    release();
    expect(await first).toBe(true);

    expect(await guard.run(fn)).toBe(true);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('releases the guard after a failure', async () => {
    const guard = createSubmitGuard();

    await expect(
      guard.run(async () => {
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');

    expect(await guard.run(async () => undefined)).toBe(true);
  });
});
