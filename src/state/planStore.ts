import { create } from 'zustand';
import { type Draft, draftsCreated, leaveDrafts, withoutEmptyDrafts } from '../../shared/drafts.ts';
import { hasSameItems, INITIAL_PLAN, type Plan } from '../../shared/plan.ts';
import { type HistoryEntry, recordChange, redo, type UndoneEntry, undo } from './history.ts';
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
  /** What is on screen. */
  plan: Plan;
  /** The same without the drafts still empty: what is saved, and what undoing goes back to. */
  planToSave: Plan;
  saveState: SaveState;
  /** What can be undone, oldest first. */
  history: HistoryEntry[];
  /** What can be done again, last undone at the end. Forgotten at the next change. */
  undone: UndoneEntry[];
  /** Created here and not left yet, oldest first. */
  drafts: Draft[];
  load: () => Promise<void>;
  /** Picks up what was changed on another device, when nothing is waiting to be saved here. */
  refresh: () => Promise<void>;
  /** Applies an operation from `shared/`, then saves. The label tells what was done, next to Undo. */
  change: (operation: (plan: Plan) => Plan, undoLabel?: string) => void;
  undoLastChange: () => void;
  redoLastChange: () => void;
  /** Says that these items are no longer being filled in: drafts still empty disappear. */
  leave: (ids: string[]) => void;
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
    const { planToSave } = get();
    try {
      ({ revision } = await savePlan(planToSave, revision));
      if (get().planToSave === planToSave) set({ saveState: 'saved' });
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

  /** Undoes or redoes. A draft still empty disappears, as it was never part of the changes. */
  function travel(move: typeof undo) {
    const { planToSave, history, undone, saveState } = get();
    const next = move({ plan: planToSave, history, undone });
    if (!next || saveState === 'conflict') return;
    set({ ...next, ...settled(next.plan), saveState: 'saving' });
    scheduleSave(SAVE_DELAY_MS);
  }

  /** Shows a plan as it is stored, without any draft. */
  function settled(plan: Plan) {
    return { plan, planToSave: plan, drafts: [] };
  }

  return {
    ...settled(INITIAL_PLAN),
    saveState: 'loading',
    history: [],
    undone: [],

    async load() {
      try {
        const stored = await fetchPlan();
        revision = stored.revision;
        set({ ...settled(stored.plan), saveState: 'saved' });
      } catch {
        set({ saveState: 'unavailable' });
      }
    },

    async refresh() {
      const { plan, saveState } = get();
      if (saveState !== 'saved') return;
      // Without a connection, or with an expired session, saving will tell if it matters.
      const stored = await fetchPlan().catch(() => null);
      // Something may have been changed here meanwhile.
      if (!stored || stored.revision === revision || get().plan !== plan) return;
      revision = stored.revision;
      // Undoing or redoing would also undo the changes of the other device.
      set({ ...settled(stored.plan), history: [], undone: [] });
    },

    change(operation, undoLabel) {
      const { plan, planToSave, history, drafts, saveState } = get();
      const next = operation(plan);
      if (next === plan || saveState === 'conflict') return;
      const nextDrafts = [...drafts, ...draftsCreated(plan, next)];
      set({ plan: next, drafts: nextDrafts });

      const nextToSave = withoutEmptyDrafts(next, nextDrafts);
      if (hasSameItems(nextToSave, planToSave)) return;
      set({
        planToSave: nextToSave,
        history: recordChange(history, planToSave, undoLabel, Date.now()),
        undone: [],
        saveState: 'saving',
      });
      scheduleSave(SAVE_DELAY_MS);
    },

    undoLastChange() {
      travel(undo);
    },

    redoLastChange() {
      travel(redo);
    },

    leave(ids) {
      const { plan, drafts } = get();
      if (drafts.some(({ id }) => ids.includes(id))) set(leaveDrafts(plan, drafts, ids));
    },
  };
});

const UNSAVED_STATES: SaveState[] = ['saving', 'retrying', 'signedOut'];

window.addEventListener('beforeunload', (event) => {
  const { saveState } = usePlanStore.getState();
  if (UNSAVED_STATES.includes(saveState)) event.preventDefault();
});

// Phones keep pages open for days: coming back to one must show the plan as it is now.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') usePlanStore.getState().refresh();
});
