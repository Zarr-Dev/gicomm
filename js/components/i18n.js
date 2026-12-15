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

const extraMessages = [
  "Your Gicomm buddy", "Let’s make this easy", "Profile", "Email", "Interests", "Discovery", "Finish",
  "Step 1 of 6 · Profile", "First up, what should we call you?", "Pick a name and a username that feels like you.",
  "Your name", "Username", "Email address", "Make a password only you know.",
  "At least 12 characters. It stays private—always.", "One more time", "What kind of stuff are you into?",
  "Pick up to three favorites—or skip this one. You can change them anytime.",
  "Where did you first spot Gicomm?", "Just curious. This one’s totally optional.",
  "One tiny checkbox and you’re in.", "Create my account", "Creating your account…", "Open my dashboard",
  "Already a member?", "Search saved items", "Sort by", "Share wishlist", "Copy wishlist", "Wishlist copied.",
  "Search in conversation", "Translate", "Show original", "Translation unavailable in this browser.",
  "Account mode", "Demo mode", "This demo account is saved only in this browser.",
  "Language and appearance", "Save settings", "Your account is active",
];

const extraTranslations = {
  id: [
    "Asisten Gicomm", "Kita buat ini mudah", "Profil", "Email", "Minat", "Sumber informasi", "Selesai",
    "Langkah 1 dari 6 · Profil", "Pertama, siapa nama yang ingin digunakan?", "Pilih nama dan username yang paling cocok untukmu.",
    "Nama", "Username", "Alamat email", "Buat kata sandi yang hanya kamu ketahui.",
    "Minimal 12 karakter. Kata sandimu tetap pribadi.", "Sekali lagi", "Apa yang kamu sukai?",
    "Pilih hingga tiga favorit, atau lewati. Kamu bisa mengubahnya kapan saja.",
    "Dari mana kamu pertama kali mengenal Gicomm?", "Hanya ingin tahu. Pertanyaan ini opsional.",
    "Satu centang kecil lagi, lalu selesai.", "Buat akun saya", "Sedang membuat akun…", "Buka dasbor saya",
    "Sudah punya akun?", "Cari item tersimpan", "Urutkan berdasarkan", "Bagikan wishlist", "Salin wishlist", "Wishlist berhasil disalin.",
    "Cari dalam percakapan", "Terjemahkan", "Tampilkan teks asli", "Terjemahan tidak tersedia di browser ini.",
    "Mode akun", "Mode demo", "Akun demo ini hanya disimpan di browser ini.",
    "Bahasa dan tampilan", "Simpan pengaturan", "Akun kamu aktif",
  ],
  es: [
    "Tu asistente de Gicomm", "Hagámoslo sencillo", "Perfil", "Correo", "Intereses", "Cómo nos conociste", "Finalizar",
    "Paso 1 de 6 · Perfil", "Para empezar, ¿cómo te llamamos?", "Elige un nombre y un usuario que te representen.",
    "Tu nombre", "Nombre de usuario", "Dirección de correo", "Crea una contraseña que solo tú conozcas.",
    "Al menos 12 caracteres. Tu contraseña siempre será privada.", "Una vez más", "¿Qué cosas te interesan?",
    "Elige hasta tres favoritos o sáltate esta pregunta. Puedes cambiarlos cuando quieras.",
    "¿Dónde conociste Gicomm?", "Solo tenemos curiosidad. Esta pregunta es opcional.",
    "Una pequeña casilla y listo.", "Crear mi cuenta", "Creando tu cuenta…", "Abrir mi panel",
    "¿Ya tienes una cuenta?", "Buscar elementos guardados", "Ordenar por", "Compartir lista", "Copiar lista", "Lista copiada.",
    "Buscar en la conversación", "Traducir", "Mostrar original", "La traducción no está disponible en este navegador.",
    "Modo de cuenta", "Modo de demostración", "Esta cuenta de demostración solo se guarda en este navegador.",
    "Idioma y apariencia", "Guardar ajustes", "Tu cuenta está activa",
  ],
  fr: [
    "Votre assistant Gicomm", "Simplifions les choses", "Profil", "E-mail", "Centres d’intérêt", "Découverte", "Terminer",
    "Étape 1 sur 6 · Profil", "Pour commencer, comment devons-nous vous appeler ?", "Choisissez un nom et un identifiant qui vous ressemblent.",
    "Votre nom", "Nom d’utilisateur", "Adresse e-mail", "Créez un mot de passe que vous seul connaissez.",
    "12 caractères minimum. Votre mot de passe reste privé.", "Encore une fois", "Qu’est-ce qui vous intéresse ?",
    "Choisissez jusqu’à trois favoris ou passez cette question. Vous pourrez les modifier plus tard.",
    "Comment avez-vous découvert Gicomm ?", "Simple curiosité. Cette question est facultative.",
    "Une petite case à cocher et c’est terminé.", "Créer mon compte", "Création de votre compte…", "Ouvrir mon tableau de bord",
    "Vous avez déjà un compte ?", "Rechercher les éléments enregistrés", "Trier par", "Partager la liste", "Copier la liste", "Liste copiée.",
    "Rechercher dans la conversation", "Traduire", "Afficher l’original", "La traduction n’est pas disponible dans ce navigateur.",
    "Mode du compte", "Mode démo", "Ce compte de démonstration est enregistré uniquement dans ce navigateur.",
    "Langue et apparence", "Enregistrer les paramètres", "Votre compte est actif",
  ],
  de: [
    "Dein Gicomm-Assistent", "Wir machen es einfach", "Profil", "E-Mail", "Interessen", "Entdeckung", "Fertig",
    "Schritt 1 von 6 · Profil", "Zuerst: Wie dürfen wir dich nennen?", "Wähle einen Namen und Benutzernamen, die zu dir passen.",
    "Dein Name", "Benutzername", "E-Mail-Adresse", "Erstelle ein Passwort, das nur du kennst.",
    "Mindestens 12 Zeichen. Dein Passwort bleibt privat.", "Noch einmal", "Wofür interessierst du dich?",
    "Wähle bis zu drei Favoriten oder überspringe diese Frage. Du kannst sie jederzeit ändern.",
    "Wie hast du Gicomm entdeckt?", "Nur aus Neugier. Diese Frage ist freiwillig.",
    "Noch ein kleines Häkchen, dann bist du fertig.", "Mein Konto erstellen", "Dein Konto wird erstellt…", "Mein Dashboard öffnen",
    "Schon ein Konto vorhanden?", "Gespeicherte Einträge suchen", "Sortieren nach", "Wunschliste teilen", "Wunschliste kopieren", "Wunschliste kopiert.",
    "Unterhaltung durchsuchen", "Übersetzen", "Original anzeigen", "Übersetzung ist in diesem Browser nicht verfügbar.",
    "Kontomodus", "Demomodus", "Dieses Demokonto wird nur in diesem Browser gespeichert.",
    "Sprache und Darstellung", "Einstellungen speichern", "Dein Konto ist aktiv",
  ],
  pt: [
    "Seu assistente Gicomm", "Vamos deixar tudo simples", "Perfil", "E-mail", "Interesses", "Descoberta", "Concluir",
    "Etapa 1 de 6 · Perfil", "Para começar, como podemos chamar você?", "Escolha um nome e um usuário que tenham a sua cara.",
    "Seu nome", "Nome de usuário", "Endereço de e-mail", "Crie uma senha que só você conheça.",
    "Pelo menos 12 caracteres. Sua senha permanece privada.", "Mais uma vez", "Do que você gosta?",
    "Escolha até três favoritos ou pule esta pergunta. Você pode mudar depois.",
    "Onde você conheceu a Gicomm?", "É só curiosidade. Esta pergunta é opcional.",
    "Só falta marcar uma caixinha.", "Criar minha conta", "Criando sua conta…", "Abrir meu painel",
    "Já tem uma conta?", "Pesquisar itens salvos", "Ordenar por", "Compartilhar lista", "Copiar lista", "Lista copiada.",
    "Pesquisar na conversa", "Traduzir", "Mostrar original", "A tradução não está disponível neste navegador.",
    "Modo da conta", "Modo de demonstração", "Esta conta de demonstração fica salva apenas neste navegador.",
    "Idioma e aparência", "Salvar configurações", "Sua conta está ativa",
  ],
  ja: [
    "Gicomm アシスタント", "簡単に進めましょう", "プロフィール", "メール", "興味", "きっかけ", "完了",
    "全6ステップ中 1 · プロフィール", "まず、お名前を教えてください。", "自分らしい名前とユーザー名を選んでください。",
    "名前", "ユーザー名", "メールアドレス", "自分だけが知っているパスワードを作成してください。",
    "12文字以上です。パスワードは非公開です。", "もう一度入力", "どんなことに興味がありますか？",
    "お気に入りを最大3つ選択するか、この質問をスキップできます。後で変更できます。",
    "どこで Gicomm を知りましたか？", "ちょっとした質問です。回答は任意です。",
    "最後にチェックを1つ入れて完了です。", "アカウントを作成", "アカウントを作成しています…", "ダッシュボードを開く",
    "すでにアカウントをお持ちですか？", "保存したアイテムを検索", "並べ替え", "ウィッシュリストを共有", "ウィッシュリストをコピー", "ウィッシュリストをコピーしました。",
    "会話内を検索", "翻訳", "原文を表示", "このブラウザーでは翻訳を利用できません。",
    "アカウントモード", "デモモード", "このデモアカウントはこのブラウザー内にのみ保存されます。",
    "言語と表示", "設定を保存", "アカウントは有効です",
  ],
  zh: [
    "Gicomm 助手", "让流程更简单", "个人资料", "电子邮箱", "兴趣", "了解渠道", "完成",
    "第 1 步，共 6 步 · 个人资料", "首先，我们该怎么称呼你？", "选择一个适合你的姓名和用户名。",
    "姓名", "用户名", "电子邮箱地址", "设置一个只有你知道的密码。",
    "至少 12 个字符。密码始终保持私密。", "再输入一次", "你对哪些内容感兴趣？",
    "最多选择三个收藏类别，也可以跳过。之后随时可以修改。",
    "你最初是在哪里发现 Gicomm 的？", "只是想了解一下，此问题可以跳过。",
    "勾选一个小选项就完成了。", "创建我的账户", "正在创建账户…", "打开我的控制面板",
    "已经有账户了吗？", "搜索已保存项目", "排序方式", "分享愿望清单", "复制愿望清单", "愿望清单已复制。",
    "搜索此对话", "翻译", "显示原文", "此浏览器暂不支持翻译。",
    "账户模式", "演示模式", "此演示账户仅保存在当前浏览器中。",
    "语言和外观", "保存设置", "你的账户已启用",
  ],
  ar: [
    "مساعد Gicomm", "لنجعل الأمر سهلاً", "الملف الشخصي", "البريد الإلكتروني", "الاهتمامات", "طريقة التعرف", "إنهاء",
    "الخطوة 1 من 6 · الملف الشخصي", "أولاً، ما الاسم الذي تفضل أن نناديك به؟", "اختر اسماً واسم مستخدم يناسبانك.",
    "اسمك", "اسم المستخدم", "عنوان البريد الإلكتروني", "أنشئ كلمة مرور لا يعرفها غيرك.",
    "12 حرفاً على الأقل. تظل كلمة المرور خاصة دائماً.", "مرة أخرى", "ما الأشياء التي تهتم بها؟",
    "اختر حتى ثلاثة مفضلات أو تخطَّ هذا السؤال. يمكنك تغييرها في أي وقت.",
    "أين تعرفت على Gicomm لأول مرة؟", "مجرد فضول. هذا السؤال اختياري تماماً.",
    "بقي مربع اختيار صغير ثم تنتهي العملية.", "إنشاء حسابي", "جارٍ إنشاء حسابك…", "فتح لوحة التحكم",
    "لديك حساب بالفعل؟", "البحث في العناصر المحفوظة", "ترتيب حسب", "مشاركة قائمة الرغبات", "نسخ قائمة الرغبات", "تم نسخ قائمة الرغبات.",
    "البحث في المحادثة", "ترجمة", "عرض النص الأصلي", "الترجمة غير متاحة في هذا المتصفح.",
    "وضع الحساب", "الوضع التجريبي", "يُحفظ هذا الحساب التجريبي في هذا المتصفح فقط.",
    "اللغة والمظهر", "حفظ الإعدادات", "حسابك نشط",
  ],
  hi: [
    "आपका Gicomm सहायक", "इसे आसान बनाते हैं", "प्रोफ़ाइल", "ईमेल", "रुचियाँ", "जानकारी का स्रोत", "समाप्त",
    "चरण 1 / 6 · प्रोफ़ाइल", "सबसे पहले, हम आपको किस नाम से बुलाएँ?", "अपना नाम और उपयोगकर्ता नाम चुनें।",
    "आपका नाम", "उपयोगकर्ता नाम", "ईमेल पता", "ऐसा पासवर्ड बनाएँ जिसे केवल आप जानते हों।",
    "कम से कम 12 अक्षर। आपका पासवर्ड निजी रहेगा।", "एक बार फिर", "आपकी रुचि किन चीज़ों में है?",
    "अधिकतम तीन पसंदीदा चुनें या इस प्रश्न को छोड़ दें। आप इन्हें कभी भी बदल सकते हैं।",
    "आपको Gicomm के बारे में पहली बार कहाँ पता चला?", "बस जानना चाहते हैं। यह प्रश्न वैकल्पिक है।",
    "बस एक छोटा-सा चेकबॉक्स और आप तैयार हैं।", "मेरा खाता बनाएँ", "आपका खाता बनाया जा रहा है…", "मेरा डैशबोर्ड खोलें",
    "क्या आपके पास पहले से खाता है?", "सहेजे गए आइटम खोजें", "क्रमबद्ध करें", "इच्छा-सूची साझा करें", "इच्छा-सूची कॉपी करें", "इच्छा-सूची कॉपी हो गई।",
    "बातचीत में खोजें", "अनुवाद करें", "मूल दिखाएँ", "इस ब्राउज़र में अनुवाद उपलब्ध नहीं है।",
    "खाता मोड", "डेमो मोड", "यह डेमो खाता केवल इसी ब्राउज़र में सहेजा जाता है।",
    "भाषा और दिखावट", "सेटिंग्स सहेजें", "आपका खाता सक्रिय है",
  ],
};

const chatWishlistMessages = [
  "Filter wishlist", "All", "Products", "Services", "Recently saved", "Lowest price", "Highest price", "Name A–Z",
  "Pin", "Pinned", "Unpin conversation", "Show translation", "Hide translation", "Translated to",
  "Already in selected language", "Checking message language on this device…", "Detecting language…",
  "Preparing translation on this device…", "This message is already in the selected language.",
  "Translation appears below the original message. It stays on this device.",
  "Translation is unavailable.", "Skip this question",
  "Your demo account is saved only in this browser. It will not sync to other devices.",
  "Your demo account is ready. Sign in later with the same email or username and password.",
];

const chatWishlistTranslations = {
  id: [
    "Filter wishlist", "Semua", "Produk", "Layanan", "Terbaru disimpan", "Harga terendah", "Harga tertinggi", "Nama A–Z",
    "Pin", "Disematkan", "Lepas sematan percakapan", "Tampilkan terjemahan", "Sembunyikan terjemahan", "Diterjemahkan ke",
    "Sudah menggunakan bahasa yang dipilih", "Memeriksa bahasa pesan di perangkat ini…", "Mendeteksi bahasa…",
    "Menyiapkan terjemahan di perangkat ini…", "Pesan ini sudah menggunakan bahasa yang dipilih.",
    "Terjemahan muncul di bawah pesan asli dan tetap berada di perangkat ini.",
    "Terjemahan tidak tersedia.", "Lewati pertanyaan",
    "Akun demo ini hanya disimpan di browser ini dan tidak disinkronkan ke perangkat lain.",
    "Akun demo siap. Kamu bisa masuk lagi nanti dengan email atau username dan kata sandi yang sama.",
  ],
  es: [
    "Filtrar lista", "Todo", "Productos", "Servicios", "Guardados recientemente", "Precio más bajo", "Precio más alto", "Nombre A–Z",
    "Fijar", "Fijado", "Desfijar conversación", "Mostrar traducción", "Ocultar traducción", "Traducido a",
    "Ya está en el idioma seleccionado", "Comprobando el idioma del mensaje en este dispositivo…", "Detectando idioma…",
    "Preparando la traducción en este dispositivo…", "Este mensaje ya está en el idioma seleccionado.",
    "La traducción aparece debajo del mensaje original y permanece en este dispositivo.",
    "La traducción no está disponible.", "Omitir esta pregunta",
    "Esta cuenta de demostración solo se guarda en este navegador y no se sincroniza con otros dispositivos.",
    "Tu cuenta de demostración está lista. Más tarde puedes iniciar sesión con el mismo correo o usuario y contraseña.",
  ],
  fr: [
    "Filtrer la liste", "Tout", "Produits", "Services", "Enregistrés récemment", "Prix le plus bas", "Prix le plus élevé", "Nom A–Z",
    "Épingler", "Épinglé", "Désépingler la conversation", "Afficher la traduction", "Masquer la traduction", "Traduit en",
    "Déjà dans la langue sélectionnée", "Vérification de la langue du message sur cet appareil…", "Détection de la langue…",
    "Préparation de la traduction sur cet appareil…", "Ce message est déjà dans la langue sélectionnée.",
    "La traduction apparaît sous le message original et reste sur cet appareil.",
    "La traduction n’est pas disponible.", "Ignorer cette question",
    "Ce compte de démonstration est enregistré uniquement dans ce navigateur et n’est pas synchronisé avec les autres appareils.",
    "Votre compte de démonstration est prêt. Vous pourrez vous connecter plus tard avec le même e-mail ou nom d’utilisateur et mot de passe.",
  ],
  de: [
    "Wunschliste filtern", "Alle", "Produkte", "Dienstleistungen", "Zuletzt gespeichert", "Niedrigster Preis", "Höchster Preis", "Name A–Z",
    "Anheften", "Angeheftet", "Unterhaltung lösen", "Übersetzung anzeigen", "Übersetzung ausblenden", "Übersetzt nach",
    "Bereits in der ausgewählten Sprache", "Nachrichtensprache auf diesem Gerät wird geprüft…", "Sprache wird erkannt…",
    "Übersetzung wird auf diesem Gerät vorbereitet…", "Diese Nachricht ist bereits in der ausgewählten Sprache.",
    "Die Übersetzung erscheint unter der Originalnachricht und bleibt auf diesem Gerät.",
    "Übersetzung ist nicht verfügbar.", "Diese Frage überspringen",
    "Dieses Demokonto wird nur in diesem Browser gespeichert und nicht mit anderen Geräten synchronisiert.",
    "Dein Demokonto ist bereit. Du kannst dich später mit derselben E-Mail-Adresse oder demselben Benutzernamen und Passwort anmelden.",
  ],
  pt: [
    "Filtrar lista", "Todos", "Produtos", "Serviços", "Salvos recentemente", "Menor preço", "Maior preço", "Nome A–Z",
    "Fixar", "Fixado", "Desafixar conversa", "Mostrar tradução", "Ocultar tradução", "Traduzido para",
    "Já está no idioma selecionado", "Verificando o idioma da mensagem neste dispositivo…", "Detectando idioma…",
    "Preparando a tradução neste dispositivo…", "Esta mensagem já está no idioma selecionado.",
    "A tradução aparece abaixo da mensagem original e permanece neste dispositivo.",
    "A tradução não está disponível.", "Pular esta pergunta",
    "Esta conta de demonstração fica salva apenas neste navegador e não é sincronizada com outros dispositivos.",
    "Sua conta de demonstração está pronta. Depois, entre com o mesmo e-mail ou nome de usuário e senha.",
  ],
  ja: [
    "ウィッシュリストを絞り込む", "すべて", "商品", "サービス", "最近保存した順", "価格の安い順", "価格の高い順", "名前 A–Z",
    "ピン留め", "ピン留め済み", "会話のピンを解除", "翻訳を表示", "翻訳を非表示", "翻訳先",
    "選択した言語と同じです", "この端末でメッセージの言語を確認しています…", "言語を検出しています…",
    "この端末で翻訳を準備しています…", "このメッセージはすでに選択した言語です。",
    "翻訳は元のメッセージの下に表示され、この端末内に保存されます。",
    "翻訳を利用できません。", "この質問をスキップ",
    "このデモアカウントはこのブラウザー内にのみ保存され、他の端末とは同期されません。",
    "デモアカウントの準備ができました。後で同じメールアドレスまたはユーザー名とパスワードでログインできます。",
  ],
  zh: [
    "筛选愿望清单", "全部", "产品", "服务", "最近保存", "价格从低到高", "价格从高到低", "名称 A–Z",
    "置顶", "已置顶", "取消会话置顶", "显示译文", "隐藏译文", "翻译目标语言",
    "消息已是所选语言", "正在此设备上检查消息语言…", "正在检测语言…",
    "正在此设备上准备翻译…", "此消息已经是所选语言。",
    "译文显示在原始消息下方，并保留在此设备上。",
    "暂时无法翻译。", "跳过此问题",
    "此演示账户仅保存在当前浏览器中，不会同步到其他设备。",
    "演示账户已准备就绪。之后可使用相同的电子邮箱或用户名和密码再次登录。",
  ],
  ar: [
    "تصفية قائمة الرغبات", "الكل", "المنتجات", "الخدمات", "المحفوظة مؤخراً", "السعر الأقل", "السعر الأعلى", "الاسم A–Z",
    "تثبيت", "مثبّت", "إلغاء تثبيت المحادثة", "إظهار الترجمة", "إخفاء الترجمة", "تُرجم إلى",
    "الرسالة باللغة المحددة بالفعل", "جارٍ التحقق من لغة الرسالة على هذا الجهاز…", "جارٍ اكتشاف اللغة…",
    "جارٍ تجهيز الترجمة على هذا الجهاز…", "هذه الرسالة باللغة المحددة بالفعل.",
    "تظهر الترجمة أسفل الرسالة الأصلية وتبقى على هذا الجهاز.",
    "الترجمة غير متاحة.", "تخطي هذا السؤال",
    "يُحفظ هذا الحساب التجريبي في هذا المتصفح فقط ولا تتم مزامنته مع الأجهزة الأخرى.",
    "حسابك التجريبي جاهز. يمكنك تسجيل الدخول لاحقاً باستخدام البريد الإلكتروني أو اسم المستخدم وكلمة المرور نفسها.",
  ],
  hi: [
    "इच्छा-सूची फ़िल्टर करें", "सभी", "उत्पाद", "सेवाएँ", "हाल ही में सहेजे गए", "सबसे कम कीमत", "सबसे अधिक कीमत", "नाम A–Z",
    "पिन करें", "पिन किया गया", "बातचीत से पिन हटाएँ", "अनुवाद दिखाएँ", "अनुवाद छिपाएँ", "इस भाषा में अनुवादित",
    "संदेश पहले से चुनी गई भाषा में है", "इस डिवाइस पर संदेश की भाषा जाँची जा रही है…", "भाषा पहचानी जा रही है…",
    "इस डिवाइस पर अनुवाद तैयार किया जा रहा है…", "यह संदेश पहले से चुनी गई भाषा में है।",
    "अनुवाद मूल संदेश के नीचे दिखाई देगा और इसी डिवाइस पर रहेगा।",
    "अनुवाद उपलब्ध नहीं है।", "इस प्रश्न को छोड़ें",
    "यह डेमो खाता केवल इसी ब्राउज़र में सहेजा जाता है और अन्य डिवाइस से सिंक नहीं होता।",
    "आपका डेमो खाता तैयार है। बाद में उसी ईमेल या उपयोगकर्ता नाम और पासवर्ड से साइन इन करें।",
  ],
};

extraMessages.push(...chatWishlistMessages);
for (const locale of Object.keys(extraTranslations)) {
  extraTranslations[locale].push(...chatWishlistTranslations[locale]);
}

const accountSettingsMessages = [
  "These settings apply across the Gicomm website on this browser.", "Website language", "Appearance",
  "Account security", "Update password", "Use at least 12 characters. You will need to sign in again after changing it.",
  "New password", "Confirm new password", "Password updated. Please sign in again.", "Connected account",
  "Demo account · This browser only",
  "Use the same email or username when signing in again on this browser.",
  "Demo account: these sample conversations work in this browser. Real member search and cross-account messages require the connected Gicomm service.",
  "Seller access preview",
  "Demo accounts can explore the dashboard and account settings, but Seller applications and role changes require the connected Gicomm service.",
  "Conversation pinned to the top.", "Conversation unpinned.", "Wishlist shared.", "Wishlist is empty.",
  "No conversations found. Search for a Gicomm member below.",
];

const accountSettingsTranslations = {
  id: [
    "Pengaturan ini berlaku di seluruh website Gicomm pada browser ini.", "Bahasa website", "Tampilan",
    "Keamanan akun", "Ubah kata sandi", "Gunakan minimal 12 karakter. Kamu perlu masuk kembali setelah mengubahnya.",
    "Kata sandi baru", "Konfirmasi kata sandi baru", "Kata sandi diperbarui. Silakan masuk kembali.", "Akun terhubung",
    "Akun demo · Hanya browser ini",
    "Gunakan email atau username yang sama untuk masuk kembali di browser ini.",
    "Percakapan contoh tersedia di browser ini. Pencarian anggota dan pesan antar-akun sungguhan memerlukan layanan Gicomm yang terhubung.",
    "Pratinjau akses Seller",
    "Akun demo dapat menjelajahi dashboard dan pengaturan, tetapi pengajuan Seller dan perubahan peran memerlukan layanan Gicomm yang terhubung.",
    "Percakapan disematkan di bagian atas.", "Sematan percakapan dilepas.", "Wishlist dibagikan.", "Wishlist kosong.",
    "Tidak ada percakapan. Cari anggota Gicomm di bawah ini.",
  ],
  es: [
    "Estos ajustes se aplican a todo Gicomm en este navegador.", "Idioma del sitio web", "Apariencia",
    "Seguridad de la cuenta", "Actualizar contraseña", "Usa al menos 12 caracteres. Tendrás que iniciar sesión de nuevo después de cambiarla.",
    "Nueva contraseña", "Confirmar nueva contraseña", "Contraseña actualizada. Inicia sesión de nuevo.", "Cuenta conectada",
    "Cuenta de demostración · Solo este navegador",
    "Usa el mismo correo o nombre de usuario para volver a iniciar sesión en este navegador.",
    "Estas conversaciones de ejemplo funcionan en este navegador. La búsqueda de miembros y los mensajes reales entre cuentas requieren el servicio Gicomm conectado.",
    "Vista previa del acceso de vendedor",
    "Las cuentas de demostración pueden explorar el panel y los ajustes, pero las solicitudes de vendedor y los cambios de rol requieren el servicio Gicomm conectado.",
    "Conversación fijada en la parte superior.", "Conversación desfijada.", "Lista compartida.", "La lista está vacía.",
    "No se encontraron conversaciones. Busca miembros de Gicomm abajo.",
  ],
  fr: [
    "Ces paramètres s’appliquent à tout Gicomm dans ce navigateur.", "Langue du site", "Apparence",
    "Sécurité du compte", "Modifier le mot de passe", "Utilisez au moins 12 caractères. Vous devrez vous reconnecter après la modification.",
    "Nouveau mot de passe", "Confirmer le nouveau mot de passe", "Mot de passe modifié. Veuillez vous reconnecter.", "Compte connecté",
    "Compte démo · Ce navigateur uniquement",
    "Utilisez le même e-mail ou nom d’utilisateur pour vous reconnecter dans ce navigateur.",
    "Ces conversations de démonstration fonctionnent dans ce navigateur. La recherche de membres et les messages réels entre comptes nécessitent le service Gicomm connecté.",
    "Aperçu de l’accès vendeur",
    "Les comptes démo peuvent explorer le tableau de bord et les paramètres, mais les demandes vendeur et les changements de rôle nécessitent le service Gicomm connecté.",
    "Conversation épinglée en haut.", "Conversation désépinglée.", "Liste partagée.", "La liste est vide.",
    "Aucune conversation trouvée. Recherchez des membres Gicomm ci-dessous.",
  ],
  de: [
    "Diese Einstellungen gelten für die gesamte Gicomm-Website in diesem Browser.", "Website-Sprache", "Darstellung",
    "Kontosicherheit", "Passwort aktualisieren", "Verwende mindestens 12 Zeichen. Nach der Änderung musst du dich erneut anmelden.",
    "Neues Passwort", "Neues Passwort bestätigen", "Passwort aktualisiert. Bitte erneut anmelden.", "Verbundenes Konto",
    "Demokonto · Nur in diesem Browser",
    "Verwende dieselbe E-Mail-Adresse oder denselben Benutzernamen, um dich in diesem Browser erneut anzumelden.",
    "Diese Beispielunterhaltungen funktionieren in diesem Browser. Die Mitgliedersuche und echte Nachrichten zwischen Konten benötigen den verbundenen Gicomm-Dienst.",
    "Vorschau auf den Verkäuferzugang",
    "Demokonten können Dashboard und Einstellungen erkunden. Verkäuferbewerbungen und Rollenänderungen benötigen jedoch den verbundenen Gicomm-Dienst.",
    "Unterhaltung oben angeheftet.", "Anheftung der Unterhaltung aufgehoben.", "Wunschliste geteilt.", "Die Wunschliste ist leer.",
    "Keine Unterhaltungen gefunden. Suche unten nach Gicomm-Mitgliedern.",
  ],
  pt: [
    "Estas configurações se aplicam a todo o Gicomm neste navegador.", "Idioma do site", "Aparência",
    "Segurança da conta", "Atualizar senha", "Use pelo menos 12 caracteres. Será necessário entrar novamente após a alteração.",
    "Nova senha", "Confirmar nova senha", "Senha atualizada. Entre novamente.", "Conta conectada",
    "Conta de demonstração · Apenas neste navegador",
    "Use o mesmo e-mail ou nome de usuário para entrar novamente neste navegador.",
    "Estas conversas de exemplo funcionam neste navegador. A busca por membros e mensagens reais entre contas exigem o serviço Gicomm conectado.",
    "Prévia do acesso de vendedor",
    "Contas de demonstração podem explorar o painel e as configurações, mas candidaturas de vendedor e mudanças de função exigem o serviço Gicomm conectado.",
    "Conversa fixada no topo.", "Conversa desafixada.", "Lista compartilhada.", "A lista está vazia.",
    "Nenhuma conversa encontrada. Pesquise membros do Gicomm abaixo.",
  ],
  ja: [
    "これらの設定は、このブラウザーでGicomm全体に適用されます。", "ウェブサイトの言語", "表示設定",
    "アカウントのセキュリティ", "パスワードを更新", "12文字以上を使用してください。変更後は再度ログインする必要があります。",
    "新しいパスワード", "新しいパスワードを確認", "パスワードを更新しました。もう一度ログインしてください。", "接続済みアカウント",
    "デモアカウント · このブラウザーのみ",
    "このブラウザーで再度ログインするには、同じメールアドレスまたはユーザー名を使用してください。",
    "サンプル会話はこのブラウザーで利用できます。メンバー検索と実際のアカウント間メッセージにはGicommサービスへの接続が必要です。",
    "Sellerアクセスのプレビュー",
    "デモアカウントではダッシュボードと設定を確認できますが、Seller申請やロール変更には接続済みGicommサービスが必要です。",
    "会話を上部に固定しました。", "会話の固定を解除しました。", "ウィッシュリストを共有しました。", "ウィッシュリストは空です。",
    "会話が見つかりません。下からGicommメンバーを検索してください。",
  ],
  zh: [
    "这些设置会应用于此浏览器中的整个 Gicomm 网站。", "网站语言", "外观",
    "账户安全", "更新密码", "请使用至少 12 个字符。更改后需要重新登录。",
    "新密码", "确认新密码", "密码已更新，请重新登录。", "已连接账户",
    "演示账户 · 仅限此浏览器",
    "在此浏览器中再次登录时，请使用相同的电子邮箱或用户名。",
    "这些示例对话可在此浏览器中使用。搜索真实成员和账户间实时消息需要连接 Gicomm 服务。",
    "卖家权限预览",
    "演示账户可以浏览控制面板和设置，但卖家申请及角色变更需要连接 Gicomm 服务。",
    "对话已置顶。", "已取消对话置顶。", "愿望清单已分享。", "愿望清单为空。",
    "未找到对话。请在下方搜索 Gicomm 成员。",
  ],
  ar: [
    "تُطبّق هذه الإعدادات على موقع Gicomm بالكامل في هذا المتصفح.", "لغة الموقع", "المظهر",
    "أمان الحساب", "تحديث كلمة المرور", "استخدم 12 حرفاً على الأقل. ستحتاج إلى تسجيل الدخول مرة أخرى بعد التغيير.",
    "كلمة مرور جديدة", "تأكيد كلمة المرور الجديدة", "تم تحديث كلمة المرور. يرجى تسجيل الدخول مرة أخرى.", "حساب متصل",
    "حساب تجريبي · هذا المتصفح فقط",
    "استخدم البريد الإلكتروني أو اسم المستخدم نفسه لتسجيل الدخول مرة أخرى في هذا المتصفح.",
    "تعمل المحادثات التجريبية في هذا المتصفح. يتطلب البحث عن الأعضاء والرسائل الحقيقية بين الحسابات اتصال خدمة Gicomm.",
    "معاينة صلاحية البائع",
    "يمكن للحسابات التجريبية استكشاف لوحة التحكم والإعدادات، لكن طلبات البائع وتغييرات الأدوار تتطلب خدمة Gicomm متصلة.",
    "تم تثبيت المحادثة في الأعلى.", "تم إلغاء تثبيت المحادثة.", "تمت مشاركة قائمة الرغبات.", "قائمة الرغبات فارغة.",
    "لم يتم العثور على محادثات. ابحث عن أعضاء Gicomm أدناه.",
  ],
  hi: [
    "ये सेटिंग्स इस ब्राउज़र में पूरी Gicomm वेबसाइट पर लागू होती हैं।", "वेबसाइट की भाषा", "दिखावट",
    "खाता सुरक्षा", "पासवर्ड अपडेट करें", "कम से कम 12 अक्षर इस्तेमाल करें। बदलने के बाद आपको फिर से साइन इन करना होगा।",
    "नया पासवर्ड", "नए पासवर्ड की पुष्टि करें", "पासवर्ड अपडेट हो गया। कृपया फिर से साइन इन करें।", "कनेक्ट किया गया खाता",
    "डेमो खाता · केवल इस ब्राउज़र में",
    "इस ब्राउज़र में फिर से साइन इन करने के लिए वही ईमेल या उपयोगकर्ता नाम इस्तेमाल करें।",
    "ये नमूना बातचीत इसी ब्राउज़र में काम करती हैं। वास्तविक सदस्य खोज और खातों के बीच संदेश के लिए Gicomm सेवा कनेक्ट होना आवश्यक है।",
    "विक्रेता पहुँच का पूर्वावलोकन",
    "डेमो खाते डैशबोर्ड और सेटिंग्स देख सकते हैं, लेकिन विक्रेता आवेदन और भूमिका में बदलाव के लिए Gicomm सेवा का जुड़ना आवश्यक है।",
    "बातचीत सबसे ऊपर पिन की गई।", "बातचीत से पिन हटाया गया।", "इच्छा-सूची साझा की गई।", "इच्छा-सूची खाली है।",
    "कोई बातचीत नहीं मिली। नीचे Gicomm सदस्यों को खोजें।",
  ],
};

extraMessages.push(...accountSettingsMessages);
for (const locale of Object.keys(extraTranslations)) {
  extraTranslations[locale].push(...accountSettingsTranslations[locale]);
}

const extraMessageMaps = Object.fromEntries(
  Object.entries(extraTranslations).map(([locale, values]) => {
    if (values.length !== extraMessages.length) {
      throw new Error("Extended translation length mismatch for " + locale + ".");
    }
    return [locale, new Map(extraMessages.map((message, index) => [message, values[index]]))];
  }),
);

const messageMaps = Object.fromEntries(
  Object.entries(translations).map(([locale, values]) => [
    locale,
    new Map(messages.map((message, index) => [message, values[index]])),
  ]),
);
if (Object.values(translations).some((values) => values.length !== messages.length)) {
  throw new Error("Every supported language must provide the same number of interface labels.");
}


const productUiMessages = [
  "Quick view",
  "DEMO LISTING",
  "Demo content · illustrative only",
  "DEMO REVIEW",
  "Not a verified purchase",
  "Product details",
  "Product gallery",
  "Overview",
  "Included files",
  "Specifications",
  "Reviews",
  "About this product",
  "What's included",
  "System requirements",
  "Works with",
  "Supported languages",
  "License",
  "Version",
  "Last updated",
  "Update policy",
  "Support",
  "Seller",
  "Rating",
  "Based on",
  "Demo reviews are illustrative and are not verified buyer feedback.",
  "No reviews yet",
  "Verified buyer reviews will appear after completed purchases are enabled.",
  "Save to wishlist",
  "Saved to wishlist",
  "Continue to checkout",
  "Preview only — no payment or download is processed.",
  "View full details",
  "Back to marketplace",
  "Play motion preview",
  "Open image",
  "Close image",
  "File name",
  "File details",
  "Media gallery",
  "Image",
  "Video",
  "Motion preview",
  "Cover",
  "Show details",
  "Product information",
  "Digital product",
  "File manifest",
  "Files",
  "Downloads are not enabled yet",
  "Buyer guidance",
  "Product overview",
  "Review the product information before continuing.",
  "Sample review",
  "Verified purchase",
  "Demo rating",
  "Average rating",
  "Review distribution",
  "No verified reviews yet",
  "Demo listing · sample artwork and sample reviews",
  "Sample data only · not a real purchase or verified review",
  "No real payment, order, or file delivery is active yet.",
  "Creator",
  "Product category",
  "Digital item",
  "Preview image",
  "Product media"
];
const productUiTranslations = {
  "id": [
    "Pratinjau cepat",
    "LISTING DEMO",
    "Konten demo · hanya ilustrasi",
    "ULASAN DEMO",
    "Bukan pembelian terverifikasi",
    "Detail produk",
    "Galeri produk",
    "Ringkasan",
    "File yang disertakan",
    "Spesifikasi",
    "Ulasan",
    "Tentang produk ini",
    "Apa saja yang termasuk",
    "Persyaratan sistem",
    "Kompatibilitas",
    "Bahasa yang didukung",
    "Lisensi",
    "Versi",
    "Terakhir diperbarui",
    "Kebijakan pembaruan",
    "Dukungan",
    "Penjual",
    "Penilaian",
    "Berdasarkan",
    "Ulasan demo hanya bersifat ilustratif dan bukan ulasan pembeli terverifikasi.",
    "Belum ada ulasan",
    "Ulasan pembeli terverifikasi akan tersedia setelah pembelian selesai dapat divalidasi.",
    "Simpan ke wishlist",
    "Tersimpan di wishlist",
    "Lanjut ke checkout",
    "Pratinjau saja — pembayaran atau unduhan tidak diproses.",
    "Lihat detail lengkap",
    "Kembali ke marketplace",
    "Putar pratinjau gerak",
    "Buka gambar",
    "Tutup gambar",
    "Nama file",
    "Detail file",
    "Galeri media",
    "Gambar",
    "Video",
    "Pratinjau animasi",
    "Sampul",
    "Lihat detail",
    "Informasi produk",
    "Produk digital",
    "Daftar file",
    "File",
    "Unduhan belum diaktifkan",
    "Panduan pembeli",
    "Ikhtisar produk",
    "Tinjau informasi produk sebelum melanjutkan.",
    "Ulasan contoh",
    "Pembelian terverifikasi",
    "Rating demo",
    "Rating rata-rata",
    "Distribusi ulasan",
    "Belum ada ulasan terverifikasi",
    "Listing demo · artwork dan ulasan contoh",
    "Data contoh saja · bukan pembelian atau ulasan terverifikasi",
    "Pembayaran, pesanan, dan pengiriman file nyata belum aktif.",
    "Kreator",
    "Kategori produk",
    "Item digital",
    "Gambar pratinjau",
    "Media produk"
  ],
  "es": [
    "Vista rápida",
    "ANUNCIO DE DEMOSTRACIÓN",
    "Contenido de demostración · solo ilustrativo",
    "RESEÑA DE DEMOSTRACIÓN",
    "No es una compra verificada",
    "Detalles del producto",
    "Galería del producto",
    "Descripción general",
    "Archivos incluidos",
    "Especificaciones",
    "Reseñas",
    "Acerca de este producto",
    "Qué incluye",
    "Requisitos del sistema",
    "Compatible con",
    "Idiomas disponibles",
    "Licencia",
    "Versión",
    "Última actualización",
    "Política de actualizaciones",
    "Soporte",
    "Vendedor",
    "Valoración",
    "Basado en",
    "Las reseñas de demostración son ilustrativas y no son opiniones de compradores verificados.",
    "Aún no hay reseñas",
    "Las reseñas de compradores verificados estarán disponibles cuando se habilite la validación de compras completadas.",
    "Guardar en favoritos",
    "Guardado en favoritos",
    "Continuar al pago",
    "Solo vista previa: no se procesa ningún pago ni descarga.",
    "Ver todos los detalles",
    "Volver al mercado",
    "Reproducir vista previa animada",
    "Abrir imagen",
    "Cerrar imagen",
    "Nombre del archivo",
    "Detalles del archivo",
    "Galería multimedia",
    "Imagen",
    "Vídeo",
    "Vista previa animada",
    "Portada",
    "Ver detalles",
    "Información del producto",
    "Producto digital",
    "Lista de archivos",
    "Archivos",
    "Las descargas aún no están habilitadas",
    "Guía para compradores",
    "Resumen del producto",
    "Revisa la información del producto antes de continuar.",
    "Reseña de muestra",
    "Compra verificada",
    "Valoración de demostración",
    "Valoración media",
    "Distribución de reseñas",
    "Aún no hay reseñas verificadas",
    "Anuncio de demostración · ilustraciones y reseñas de muestra",
    "Solo datos de muestra · no es una compra ni una reseña verificada",
    "Los pagos, pedidos y entregas reales de archivos aún no están activos.",
    "Creador",
    "Categoría del producto",
    "Artículo digital",
    "Imagen de vista previa",
    "Contenido multimedia del producto"
  ],
  "fr": [
    "Aperçu rapide",
    "ANNONCE DE DÉMONSTRATION",
    "Contenu de démonstration · à titre illustratif",
    "AVIS DE DÉMONSTRATION",
    "Achat non vérifié",
    "Détails du produit",
    "Galerie du produit",
    "Présentation",
    "Fichiers inclus",
    "Caractéristiques",
    "Avis",
    "À propos de ce produit",
    "Contenu inclus",
    "Configuration requise",
    "Compatible avec",
    "Langues prises en charge",
    "Licence",
    "Version",
    "Dernière mise à jour",
    "Politique de mise à jour",
    "Assistance",
    "Vendeur",
    "Note",
    "Basé sur",
    "Les avis de démonstration sont illustratifs et ne proviennent pas d’acheteurs vérifiés.",
    "Aucun avis pour le moment",
    "Les avis d’acheteurs vérifiés seront disponibles lorsque la validation des achats terminés sera activée.",
    "Ajouter à la liste de souhaits",
    "Ajouté à la liste de souhaits",
    "Continuer vers le paiement",
    "Aperçu uniquement : aucun paiement ni téléchargement n’est traité.",
    "Voir tous les détails",
    "Retour au marketplace",
    "Lire l’aperçu animé",
    "Ouvrir l’image",
    "Fermer l’image",
    "Nom du fichier",
    "Détails du fichier",
    "Galerie multimédia",
    "Image",
    "Vidéo",
    "Aperçu animé",
    "Couverture",
    "Afficher les détails",
    "Informations sur le produit",
    "Produit numérique",
    "Liste des fichiers",
    "Fichiers",
    "Les téléchargements ne sont pas encore activés",
    "Guide d’achat",
    "Présentation du produit",
    "Consultez les informations du produit avant de continuer.",
    "Avis exemple",
    "Achat vérifié",
    "Note de démonstration",
    "Note moyenne",
    "Répartition des avis",
    "Aucun avis vérifié pour le moment",
    "Annonce de démonstration · visuels et avis exemples",
    "Données exemples uniquement · aucun achat ni avis vérifié",
    "Les paiements, commandes et livraisons de fichiers réels ne sont pas encore actifs.",
    "Créateur",
    "Catégorie du produit",
    "Article numérique",
    "Image d’aperçu",
    "Médias du produit"
  ],
  "de": [
    "Schnellansicht",
    "DEMO-ANGEBOT",
    "Demo-Inhalt · nur zur Veranschaulichung",
    "DEMO-BEWERTUNG",
    "Kein verifizierter Kauf",
    "Produktdetails",
    "Produktgalerie",
    "Übersicht",
    "Enthaltene Dateien",
    "Spezifikationen",
    "Bewertungen",
    "Über dieses Produkt",
    "Enthaltene Inhalte",
    "Systemanforderungen",
    "Kompatibel mit",
    "Unterstützte Sprachen",
    "Lizenz",
    "Version",
    "Zuletzt aktualisiert",
    "Aktualisierungsrichtlinie",
    "Support",
    "Verkäufer",
    "Bewertung",
    "Basierend auf",
    "Demo-Bewertungen dienen nur zur Veranschaulichung und stammen nicht von verifizierten Käufern.",
    "Noch keine Bewertungen",
    "Bewertungen verifizierter Käufer werden verfügbar sein, sobald abgeschlossene Käufe geprüft werden können.",
    "Auf die Merkliste",
    "Auf der Merkliste gespeichert",
    "Weiter zur Kasse",
    "Nur Vorschau — es werden keine Zahlung und kein Download verarbeitet.",
    "Alle Details anzeigen",
    "Zurück zum Marktplatz",
    "Bewegungsvorschau abspielen",
    "Bild öffnen",
    "Bild schließen",
    "Dateiname",
    "Dateidetails",
    "Mediengalerie",
    "Bild",
    "Video",
    "Bewegungsvorschau",
    "Titelbild",
    "Details anzeigen",
    "Produktinformationen",
    "Digitales Produkt",
    "Dateiliste",
    "Dateien",
    "Downloads sind noch nicht aktiviert",
    "Käuferhinweise",
    "Produktübersicht",
    "Prüfe die Produktinformationen, bevor du fortfährst.",
    "Beispielbewertung",
    "Verifizierter Kauf",
    "Demo-Bewertung",
    "Durchschnittliche Bewertung",
    "Bewertungsverteilung",
    "Noch keine verifizierten Bewertungen",
    "Demo-Angebot · Beispielgrafiken und Beispielbewertungen",
    "Nur Beispieldaten · kein echter Kauf und keine verifizierte Bewertung",
    "Echte Zahlungen, Bestellungen und Dateilieferungen sind noch nicht aktiviert.",
    "Ersteller",
    "Produktkategorie",
    "Digitaler Artikel",
    "Vorschaubild",
    "Produktmedien"
  ],
  "pt": [
    "Visualização rápida",
    "ANÚNCIO DE DEMONSTRAÇÃO",
    "Conteúdo de demonstração · apenas ilustrativo",
    "AVALIAÇÃO DE DEMONSTRAÇÃO",
    "Compra não verificada",
    "Detalhes do produto",
    "Galeria do produto",
    "Visão geral",
    "Arquivos incluídos",
    "Especificações",
    "Avaliações",
    "Sobre este produto",
    "O que está incluído",
    "Requisitos do sistema",
    "Compatível com",
    "Idiomas compatíveis",
    "Licença",
    "Versão",
    "Última atualização",
    "Política de atualização",
    "Suporte",
    "Vendedor",
    "Avaliação",
    "Com base em",
    "As avaliações de demonstração são ilustrativas e não são opiniões de compradores verificados.",
    "Nenhuma avaliação ainda",
    "As avaliações de compradores verificados estarão disponíveis quando a validação de compras concluídas for ativada.",
    "Salvar na lista de desejos",
    "Salvo na lista de desejos",
    "Continuar para o pagamento",
    "Somente prévia — nenhum pagamento ou download será processado.",
    "Ver detalhes completos",
    "Voltar ao marketplace",
    "Reproduzir prévia animada",
    "Abrir imagem",
    "Fechar imagem",
    "Nome do arquivo",
    "Detalhes do arquivo",
    "Galeria de mídia",
    "Imagem",
    "Vídeo",
    "Prévia animada",
    "Capa",
    "Mostrar detalhes",
    "Informações do produto",
    "Produto digital",
    "Lista de arquivos",
    "Arquivos",
    "Os downloads ainda não estão habilitados",
    "Orientações para compradores",
    "Visão geral do produto",
    "Revise as informações do produto antes de continuar.",
    "Avaliação de exemplo",
    "Compra verificada",
    "Nota de demonstração",
    "Nota média",
    "Distribuição das avaliações",
    "Ainda não há avaliações verificadas",
    "Anúncio de demonstração · artes e avaliações de exemplo",
    "Apenas dados de exemplo · não é uma compra nem avaliação verificada",
    "Pagamentos, pedidos e entrega de arquivos reais ainda não estão ativos.",
    "Criador",
    "Categoria do produto",
    "Item digital",
    "Imagem de prévia",
    "Mídia do produto"
  ],
  "ja": [
    "クイックプレビュー",
    "デモ出品",
    "デモコンテンツ · 説明用サンプル",
    "デモレビュー",
    "購入確認済みではありません",
    "商品詳細",
    "商品ギャラリー",
    "概要",
    "同梱ファイル",
    "仕様",
    "レビュー",
    "この商品について",
    "同梱内容",
    "システム要件",
    "対応環境",
    "対応言語",
    "ライセンス",
    "バージョン",
    "最終更新日",
    "アップデート方針",
    "サポート",
    "販売者",
    "評価",
    "件のレビューに基づく",
    "デモレビューは説明用のサンプルであり、購入確認済みの購入者による評価ではありません。",
    "レビューはまだありません",
    "購入完了の確認機能が有効になると、購入確認済みレビューを利用できるようになります。",
    "ウィッシュリストに保存",
    "ウィッシュリストに保存済み",
    "購入手続きへ進む",
    "プレビューのみ — 決済やダウンロードは処理されません。",
    "商品詳細を見る",
    "マーケットプレイスに戻る",
    "モーションプレビューを再生",
    "画像を開く",
    "画像を閉じる",
    "ファイル名",
    "ファイル詳細",
    "メディアギャラリー",
    "画像",
    "動画",
    "モーションプレビュー",
    "カバー画像",
    "詳細を表示",
    "商品情報",
    "デジタル商品",
    "ファイル一覧",
    "ファイル",
    "ダウンロードはまだ有効ではありません",
    "購入者向け案内",
    "商品概要",
    "続行する前に商品情報をご確認ください。",
    "サンプルレビュー",
    "購入確認済み",
    "デモ評価",
    "平均評価",
    "評価の内訳",
    "購入確認済みレビューはまだありません",
    "デモ出品 · サンプル画像とサンプルレビュー",
    "サンプルデータのみ · 実際の購入や確認済みレビューではありません",
    "実際の決済、注文、ファイル配信はまだ有効ではありません。",
    "クリエイター",
    "商品カテゴリー",
    "デジタルアイテム",
    "プレビュー画像",
    "商品メディア"
  ],
  "zh": [
    "快速预览",
    "演示商品",
    "演示内容 · 仅供说明",
    "演示评价",
    "非已验证购买",
    "商品详情",
    "商品图库",
    "概览",
    "包含的文件",
    "规格",
    "评价",
    "关于此商品",
    "包含内容",
    "系统要求",
    "兼容平台",
    "支持语言",
    "许可协议",
    "版本",
    "最近更新",
    "更新政策",
    "支持服务",
    "卖家",
    "评分",
    "基于",
    "演示评价仅用于展示，不代表经过验证的真实买家反馈。",
    "暂无评价",
    "启用已完成订单验证后，将开放已验证买家评价。",
    "加入愿望清单",
    "已加入愿望清单",
    "继续结账",
    "仅供预览 — 不会处理付款或下载。",
    "查看完整详情",
    "返回市场",
    "播放动态预览",
    "打开图片",
    "关闭图片",
    "文件名",
    "文件详情",
    "媒体图库",
    "图片",
    "视频",
    "动态预览",
    "封面",
    "查看详情",
    "商品信息",
    "数字商品",
    "文件清单",
    "文件",
    "下载功能尚未启用",
    "买家须知",
    "商品概览",
    "继续之前请先查看商品信息。",
    "示例评价",
    "已验证购买",
    "演示评分",
    "平均评分",
    "评价分布",
    "暂无已验证评价",
    "演示商品 · 示例图片和示例评价",
    "仅为示例数据 · 并非真实购买或已验证评价",
    "真实付款、订单和文件交付功能尚未启用。",
    "创作者",
    "商品分类",
    "数字内容",
    "预览图片",
    "商品媒体"
  ],
  "ar": [
    "معاينة سريعة",
    "إعلان تجريبي",
    "محتوى تجريبي · لأغراض توضيحية فقط",
    "تقييم تجريبي",
    "ليس شراءً موثقاً",
    "تفاصيل المنتج",
    "معرض المنتج",
    "نظرة عامة",
    "الملفات المضمنة",
    "المواصفات",
    "التقييمات",
    "حول هذا المنتج",
    "ما يتضمنه المنتج",
    "متطلبات النظام",
    "متوافق مع",
    "اللغات المدعومة",
    "الترخيص",
    "الإصدار",
    "آخر تحديث",
    "سياسة التحديث",
    "الدعم",
    "البائع",
    "التقييم",
    "استناداً إلى",
    "تقييمات العرض توضيحية ولا تمثل آراء مشترين موثقين.",
    "لا توجد تقييمات بعد",
    "ستتوفر تقييمات المشترين الموثقة بعد تفعيل التحقق من عمليات الشراء المكتملة.",
    "حفظ في قائمة الرغبات",
    "تم الحفظ في قائمة الرغبات",
    "المتابعة إلى الدفع",
    "معاينة فقط — لن تتم معالجة أي دفعة أو تنزيل.",
    "عرض التفاصيل الكاملة",
    "العودة إلى السوق",
    "تشغيل معاينة الحركة",
    "فتح الصورة",
    "إغلاق الصورة",
    "اسم الملف",
    "تفاصيل الملف",
    "معرض الوسائط",
    "صورة",
    "فيديو",
    "معاينة متحركة",
    "الغلاف",
    "عرض التفاصيل",
    "معلومات المنتج",
    "منتج رقمي",
    "قائمة الملفات",
    "الملفات",
    "التنزيلات غير مفعلة بعد",
    "إرشادات المشتري",
    "نظرة عامة على المنتج",
    "راجع معلومات المنتج قبل المتابعة.",
    "تقييم نموذجي",
    "شراء موثق",
    "تقييم تجريبي",
    "متوسط التقييم",
    "توزيع التقييمات",
    "لا توجد تقييمات موثقة بعد",
    "إعلان تجريبي · صور وتقييمات نموذجية",
    "بيانات نموذجية فقط · ليست عملية شراء أو تقييماً موثقاً",
    "الدفع والطلبات وتسليم الملفات الفعلي غير متاحة بعد.",
    "المنشئ",
    "فئة المنتج",
    "عنصر رقمي",
    "صورة المعاينة",
    "وسائط المنتج"
  ],
  "hi": [
      "त्वरित पूर्वावलोकन",
      "डेमो लिस्टिंग",
      "डेमो सामग्री · केवल उदाहरण के लिए",
      "डेमो समीक्षा",
      "सत्यापित खरीद नहीं",
      "उत्पाद विवरण",
      "उत्पाद गैलरी",
      "अवलोकन",
      "शामिल फ़ाइलें",
      "विशेषताएँ",
      "समीक्षाएँ",
      "इस उत्पाद के बारे में",
      "क्या-क्या शामिल है",
      "सिस्टम आवश्यकताएँ",
      "इनके साथ संगत",
      "समर्थित भाषाएँ",
      "लाइसेंस",
      "संस्करण",
      "अंतिम अपडेट",
      "अपडेट नीति",
      "सहायता",
      "विक्रेता",
      "रेटिंग",
      "के आधार पर",
      "डेमो समीक्षाएँ केवल उदाहरण हैं और सत्यापित खरीदारों की प्रतिक्रिया नहीं हैं।",
      "अभी कोई समीक्षा नहीं",
      "पूरी हुई खरीद की पुष्टि सक्षम होने पर सत्यापित खरीदार समीक्षाएँ उपलब्ध होंगी।",
      "इच्छा-सूची में सहेजें",
      "इच्छा-सूची में सहेजा गया",
      "चेकआउट पर आगे बढ़ें",
      "केवल पूर्वावलोकन — कोई भुगतान या डाउनलोड संसाधित नहीं होगा।",
      "पूरा विवरण देखें",
      "मार्केटप्लेस पर वापस जाएँ",
      "मोशन पूर्वावलोकन चलाएँ",
      "छवि खोलें",
      "छवि बंद करें",
      "फ़ाइल का नाम",
      "फ़ाइल का विवरण",
      "मीडिया गैलरी",
      "छवि",
      "वीडियो",
      "मोशन पूर्वावलोकन",
      "कवर",
      "विवरण दिखाएँ",
      "उत्पाद जानकारी",
      "डिजिटल उत्पाद",
      "फ़ाइल सूची",
      "फ़ाइलें",
      "डाउनलोड अभी सक्षम नहीं हैं",
      "खरीदारों के लिए मार्गदर्शन",
      "उत्पाद का सारांश",
      "आगे बढ़ने से पहले उत्पाद की जानकारी देखें।",
      "नमूना समीक्षा",
      "सत्यापित खरीद",
      "डेमो रेटिंग",
      "औसत रेटिंग",
      "समीक्षाओं का वितरण",
      "अभी कोई सत्यापित समीक्षा नहीं",
      "डेमो लिस्टिंग · नमूना चित्र और समीक्षाएँ",
      "केवल नमूना डेटा · वास्तविक खरीद या सत्यापित समीक्षा नहीं",
      "वास्तविक भुगतान, ऑर्डर और फ़ाइल डिलीवरी अभी सक्रिय नहीं हैं।",
      "क्रिएटर",
      "उत्पाद श्रेणी",
      "डिजिटल आइटम",
      "पूर्वावलोकन छवि",
      "उत्पाद मीडिया",
    ]
    "빠른 미리보기",
    "데모 상품",
    "데모 콘텐츠 · 설명용 예시",
    "데모 리뷰",
    "구매가 인증되지 않았습니다",
    "상품 상세 정보",
    "상품 갤러리",
    "개요",
    "포함된 파일",
    "사양",
    "리뷰",
    "상품 소개",
    "포함 항목",
    "시스템 요구 사항",
    "호환 환경",
    "지원 언어",
    "라이선스",
    "버전",
    "최근 업데이트",
    "업데이트 정책",
    "고객 지원",
    "판매자",
    "평점",
    "기준 리뷰 수",
    "데모 리뷰는 이해를 돕기 위한 예시이며, 실제 구매가 확인된 고객의 평가가 아닙니다.",
    "아직 리뷰가 없습니다",
    "완료된 구매를 확인하는 기능이 활성화되면 인증된 구매자 리뷰를 이용할 수 있습니다.",
    "위시리스트에 저장",
    "위시리스트에 저장됨",
    "결제 단계로 이동",
    "미리보기 전용 — 결제 또는 다운로드가 처리되지 않습니다.",
    "전체 상세 정보 보기",
    "마켓플레이스로 돌아가기",
    "모션 미리보기 재생",
    "이미지 열기",
    "이미지 닫기",
    "파일 이름",
    "파일 정보",
    "미디어 갤러리",
    "이미지",
    "동영상",
    "모션 미리보기",
    "대표 이미지",
    "상세 정보 보기",
    "상품 정보",
    "디지털 상품",
    "파일 목록",
    "파일",
    "다운로드 기능은 아직 제공되지 않습니다",
    "구매자 안내",
    "상품 개요",
    "계속하기 전에 상품 정보를 확인해 주세요.",
    "샘플 리뷰",
    "구매 인증됨",
    "데모 평점",
    "평균 평점",
    "평점 분포",
    "아직 인증된 리뷰가 없습니다",
    "데모 상품 · 예시 이미지 및 예시 리뷰",
    "예시 데이터 전용 · 실제 구매 또는 인증 리뷰가 아닙니다",
    "실제 결제, 주문 및 파일 전달 기능은 아직 제공되지 않습니다.",
    "크리에이터",
    "상품 카테고리",
    "디지털 항목",
    "미리보기 이미지",
    "상품 미디어"
  ]
};
const productUiMaps = Object.fromEntries(Object.entries(productUiTranslations).map(([locale, values]) => {
  if(values.length !== productUiMessages.length) throw new Error("Incomplete product UI translations for "+locale);
  return [locale, new Map(productUiMessages.map((message,index)=>[message,values[index]]))];
}));

export function translate(message, locale = "en") {
  return productUiMaps[locale]?.get(message) || extraMessageMaps[locale]?.get(message) || messageMaps[locale]?.get(message) || message;
}

const LANGUAGE_KEY = "gicomm-language";
const textSources = new WeakMap();
const appliedTexts = new WeakMap();
const attributeSources = new WeakMap();
const appliedAttributes = new WeakMap();
let activeLanguage = "en";
let languageSetter = null;

export function getCurrentLanguage() {
  return activeLanguage;
}

export function setSiteLanguage(code) {
  if (!SUPPORTED_LANGUAGES.some((language) => language.code === code)) return false;
  if (languageSetter) languageSetter(code);
  else {
    activeLanguage = code;
    try { localStorage.setItem(LANGUAGE_KEY, code); } catch { /* Page can still continue in memory. */ }
  }
  return true;
}

export function setSiteTheme(theme) {
  if (typeof document === "undefined" || !document.body) return false;
  setTheme(theme === "dark" ? "dark" : "light");
  return true;
}

export function getSiteTheme() {
  return typeof document !== "undefined" && document.body?.classList.contains("dark") ? "dark" : "light";
}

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
    localizeTree(document.head);
    localizeTree();
    setTheme(document.body.classList.contains("dark") ? "dark" : "light");
    window.dispatchEvent(new CustomEvent("gicomm:languagechange", { detail: { language } }));
  };
  languageSetter = setLanguage;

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
