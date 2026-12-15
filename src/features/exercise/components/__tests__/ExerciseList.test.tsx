import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExerciseList } from '../ExerciseList';
import { Exercise } from '../../../../types/models';

describe('ExerciseList', () => {
  const mockExercises: Exercise[] = [
    { id: '1', name: 'Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat' },
    { id: '2', name: 'Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press' },
    { id: '3', name: 'Custom Exercise', isCustom: true, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl' },
    { id: '4', name: 'Incline Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press' },
  ];

  it('renders the list of exercises', () => {
    render(<ExerciseList exercises={mockExercises} />);
    
    expect(screen.getByText('Squat')).toBeInTheDocument();
    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Custom Exercise')).toBeInTheDocument();
  });

  it('shows loading state when loading prop is true', () => {
    render(<ExerciseList exercises={[]} loading={true} />);
    
    expect(screen.getByText('Loading exercises...')).toBeInTheDocument();
  });

  it('shows empty state message when no exercises are available', () => {
    render(<ExerciseList exercises={[]} />);
    
    expect(screen.getByText('No exercises found.')).toBeInTheDocument();
  });

  it('filters exercises based on search input', () => {
    render(<ExerciseList exercises={mockExercises} />);
    
    const searchInput = screen.getByPlaceholderText('Search exercises...');
    fireEvent.change(searchInput, { target: { value: 'bench' } });
    
    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Incline Bench Press')).toBeInTheDocument();
    expect(screen.queryByText('Squat')).not.toBeInTheDocument();
    expect(screen.queryByText('Custom Exercise')).not.toBeInTheDocument();
  });

  it('filters exercises by muscle group', () => {
    render(<ExerciseList exercises={mockExercises} />);
    
    fireEvent.click(screen.getByText('Filters'));
    const muscleGroupSelect = screen.getByRole('combobox', { name: /muscle/i });
    fireEvent.change(muscleGroupSelect, { target: { value: 'Chest' } });

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Incline Bench Press')).toBeInTheDocument();
    expect(screen.queryByText('Squat')).not.toBeInTheDocument();
  });

  it('filters exercises by category', () => {
    render(<ExerciseList exercises={mockExercises} />);
    
    fireEvent.click(screen.getByText('Filters'));
    const categorySelect = screen.getByRole('combobox', { name: /category/i });
    fireEvent.change(categorySelect, { target: { value: 'Pull' } });

    expect(screen.getByText('Custom Exercise')).toBeInTheDocument();
    expect(screen.queryByText('Squat')).not.toBeInTheDocument();
  });

  it('groups exercises by base exercise', () => {
    render(<ExerciseList exercises={mockExercises} />);
    
    fireEvent.click(screen.getByText('Filters'));
    const groupCheckbox = screen.getByText('Group by Base Exercise');
    fireEvent.click(groupCheckbox);

    const benchPressGroup = screen.getAllByText('Bench Press');
    expect(benchPressGroup).toHaveLength(2); // Group name and one exercise
  });

  it('calls onAddExercise when Add Exercise button is clicked', () => {
    const handleAdd = vi.fn();
    render(<ExerciseList exercises={mockExercises} onAddExercise={handleAdd} />);
    
    fireEvent.click(screen.getByRole('button', { name: 'Add Exercise' }));
    
    expect(handleAdd).toHaveBeenCalled();
  });

  it('opens the editor only for custom rows and keeps deletion out of the list', () => {
    const edit = vi.fn();
    render(<ExerciseList exercises={mockExercises} onEdit={edit} />);
    fireEvent.click(screen.getByText('Custom (1)'));
    expect(screen.queryByText('Bench Press')).toBeNull();
    fireEvent.click(screen.getByText('Custom Exercise'));
    expect(edit).toHaveBeenCalledWith(mockExercises[2]);
    expect(screen.queryByText(/Delete/)).toBeNull();
  });

  it('finds built-ins by the Finnish name or alias and only adds on explicit request', () => {
    const pick = vi.fn();
    render(<ExerciseList exercises={[{ ...mockExercises[1], id: 'bench-press', aliases: ['Flat press'] }]} onPick={pick} />);
    const search = screen.getByRole('searchbox');
    for (const value of ['PENKKI', 'flat press']) {
      fireEvent.change(search, { target: { value } });
      expect(screen.getByRole('button', { name: 'Open guide: Bench Press' })).toBeVisible();
    }
    expect(pick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Add: Bench Press' }));
    expect(pick).toHaveBeenCalledWith('bench-press');
  });
});
