export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

interface ApiUser extends Omit<User, 'id'> {
  id?: string;
  _id?: string;
}

export interface UserInput {
  name: string;
  email: string;
  password?: string;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      typeof body === 'object' && body !== null && 'message' in body
        ? (body as { message: string | string[] }).message
        : `Request failed (${response.status})`;
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }

  return response.json() as Promise<T>;
}

function normalizeUser(user: ApiUser): User {
  const id = user.id ?? user._id;
  if (!id) {
    throw new Error('The API response did not include a user ID.');
  }
  return { ...user, id };
}

export async function getUsers(): Promise<User[]> {
  const users = await request<ApiUser[]>('/users');
  return users.map(normalizeUser);
}

export async function getUser(id: string): Promise<User> {
  const user = await request<ApiUser>(`/users/${encodeURIComponent(id)}`);
  return normalizeUser(user);
}

export async function createUser(input: UserInput): Promise<User> {
  const user = await request<ApiUser>('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return normalizeUser(user);
}

export async function updateUser(id: string, input: UserInput): Promise<User> {
  const user = await request<ApiUser>(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return normalizeUser(user);
}
