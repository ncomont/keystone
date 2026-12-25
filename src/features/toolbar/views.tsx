import { CalendarRange, ListTodo, type LucideIcon, Waypoints } from 'lucide-react';
import type { View } from '../../lib/route.ts';

export const VIEW_OPTIONS: { value: View; label: string; icon: LucideIcon }[] = [
  { value: 'map', label: 'Map', icon: Waypoints },
  { value: 'timeline', label: 'Timeline', icon: CalendarRange },
  { value: 'todo', label: 'To do', icon: ListTodo },
];
