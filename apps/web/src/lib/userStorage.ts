const PREFIX = 'studyOS';

export function buildUserKey(userId: string, module: string, itemKey?: string): string {
  const safeUser = userId.trim();
  if (!safeUser) {
    throw new Error('Cannot access user-scoped storage without a valid userId');
  }
  return itemKey ? `${PREFIX}:${safeUser}:${module}:${itemKey}` : `${PREFIX}:${safeUser}:${module}`;
}

export function getItem<T = unknown>(userId: string, module: string, itemKey?: string): T | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = window.localStorage.getItem(buildUserKey(userId, module, itemKey));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setItem(userId: string, module: string, value: unknown, itemKey?: string): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(buildUserKey(userId, module, itemKey), JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeItem(userId: string, module: string, itemKey?: string): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.removeItem(buildUserKey(userId, module, itemKey));
  } catch {
    // Ignore storage errors
  }
}

export function clearUserStorage(userId: string): void {
  if (typeof window === 'undefined' || !userId) return;
  const userPrefix = `${PREFIX}:${userId.trim()}:`;
  const toRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(userPrefix)) {
      toRemove.push(key);
    }
  }
  toRemove.forEach((k) => window.localStorage.removeItem(k));
}

export function getStorageUsage(userId: string): { keys: number; bytes: number; kilobytes: string } {
  if (typeof window === 'undefined' || !userId) {
    return { keys: 0, bytes: 0, kilobytes: '0.0' };
  }
  const userPrefix = `${PREFIX}:${userId.trim()}:`;
  let keys = 0;
  let bytes = 0;
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(userPrefix)) {
      const value = window.localStorage.getItem(key) ?? '';
      keys += 1;
      bytes += (key.length + value.length) * 2;
    }
  }
  return { keys, bytes, kilobytes: (bytes / 1024).toFixed(1) };
}

export function getUserStorage(userId: string) {
  return {
    getItem: <T = unknown>(module: string, itemKey?: string) => getItem<T>(userId, module, itemKey),
    setItem: (module: string, value: unknown, itemKey?: string) => setItem(userId, module, value, itemKey),
    removeItem: (module: string, itemKey?: string) => removeItem(userId, module, itemKey),
    clear: () => clearUserStorage(userId),
    getUsage: () => getStorageUsage(userId),
  };
}

let activeStorageUserId: string | null = null;

export function setActiveStorageUser(userId: string | null): void {
  activeStorageUserId = userId ? userId.trim() : null;
}

export function getActiveStorageUser(): string | null {
  return activeStorageUserId;
}

/**
 * Zustand-compatible StateStorage adapter that isolates persisted store state
 * inside `studyOS:{activeUserId}:{module}` and blocks writes when unauthenticated.
 */
export function createUserScopedStateStorage(moduleName: string) {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === 'undefined' || !activeStorageUserId) return null;
      return window.localStorage.getItem(buildUserKey(activeStorageUserId, moduleName, name));
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === 'undefined' || !activeStorageUserId) return;
      try {
        window.localStorage.setItem(buildUserKey(activeStorageUserId, moduleName, name), value);
      } catch {
        // Ignore storage quota errors
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === 'undefined' || !activeStorageUserId) return;
      window.localStorage.removeItem(buildUserKey(activeStorageUserId, moduleName, name));
    },
  };
}
