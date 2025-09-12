import { describe, it, expect } from 'vitest';
import { generateId } from './id';

describe('generateId', () => {
  it('creates a 24-char hex id by default', () => {
    const id = generateId();
    expect(id).toMatch(/^[a-f0-9]{24}$/);
  });

  it('prefixes the id when provided', () => {
    const id = generateId('booking');
    expect(id).toMatch(/^booking-[a-f0-9]{24}$/);
  });
});


