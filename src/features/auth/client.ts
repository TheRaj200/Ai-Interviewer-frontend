import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL || window.location.origin,
});

export function useAuthSession() {
  const result = authClient.useSession();
  const value = result.data;
  const valid = typeof value?.user?.id === 'string' && value.user.id.length > 0 &&
    typeof value?.session?.id === 'string' && value.session.id.length > 0 &&
    value.session.userId === value.user.id;
  return { ...result, data: valid ? value : null, invalid: value != null && !valid };
}
