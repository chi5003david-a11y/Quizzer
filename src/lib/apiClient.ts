import { auth } from './firebase';

export async function authorizedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required. Please sign in to continue.');
  }

  const token = await currentUser.getIdToken();
  const headers = new Headers(init.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  let response = await fetch(input, { ...init, headers });

  // If token expired mid-session, force-refresh once and retry
  if (response.status === 401) {
    const refreshedToken = await currentUser.getIdToken(true);
    headers.set('Authorization', `Bearer ${refreshedToken}`);
    response = await fetch(input, { ...init, headers });
  }

  return response;
}
