import {
  AUTH_SESSION_STORAGE_KEY,
  getSessionStorageDriver,
  getStorageDriver,
} from "./examStore";

export const AUTH_USERS_STORAGE_KEY = "admitiq_auth_users";
export const AUTH_CHANGE_EVENT = "admitiq-auth-change";

export const DEMO_ACCOUNT = {
  email: "demo@admitiq.app",
  password: "demo1234",
  name: "ডেমো শিক্ষার্থী",
} as const;

export interface AuthUserRecord {
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  email: string;
  name: string;
  isDemo: boolean;
  signedInAt: string;
}

export type AuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function hashSecret(email: string, password: string): string {
  const input = `${email}::${password}::admitiq_v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i << 5);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
}

function notifyAuthChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

function readUsers(): AuthUserRecord[] {
  const raw = getStorageDriver().getItem(AUTH_USERS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AuthUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: AuthUserRecord[]): void {
  getStorageDriver().setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify(users));
}

function persistSession(session: AuthSession): void {
  getSessionStorageDriver().setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  notifyAuthChange();
}

export function getAuthSession(): AuthSession | null {
  const raw = getSessionStorageDriver().getItem(AUTH_SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed || typeof parsed.email !== "string" || !parsed.email.trim()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signInWithDemo(): AuthResult {
  const session: AuthSession = {
    email: DEMO_ACCOUNT.email,
    name: DEMO_ACCOUNT.name,
    isDemo: true,
    signedInAt: new Date().toISOString(),
  };
  persistSession(session);
  return { ok: true, session };
}

export function signInWithEmail(emailRaw: string, password: string): AuthResult {
  const email = normalizeEmail(emailRaw);
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "সঠিক ইমেইল ঠিকানা দাও।" };
  }
  if (!password) {
    return { ok: false, error: "পাসওয়ার্ড দাও।" };
  }

  if (email === DEMO_ACCOUNT.email) {
    if (password === DEMO_ACCOUNT.password) {
      return signInWithDemo();
    }
    return {
      ok: false,
      error: `ডেমো অ্যাকাউন্টের পাসওয়ার্ড সঠিক নয় (সঠিক পাসওয়ার্ড: ${DEMO_ACCOUNT.password})।`,
    };
  }

  const users = readUsers();
  const user = users.find((u) => u.email === email);
  if (!user) {
    return {
      ok: false,
      error: "এই ইমেইলে কোনো অ্যাকাউন্ট নেই। নতুন অ্যাকাউন্ট (Sign Up) তৈরি করো।",
    };
  }

  if (user.passwordHash !== hashSecret(email, password)) {
    return { ok: false, error: "ইমেইল অথবা পাসওয়ার্ড ভুল হয়েছে।" };
  }

  const session: AuthSession = {
    email: user.email,
    name: user.name,
    isDemo: false,
    signedInAt: new Date().toISOString(),
  };
  persistSession(session);
  return { ok: true, session };
}

export function signUpWithEmail(
  nameRaw: string,
  emailRaw: string,
  password: string
): AuthResult {
  const name = nameRaw.trim();
  const email = normalizeEmail(emailRaw);

  if (name.length < 2) {
    return { ok: false, error: "অন্তত ২ অক্ষরের নাম দাও।" };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "সঠিক ইমেইল ঠিকানা দাও।" };
  }
  if (password.length < 6) {
    return { ok: false, error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }
  if (email === DEMO_ACCOUNT.email) {
    return {
      ok: false,
      error: "এটি সংরক্ষিত ডেমো ইমেইল। নিজস্ব ইমেইল ব্যবহার করো অথবা ডেমো দিয়ে লগইন করো।",
    };
  }

  const users = readUsers();
  if (users.some((u) => u.email === email)) {
    return {
      ok: false,
      error: "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন ট্যাব থেকে প্রবেশ করো।",
    };
  }

  const record: AuthUserRecord = {
    email,
    name,
    passwordHash: hashSecret(email, password),
    createdAt: new Date().toISOString(),
  };
  writeUsers([...users, record]);

  const session: AuthSession = {
    email,
    name,
    isDemo: false,
    signedInAt: new Date().toISOString(),
  };
  persistSession(session);
  return { ok: true, session };
}

export function signOutUser(): void {
  const driver = getSessionStorageDriver();
  if (driver.removeItem) {
    driver.removeItem(AUTH_SESSION_STORAGE_KEY);
  } else {
    driver.setItem(AUTH_SESSION_STORAGE_KEY, "");
  }
  notifyAuthChange();
}
