import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkoutStartScreen } from '../WorkoutStartScreen';
import { Exercise, Program } from '../../../../types/models';

const catalog: Exercise[] = [
  { id: 'ex1', name: 'Squat', isCustom: false },
  { id: 'ex2', name: 'Bench Press', isCustom: false },
  { id: 'ex3', name: 'Pull-ups', isCustom: false },
];

describe('WorkoutStartScreen', () => {
  const mockPrograms: Program[] = [
    { 
      id: '1', 
      name: 'Strength Program', 
      exercises: [
        { exerciseId: 'ex1' },
        { exerciseId: 'ex2' }
      ] 
    },
    { 
      id: '2', 
      name: 'Hypertrophy Program', 
      description: 'For muscle growth',
      exercises: [
        { exerciseId: 'ex3' }
      ] 
    },
  ];

  const multiDayProgram: Program = {
    id: '3',
    name: '5-Day Split',
    exercises: [],
    days: [
      {
        id: 'd1',
        name: 'Upper A',
        exercises: [
          { exerciseId: 'ex1', targetSets: 3, targetReps: '8-12', targetRir: 3 },
          { exerciseId: 'ex2' },
        ],
      },
      { id: 'd2', name: 'Lower A', description: 'Squat focus', exercises: [{ exerciseId: 'ex3' }] },
    ],
  };

  const baseProps = {
    programs: mockPrograms,
    activeProgram: null as Program | null,
    exercises: catalog,
    onStartProgram: () => {},
    onStartEmpty: () => {},
  };

  describe('without an active program', () => {
    it('shows the full list with a smaller Start empty workout button', () => {
      render(<WorkoutStartScreen {...baseProps} />);

      expect(screen.getByText('Start Workout')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Start empty workout' })).toHaveClass('start-empty-workout-btn');
      expect(screen.getByText('Or select a program:')).toBeInTheDocument();
      expect(screen.getByText('Strength Program')).toBeInTheDocument();
      expect(screen.queryByText(/^Back to/)).not.toBeInTheDocument();
    });

    it('shows loading state when loading prop is true', () => {
      render(<WorkoutStartScreen {...baseProps} programs={[]} loading={true} />);
      expect(screen.getByText('Loading programs...')).toBeInTheDocument();
    });

    it('does not show the list while loading, even with an active program', () => {
      render(<WorkoutStartScreen {...baseProps} activeProgram={multiDayProgram} loading={true} />);
      expect(screen.getByText('Loading programs...')).toBeInTheDocument();
      expect(screen.queryByText('Upper A')).not.toBeInTheDocument();
    });

    it('shows empty state message when no programs are available', () => {
      render(<WorkoutStartScreen {...baseProps} programs={[]} />);
      expect(screen.getByText('No programs available. Create a program first.')).toBeInTheDocument();
    });

    it('displays the list of programs', () => {
      render(<WorkoutStartScreen {...baseProps} />);
      expect(screen.getByText('Hypertrophy Program')).toBeInTheDocument();
      expect(screen.getByText('2 exercises')).toBeInTheDocument();
      expect(screen.getByText('1 exercise')).toBeInTheDocument();
    });

    it('filters programs based on search input', () => {
      render(<WorkoutStartScreen {...baseProps} />);
      fireEvent.change(screen.getByPlaceholderText('Search programs...'), { target: { value: 'hyper' } });

      expect(screen.getByText('Hypertrophy Program')).toBeInTheDocument();
      expect(screen.queryByText('Strength Program')).not.toBeInTheDocument();
    });

    it('calls onStartEmpty when Start empty workout is clicked', () => {
      const handleStartEmpty = vi.fn();
      render(<WorkoutStartScreen {...baseProps} onStartEmpty={handleStartEmpty} />);
      fireEvent.click(screen.getByRole('button', { name: 'Start empty workout' }));
      expect(handleStartEmpty).toHaveBeenCalled();
    });

    it('starts a flat program from its Start button', () => {
      const handleStartProgram = vi.fn();
      render(<WorkoutStartScreen {...baseProps} onStartProgram={handleStartProgram} />);
      fireEvent.click(screen.getAllByText('Start')[0]);
      expect(handleStartProgram).toHaveBeenCalledWith('1');
    });

    it('opens a day picker for a multi-day program and goes back', () => {
      render(<WorkoutStartScreen {...baseProps} programs={[multiDayProgram]} />);

      fireEvent.click(screen.getByText('Select Day'));
      expect(screen.getByText('Upper A')).toBeInTheDocument();
      expect(screen.getByText('Lower A')).toBeInTheDocument();

      fireEvent.click(screen.getByText('← Back'));
      expect(screen.getByText('5-Day Split')).toBeInTheDocument();
      expect(screen.queryByText('Upper A')).not.toBeInTheDocument();
    });

    it('starts a day from the day picker only with its Start button', () => {
      const handleStartProgram = vi.fn();
      render(
        <WorkoutStartScreen {...baseProps} programs={[multiDayProgram]} onStartProgram={handleStartProgram} />,
      );

      fireEvent.click(screen.getByText('Select Day'));
      fireEvent.click(screen.getByText('Lower A'));
      expect(handleStartProgram).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Start Lower A' }));
      expect(handleStartProgram).toHaveBeenCalledWith('3', 'd2');
    });
  });

  describe('with an active program', () => {
    const props = { ...baseProps, programs: [...mockPrograms, multiDayProgram], activeProgram: multiDayProgram };

    it('shows the program name and every day, not the program list', () => {
      render(<WorkoutStartScreen {...props} />);

      expect(screen.getByRole('heading', { name: '5-Day Split' })).toBeInTheDocument();
      expect(screen.getByText('Upper A')).toBeInTheDocument();
      expect(screen.getByText('Lower A')).toBeInTheDocument();
      expect(screen.getByText('Squat focus')).toBeInTheDocument();
      expect(screen.queryByPlaceholderText('Search programs...')).not.toBeInTheDocument();
      expect(screen.queryByText('Strength Program')).not.toBeInTheDocument();
    });

    it('does not start a workout when a day header is tapped, and toggles the preview', () => {
      const handleStartProgram = vi.fn();
      render(<WorkoutStartScreen {...props} onStartProgram={handleStartProgram} />);

      const header = screen.getByRole('button', { name: /^Upper A/ });
      expect(header).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByText('Squat 3 \u00d7 8\u201312, RIR 3')).not.toBeVisible();

      fireEvent.click(header);
      expect(header).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Squat 3 \u00d7 8\u201312, RIR 3')).toBeVisible();
      expect(screen.getByText('Bench Press')).toBeVisible();
      expect(handleStartProgram).not.toHaveBeenCalled();

      fireEvent.click(header);
      expect(header).toHaveAttribute('aria-expanded', 'false');
      expect(handleStartProgram).not.toHaveBeenCalled();
    });

    it('lets several cards stay open at once', () => {
      render(<WorkoutStartScreen {...props} />);
      const upper = screen.getByRole('button', { name: /^Upper A/ });
      const lower = screen.getByRole('button', { name: /^Lower A/ });
      fireEvent.click(upper);
      fireEvent.click(lower);
      expect(upper).toHaveAttribute('aria-expanded', 'true');
      expect(lower).toHaveAttribute('aria-expanded', 'true');
    });

    it('shows the raw id when an exercise no longer exists', () => {
      const program: Program = {
        id: '9',
        name: 'Old',
        exercises: [],
        days: [{ id: 'x', name: 'Day', exercises: [{ exerciseId: 'deleted-ex', targetSets: 2, targetReps: '10' }] }],
      };
      render(<WorkoutStartScreen {...props} activeProgram={program} />);
      fireEvent.click(screen.getByRole('button', { name: /^Day/ }));
      expect(screen.getByText('deleted-ex 2 \u00d7 10')).toBeInTheDocument();
    });

    it('starts the day with Start, with that day id', () => {
      const handleStartProgram = vi.fn();
      render(<WorkoutStartScreen {...props} onStartProgram={handleStartProgram} />);

      fireEvent.click(screen.getByRole('button', { name: 'Start Lower A' }));
      expect(handleStartProgram).toHaveBeenCalledWith('3', 'd2');
    });

    it('shows one card with all exercises for a flat program, and starts it with no day', () => {
      const handleStartProgram = vi.fn();
      const flat: Program = {
        id: '4',
        name: 'Split',
        exercises: [
          { exerciseId: 'ex1', targetSets: 4, targetReps: '8-10', notes: 'Workout 1' },
          { exerciseId: 'ex3', targetReps: 'max', notes: 'Workout 2' },
        ],
      };
      render(<WorkoutStartScreen {...props} activeProgram={flat} onStartProgram={handleStartProgram} />);

      expect(screen.getAllByRole('listitem').filter(li => li.classList.contains('day-card'))).toHaveLength(1);
      expect(screen.getByText('2 exercises')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^All exercises/ }));
      expect(screen.getByText('Squat 4 \u00d7 8\u201310 (Workout 1)')).toBeVisible();
      expect(screen.getByText('Pull-ups max reps (Workout 2)')).toBeVisible();

      fireEvent.click(screen.getByRole('button', { name: 'Start All exercises' }));
      expect(handleStartProgram).toHaveBeenCalledWith('4');
    });

    it('keeps Start empty workout as a smaller secondary button', () => {
      const handleStartEmpty = vi.fn();
      render(<WorkoutStartScreen {...props} onStartEmpty={handleStartEmpty} />);
      const empty = screen.getByRole('button', { name: 'Start empty workout' });
      expect(empty).toHaveClass('start-empty-workout-btn');
      fireEvent.click(empty);
      expect(handleStartEmpty).toHaveBeenCalled();
    });

    it('switches to the full list and back', () => {
      render(<WorkoutStartScreen {...props} />);

      fireEvent.click(screen.getByRole('button', { name: 'Show all programs' }));
      expect(screen.getByText('Strength Program')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Search programs...')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Back to 5-Day Split' }));
      expect(screen.getByText('Upper A')).toBeInTheDocument();
      expect(screen.queryByText('Strength Program')).not.toBeInTheDocument();
    });
  });
});
