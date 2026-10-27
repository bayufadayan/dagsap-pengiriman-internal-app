const sessionReads = new Map();

export function updateReadKey(userId) {
  return `spid:update:read:${userId}`;
}

function hasReadVersion(readUpdate, version) {
  const format = /^(\d{4})\.(0[1-9]|1[0-2])\/([1-9]\d*)$/;
  const saved = format.exec(readUpdate?.version ?? "");
  const requested = format.exec(version ?? "");
  if (!saved || !requested) return false;
  const savedParts = saved.slice(1).map(Number);
  const requestedParts = requested.slice(1).map(Number);
  if (!savedParts.every(Number.isSafeInteger) || !requestedParts.every(Number.isSafeInteger))
    return false;
  for (let index = 0; index < savedParts.length; index++) {
    if (savedParts[index] !== requestedParts[index])
      return savedParts[index] > requestedParts[index];
  }
  return true;
}

function getReadUpdate(key) {
  let readUpdate = sessionReads.get(key);
  try {
    const stored = JSON.parse(globalThis.localStorage?.getItem(key) ?? "null");
    if (stored && (!readUpdate || hasReadVersion(stored, readUpdate.version))) readUpdate = stored;
  } catch {
    return readUpdate;
  }
  return readUpdate;
}

export function isUpdateRead(userId, update) {
  if (!userId || !update?.id || !update.version) return false;
  const key = updateReadKey(userId);
  if (hasReadVersion(getReadUpdate(key), update.version)) return true;
  try {
    return globalThis.localStorage?.getItem(`${key}:${update.id}`) === "1";
  } catch {
    return false;
  }
}

export function markUpdateRead(userId, update) {
  if (!userId || !update?.id || !update.version) return false;
  const key = updateReadKey(userId);
  const previous = getReadUpdate(key);
  const readUpdate = hasReadVersion(previous, update.version)
    ? previous
    : { update_id: update.id, version: update.version };
  sessionReads.set(key, readUpdate);
  const value = JSON.stringify(readUpdate);
  let persisted;
  try {
    globalThis.localStorage?.setItem(key, value);
    persisted = globalThis.localStorage?.getItem(key) === value;
  } catch {
    persisted = false;
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("spid:update-read", { detail: { userId, updateId: update.id } }),
    );
  return persisted;
}
