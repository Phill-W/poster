export function readStorageValue(key: string) {
  return window.localStorage.getItem(key);
}

export function writeStorageValue(key: string, value: string) {
  window.localStorage.setItem(key, value);
}

export function removeStorageValue(key: string) {
  window.localStorage.removeItem(key);
}
