import { API, usesPersistedApi } from './api';

const USERS_KEY = 'taskflow_users';
const SESSION_KEY = 'taskflow_session';
const USERS_API = API.replace(/\/tasks(?:\?.*)?$/, '/users');

const DEFAULT_ADMIN = {
  id: 1,
  name: 'WorkBuddy Admin',
  email: 'admin@workbuddy.app',
  password: 'admin123',
  role: 'admin',
  status: 'active',
  createdAt: new Date().toISOString()
};

function normalizeUser(raw) {
  return {
    id: raw.id ?? Date.now(),
    name: String(raw.name || '').trim(),
    email: String(raw.email || '').trim().toLowerCase(),
    password: String(raw.password || ''),
    role: raw.role === 'admin' ? 'admin' : 'user',
    status: raw.status === 'inactive' ? 'inactive' : 'active',
    createdAt: raw.createdAt || new Date().toISOString()
  };
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users.map(normalizeUser)));
}

async function readUsers() {
  if (!usesPersistedApi()) return getUsers();

  try {
    const response = await fetch(USERS_API);
    if (!response.ok) throw new Error('Failed to load accounts');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Account API returned an invalid response');

    const apiUsers = data.map(normalizeUser);
    const cachedUsers = getUsers();
    const users = [...apiUsers];

    // Preserve accounts created before the API was configured, so an existing
    // browser-stored account continues to be recognized after an upgrade.
    for (const cachedUser of cachedUsers) {
      if (!users.some((user) => user.email === cachedUser.email)) {
        users.push(cachedUser);
      }
    }

    saveUsers(users);
    return users;
  } catch {
    // Retain access to previously registered accounts if the API is offline.
    return getUsers();
  }
}

export function getUsers() {
  try {
    const rawUsers = JSON.parse(localStorage.getItem(USERS_KEY));
    if (!Array.isArray(rawUsers) || rawUsers.length === 0) {
      const seeded = [DEFAULT_ADMIN];
      saveUsers(seeded);
      return seeded.map(normalizeUser);
    }
    return rawUsers.map(normalizeUser);
  } catch {
    const seeded = [DEFAULT_ADMIN];
    saveUsers(seeded);
    return seeded.map(normalizeUser);
  }
}

export function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function setSession(user) {
  const normalizedUser = normalizeUser(user);
  const token = user.token || `wb-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const sessionUser = { ...normalizedUser, token };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  return sessionUser;
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export async function registerUser(name, email, password) {
  const users = await readUsers();
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === normalizedEmail)) {
    return { ok: false, message: 'An account with this email already exists.' };
  }

  if (password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' };
  }

  const createdUser = normalizeUser({
    id: Date.now(),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'user',
    status: 'active'
  });

  let savedUser = createdUser;
  if (usesPersistedApi()) {
    try {
      const response = await fetch(USERS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createdUser)
      });
      if (!response.ok) throw new Error('Failed to create account');
      savedUser = normalizeUser(await response.json());
    } catch (error) {
      return { ok: false, message: error.message || 'Unable to create account.' };
    }
  }

  saveUsers([...users, savedUser]);
  const sessionUser = setSession(savedUser);
  return { ok: true, user: sessionUser, token: sessionUser.token };
}

export async function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await readUsers();
  const user = users.find((u) => u.email === normalizedEmail);

  if (!user) {
    return { ok: false, message: 'No account was found for that email address.' };
  }

  if (user.password !== password) {
    return { ok: false, message: 'Incorrect password. Please try again.' };
  }

  if (user.status === 'inactive') {
    return { ok: false, message: 'This account is inactive. Please contact an administrator.' };
  }

  const sessionUser = setSession(user);
  return { ok: true, user: sessionUser, token: sessionUser.token };
}

export function updateUserStatus(id, status) {
  const users = getUsers().map((user) =>
    user.id === id ? { ...user, status } : user
  );
  saveUsers(users);
  return users;
}

export function updateUserRole(id, role) {
  const users = getUsers().map((user) =>
    user.id === id ? { ...user, role } : user
  );
  saveUsers(users);
  return users;
}

export function updateUser(id, updates) {
  const users = getUsers().map((user) =>
    user.id === id ? { ...user, ...updates } : user
  );
  saveUsers(users);
  return users;
}

export function deleteUserById(id) {
  const users = getUsers().filter((user) => user.id !== id);
  saveUsers(users);
  return users;
}
