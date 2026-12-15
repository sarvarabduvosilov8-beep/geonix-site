// Small promise wrapper around the Function Studio compute worker.

let worker: Worker | null = null;
let broken = false;
let nextJob = 1;
const pending = new Map<number, (msg: any) => void>();

function ensureWorker(): Worker | null {
  if (broken || typeof Worker === 'undefined') return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL('./compute.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data;
      const cb = data && typeof data.jobId === 'number' ? pending.get(data.jobId) : undefined;
      if (cb) {
        pending.delete(data.jobId);
        cb(data);
      }
    };
    worker.onerror = () => {
      broken = true;
      try {
        worker?.terminate();
      } catch {
        // ignore
      }
      worker = null;
      for (const [id, cb] of pending) {
        pending.delete(id);
        cb({ ok: false, error: 'worker' });
      }
    };
  } catch {
    broken = true;
    worker = null;
  }
  return worker;
}

export function computeAvailable(): boolean {
  return ensureWorker() !== null;
}

export function requestCompute(req: Record<string, unknown>): Promise<any> | null {
  const w = ensureWorker();
  if (!w) return null;
  const jobId = nextJob++;
  return new Promise((resolve) => {
    pending.set(jobId, resolve);
    w.postMessage({ ...req, jobId });
  });
}
