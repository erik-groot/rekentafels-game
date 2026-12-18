/// <reference types="svelte" />
/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** 'off' in de openbare versie (GitHub Pages): geen back-up naar een server. */
  readonly VITE_SYNC?: string;
}
