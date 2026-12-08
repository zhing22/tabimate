// The Animal atlas's portrait requests: at most a few being made at once,
// the rest waiting in order; a cell that scrolls away cancels its request, and
// a waiting look nobody wants any more is dropped before it is made. A look
// already made answers at once.
import type { PortraitImage, Portraits } from '@/core/portrait';
import type { Animal } from '@/core/types';

type Done = (image: PortraitImage | null) => void;

export interface PortraitQueue {
  /** Asks for a look's portrait; returns a function that cancels the ask. */
  request(look: Animal, done: Done): () => void;
  /** Looks waiting to be made (for tests and the status line). */
  waiting(): number;
}

export function portraitQueue(portraits: Portraits, inFlight: number): PortraitQueue {
  const made = new Map<string, PortraitImage | null>();
  const waiting = new Map<string, { look: Animal; wanted: Set<Done> }>();
  const running = new Map<string, Set<Done>>();

  const pump = () => {
    while (running.size < inFlight && waiting.size > 0) {
      const [id, job] = waiting.entries().next().value!;
      waiting.delete(id);
      running.set(id, job.wanted);
      void portraits(job.look, false)
        .catch(() => null)
        .then((image) => {
          made.set(id, image);
          for (const done of running.get(id) ?? []) done(image);
          running.delete(id);
          pump();
        });
    }
  };

  return {
    request(look, done) {
      if (made.has(look.id)) {
        done(made.get(look.id)!);
        return () => {};
      }
      const wanted = running.get(look.id) ?? waiting.get(look.id)?.wanted;
      if (wanted) wanted.add(done);
      else waiting.set(look.id, { look, wanted: new Set([done]) });
      pump();
      return () => {
        running.get(look.id)?.delete(done);
        const job = waiting.get(look.id);
        if (!job) return;
        job.wanted.delete(done);
        if (job.wanted.size === 0) waiting.delete(look.id);
      };
    },
    waiting: () => waiting.size,
  };
}
