/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
declare const __PORTABLE__: boolean
declare const __VERSION__: string
interface ImportMetaEnv {
  readonly VITE_GRUP_EN_LINIA?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_KEY?: string
}
