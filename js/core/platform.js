// The frontend talks only to this stable platform boundary.
import { platform as apiPlatform } from "../adapters/api.js?v=3";

export const PLATFORM_MODE = "api";
export const platform = apiPlatform;
