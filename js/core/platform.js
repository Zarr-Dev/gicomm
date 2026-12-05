// The frontend talks only to this stable platform boundary.
import { platform as apiPlatform } from "../adapters/api.js";

export const PLATFORM_MODE = "api";
export const platform = apiPlatform;
