import {
  readStorageValue,
  removeStorageValue,
  writeStorageValue,
} from "../shared/utils/storage";

export const AUTH_TOKEN_KEY = "poster_token";

export function getAuthToken() {
  return readStorageValue(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string) {
  writeStorageValue(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  removeStorageValue(AUTH_TOKEN_KEY);
}
