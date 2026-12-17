import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SetInputForm } from '../SetInputForm';
import '../../../../index.css';
import '../../../../App.css';
import '../Workout.css';

describe('SetInputForm set number', () => {
  it('numbers the button after the set being logged', () => {
    render(<SetInputForm onLogSet={vi.fn()} setNumber={3} />);
    expect(screen.getByRole('button', { name: 'Log set 3' })).toBeInTheDocument();
  });
});

describe('Log set focus', () => {
  it.each(['Weight', 'Reps'])('keeps %s focused through WebKit compatibility mouse events', label => {
    const onLogSet = vi.fn();
    render(<SetInputForm initialWeight="40" initialReps="12" onLogSet={onLogSet} />);
    const button = screen.getByRole('button', { name: 'Log set 1' });
    expect(fireEvent.mouseDown(button)).toBe(true);
    const input = screen.getByLabelText(label);
    input.focus();
    expect(fireEvent.pointerDown(button)).toBe(false);
    expect(fireEvent.mouseDown(button)).toBe(false);
    fireEvent.click(button);
    expect(input).toHaveFocus();
    expect(onLogSet).toHaveBeenCalledTimes(1);
  });
});

describe('SetInputForm weight', () => {
  it('accepts a comma as the decimal separator', () => {
    const onLogSet = vi.fn();
    render(<SetInputForm onLogSet={onLogSet} />);

    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '62,5' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log set 1' }));

    expect(onLogSet).toHaveBeenCalledWith(62.5, 8, false, false, false, undefined);
  });

  it('disables Log set while the weight is not a number yet', () => {
    render(<SetInputForm onLogSet={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '62,' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '8' } });

    expect(screen.getByRole('button', { name: 'Log set 1' })).toBeDisabled();
  });
});

describe('SetInputForm RIR', () => {
  it('logs a set without RIR when the picker is left empty', () => {
    const onLogSet = vi.fn();
    render(<SetInputForm onLogSet={onLogSet} />);

    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '40' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log set 1' }));

    expect(onLogSet).toHaveBeenCalledWith(40, 8, false, false, false, undefined);
  });

  it('logs the selected RIR and lets a second tap clear it', () => {
    const onLogSet = vi.fn();
    render(<SetInputForm onLogSet={onLogSet} programExercise={{ exerciseId: 'squat', targetRir: 3 }} />);

    expect(screen.getByText(/target 3/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '40' } });
    fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'RIR 2' }));
    expect(screen.getByRole('button', { name: 'RIR 2' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'RIR 2' }));
    expect(screen.getByRole('button', { name: 'RIR 2' })).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'RIR 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Log set 1' }));

    expect(onLogSet).toHaveBeenCalledWith(40, 8, false, false, false, 2);
  });

  it('places Log set between the required inputs and optional effort controls', () => {
    render(<SetInputForm onLogSet={vi.fn()} />);
    const submit = screen.getByRole('button', { name: 'Log set 1' });
    expect(screen.getByLabelText('Reps').compareDocumentPosition(submit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(submit.compareDocumentPosition(screen.getByRole('button', { name: 'RIR 0' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps Log Set inside the form box (border-box, not wider than the inputs)', () => {
    const { container } = render(<SetInputForm onLogSet={vi.fn()} />);
    const form = container.querySelector('.set-input-form') as HTMLElement;
    const button = screen.getByRole('button', { name: 'Log set 1' }) as HTMLButtonElement;
    const weight = screen.getByLabelText('Weight') as HTMLInputElement;

    expect(getComputedStyle(button).boxSizing).toBe('border-box');
    expect(button.classList.contains('log-set-btn')).toBe(true);
    expect(form.contains(button)).toBe(true);
    expect(form.contains(weight)).toBe(true);

    const workoutCss = readFileSync(resolve(process.cwd(), 'src/features/workout/components/Workout.css'), 'utf8');
    const start = workoutCss.indexOf('.set-input-form > .log-set-btn {');
    const rule = workoutCss.slice(start, workoutCss.indexOf('}', start));
    expect(rule).toContain('box-sizing: border-box');
    expect(rule).toContain('align-self: stretch');
    expect(rule).toContain('min-width: 0');
    expect(rule).toContain('padding-left: 0');
    expect(rule).toContain('padding-right: 0');
    expect(rule).toContain('width: auto');
    expect(rule.split('\n').some(line => line.trim() === 'width: 100%;')).toBe(false);

    const indexCss = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    const buttonStart = indexCss.indexOf('button {');
    const buttonRule = indexCss.slice(buttonStart, indexCss.indexOf('}', buttonStart));
    const allAt = buttonRule.indexOf('all: unset');
    const boxAt = buttonRule.indexOf('box-sizing: border-box');
    expect(allAt).toBeGreaterThanOrEqual(0);
    expect(boxAt).toBeGreaterThan(allAt);
    expect(buttonRule).toContain('-webkit-appearance: none');
  });
});
