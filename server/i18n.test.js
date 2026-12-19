import test from "node:test";
import assert from "node:assert/strict";
import {
  SUPPORTED_LANGUAGES,
  translateText,
  getLocaleTag,
  formatCurrency,
} from "../js/core/i18n.js";

test("Gicomm exposes the ten configured interface locales", () => {
  assert.deepEqual(SUPPORTED_LANGUAGES.map((item) => item.code), [
    "id", "en", "zh-CN", "ja", "ko", "es", "fr", "de", "pt-BR", "ar",
  ]);
});

test("locale columns remain aligned when either Spanish or French is absent", () => {
  // This row lacks Spanish; French, German, Portuguese, and Arabic must retain their own values.
  assert.equal(translateText("Menyiapkan etalase...", "fr"), "Préparation du catalogue...");
  assert.equal(translateText("Menyiapkan etalase...", "de"), "Marktplatz wird vorbereitet …");
  assert.equal(translateText("Menyiapkan etalase...", "pt-BR"), "Preparando a vitrine...");
  assert.equal(translateText("Menyiapkan etalase...", "ar"), "جارٍ تجهيز السوق...");
  assert.equal(translateText("Menyiapkan etalase...", "es"), "Preparando el catálogo...");

  // This row lacks French; its Spanish column must not be shifted into French.
  assert.equal(translateText("DIBUAT UNTUK PENJELAJAH", "es"), "HECHO PARA EXPLORADORES");
  assert.equal(translateText("DIBUAT UNTUK PENJELAJAH", "fr"), "CRÉÉ POUR LES EXPLORATEURS");
  assert.equal(translateText("DIBUAT UNTUK PENJELAJAH", "de"), "FÜR ENTDECKER GEMACHT");
  assert.equal(translateText("DIBUAT UNTUK PENJELAJAH", "pt-BR"), "FEITO PARA QUEM EXPLORA");
  assert.equal(translateText("DIBUAT UNTUK PENJELAJAH", "ar"), "صُمم للمستكشفين");
});

test("core controls translate consistently across key locales", () => {
  assert.equal(translateText("Masuk", "en"), "Sign in");
  assert.equal(translateText("Masuk", "zh-CN"), "登录");
  assert.equal(translateText("Masuk", "ja"), "ログイン");
  assert.equal(translateText("Masuk", "ko"), "로그인");
  assert.equal(translateText("Masuk", "fr"), "Se connecter");
  assert.equal(translateText("Masuk", "de"), "Anmelden");
  assert.equal(translateText("Masuk", "pt-BR"), "Entrar");
  assert.equal(translateText("Masuk", "ar"), "تسجيل الدخول");
});

test("dashboard, admin, and shared page strings translate in all supported locales", () => {
  assert.equal(translateText("Gicomm — Dashboard", "id"), "Gicomm — Dasbor");
  assert.equal(translateText("Urutan", "de"), "Reihenfolge");
  assert.equal(translateText("Discover. Trade. Grow.", "es"), "Descubre. Intercambia. Crece.");
  assert.equal(translateText("Library belum tersedia", "ja"), "ライブラリはまだ利用できません");
  assert.equal(translateText("Banner tidak dapat dimuat", "fr"), "Impossible de charger les bannières");
  assert.equal(translateText("Tautan produk tidak valid.", "ar"), "رابط المنتج غير صالح.");
  assert.equal(translateText("Tolak", "es"), "Rechazar");
  assert.equal(translateText("Menunggu review", "es"), "Pendiente de revisión");
  assert.equal(translateText("Menunggu moderasi", "es"), "En espera de moderación");
});

test("dynamic catalog counts are localized without altering values", () => {
  assert.equal(translateText("3 dari 12 karya tersedia", "en"), "3 of 12 creations available");
  assert.equal(translateText("4 karya", "ja"), "4件の作品");
});

test("user-authored content is returned unchanged when it has no translation key", () => {
  const title = "My Original Digital Product — v2";
  assert.equal(translateText(title, "ja"), title);
});

test("locale-aware formatting uses the selected language locale", () => {
  assert.equal(getLocaleTag("ja"), "ja-JP");
  assert.equal(getLocaleTag("ar"), "ar");
  assert.match(formatCurrency(125000, "IDR"), /Rp|IDR/);
});
