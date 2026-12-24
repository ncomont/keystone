import { create } from 'zustand';
import { INITIAL_PLAN, type Plan } from '../../shared/plan.ts';
import { type HistoryEntry, recordChange } from './history.ts';
import { ConflictError, fetchPlan, SignedOutError, savePlan } from './planApi.ts';

const SAVE_DELAY_MS = 400;
const RETRY_DELAY_MS = 3000;

export type SaveState =
  | 'loading'
  | 'unavailable'
  | 'saved'
  | 'saving'
  /** The last save failed; another attempt is scheduled. */
  | 'retrying'
  /** The session expired; saving goes on once signed in again, even from another tab. */
  | 'signedOut'
  /** Another tab or device saved first; this one must be reloaded. */
  | 'conflict';

interface PlanStore {
  plan: Plan;
  saveState: SaveState;
  /** What can be undone, oldest first. */
  history: HistoryEntry[];
  load: () => Promise<void>;
  /** Applies an operation from `shared/`, then saves. The label tells what was done, next to Undo. */
  change: (operation: (plan: Plan) => Plan, undoLabel?: string) => void;
  undoLastChange: () => void;
}

export const usePlanStore = create<PlanStore>((set, get) => {
  let revision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isSaving = false;

  function scheduleSave(delay: number) {
    clearTimeout(timer);
    timer = setTimeout(save, delay);
  }

  async function save() {
    // The running save notices the newer plan when it completes.
    if (isSaving) return;
    isSaving = true;
    const { plan } = get();
    try {
      ({ revision } = await savePlan(plan, revision));
      if (get().plan === plan) set({ saveState: 'saved' });
      else scheduleSave(0);
    } catch (error) {
      if (error instanceof ConflictError) {
        set({ saveState: 'conflict' });
      } else {
        set({ saveState: error instanceof SignedOutError ? 'signedOut' : 'retrying' });
        scheduleSave(RETRY_DELAY_MS);
      }
    } finally {
      isSaving = false;
    }
  }

  return {
    plan: INITIAL_PLAN,
    saveState: 'loading',
    history: [],

    async load() {
      try {
        const stored = await fetchPlan();
        revision = stored.revision;
        set({ plan: stored.plan, saveState: 'saved' });
      } catch {
        set({ saveState: 'unavailable' });
      }
    },

    change(operation, undoLabel) {
      const { plan, history, saveState } = get();
      const next = operation(plan);
      if (next === plan || saveState === 'conflict') return;
      set({
        plan: next,
        history: recordChange(history, plan, undoLabel, Date.now()),
        saveState: 'saving',
      });
      scheduleSave(SAVE_DELAY_MS);
    },

    undoLastChange() {
      const { history, saveState } = get();
      const last = history.at(-1);
      if (!last || saveState === 'conflict') return;
      set({ plan: last.previousPlan, history: history.slice(0, -1), saveState: 'saving' });
      scheduleSave(SAVE_DELAY_MS);
    },
  };
});

const UNSAVED_STATES: SaveState[] = ['saving', 'retrying', 'signedOut'];

window.addEventListener('beforeunload', (event) => {
  const { saveState } = usePlanStore.getState();
  if (UNSAVED_STATES.includes(saveState)) event.preventDefault();
});
