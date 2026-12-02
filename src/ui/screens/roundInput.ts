// The prompt screen's answer box (round.ts): its note, Go, typing and sending,
// and what the app says back about a guess. Shared state is a Round.
import { focus } from '../dom';
import { DID_YOU_MEAN, NOT_FOUND, type RoundView } from './roundView';

/** What the screen asks of the game. */
export interface RoundActions {
  submit(text: string): void;
  /** Enter pressed while locked (the reveal is up): move on. */
  next(): void;
  /** The text in the box changed (it is submitted as it stands if time runs out). */
  draft(text: string): void;
  /** The player is ready (the box has focus): the round's countdown starts. */
  begin(): void;
}

/** What the app tells the screen as a guess is judged (see RoundScreen). */
export interface RoundFeedback {
  reject(): void;
  explain(guess: string, text: string): boolean;
  suggest(name: string): void;
}

type Note = 'error' | 'hint';

/** What the screen's parts share: the built view, and whether a reveal holds it. */
export interface Round {
  readonly view: RoundView;
  readonly actions: RoundActions;
  readonly portrait: () => boolean;
  locked: boolean;
}

export function showNote({ view }: Round, kind: Note | null, text = '') {
  view.note.hidden = kind === null;
  view.note.dataset['kind'] = kind ?? '';
  view.input.dataset['note'] = kind ?? '';
  view.input.setAttribute('aria-invalid', String(kind === 'error'));
  view.note.textContent = text;
}

/** Go is only enabled with something to send, and never during a reveal. */
export const refresh = (round: Round) => {
  round.view.go.disabled = round.locked || round.view.input.value.trim() === '';
};

/** The box, Go and the form: typing, sending, and Enter moving on during a reveal. */
export function wireInput(round: Round) {
  const { view, actions } = round;
  view.input.addEventListener('focus', () => {
    if (!round.locked) actions.begin();
  });
  // Tapping Go must not take focus from the box: the keyboard would close and
  // open again on a wrong guess. The form still submits on click.
  const keepFocus = (event: Event) => event.preventDefault();
  view.go.addEventListener('pointerdown', keepFocus);
  view.go.addEventListener('mousedown', keepFocus);
  view.input.addEventListener('input', () => {
    showNote(round, null);
    refresh(round);
    actions.draft(view.input.value);
  });
  // While locked the Go button is disabled, so Enter would not submit the form.
  // The box keeps focus during the reveal, so Enter (or "go" on a phone) moves on.
  view.input.addEventListener('keydown', (event) => {
    if (!round.locked || event.key !== 'Enter') return;
    event.preventDefault();
    actions.next();
  });
  view.form.addEventListener('submit', (event) => {
    event.preventDefault();
    // An accidental Enter on an empty box must not throw the round away.
    if (!round.locked && view.input.value.trim() !== '') actions.submit(view.input.value);
  });
}

/** What the app tells the screen as a guess is judged. */
export function feedback(round: Round): RoundFeedback {
  const { view, actions } = round;
  return {
    reject() {
      // The text stays, so it can be fixed rather than retyped.
      showNote(round, 'error', NOT_FOUND);
      focus(view.input);
    },
    explain(guess, text) {
      if (view.note.dataset['kind'] !== 'error' || view.input.value !== guess) return false;
      showNote(round, 'error', text);
      return true;
    },
    suggest(name) {
      view.input.value = name;
      actions.draft(name); // no input event for a value set in code
      refresh(round);
      showNote(round, 'hint', DID_YOU_MEAN);
      focus(view.input);
      // Selected, so typing replaces it at once; Go or Enter sends it as is.
      view.input.select();
    },
  };
}
