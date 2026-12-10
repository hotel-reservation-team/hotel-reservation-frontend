
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_ADMIN_PROFILE_ENDPOINT?: string;
  readonly VITE_ADMIN_PASSWORD_ENDPOINT?: string;
  readonly VITE_DASHBOARD_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
