/**
 * Every write locates a row by number and then writes to it, while housekeeping re-sorts
 * the sheet. Running writes one at a time keeps that row number valid.
 *
 * The queue lives in this process only: it does not cover other server instances or
 * manual edits made directly on the sheet.
 */
const globalQueue = globalThis as typeof globalThis & { sheetWriteQueue?: Promise<unknown> };

export function withSheetLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalQueue.sheetWriteQueue ?? Promise.resolve();
  const result = previous.then(task);
  // A failed write must not block the ones queued after it.
  globalQueue.sheetWriteQueue = result.catch(() => {});
  return result;
}
