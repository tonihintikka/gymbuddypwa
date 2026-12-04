import '@testing-library/jest-dom';
import { vi } from 'vitest';

vi.stubGlobal('indexedDB', { open: vi.fn() });
