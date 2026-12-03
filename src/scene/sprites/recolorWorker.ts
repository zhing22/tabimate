// The recolour worker (v3 Step 10): makes portraits off the main thread, so a
// Journal of hundreds of finds never stalls the page (portraitMaker.ts sends
// the jobs). Each message is { id, job }; the reply is { id, blobs } or
// { id, error }.
import { renderPortrait, type PortraitJob } from './portraitRender';

addEventListener('message', (event: MessageEvent<{ id: number; job: PortraitJob }>) => {
  const { id, job } = event.data;
  renderPortrait(job).then(
    (blobs) => postMessage({ id, blobs }),
    (error: unknown) => postMessage({ id, error: String(error) }),
  );
});
