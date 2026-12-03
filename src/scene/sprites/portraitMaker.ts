// Where portraits are made (v3 Step 10): in the recolour worker when the
// browser can draw in one (Worker and OffscreenCanvas), else on the main
// thread. A worker that fails, or leaves a job unanswered for
// PORTRAIT_BUDGET.workerTimeoutMs, sends that job and every later one to the
// main thread: the Journal never waits on a stuck worker.
import { PORTRAIT_BUDGET } from '@/config/performance';
import { renderPortrait, type PortraitBlobs, type PortraitJob } from './portraitRender';

export type MakePortrait = (job: PortraitJob) => Promise<PortraitBlobs>;

type Reply = { id: number; blobs?: PortraitBlobs; error?: string };

interface Waiting {
  readonly job: PortraitJob;
  readonly resolve: (blobs: PortraitBlobs) => void;
  readonly reject: (error: unknown) => void;
  readonly timer: ReturnType<typeof setTimeout>;
}

const onMainThread = (w: Waiting) => {
  clearTimeout(w.timer);
  renderPortrait(w.job).then(w.resolve, w.reject);
};

/** The worker itself: started on first use, its replies and its failure passed on. */
function workerChannel(start: () => Worker, onReply: (reply: Reply) => void, onFail: () => void) {
  let worker: Worker | null = null;
  return {
    post(message: { id: number; job: PortraitJob }) {
      if (!worker) {
        worker = start();
        worker.addEventListener('error', onFail);
        worker.addEventListener('message', (e: MessageEvent<Reply>) => onReply(e.data));
      }
      worker.postMessage(message);
    },
    stop: () => worker?.terminate(),
  };
}

/** A reply from the worker settles its job; a job that failed there is tried once more here. */
function answer(waiting: Map<number, Waiting>, reply: Reply) {
  const w = waiting.get(reply.id);
  if (!w) return;
  waiting.delete(reply.id);
  clearTimeout(w.timer);
  if (reply.blobs) w.resolve(reply.blobs);
  else onMainThread(w);
}

const startWorker = () =>
  new Worker(new URL('./recolorWorker.ts', import.meta.url), { type: 'module' });

export function createPortraitMaker(
  start: () => Worker = startWorker,
  timeoutMs: number = PORTRAIT_BUDGET.workerTimeoutMs,
): MakePortrait {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    return (job) => renderPortrait(job);
  }
  const waiting = new Map<number, Waiting>();
  let broken = false;
  let next = 0;
  /** Every job still waiting goes to the main thread, and so does every later one. */
  const giveUp = () => {
    broken = true;
    channel.stop();
    for (const w of waiting.values()) onMainThread(w);
    waiting.clear();
  };
  const channel = workerChannel(start, (reply) => answer(waiting, reply), giveUp);
  return (job) => {
    if (broken) return renderPortrait(job);
    return new Promise((resolve, reject) => {
      const id = next++;
      waiting.set(id, { job, resolve, reject, timer: setTimeout(giveUp, timeoutMs) });
      try {
        channel.post({ id, job });
      } catch {
        giveUp();
      }
    });
  };
}
