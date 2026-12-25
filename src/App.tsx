import { useEffect, useMemo, useState } from 'react';
import { budgetOf } from '../shared/budget.ts';
import { forecastPlan } from '../shared/forecast.ts';
import { type Plan, stepsOf } from '../shared/plan.ts';
import styles from './App.module.css';
import { Button } from './components/Button.tsx';
import { EmptyMessage } from './components/EmptyMessage.tsx';
import { UndoRedo } from './components/UndoRedo.tsx';
import { ProjectsFlow } from './features/flow/ProjectsFlow.tsx';
import { ProjectsMap } from './features/map/ProjectsMap.tsx';
import { TabBar } from './features/phone/TabBar.tsx';
import { PlaceTabs } from './features/place/PlaceTabs.tsx';
import { ProjectSheet } from './features/project/ProjectSheet.tsx';
import { StepSheet } from './features/step/StepSheet.tsx';
import { Timeline } from './features/timeline/Timeline.tsx';
import { TodoList } from './features/todo/TodoList.tsx';
import { BudgetSummary } from './features/toolbar/BudgetSummary.tsx';
import { NewProjectButton } from './features/toolbar/NewProjectButton.tsx';
import { SaveStatus } from './features/toolbar/SaveStatus.tsx';
import { Toolbar } from './features/toolbar/Toolbar.tsx';
import { useIsNarrow, useIsPhone } from './lib/layout.ts';
import { useRoute } from './lib/route.ts';
import { displayName } from './lib/text.ts';
import { useToday } from './lib/useToday.ts';
import { usePlanStore } from './state/planStore.ts';
import { useLeaveDrafts } from './state/useLeaveDrafts.ts';

export function App() {
  const { plan, saveState, load } = usePlanStore();

  useEffect(() => {
    load();
  }, [load]);

  if (saveState === 'loading') return null;
  if (saveState === 'unavailable') {
    return (
      <div className={styles.unavailable}>
        <h1>Keystone could not load your plan</h1>
        <p>Check your connection, then reload this page.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    );
  }
  return <Workspace plan={plan} />;
}

function Workspace({ plan }: { plan: Plan }) {
  const { view, placeId, projectId, stepId } = useRoute();
  const leave = usePlanStore((store) => store.leave);
  const isPhone = useIsPhone();
  const hasBudgetInToolbar = !useIsNarrow() && !isPhone;
  const today = useToday();
  const forecast = useMemo(() => forecastPlan(plan, today), [plan, today]);

  // Ids in the address may refer to something deleted since.
  const place = plan.places.find(({ id }) => id === placeId);
  const projects = useMemo(
    () => (place ? plan.projects.filter((p) => p.placeId === place.id) : plan.projects),
    [plan.projects, place],
  );
  const openProject = plan.projects.find(({ id }) => id === projectId);
  const [sheetProjectId, setSheetProjectId] = useState<string | null>(null);
  // The sheet stays a little longer than the route, for its closing animation.
  if (openProject && openProject.id !== sheetProjectId) setSheetProjectId(openProject.id);
  const sheetProject = plan.projects.find(({ id }) => id === sheetProjectId);
  useLeaveDrafts({
    hasProjectCards: view === 'map' && !isPhone,
    placeId: place?.id,
    projectId: sheetProjectId,
    stepId,
    hasStepCards: !isPhone,
  });

  const visibleIds = new Set(projects.map(({ id }) => id));
  const budget = budgetOf(plan.steps.filter((step) => visibleIds.has(step.projectId)));
  const newProjectButton = <NewProjectButton plan={plan} place={place} />;
  const emptyMessage = (
    <EmptyMessage
      title={place ? `Nothing planned for ${displayName(place)}` : 'What are you building?'}
      text="Create a first project, then add the steps it takes."
    >
      {newProjectButton}
    </EmptyMessage>
  );

  return (
    <div className={styles.app} data-color={place?.color}>
      <div
        className={styles.workspace}
        data-behind={openProject !== undefined}
        inert={!!openProject}
      >
        {!isPhone && (
          <Toolbar view={view}>
            {hasBudgetInToolbar && <BudgetSummary budget={budget} />}
            {newProjectButton}
          </Toolbar>
        )}
        <div className={styles.placeBar}>
          <PlaceTabs plan={plan} current={place} />
          {!hasBudgetInToolbar && <BudgetSummary budget={budget} />}
          {isPhone && <SaveStatus />}
        </div>
        <main className={styles.main}>
          {view === 'map' && isPhone && (
            <ProjectsFlow
              key={place?.id ?? 'all'}
              plan={plan}
              forecast={forecast}
              projects={projects}
              showPlaces={!place}
              emptyMessage={emptyMessage}
            />
          )}
          {view === 'map' && !isPhone && (
            <ProjectsMap
              // A new map for each place, so that it starts with everything in view.
              key={place?.id ?? 'all'}
              plan={plan}
              forecast={forecast}
              projects={projects}
              showPlaces={!place}
              openProjectId={openProject?.id ?? null}
              emptyMessage={emptyMessage}
            />
          )}
          {view === 'timeline' && (
            <Timeline plan={plan} forecast={forecast} projects={projects} today={today} />
          )}
          {view === 'todo' && <TodoList plan={plan} forecast={forecast} projects={projects} />}
        </main>
        {isPhone && (
          <TabBar view={view}>
            <NewProjectButton plan={plan} place={place} isRound />
          </TabBar>
        )}
      </div>
      {sheetProject && (
        <ProjectSheet
          key={sheetProject.id}
          plan={plan}
          forecast={forecast}
          project={sheetProject}
          isOpen={openProject !== undefined}
          onClosed={() => {
            setSheetProjectId(null);
            leave([sheetProject.id, ...stepsOf(plan, sheetProject.id).map(({ id }) => id)]);
          }}
        />
      )}
      {isPhone && (
        <StepSheet
          plan={plan}
          forecast={forecast}
          step={plan.steps.find(({ id }) => id === stepId)}
          isInProject={openProject !== undefined}
        />
      )}
      <UndoRedo />
    </div>
  );
}
