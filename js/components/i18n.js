const messages = [
  "Marketplace", "Explore", "Explore products", "Wishlist", "Sign in", "Sign up",
  "Sign in / Sign up", "Sign out", "Account", "Dashboard", "Saved", "Search",
  "Categories", "Browse categories", "Featured digital work", "Sort", "Newest",
  "Name A–Z", "Lowest price", "Highest price", "Overview", "Library", "My library",
  "Orders", "Seller access", "Settings", "Save profile", "Save preferences",
  "Clear wishlist", "Digital products", "Digital services", "Home", "Try again",
  "Language", "Switch to dark mode", "Switch to light mode", "Buy now", "Price",
  "Loading...", "Create an account", "Terms & policies", "Back to marketplace",
];

export const SUPPORTED_LANGUAGES = [
  { code: "en", locale: "en", label: "English" },
  { code: "id", locale: "id-ID", label: "Bahasa Indonesia" },
  { code: "es", locale: "es", label: "Español" },
  { code: "fr", locale: "fr", label: "Français" },
  { code: "de", locale: "de", label: "Deutsch" },
  { code: "pt", locale: "pt-BR", label: "Português" },
  { code: "ja", locale: "ja", label: "日本語" },
  { code: "zh", locale: "zh-Hans", label: "中文 (普通话)" },
  { code: "ar", locale: "ar", label: "العربية" },
  { code: "hi", locale: "hi", label: "हिन्दी" },
];

const translations = {
  id: [
    "Marketplace", "Jelajahi", "Jelajahi produk", "Daftar keinginan", "Masuk", "Daftar",
    "Masuk / Daftar", "Keluar", "Akun", "Dasbor", "Tersimpan", "Cari",
    "Kategori", "Jelajahi kategori", "Karya digital pilihan", "Urutkan", "Terbaru",
    "Nama A–Z", "Harga terendah", "Harga tertinggi", "Ringkasan", "Perpustakaan",
    "Perpustakaan saya", "Pesanan", "Akses Penjual", "Pengaturan", "Simpan profil",
    "Simpan preferensi", "Hapus daftar keinginan", "Produk digital", "Layanan digital",
    "Beranda", "Coba lagi", "Bahasa", "Aktifkan tema gelap", "Aktifkan tema terang",
    "Beli sekarang", "Harga", "Memuat...", "Buat akun", "Ketentuan & kebijakan",
    "Kembali ke marketplace",
  ],
  es: [
    "Mercado", "Explorar", "Explorar productos", "Lista de deseos", "Iniciar sesión",
    "Registrarse", "Iniciar sesión / Registrarse", "Cerrar sesión", "Cuenta", "Panel",
    "Guardados", "Buscar", "Categorías", "Explorar categorías", "Contenido digital destacado",
    "Ordenar", "Más recientes", "Nombre A–Z", "Menor precio", "Mayor precio", "Resumen",
    "Biblioteca", "Mi biblioteca", "Pedidos", "Acceso de vendedor", "Configuración",
    "Guardar perfil", "Guardar preferencias", "Vaciar lista de deseos", "Productos digitales",
    "Servicios digitales", "Inicio", "Reintentar", "Idioma", "Activar modo oscuro",
    "Activar modo claro", "Comprar ahora", "Precio", "Cargando...", "Crear una cuenta",
    "Términos y políticas", "Volver al mercado",
  ],
  fr: [
    "Marketplace", "Explorer", "Explorer les produits", "Liste de souhaits", "Se connecter",
    "S’inscrire", "Connexion / Inscription", "Se déconnecter", "Compte", "Tableau de bord",
    "Enregistrés", "Rechercher", "Catégories", "Parcourir les catégories", "Créations numériques à la une",
    "Trier", "Plus récents", "Nom A–Z", "Prix le plus bas", "Prix le plus élevé", "Aperçu",
    "Bibliothèque", "Ma bibliothèque", "Commandes", "Accès vendeur", "Paramètres",
    "Enregistrer le profil", "Enregistrer les préférences", "Vider la liste de souhaits",
    "Produits numériques", "Services numériques", "Accueil", "Réessayer", "Langue",
    "Activer le thème sombre", "Activer le thème clair", "Acheter", "Prix", "Chargement...",
    "Créer un compte", "Conditions et politiques", "Retour au marketplace",
  ],
  de: [
    "Marktplatz", "Entdecken", "Produkte entdecken", "Wunschliste", "Anmelden", "Registrieren",
    "Anmelden / Registrieren", "Abmelden", "Konto", "Dashboard", "Gespeichert", "Suchen",
    "Kategorien", "Kategorien durchsuchen", "Ausgewählte digitale Werke", "Sortieren", "Neueste",
    "Name A–Z", "Niedrigster Preis", "Höchster Preis", "Übersicht", "Bibliothek", "Meine Bibliothek",
    "Bestellungen", "Verkäuferzugang", "Einstellungen", "Profil speichern", "Einstellungen speichern",
    "Wunschliste leeren", "Digitale Produkte", "Digitale Dienstleistungen", "Startseite", "Erneut versuchen",
    "Sprache", "Dunkles Design aktivieren", "Helles Design aktivieren", "Jetzt kaufen", "Preis",
    "Wird geladen...", "Konto erstellen", "Nutzungsbedingungen & Richtlinien", "Zurück zum Marktplatz",
  ],
  pt: [
    "Marketplace", "Explorar", "Explorar produtos", "Lista de desejos", "Entrar", "Cadastrar",
    "Entrar / Cadastrar", "Sair", "Conta", "Painel", "Salvos", "Pesquisar", "Categorias",
    "Explorar categorias", "Trabalhos digitais em destaque", "Ordenar", "Mais recentes", "Nome A–Z",
    "Menor preço", "Maior preço", "Visão geral", "Biblioteca", "Minha biblioteca", "Pedidos",
    "Acesso de vendedor", "Configurações", "Salvar perfil", "Salvar preferências",
    "Limpar lista de desejos", "Produtos digitais", "Serviços digitais", "Início", "Tentar novamente",
    "Idioma", "Ativar tema escuro", "Ativar tema claro", "Comprar agora", "Preço", "Carregando...",
    "Criar uma conta", "Termos e políticas", "Voltar ao marketplace",
  ],
  ja: [
    "マーケットプレイス", "見る", "商品を見る", "ほしい物リスト", "ログイン", "新規登録",
    "ログイン / 新規登録", "ログアウト", "アカウント", "ダッシュボード", "保存済み", "検索",
    "カテゴリー", "カテゴリーを見る", "おすすめのデジタル作品", "並べ替え", "新着順", "名前順 A–Z",
    "価格の安い順", "価格の高い順", "概要", "ライブラリ", "マイライブラリ", "注文",
    "販売者アクセス", "設定", "プロフィールを保存", "設定を保存", "ほしい物リストを空にする",
    "デジタル商品", "デジタルサービス", "ホーム", "再試行", "言語", "ダークモードにする",
    "ライトモードにする", "購入する", "価格", "読み込み中...", "アカウントを作成",
    "利用規約とポリシー", "マーケットプレイスに戻る",
  ],
  zh: [
    "数字商品市场", "浏览", "浏览商品", "愿望清单", "登录", "注册", "登录 / 注册", "退出登录",
    "账户", "控制面板", "已收藏", "搜索", "分类", "浏览分类", "精选数字作品", "排序", "最新",
    "名称 A–Z", "价格从低到高", "价格从高到低", "概览", "资料库", "我的资料库", "订单",
    "卖家权限", "设置", "保存个人资料", "保存偏好", "清空愿望清单", "数字商品", "数字服务",
    "首页", "重试", "语言", "切换到深色模式", "切换到浅色模式", "立即购买", "价格", "加载中...",
    "创建账户", "条款与政策", "返回商品市场",
  ],
  ar: [
    "السوق", "استكشف", "استكشف المنتجات", "قائمة الرغبات", "تسجيل الدخول", "إنشاء حساب",
    "تسجيل الدخول / إنشاء حساب", "تسجيل الخروج", "الحساب", "لوحة التحكم", "المحفوظات", "بحث",
    "الفئات", "تصفح الفئات", "أعمال رقمية مميزة", "ترتيب", "الأحدث", "الاسم أ–ي",
    "السعر الأقل", "السعر الأعلى", "نظرة عامة", "المكتبة", "مكتبتي", "الطلبات", "صلاحية البائع",
    "الإعدادات", "حفظ الملف الشخصي", "حفظ التفضيلات", "مسح قائمة الرغبات", "منتجات رقمية",
    "خدمات رقمية", "الرئيسية", "حاول مرة أخرى", "اللغة", "تفعيل الوضع الداكن", "تفعيل الوضع الفاتح",
    "اشتر الآن", "السعر", "جارٍ التحميل...", "إنشاء حساب", "الشروط والسياسات", "العودة إلى السوق",
  ],
  hi: [
    "मार्केटप्लेस", "खोजें", "उत्पाद खोजें", "इच्छा-सूची", "साइन इन", "साइन अप",
    "साइन इन / साइन अप", "साइन आउट", "खाता", "डैशबोर्ड", "सहेजे गए", "खोजें", "श्रेणियाँ",
    "श्रेणियाँ ब्राउज़ करें", "चुनिंदा डिजिटल रचनाएँ", "क्रमबद्ध करें", "नवीनतम", "नाम A–Z",
    "सबसे कम कीमत", "सबसे अधिक कीमत", "अवलोकन", "लाइब्रेरी", "मेरी लाइब्रेरी", "ऑर्डर",
    "विक्रेता पहुँच", "सेटिंग्स", "प्रोफ़ाइल सहेजें", "प्राथमिकताएँ सहेजें", "इच्छा-सूची साफ़ करें",
    "डिजिटल उत्पाद", "डिजिटल सेवाएँ", "होम", "फिर कोशिश करें", "भाषा", "डार्क मोड चालू करें",
    "लाइट मोड चालू करें", "अभी खरीदें", "कीमत", "लोड हो रहा है...", "खाता बनाएँ",
    "नियम और नीतियाँ", "मार्केटप्लेस पर वापस जाएँ",
  ],
};

const messageMaps = Object.fromEntries(
  Object.entries(translations).map(([locale, values]) => [
    locale,
    new Map(messages.map((message, index) => [message, values[index]])),
  ]),
);
if (Object.values(translations).some((values) => values.length !== messages.length)) {
  throw new Error("Every supported language must provide the same number of interface labels.");
}

export function translate(message, locale = "en") {
  return messageMaps[locale]?.get(message) || message;
}

const LANGUAGE_KEY = "gicomm-language";
const textSources = new WeakMap();
const appliedTexts = new WeakMap();
const attributeSources = new WeakMap();
const appliedAttributes = new WeakMap();
let activeLanguage = "en";
function storedLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return SUPPORTED_LANGUAGES.some((language) => language.code === saved) ? saved : "en";
  } catch {
    return "en";
  }
}

function languageLocale(code) {
  return SUPPORTED_LANGUAGES.find((language) => language.code === code)?.locale || "en";
}

function isUserContent(node) {
  return Boolean(node.parentElement?.closest(
    "script,style,textarea,[data-i18n-skip],.policy-text,.product-detail-description",
  ));
}

function localizeText(node) {
  if (isUserContent(node)) return;
  const current = node.nodeValue || "";
  const content = current.trim();
  if (!content) return;
  const knownSource = textSources.get(node);
  const source = knownSource !== undefined && current === appliedTexts.get(node)
    ? knownSource
    : content;
  textSources.set(node, source);
  const translated = translate(source, activeLanguage);
  const leading = current.match(/^\s*/)?.[0] || "";
  const trailing = current.match(/\s*$/)?.[0] || "";
  const result = leading + translated + trailing;
  if (node.nodeValue !== result) {
    appliedTexts.set(node, result);
    node.nodeValue = result;
  } else {
    appliedTexts.set(node, result);
  }
}

function localizeAttributes(element) {
  if (element.closest(".gicomm-preferences") || element.closest("[data-i18n-skip]")) return;
  const attributes = ["aria-label", "placeholder", "title"];
  let sources = attributeSources.get(element);
  let applied = appliedAttributes.get(element);
  if (!sources) {
    sources = new Map();
    applied = new Map();
    attributeSources.set(element, sources);
    appliedAttributes.set(element, applied);
  }
  for (const attribute of attributes) {
    if (!element.hasAttribute(attribute)) continue;
    const current = element.getAttribute(attribute);
    const source = sources.has(attribute) && current === applied.get(attribute)
      ? sources.get(attribute)
      : current;
    sources.set(attribute, source);
    const result = translate(source, activeLanguage);
    applied.set(attribute, result);
    if (current !== result) element.setAttribute(attribute, result);
  }
}

function localizeTree(root = document.body) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) localizeText(root);
  if (root.nodeType === Node.ELEMENT_NODE) localizeAttributes(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) localizeText(node);
  if (root.querySelectorAll) root.querySelectorAll("*").forEach(localizeAttributes);
}

function setTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", isDark ? "#100d19" : "#f7f6ff");
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    const label = translate(isDark ? "Switch to light mode" : "Switch to dark mode", activeLanguage);
    button.setAttribute("aria-label", label);
    button.title = label;
    button.textContent = isDark ? "☼" : "◐";
  });
  try {
    localStorage.setItem("gicomm-theme", isDark ? "dark" : "light");
  } catch {
    // Theme changes still apply for this page when browser storage is unavailable.
  }
}

function createPreferencesPanel() {
  const panel = document.createElement("aside");
  panel.className = "gicomm-preferences";
  panel.setAttribute("aria-label", "Display preferences");
  const languageLabel = document.createElement("label");
  const languageSelect = document.createElement("select");
  languageSelect.id = "gicommLanguage";
  languageSelect.setAttribute("aria-label", "Language");
  SUPPORTED_LANGUAGES.forEach((language) => {
    const option = document.createElement("option");
    option.value = language.code;
    option.textContent = language.label;
    languageSelect.append(option);
  });
  languageLabel.append(languageSelect);
  panel.append(languageLabel);
  if (!document.querySelector("[data-theme-toggle]")) {
    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.dataset.themeToggle = "true";
    themeButton.className = "gicomm-theme-button";
    themeButton.textContent = "◐";
    panel.append(themeButton);
  }
  document.body.append(panel);
  return languageSelect;
}

export function initSitePreferences() {
  if (typeof document === "undefined" || !document.body || document.body.dataset.preferencesReady) return;
  document.body.dataset.preferencesReady = "true";
  const selector = createPreferencesPanel();
  activeLanguage = storedLanguage();
  selector.value = activeLanguage;

  const setLanguage = (language) => {
    activeLanguage = language;
    document.documentElement.lang = language === "zh" ? "zh-Hans" : language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    selector.value = language;
    selector.setAttribute("aria-label", translate("Language", language));
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // The selected language remains active for this page when storage is unavailable.
    }
    localizeTree();
    setTheme(document.body.classList.contains("dark") ? "dark" : "light");
  };

  selector.addEventListener("change", () => setLanguage(selector.value));
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(document.body.classList.contains("dark") ? "light" : "dark");
    });
  });

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem("gicomm-theme") === "dark" ? "dark" : "light";
  } catch {
    savedTheme = "light";
  }
  document.body.classList.toggle("dark", savedTheme === "dark");
  setLanguage(activeLanguage);

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") localizeText(record.target);
      if (record.type === "attributes") localizeAttributes(record.target);
      record.addedNodes?.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) localizeTree(node);
      });
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-label", "placeholder", "title"],
  });
}
