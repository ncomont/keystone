import type { Step } from '../../../shared/plan.ts';
import { useIsPhone } from '../../lib/layout.ts';
import { navigate } from '../../lib/route.ts';

/** Shows a step: by itself on phones, on the map of its project elsewhere. */
export function useOpenStep(): (step: Step) => void {
  const isPhone = useIsPhone();
  return ({ id, projectId }) => navigate(isPhone ? { stepId: id } : { projectId });
}
