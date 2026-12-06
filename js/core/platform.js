// The frontend talks only to this stable platform boundary.
import { platform as apiPlatform, checkBackendHealth as apiHealthCheck } from "../adapters/api.js";

export const PLATFORM_MODE = "api";
export const platform = apiPlatform;
export const checkBackendHealth = apiHealthCheck;
