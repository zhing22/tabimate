// Where portraits are made (v3 Step 10): in the recolour worker when the
// browser can draw in one (Worker and OffscreenCanvas), else on the main
// thread. A worker that fails sends this and every later job to the main thread.
import { renderPortrait, type PortraitBlobs, type PortraitJob } from './portraitRender';

export type MakePortrait = (job: PortraitJob) => Promise<PortraitBlobs>;

type Reply = { id: number; blobs?: PortraitBlobs; error?: string };

export function createPortraitMaker(
  start: () => Worker = () =>
    new Worker(new URL('./recolorWorker.ts', import.meta.url), { type: 'module' }),
): MakePortrait {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    return (job) => renderPortrait(job);
  }
  let worker: Worker | null = null;
  let broken = false;
  let next = 0;
  const pending = new Map<
    number,
    { job: PortraitJob; resolve: (b: PortraitBlobs) => void; reject: (e: unknown) => void }
  >();
  /** Every job still waiting goes to the main thread instead. */
  const giveUp = () => {
    broken = true;
    worker?.terminate();
    for (const { job, resolve, reject } of pending.values())
      renderPortrait(job).then(resolve, reject);
    pending.clear();
  };
  const ensure = () => {
    if (worker) return worker;
    worker = start();
    worker.addEventListener('error', giveUp);
    worker.addEventListener('message', (event: MessageEvent<Reply>) => {
      const job = pending.get(event.data.id);
      if (!job) return;
      pending.delete(event.data.id);
      if (event.data.blobs) job.resolve(event.data.blobs);
      else renderPortrait(job.job).then(job.resolve, job.reject); // try once more here
    });
    return worker;
  };
  return (job) => {
    if (broken) return renderPortrait(job);
    return new Promise((resolve, reject) => {
      const id = next++;
      pending.set(id, { job, resolve, reject });
      try {
        ensure().postMessage({ id, job });
      } catch {
        giveUp();
      }
    });
  };
}
