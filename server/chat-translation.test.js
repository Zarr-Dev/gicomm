import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  browserTranslationAvailable,
  translateIncomingMessage,
} from "../js/components/chat-translation.js";

test("translation uses feature detection and degrades cleanly without browser AI APIs", async () => {
  const oldTranslator = globalThis.Translator;
  const oldDetector = globalThis.LanguageDetector;
  try {
    globalThis.Translator = undefined;
    globalThis.LanguageDetector = undefined;
    assert.equal(browserTranslationAvailable(), false);
    await assert.rejects(
      translateIncomingMessage("Bonjour, comment allez-vous ?", "id"),
      /browser|Translator|AI/i,
    );
  } finally {
    if (oldTranslator === undefined) delete globalThis.Translator;
    else globalThis.Translator = oldTranslator;
    if (oldDetector === undefined) delete globalThis.LanguageDetector;
    else globalThis.LanguageDetector = oldDetector;
  }
});

test("on-device chat translator contains no external network transport", async () => {
  const source = await readFile(new URL("../js/components/chat-translation.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /fetch\s*\(|XMLHttpRequest|WebSocket/);
  for (const code of ["en", "id", "es", "fr", "de", "pt", "ja", "zh", "ar", "hi"]) {
    assert.match(source, new RegExp('"' + code + '"'));
  }
});


test("chat translations split oversized messages to respect the on-device model quota", async () => {
  const source = await readFile(new URL("../js/components/chat-translation.js", import.meta.url), "utf8");
  assert.match(source, /measureInputUsage\(content\)/);
  assert.match(source, /while \(remaining\.length\)/);
  assert.match(source, /translatedChunks\.join\(""\)/);
  assert.match(source, /AI Translator tidak menghasilkan terjemahan lengkap/);
  assert.match(source, /translator\.destroy\?\.\(\)/);
});
