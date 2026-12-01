import { describe, it, expect } from 'vitest';
import { postSignupDestination } from '@/lib/auth-flow';
describe('Signup session handling', () => {
 it('sends a signed-in user to /app', () => { expect(postSignupDestination(true)).toBe('/app'); });
 it('does not treat an unconfirmed signup as signed in', () => { expect(postSignupDestination(false)).toBeNull(); });
});
