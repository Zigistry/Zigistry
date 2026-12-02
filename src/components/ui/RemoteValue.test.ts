import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RemoteValue from './RemoteValue.svelte';

afterEach(() => {
    cleanup();
});

describe('RemoteValue', () => {
    it('shows an accessible spinner instead of a placeholder while loading', () => {
        render(RemoteValue, { status: 'loading', label: 'GitHub stars' });

        expect(screen.getByRole('status')).toBeTruthy();
        expect(screen.getByText('Loading GitHub stars…')).toBeTruthy();
        expect(screen.queryByText('000')).toBeNull();
        expect(screen.queryByText('0')).toBeNull();
    });

    it('renders a legitimate zero after loading', () => {
        render(RemoteValue, { status: 'success', value: 0, label: 'GitHub stars' });

        expect(screen.getByText('0')).toBeTruthy();
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('renders a non-zero value after loading', () => {
        render(RemoteValue, {
            status: 'success',
            value: 12_345,
            label: 'GitHub stars',
            format: (value) => Number(value).toLocaleString('en-US')
        });

        expect(screen.getByText('12,345')).toBeTruthy();
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('shows an error fallback with a retry action', async () => {
        const onRetry = vi.fn();

        render(RemoteValue, {
            status: 'error',
            error: 'Network unavailable',
            onRetry,
            label: 'GitHub stars'
        });

        expect(screen.getByText('—')).toBeTruthy();
        expect(screen.getByText('Could not load GitHub stars')).toBeTruthy();
        expect(screen.queryByRole('status')).toBeNull();

        await fireEvent.click(screen.getByRole('button', { name: 'Retry loading GitHub stars' }));

        expect(onRetry).toHaveBeenCalledOnce();
    });

    it('keeps the spinner instead of the fallback when keepSpinnerOnError is set', () => {
        render(RemoteValue, {
            status: 'error',
            error: 'Network unavailable',
            label: 'GitHub stars',
            keepSpinnerOnError: true
        });

        expect(screen.getByRole('status')).toBeTruthy();
        expect(screen.getByText('Loading GitHub stars…')).toBeTruthy();
        expect(screen.queryByText('—')).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('keeps the spinner for a success state without a value when keepSpinnerOnError is set', () => {
        render(RemoteValue, {
            status: 'success',
            value: null,
            label: 'GitHub stars',
            keepSpinnerOnError: true
        });

        expect(screen.getByRole('status')).toBeTruthy();
        expect(screen.queryByText('—')).toBeNull();
    });

    it('renders the real value and drops the spinner once keepSpinnerOnError succeeded', () => {
        render(RemoteValue, {
            status: 'success',
            value: 12_345,
            label: 'GitHub stars',
            format: (value) => Number(value).toLocaleString('en-US'),
            keepSpinnerOnError: true
        });

        expect(screen.getByText('12,345')).toBeTruthy();
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.queryByText('—')).toBeNull();
    });
});
