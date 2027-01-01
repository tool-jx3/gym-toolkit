/**
 * 匯出的取消與進度：工具不必各自寫「取消的錯誤」「這是不是取消」「子步驟的進度換算」。
 * 只有小函式、不 import 編碼器，主執行緒、Worker 都可以直接 import 這個檔案（`@/core/encode/cancel`）。
 *
 * ```ts
 * try {
 *   const r = await exportAnimation(source, { signal, onProgress: progressRange(onProgress, 0, 0.95) });
 *   setStatus('success', S.done(formatBytes(r.blob.size)));
 * } catch (e) {
 *   if (isAbortError(e, signal)) setStatus('info', S.cancelled); // 「已取消匯出。」
 *   else setStatus('danger', errorMessage(e));
 * }
 * ```
 */

/** 取消時丟出的錯誤：DOMException（name＝AbortError，訊息「已取消」；和共用的編碼器、匯出區相同） */
export const abortError = (): DOMException => new DOMException('已取消', 'AbortError');

/** 已經取消就丟出 abortError()（每一格、每一步之前檢查） */
export function throwIfAborted(signal?: AbortSignal | null): void {
  if (signal?.aborted) throw abortError();
}

/**
 * 取消時立刻結束等待（reject abortError()）；原本的 Promise 照樣跑完、結果丟掉。
 * 編碼器的 Worker 被結束後，還在等的呼叫不會自己結束時用。沒有 signal 時原樣回傳。
 */
export function abortable<T>(promise: Promise<T>, signal?: AbortSignal | null): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (v) => {
        signal.removeEventListener('abort', onAbort);
        resolve(v);
      },
      (e) => {
        signal.removeEventListener('abort', onAbort);
        reject(e);
      },
    );
  });
}
