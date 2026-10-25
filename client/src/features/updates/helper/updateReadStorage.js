const sessionReads = new Set();

export function updateReadKey(userId, updateId) {
  return `spid:update:read:${userId}:${updateId}`;
}

export function isUpdateRead(userId, updateId) {
  if (!userId || !updateId) return false;
  const key = updateReadKey(userId, updateId);
  if (sessionReads.has(key)) return true;
  try {
    return globalThis.localStorage?.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function markUpdateRead(userId, updateId) {
  if (!userId || !updateId) return false;
  const key = updateReadKey(userId, updateId);
  sessionReads.add(key);
  let persisted;
  try {
    globalThis.localStorage?.setItem(key, "1");
    persisted = globalThis.localStorage?.getItem(key) === "1";
  } catch {
    persisted = false;
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("spid:update-read", { detail: { userId, updateId } }));
  return persisted;
}
