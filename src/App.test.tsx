import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getItemById } from './services/db';
import App from './App';

vi.mock('./services/db', async () => {
  const actual = await vi.importActual<typeof import('./services/db')>('./services/db');
  return {
    ...actual,
    initDatabase: vi.fn().mockResolvedValue({}),
    getAllItems: vi.fn().mockResolvedValue([]),
    getItemById: vi.fn().mockResolvedValue(null),
    saveItem: vi.fn().mockResolvedValue(undefined),
    deleteItem: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock('./features/backup/persistentStorage', () => ({
  ensurePersistentStorage: vi.fn().mockResolvedValue(undefined),
}));

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: key => data.get(key) ?? null,
    key: index => Array.from(data.keys())[index] ?? null,
    removeItem: key => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  };
}

// Not under test, and they need browser APIs jsdom lacks (matchMedia, service worker).
vi.mock('./components/PWAInstallPrompt', () => ({ PWAInstallPrompt: () => null }));
vi.mock('./components/PWAUpdateNotification', () => ({ PWAUpdateNotification: () => null }));
vi.mock('./components/OfflineIndicator', () => ({ OfflineIndicator: () => null }));

describe('App navigation', () => {
  beforeEach(() => {
    // This Node version ships its own localStorage global that shadows jsdom's.
    Object.defineProperty(window, 'localStorage', { value: memoryStorage(), configurable: true });
    window.location.hash = '';
  });

  it('opens the Workout start screen when the saved tab was Programs, with three nav buttons', async () => {
    window.localStorage.setItem('activeTab', 'programs');
    window.location.hash = '#programs';

    render(<App />);

    expect(await screen.findByRole('button', { name: 'Start empty workout' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Bottom navigation' });
    const buttons = Array.from(nav.querySelectorAll('button'));
    expect(buttons.map(b => b.textContent)).toEqual(['Workout', 'History', 'Progress']);
    expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(nav.querySelector('[aria-current="page"]')).toHaveTextContent('Workout');
    expect(window.localStorage.getItem('activeTab')).toBe('workout');
    expect(window.location.hash).toBe('#workout');
  });

  it('opens the Workout start screen when the saved tab was Exercises', async () => {
    window.localStorage.setItem('activeTab', 'exercises');
    render(<App />);
    expect(await screen.findByRole('button', { name: 'Start empty workout' })).toBeInTheDocument();
  });

  it('shows the active workout, not the start screen, when one is restored over a saved History tab', async () => {
    window.localStorage.setItem('activeTab', 'history');
    vi.mocked(getItemById).mockResolvedValueOnce({
      id: 'activeWorkout',
      activeExerciseIndex: 0,
      workout: {
        id: 'w1',
        date: new Date().toISOString(),
        loggedExercises: [{ exerciseId: 'squat', sets: [] }],
        programId: 'p1',
      },
    });

    render(<App />);

    expect(await screen.findByText(/finish workout/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start empty workout' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit exercises' })).not.toBeInTheDocument();

    // History and back: still the active workout.
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    fireEvent.click(screen.getByRole('button', { name: 'Workout' }));
    expect(await screen.findByText(/finish workout/i)).toBeInTheDocument();
  });
});
