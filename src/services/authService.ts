import {
  ALLOWED_REGION,
  type AuthSession,
  type StoredUserRecord,
  type UserProfile,
} from '../types/auth';
import {
  evaluatePassword,
  normalizeEmail,
  validateEmail,
  validateRegion,
  validateUserName,
} from '../utils/validation';

const USERS_STORAGE_KEY = 'nilgiris_cpp_users_v1';
const SESSION_STORAGE_KEY = 'nilgiris_cpp_session_v1';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hashPasswordWithSalt(password: string, saltBase64?: string): Promise<{ hash: string; salt: string }> {
  const saltBytes = saltBase64
    ? fromBase64(saltBase64)
    : crypto.getRandomValues(new Uint8Array(16));
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );

  return {
    hash: toBase64(new Uint8Array(derivedBits)),
    salt: toBase64(saltBytes),
  };
}

function readStoredUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredUsers(users: StoredUserRecord[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function toPublicProfile(record: StoredUserRecord): UserProfile {
  return {
    id: record.id,
    userName: record.userName,
    email: record.email,
    region: record.region,
    createdAt: record.createdAt,
  };
}

function persistSession(session: AuthSession): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  if (session.rememberMe) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } else {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export function getActiveSessionUser(): UserProfile | null {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (!session?.userId) return null;

    const users = readStoredUsers();
    const matched = users.find((u) => u.id === session.userId);
    if (!matched) {
      clearSession();
      return null;
    }
    return toPublicProfile(matched);
  } catch {
    return null;
  }
}

export interface RegisterPayload {
  userName: string;
  email: string;
  password: string;
  region: string;
}

export async function registerUser(payload: RegisterPayload): Promise<UserProfile> {
  const userNameError = validateUserName(payload.userName);
  if (userNameError) {
    throw new Error(userNameError);
  }

  const emailError = validateEmail(payload.email);
  if (emailError) {
    throw new Error(emailError);
  }

  const passwordCheck = evaluatePassword(payload.password);
  if (!passwordCheck.isValid) {
    throw new Error('Password does not meet all security requirements.');
  }

  if (!validateRegion(payload.region)) {
    throw new Error(`Region must be "${ALLOWED_REGION}".`);
  }

  // Brief natural async settle so loading feedback is visible
  await new Promise((resolve) => setTimeout(resolve, 350));

  const normalizedEmail = normalizeEmail(payload.email);
  const users = readStoredUsers();
  const duplicate = users.some((u) => normalizeEmail(u.email) === normalizedEmail);
  if (duplicate) {
    throw new Error('An account with this email address already exists. Please log in instead.');
  }

  const { hash, salt } = await hashPasswordWithSalt(payload.password);
  const newUser: StoredUserRecord = {
    id: crypto.randomUUID(),
    userName: payload.userName.trim(),
    email: normalizedEmail,
    region: ALLOWED_REGION,
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };

  writeStoredUsers([...users, newUser]);

  persistSession({
    userId: newUser.id,
    email: newUser.email,
    rememberMe: true,
    issuedAt: new Date().toISOString(),
  });

  return toPublicProfile(newUser);
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export async function loginUser(payload: LoginPayload): Promise<UserProfile> {
  const emailError = validateEmail(payload.email);
  if (emailError) {
    throw new Error(emailError);
  }

  if (!payload.password) {
    throw new Error('Password is required.');
  }

  await new Promise((resolve) => setTimeout(resolve, 400));

  const normalizedEmail = normalizeEmail(payload.email);
  const users = readStoredUsers();
  const matched = users.find((u) => normalizeEmail(u.email) === normalizedEmail);

  if (!matched) {
    throw new Error('Invalid email or password. Please try again.');
  }

  const { hash } = await hashPasswordWithSalt(payload.password, matched.salt);
  if (hash !== matched.passwordHash) {
    throw new Error('Invalid email or password. Please try again.');
  }

  persistSession({
    userId: matched.id,
    email: matched.email,
    rememberMe: payload.rememberMe,
    issuedAt: new Date().toISOString(),
  });

  return toPublicProfile(matched);
}

export interface ResetPasswordPayload {
  email: string;
  newPassword: string;
}

export async function resetUserPassword(payload: ResetPasswordPayload): Promise<void> {
  const emailError = validateEmail(payload.email);
  if (emailError) {
    throw new Error(emailError);
  }

  const passwordCheck = evaluatePassword(payload.newPassword);
  if (!passwordCheck.isValid) {
    throw new Error('New password does not meet all security requirements.');
  }

  await new Promise((resolve) => setTimeout(resolve, 350));

  const normalizedEmail = normalizeEmail(payload.email);
  const users = readStoredUsers();
  const index = users.findIndex((u) => normalizeEmail(u.email) === normalizedEmail);

  if (index === -1) {
    throw new Error('No registered account found with that email address.');
  }

  const { hash, salt } = await hashPasswordWithSalt(payload.newPassword);
  const updated = [...users];
  updated[index] = {
    ...updated[index],
    passwordHash: hash,
    salt,
  };
  writeStoredUsers(updated);
}

export async function updateUserName(userId: string, nextUserName: string): Promise<UserProfile> {
  const userNameError = validateUserName(nextUserName);
  if (userNameError) {
    throw new Error(userNameError);
  }

  const users = readStoredUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) {
    throw new Error('User profile not found.');
  }

  const updatedRecord: StoredUserRecord = {
    ...users[index],
    userName: nextUserName.trim(),
  };

  const nextUsers = [...users];
  nextUsers[index] = updatedRecord;
  writeStoredUsers(nextUsers);

  return toPublicProfile(updatedRecord);
}

