/// <reference types="vite/client" />

/** Public runtime config injected by the server (see server/_core/publicConfig.ts). */
interface ManusPublicConfig {
  projectId?: string;
  oauthPortalUrl?: string;
  apiUrl?: string;
  apiBrowserKey?: string;
}

interface Window {
  __MANUS_CONFIG__?: ManusPublicConfig;
}
