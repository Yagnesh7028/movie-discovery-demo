import type { Movie } from '../types';

export type TabKey = 'home' | 'explore' | 'saved';

export interface ScreenProps {
  onOpenMovie: (movie: Movie) => void;
  onNavigate: (tab: TabKey) => void;
}
