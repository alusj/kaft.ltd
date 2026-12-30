import { lazy, type ComponentType } from "react";

/**
 * Every deploy gives the page files new names, and the live site only keeps the
 * newest ones. A tab opened before a deploy still asks for the old names, gets a
 * 404 and used to land on the error page. When that happens we reload once to
 * pick up the current version.
 */
const KEY = "kaft:stale-build-reload";

export function isStaleBuildError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return /dynamically imported module|importing a module script failed|error loading dynamically imported|failed to load module script|unable to preload css|chunkloaderror|loading chunk/i.test(
    message,
  );
}

/** Reloads the page unless we already did so in the last 15 seconds. Returns true if a reload started. */
export function reloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 15_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Storage blocked: still reload, the browser will fetch the current page.
  }
  window.location.reload();
  return true;
}

/** React.lazy that reloads the page once if the page file is from an older deploy. */
export function lazyPage<T extends ComponentType>(load: () => Promise<{ default: T }>) {
  return lazy(() =>
    load().catch((error: unknown) => {
      if (isStaleBuildError(error) && reloadForNewBuild()) return new Promise<{ default: T }>(() => {});
      throw error;
    }),
  );
}

/** Vite fires this when a preloaded file of an older deploy is missing. */
export function listenForStaleBuilds() {
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForNewBuild()) event.preventDefault();
  });
}
