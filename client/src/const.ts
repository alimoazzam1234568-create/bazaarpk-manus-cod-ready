/**
 * Platform login helpers.
 *
 * The public runtime config is injected by the server
 * (window.__MANUS_CONFIG__, see server/_core/publicConfig.ts) and only
 * ever contains public values — no secrets reach the browser.
 */
export function getLoginUrl(returnPath?: string): string {
  const config = window.__MANUS_CONFIG__;
  const portalUrl = config?.oauthPortalUrl ?? "";
  const projectId = config?.projectId ?? "";
  const redirectUri = returnPath ?? window.location.href;
  const state = btoa(JSON.stringify({ redirectUri, projectId }));
  const params = new URLSearchParams({
    clientId: projectId,
    redirectUri,
    state,
  });
  if (!portalUrl) return redirectUri;
  return `${portalUrl.replace(/\/$/, "")}/app-auth?${params.toString()}`;
}

export function startLogin(returnPath?: string): void {
  window.location.href = getLoginUrl(returnPath);
}
