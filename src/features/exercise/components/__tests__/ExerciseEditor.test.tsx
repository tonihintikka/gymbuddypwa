import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AddExerciseDialog } from '../AddExerciseDialog';
import { markUpdateReady, resetPwaUpdateForTests, setUpdateApplier } from '../../../../pwaUpdate';

const exercise = {
  id: 'my-row', isCustom: true, name: 'Cable row',
  description: { fi: 'Istuimen säätö 4', en: 'Seat 4' },
  aliases: ['Row, seated', 'Low row'],
};

describe('Custom exercise editor', () => {
  afterEach(() => {
    resetPwaUpdateForTests();
    vi.restoreAllMocks();
  });

  it('keeps the translation and aliases when renaming and allows clearing the guide', async () => {
    const save = vi.fn().mockResolvedValue(true);
    render(<AddExerciseDialog exercise={exercise} onAdd={save} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: '  My row  ' } });
    fireEvent.change(screen.getByLabelText('Exercise guide'), { target: { value: '' } });
    fireEvent.click(screen.getByText('Save changes'));
    await waitFor(() => expect(save).toHaveBeenCalledWith(expect.objectContaining({
      name: 'My row', aliases: exercise.aliases, description: { fi: 'Istuimen säätö 4', en: '' },
    })));
  });

  it('keeps a failed save open and delays a waiting update until the editor closes', async () => {
    const apply = vi.fn();
    const close = vi.fn();
    setUpdateApplier(apply);
    const { unmount } = render(<AddExerciseDialog exercise={exercise} onAdd={async () => false} onClose={close} />);
    markUpdateReady();
    fireEvent.click(screen.getByText('Save changes'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to save changes');
    expect(close).not.toHaveBeenCalled();
    expect(apply).not.toHaveBeenCalled();
    unmount();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('requires confirmation before deleting a custom exercise', async () => {
    const remove = vi.fn().mockResolvedValue(true);
    const close = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<AddExerciseDialog exercise={exercise} onAdd={vi.fn()} onClose={close} onDelete={remove} />);
    fireEvent.click(screen.getByText('Delete exercise'));
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Delete exercise'));
    await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
