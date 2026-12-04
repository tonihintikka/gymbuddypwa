import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { DayCard } from '../DayCard';

const catalog = [
  { id: 'bench', name: 'Bench', isCustom: false },
  { id: 'db', name: 'DB bench', isCustom: false },
  { id: 'machine', name: 'My machine', isCustom: true },
];
const first = { exerciseId: 'bench', notes: 'Pause', targetSets: 3, targetRir: 2, alternativeExerciseIds: ['db'] };
const exercises = [first, { exerciseId: 'bench', targetSets: 1 }];
const button = (name: string) => screen.getByRole('button', { name });

describe('day changes', () => {
  it('saves a replacement and a custom alternative on the selected row, retrying the same draft', async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error('Storage unavailable')).mockResolvedValueOnce(undefined);
    const onStart = vi.fn();
    render(<DayCard name="Upper A" exercises={exercises} catalog={catalog} onSave={onSave} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /^Upper A/ }));
    fireEvent.click(button('Edit day'));
    const controls = () => within(screen.getByText('Pause').closest('li')!);
    fireEvent.click(controls().getByRole('button', { name: 'Replace' }));
    fireEvent.change(screen.getByLabelText('Search exercises'), { target: { value: 'db' } });
    fireEvent.click(button('DB bench'));
    fireEvent.click(controls().getByRole('button', { name: 'Add alternative' }));
    fireEvent.click(button('My machine'));
    fireEvent.click(button('Save changes'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Storage unavailable');
    fireEvent.click(button('Save changes'));
    await screen.findByRole('button', { name: 'Edit day' });
    expect(onSave).toHaveBeenLastCalledWith(exercises, [
      { ...first, exerciseId: 'db', alternativeExerciseIds: ['machine'] }, exercises[1],
    ]);
    expect(onStart).not.toHaveBeenCalled();
  });

  it('cancels the permanent edit and forgets the temporary choice when the preview closes', () => {
    const onSave = vi.fn();
    const onStart = vi.fn();
    render(<DayCard name="Upper A" exercises={exercises} catalog={catalog} onSave={onSave} onStart={onStart} />);
    const header = () => screen.getByRole('button', { name: /^Upper A/ });
    fireEvent.click(header());
    fireEvent.click(button('Edit day'));
    fireEvent.click(button('Remove DB bench'));
    fireEvent.click(button('Cancel'));
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(button('Alternatives'));
    fireEvent.click(button('Use DB bench today'));
    fireEvent.click(button('Start Upper A'));
    expect(onStart).toHaveBeenCalledWith({ 0: 'db' });
    fireEvent.click(header());
    fireEvent.click(header());
    fireEvent.click(button('Start Upper A'));
    expect(onStart).toHaveBeenLastCalledWith(undefined);
  });
});
