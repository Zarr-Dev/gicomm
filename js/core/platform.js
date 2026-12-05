// Provider selection is centralized here. UI modules must not import vendor SDKs.
// Replace this adapter with a trusted backend adapter when the production backend is ready.
import { platform as localDemoPlatform } from "../adapters/local-demo.js";

export const PLATFORM_MODE = "local-demo";
export const platform = localDemoPlatform;
