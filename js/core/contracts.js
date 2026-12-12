/**
 * Gicomm platform port contract (JSDoc).
 *
 * A production adapter must implement the same application-facing operations:
 * - Auth: getUser, signUp, signInWithPassword, signOut, updateUser.
 * - Data: from(table) query operations used by current repositories.
 * - Storage: upload/remove/createSignedUrl.
 * - Functions: invoke(name, { body }).
 *
 * The UI imports only js/core/platform.js. Provider-specific SDKs and credentials
 * belong inside adapters and must never be imported by page modules.
 *
 * Important: a browser-only adapter cannot provide trusted authentication,
 * authorization, moderation, or data isolation. Use this adapter only for local
 * development and previewing UI flows.
 */
export const PLATFORM_PORT_VERSION = 1;
