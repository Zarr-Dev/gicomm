import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const component = await readFile(new URL("../js/components/marketplace-dialogs.js", import.meta.url), "utf8");
const styles = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");

const selectionStart = component.indexOf("async function selectConversation(selection)");
const selectionEnd = component.indexOf("\n  function updateComposerControls()", selectionStart);
const selectionSource = component.slice(selectionStart, selectionEnd);
const sendStart = component.indexOf("async function sendCurrentMessage()");
const sendEnd = component.indexOf("\n  async function archiveCurrentConversation()", sendStart);
const sendSource = component.slice(sendStart, sendEnd);

test("switching contacts is not blocked by an in-flight message send", () => {
  assert.ok(selectionStart >= 0 && selectionEnd > selectionStart);
  assert.doesNotMatch(selectionSource, /if\s*\(inbox\.sending\)/);
  assert.match(selectionSource, /saveCurrentDraft\(\)/);
  assert.match(selectionSource, /restoreConversationDraft\(inbox\.current\)/);
});

test("conversation drafts are isolated by contact and restore text and image files", () => {
  assert.match(component, /function conversationDraftKey\(selection\)/);
  assert.match(component, /inbox\.drafts\.set\(key, \{ text, file \}\)/);
  assert.match(component, /inbox\.drafts\.get\(conversationDraftKey\(selection\)\)/);
  assert.match(component, /URL\.createObjectURL\(draft\.file\)/);
});

test("message sends require a server-confirmed message and avoid duplicate rendering", () => {
  assert.match(sendSource, /if \(!result\.data\?\.id\) throw new Error\("Pesan belum mendapat konfirmasi dari server\."/);
  assert.match(sendSource, /appendMessageOnce\(result\.data\)/);
  assert.match(sendSource, /imageSent = true;[\s\S]*?await refreshConversations\(\)/);
  assert.match(component, /function appendMessageOnce\(message\)/);
  assert.match(component, /inbox\.messages\.some\(\(item\) => item\.id === message\.id\)/);
});

test("failed text or image sends preserve only the unsent part as a conversation draft", () => {
  assert.match(sendSource, /const remainingDraft = \{ text: textSent \? "" : text, file: imageSent \? null : file \}/);
  assert.match(sendSource, /inbox\.drafts\.set\(draftKey, remainingDraft\)/);
  assert.match(sendSource, /Lampiran tetap tersimpan sebagai draft/);
  assert.match(sendSource, /updateComposerControls\(\);[\s\S]*if \(isStillCurrent\(\)\) input\?\.focus/);
  assert.match(component, /if \(input\) input\.disabled = inbox\.sending/);
  assert.match(component, /if \(attachButton\) attachButton\.disabled = inbox\.sending/);
});

test("contact switching resets the previous thread scroll and shows a loading state", () => {
  assert.match(selectionSource, /feed\.scrollTop = 0/);
  assert.match(selectionSource, /Memuat pesan/);
  assert.match(selectionSource, /selectionToken !== inbox\.selectionSequence/);
  assert.match(selectionSource, /data-message-retry/);
  assert.match(component, /if \(target\.hasAttribute\("data-message-retry"\)\)/);
});

test("message contact switching and message arrival do not animate", () => {
  const refinement = styles.split("/* Messaging refinement:")[1] || "";
  assert.match(refinement, /\.message-contact-row[\s\S]*transition:\s*none !important/);
  assert.match(refinement, /\.message-chat-panel,[\s\S]*\.message-row \.message-bubble[\s\S]*animation:\s*none !important/);
  assert.match(refinement, /\.message-contact-row:active[\s\S]*transform:\s*none !important/);
});


test("chat offers per-thread search, local pinning, and translation beneath incoming messages", () => {
  assert.match(component, /id="messageThreadSearch"/);
  assert.match(component, /function togglePinnedConversation\(\)/);
  assert.match(component, /localStorage\.setItem\(inbox\.pinnedStorageKey/);
  assert.match(component, /data-translate-message=/);
  assert.match(component, /data-toggle-translation=/);
  assert.match(component, /<p data-i18n-skip>/);
  assert.match(component, /window\.addEventListener\("gicomm:languagechange"/);
});

test("wishlist supports sorting, filtering, and user-initiated share or copy", () => {
  assert.match(component, /id="wishlistDialogSort"/);
  assert.match(component, /data-wishlist-filter=/);
  assert.match(component, /data-wishlist-share/);
  assert.match(component, /async function shareWishlist\(\)/);
  assert.match(component, /navigator\.share|navigator\.clipboard\?\.writeText/);
});
