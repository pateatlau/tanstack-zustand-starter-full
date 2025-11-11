/// <reference types="vite/client" />
/// <reference types="jest" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_GRAPHQL_URL?: string
  readonly VITE_USE_INLINE_MOCKS?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
