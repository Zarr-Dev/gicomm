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
  "Product media",
  "Created by",
  "No product media has been added yet.",
  "No gallery media has been added yet.",
  "The creator has not added a file manifest yet.",
  "The creator has not added a full product description yet.",
  "Not specified",
  "Sample listing price · no payment will be taken",
  "One-time digital product listing",
  "Product details for buyers",
  "Complete the listing template",
  "Short tagline",
  "Key highlights",
  "One highlight per line",
  "One file per line. Example: Source.fig — Figma, 18 MB",
  "One requirement per line",
  "One platform or app per line",
  "One language per line",
  "License type",
  "Explain how updates are provided",
  "Explain what buyers can expect from creator support",
  "Cover image URL (HTTPS)",
  "Gallery image URLs",
  "One HTTPS image URL per line",
  "Video preview URL (HTTPS, optional)",
  "Drafts are private until approved and published. Payment and download delivery are not active yet.",
  "PRODUCT OVERVIEW",
  "Review the creator, description, and price before checkout.",
  "Digital product on Gicomm",
  "Preview only. Gicomm is not processing payments, creating real orders, or delivering files yet.",
  "Personal use",
  "Personal & commercial use",
  "PRODUCT INFORMATION",
  "MEDIA GALLERY",
  "Review the cover, interface images, and supported preview media.",
  "DELIVERABLES",
  "Check the file list, formats, and included documentation.",
  "BUYER GUIDANCE",
  "Before you continue",
  "Digital download delivery is not enabled yet. This page is a product information and checkout preview.",
  "PRODUCT DETAILS",
  "Technical information and creator support details.",
  "CUSTOMER FEEDBACK",
  "Reviews and ratings",
  "Read feedback and see how ratings are distributed.",
  "Show product media",
  "out of 5 stars",
  "No verified reviews yet.",
  "Published reviews",
  "Sample reviews",
  "VERIFIED PURCHASE",
  "BUYER REVIEW",
  "Product preview",
  "Close dialog",
  "CHECKOUT PREVIEW",
  "Review your order",
  "Digital items have no shipping fee. Choose a sample payment method.",
  "Payment method",
  "Select one method to view the final confirmation step.",
  "Back to product",
  "Complete preview",
  "PREVIEW COMPLETED",
  "Checkout flow completed",
  "The interface journey is complete. No real purchase has been made.",
  "Thank you for trying Gicomm.",
  "Payment status",
  "Not processed",
  "No transaction was created",
  "MOTION PREVIEW",
  "VIDEO PREVIEW",
  "Product name",
  "Product type",
  "Price (IDR)",
  "Cancel edit",
  "My products",
  "listings",
  "Create a product listing",
  "Complete the digital product details. New listings are saved as drafts.",
  "Seller Studio",
  "This product link is invalid.",
  "This product was not found or is not published.",
  "Saved on this device for 30 days. Sign in to keep it in your account.",
  "Removed from this device's wishlist.",
  "Demo checkout only. This sample listing does not create a real purchase or deliver a file.",
  "Preview only. Real payments, order creation, and file delivery are not active yet.",
  "Discover apps, games, e-books, and creative digital work from independent creators.",
  "Discover. Create. Grow.",
  "Saved products",
  "Marketplace home",
  "This product",
  "For creators",
  "Join Gicomm",
  "Seller policies",
  "Help & account",
  "Terms of use",
  "Privacy policy",
  "My account",
  "Made for digital creators and curious explorers.",
  "Back to top ↑"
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
    "Media produk",
    "Dibuat oleh",
    "Media produk belum ditambahkan.",
    "Media galeri belum ditambahkan.",
    "Kreator belum menambahkan daftar file.",
    "Kreator belum menambahkan deskripsi lengkap.",
    "Belum ditentukan",
    "Harga contoh · tidak ada pembayaran",
    "Listing produk digital sekali bayar",
    "Detail produk untuk pembeli",
    "Lengkapi template listing",
    "Tagline singkat",
    "Sorotan utama",
    "Satu sorotan per baris",
    "Satu file per baris. Contoh: Source.fig — Figma, 18 MB",
    "Satu persyaratan per baris",
    "Satu platform atau aplikasi per baris",
    "Satu bahasa per baris",
    "Jenis lisensi",
    "Jelaskan cara pembaruan diberikan",
    "Jelaskan dukungan yang dapat diharapkan pembeli dari kreator",
    "URL gambar sampul (HTTPS)",
    "URL gambar galeri",
    "Satu URL gambar HTTPS per baris",
    "URL pratinjau video (HTTPS, opsional)",
    "Draft privat sampai disetujui dan diterbitkan. Pembayaran dan unduhan belum aktif.",
    "IKHTISAR PRODUK",
    "Tinjau kreator, deskripsi, dan harga sebelum checkout.",
    "Produk digital di Gicomm",
    "Hanya pratinjau. Gicomm belum memproses pembayaran, membuat pesanan, atau mengirim file.",
    "Penggunaan pribadi",
    "Penggunaan pribadi dan komersial",
    "INFORMASI PRODUK",
    "GALERI MEDIA",
    "Tinjau sampul, gambar antarmuka, dan media pratinjau yang tersedia.",
    "FILE DAN MATERI",
    "Periksa daftar file, format, dan dokumentasi yang disertakan.",
    "PANDUAN PEMBELI",
    "Sebelum melanjutkan",
    "Unduhan digital belum diaktifkan. Halaman ini merupakan pratinjau informasi produk dan checkout.",
    "DETAIL PRODUK",
    "Informasi teknis dan dukungan kreator.",
    "MASUKAN PEMBELI",
    "Ulasan dan rating",
    "Baca masukan dan lihat distribusi rating.",
    "Tampilkan media produk",
    "dari 5 bintang",
    "Belum ada ulasan terverifikasi.",
    "Ulasan yang dipublikasikan",
    "Ulasan contoh",
    "PEMBELIAN TERVERIFIKASI",
    "ULASAN PEMBELI",
    "Pratinjau produk",
    "Tutup dialog",
    "PRATINJAU CHECKOUT",
    "Tinjau pesanan Anda",
    "Produk digital tidak dikenakan ongkos kirim. Pilih metode pembayaran contoh.",
    "Metode pembayaran",
    "Pilih satu metode untuk melihat langkah konfirmasi terakhir.",
    "Kembali ke produk",
    "Selesaikan pratinjau",
    "PRATINJAU SELESAI",
    "Alur checkout selesai",
    "Perjalanan antarmuka selesai. Tidak ada pembelian nyata yang dilakukan.",
    "Terima kasih telah mencoba Gicomm.",
    "Status pembayaran",
    "Tidak diproses",
    "Tidak ada transaksi yang dibuat",
    "PRATINJAU GERAK",
    "PRATINJAU VIDEO",
    "Nama produk",
    "Jenis produk",
    "Harga (IDR)",
    "Batalkan edit",
    "Produk saya",
    "listing",
    "Buat listing produk",
    "Lengkapi detail produk digital. Listing baru disimpan sebagai draft.",
    "Seller Studio",
    "Tautan produk ini tidak valid.",
    "Produk ini tidak ditemukan atau belum dipublikasikan.",
    "Tersimpan di perangkat ini selama 30 hari. Masuk untuk menyimpannya ke akun Anda.",
    "Dihapus dari wishlist perangkat ini.",
    "Checkout demo saja. Listing contoh ini tidak membuat pembelian nyata atau mengirim file.",
    "Hanya pratinjau. Pembayaran, pesanan, dan pengiriman file nyata belum aktif.",

    "Jelajahi aplikasi, game, e-book, dan karya digital kreatif dari kreator independen.",
    "Temukan. Ciptakan. Berkembang.",
    "Produk tersimpan",
    "Beranda marketplace",
    "Produk ini",
    "Untuk kreator",
    "Bergabung dengan Gicomm",
    "Kebijakan penjual",
    "Bantuan & akun",
    "Ketentuan penggunaan",
    "Kebijakan privasi",
    "Akun saya",
    "Dibuat untuk kreator digital dan penjelajah yang ingin tahu.",
    "Kembali ke atas ↑"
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
    "Contenido multimedia del producto",
    "Creado por",
    "Aún no hay medios del producto.",
    "Aún no hay imágenes en la galería.",
    "El creador no ha añadido una lista de archivos.",
    "El creador no ha añadido una descripción completa.",
    "Sin especificar",
    "Precio de muestra · no se cobrará",
    "Anuncio digital con pago único",
    "Detalles del producto para compradores",
    "Completa la plantilla del anuncio",
    "Eslogan breve",
    "Puntos destacados",
    "Un punto por línea",
    "Un archivo por línea. Ejemplo: Source.fig — Figma, 18 MB",
    "Un requisito por línea",
    "Una plataforma o aplicación por línea",
    "Un idioma por línea",
    "Tipo de licencia",
    "Explica cómo se proporcionan las actualizaciones",
    "Explica qué soporte pueden esperar los compradores",
    "URL de imagen de portada (HTTPS)",
    "URL de imágenes de galería",
    "Una URL de imagen HTTPS por línea",
    "URL de vista previa de vídeo (HTTPS, opcional)",
    "Los borradores son privados hasta su aprobación y publicación. Los pagos y descargas no están activos.",
    "RESUMEN DEL PRODUCTO",
    "Revisa el creador, la descripción y el precio antes de pagar.",
    "Producto digital en Gicomm",
    "Solo vista previa. Gicomm no procesa pagos, crea pedidos reales ni entrega archivos.",
    "Uso personal",
    "Uso personal y comercial",
    "INFORMACIÓN DEL PRODUCTO",
    "GALERÍA MULTIMEDIA",
    "Revisa la portada, las imágenes de la interfaz y los medios de vista previa disponibles.",
    "ARCHIVOS INCLUIDOS",
    "Consulta la lista de archivos, los formatos y la documentación incluida.",
    "GUÍA PARA COMPRADORES",
    "Antes de continuar",
    "Las descargas digitales aún no están habilitadas. Esta página es una vista previa de la información del producto y del pago.",
    "DETALLES DEL PRODUCTO",
    "Información técnica y asistencia del creador.",
    "OPINIONES DE CLIENTES",
    "Reseñas y valoraciones",
    "Lee las opiniones y consulta la distribución de las valoraciones.",
    "Mostrar contenido del producto",
    "de 5 estrellas",
    "Aún no hay reseñas verificadas.",
    "Reseñas publicadas",
    "Reseñas de muestra",
    "COMPRA VERIFICADA",
    "RESEÑA DE COMPRADOR",
    "Vista previa del producto",
    "Cerrar diálogo",
    "VISTA PREVIA DEL PAGO",
    "Revisa tu pedido",
    "Los productos digitales no tienen gastos de envío. Elige un método de pago de muestra.",
    "Método de pago",
    "Selecciona un método para ver el paso final de confirmación.",
    "Volver al producto",
    "Completar vista previa",
    "VISTA PREVIA COMPLETADA",
    "Proceso de pago completado",
    "La experiencia de interfaz ha terminado. No se ha realizado ninguna compra real.",
    "Gracias por probar Gicomm.",
    "Estado del pago",
    "No procesado",
    "No se creó ninguna transacción",
    "VISTA PREVIA ANIMADA",
    "VISTA PREVIA DE VÍDEO",
    "Nombre del producto",
    "Tipo de producto",
    "Precio (IDR)",
    "Cancelar edición",
    "Mis productos",
    "anuncios",
    "Crear un anuncio de producto",
    "Completa los detalles del producto digital. Los nuevos anuncios se guardan como borradores.",
    "Seller Studio",
    "Este enlace del producto no es válido.",
    "No se encontró este producto o no está publicado.",
    "Guardado en este dispositivo durante 30 días. Inicia sesión para conservarlo en tu cuenta.",
    "Eliminado de la lista de favoritos de este dispositivo.",
    "Solo es una vista previa del pago. Este anuncio de muestra no crea una compra real ni entrega archivos.",
    "Solo vista previa. Los pagos, pedidos y entregas reales de archivos aún no están activos.",

    "Descubre aplicaciones, juegos, libros electrónicos y creaciones digitales de autores independientes.",
    "Descubre. Crea. Crece.",
    "Productos guardados",
    "Inicio del mercado",
    "Este producto",
    "Para creadores",
    "Únete a Gicomm",
    "Políticas para vendedores",
    "Ayuda y cuenta",
    "Términos de uso",
    "Política de privacidad",
    "Mi cuenta",
    "Hecho para creadores digitales y exploradores curiosos.",
    "Volver arriba ↑"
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
    "Médias du produit",
    "Créé par",
    "Aucun média n’a été ajouté.",
    "Aucune image n’a été ajoutée à la galerie.",
    "Aucune liste de fichiers n’a été ajoutée.",
    "Aucune description complète n’a été ajoutée.",
    "Non spécifié",
    "Prix de démonstration · aucun paiement",
    "Annonce numérique à paiement unique",
    "Détails du produit pour les acheteurs",
    "Compléter le modèle d’annonce",
    "Accroche courte",
    "Points forts",
    "Un point par ligne",
    "Un fichier par ligne. Exemple : Source.fig — Figma, 18 Mo",
    "Une exigence par ligne",
    "Une plateforme ou application par ligne",
    "Une langue par ligne",
    "Type de licence",
    "Expliquez comment les mises à jour sont fournies",
    "Expliquez l’assistance proposée aux acheteurs",
    "URL de couverture (HTTPS)",
    "URLs des images de galerie",
    "Une URL d’image HTTPS par ligne",
    "URL d’aperçu vidéo (HTTPS, facultatif)",
    "Les brouillons restent privés jusqu’à leur approbation. Paiements et téléchargements inactifs.",
    "APERÇU DU PRODUIT",
    "Consultez le créateur, la description et le prix avant le paiement.",
    "Produit numérique sur Gicomm",
    "Aperçu uniquement. Gicomm ne traite pas les paiements et ne livre aucun fichier.",
    "Usage personnel",
    "Usage personnel et commercial",
    "INFORMATIONS SUR LE PRODUIT",
    "GALERIE MULTIMÉDIA",
    "Consultez la couverture, les images de l’interface et les médias d’aperçu disponibles.",
    "FICHIERS INCLUS",
    "Consultez la liste des fichiers, les formats et la documentation incluse.",
    "GUIDE D’ACHAT",
    "Avant de continuer",
    "Les téléchargements numériques ne sont pas encore activés. Cette page présente un aperçu des informations produit et du paiement.",
    "DÉTAILS DU PRODUIT",
    "Informations techniques et assistance du créateur.",
    "AVIS CLIENTS",
    "Avis et notes",
    "Consultez les retours et la répartition des notes.",
    "Afficher le média du produit",
    "sur 5 étoiles",
    "Aucun avis vérifié pour le moment.",
    "Avis publiés",
    "Avis exemples",
    "ACHAT VÉRIFIÉ",
    "AVIS CLIENT",
    "Aperçu du produit",
    "Fermer la fenêtre",
    "APERÇU DU PAIEMENT",
    "Vérifier votre commande",
    "Les produits numériques ne comportent pas de frais de livraison. Choisissez un moyen de paiement fictif.",
    "Mode de paiement",
    "Choisissez un mode pour afficher l’étape finale de confirmation.",
    "Retour au produit",
    "Terminer l’aperçu",
    "APERÇU TERMINÉ",
    "Parcours de paiement terminé",
    "Le parcours d’interface est terminé. Aucun achat réel n’a été effectué.",
    "Merci d’avoir essayé Gicomm.",
    "État du paiement",
    "Non traité",
    "Aucune transaction n’a été créée",
    "APERÇU ANIMÉ",
    "APERÇU VIDÉO",
    "Nom du produit",
    "Type de produit",
    "Prix (IDR)",
    "Annuler la modification",
    "Mes produits",
    "annonces",
    "Créer une annonce produit",
    "Complétez les détails du produit numérique. Les nouvelles annonces sont enregistrées comme brouillons.",
    "Seller Studio",
    "Ce lien produit n’est pas valide.",
    "Ce produit est introuvable ou n’est pas publié.",
    "Enregistré sur cet appareil pendant 30 jours. Connectez-vous pour le conserver dans votre compte.",
    "Retiré de la liste de souhaits de cet appareil.",
    "Aperçu du paiement uniquement. Cette annonce exemple ne crée aucun achat réel et ne livre aucun fichier.",
    "Aperçu uniquement. Les paiements, commandes et livraisons réels ne sont pas encore actifs.",

    "Découvrez des applications, des jeux, des livres numériques et des créations digitales de créateurs indépendants.",
    "Découvrir. Créer. Grandir.",
    "Produits enregistrés",
    "Accueil de la marketplace",
    "Ce produit",
    "Pour les créateurs",
    "Rejoindre Gicomm",
    "Politiques des vendeurs",
    "Aide et compte",
    "Conditions d’utilisation",
    "Politique de confidentialité",
    "Mon compte",
    "Conçu pour les créateurs numériques et les curieux.",
    "Retour en haut ↑"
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
    "Produktmedien",
    "Erstellt von",
    "Noch keine Produktmedien vorhanden.",
    "Noch keine Galeriebilder vorhanden.",
    "Noch keine Dateiliste hinzugefügt.",
    "Noch keine vollständige Produktbeschreibung vorhanden.",
    "Nicht angegeben",
    "Demo-Preis · keine Zahlung",
    "Digitales Angebot mit einmaliger Zahlung",
    "Produktdetails für Käufer",
    "Listing-Vorlage vervollständigen",
    "Kurzer Slogan",
    "Wichtige Vorteile",
    "Ein Vorteil pro Zeile",
    "Eine Datei pro Zeile. Beispiel: Source.fig — Figma, 18 MB",
    "Eine Anforderung pro Zeile",
    "Eine Plattform oder App pro Zeile",
    "Eine Sprache pro Zeile",
    "Lizenztyp",
    "Erkläre die Bereitstellung von Updates",
    "Erkläre den Support für Käufer",
    "Titelbild-URL (HTTPS)",
    "URLs der Galeriebilder",
    "Eine HTTPS-Bild-URL pro Zeile",
    "URL der Videovorschau (HTTPS, optional)",
    "Entwürfe bleiben bis zur Freigabe privat. Zahlungen und Downloads sind nicht aktiv.",
    "PRODUKTÜBERSICHT",
    "Prüfe Ersteller, Beschreibung und Preis vor dem Checkout.",
    "Digitales Produkt auf Gicomm",
    "Nur Vorschau. Gicomm verarbeitet keine Zahlungen und liefert keine Dateien.",
    "Persönliche Nutzung",
    "Private und kommerzielle Nutzung",
    "PRODUKTINFORMATIONEN",
    "MEDIENGALERIE",
    "Sieh dir Titelbild, Oberflächenbilder und verfügbare Vorschau-Medien an.",
    "ENTHALTENE DATEIEN",
    "Prüfe Dateiliste, Formate und enthaltene Dokumentation.",
    "KÄUFERHINWEISE",
    "Bevor du fortfährst",
    "Digitale Downloads sind noch nicht aktiviert. Diese Seite ist eine Vorschau der Produktinformationen und des Checkouts.",
    "PRODUKTDETAILS",
    "Technische Informationen und Support durch den Ersteller.",
    "KUNDENFEEDBACK",
    "Bewertungen und Rezensionen",
    "Lies das Feedback und sieh dir die Verteilung der Bewertungen an.",
    "Produktmedien anzeigen",
    "von 5 Sternen",
    "Noch keine verifizierten Bewertungen.",
    "Veröffentlichte Bewertungen",
    "Beispielbewertungen",
    "VERIFIZIERTER KAUF",
    "KÄUFERBEWERTUNG",
    "Produktvorschau",
    "Dialog schließen",
    "CHECKOUT-VORSCHAU",
    "Bestellung prüfen",
    "Für digitale Produkte fallen keine Versandkosten an. Wähle eine beispielhafte Zahlungsmethode.",
    "Zahlungsmethode",
    "Wähle eine Methode, um den letzten Bestätigungsschritt anzuzeigen.",
    "Zurück zum Produkt",
    "Vorschau abschließen",
    "VORSCHAU ABGESCHLOSSEN",
    "Checkout-Ablauf abgeschlossen",
    "Die Benutzeroberfläche wurde durchlaufen. Es wurde kein echter Kauf getätigt.",
    "Vielen Dank, dass du Gicomm ausprobiert hast.",
    "Zahlungsstatus",
    "Nicht verarbeitet",
    "Es wurde keine Transaktion erstellt",
    "BEWEGUNGSVORSCHAU",
    "VIDEOVORSCHAU",
    "Produktname",
    "Produkttyp",
    "Preis (IDR)",
    "Bearbeitung abbrechen",
    "Meine Produkte",
    "Angebote",
    "Produktangebot erstellen",
    "Vervollständige die Details des digitalen Produkts. Neue Angebote werden als Entwurf gespeichert.",
    "Seller Studio",
    "Dieser Produktlink ist ungültig.",
    "Dieses Produkt wurde nicht gefunden oder ist nicht veröffentlicht.",
    "30 Tage auf diesem Gerät gespeichert. Melde dich an, um es in deinem Konto zu behalten.",
    "Aus der Merkliste dieses Geräts entfernt.",
    "Nur Checkout-Vorschau. Dieses Demo-Angebot erstellt keinen echten Kauf und liefert keine Dateien.",
    "Nur Vorschau. Echte Zahlungen, Bestellungen und Dateilieferungen sind noch nicht aktiv.",

    "Entdecke Apps, Spiele, E-Books und digitale Werke unabhängiger Kreativer.",
    "Entdecken. Gestalten. Wachsen.",
    "Gespeicherte Produkte",
    "Marketplace-Startseite",
    "Dieses Produkt",
    "Für Kreative",
    "Gicomm beitreten",
    "Verkäuferrichtlinien",
    "Hilfe & Konto",
    "Nutzungsbedingungen",
    "Datenschutzerklärung",
    "Mein Konto",
    "Für digitale Kreative und neugierige Entdecker gemacht.",
    "Nach oben ↑"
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
    "Mídia do produto",
    "Criado por",
    "Nenhuma mídia foi adicionada ainda.",
    "Nenhuma imagem foi adicionada à galeria.",
    "Nenhuma lista de arquivos foi adicionada.",
    "Nenhuma descrição completa foi adicionada.",
    "Não especificado",
    "Preço de demonstração · sem cobrança",
    "Anúncio digital com pagamento único",
    "Detalhes do produto para compradores",
    "Complete o modelo do anúncio",
    "Texto curto",
    "Destaques principais",
    "Um destaque por linha",
    "Um arquivo por linha. Exemplo: Source.fig — Figma, 18 MB",
    "Um requisito por linha",
    "Uma plataforma ou aplicativo por linha",
    "Um idioma por linha",
    "Tipo de licença",
    "Explique como as atualizações são fornecidas",
    "Explique o suporte oferecido aos compradores",
    "URL da imagem de capa (HTTPS)",
    "URLs das imagens da galeria",
    "Uma URL de imagem HTTPS por linha",
    "URL da prévia de vídeo (HTTPS, opcional)",
    "Rascunhos permanecem privados até aprovação. Pagamentos e downloads estão inativos.",
    "VISÃO GERAL DO PRODUTO",
    "Revise o criador, a descrição e o preço antes de finalizar.",
    "Produto digital no Gicomm",
    "Somente prévia. O Gicomm não processa pagamentos nem entrega arquivos.",
    "Uso pessoal",
    "Uso pessoal e comercial",
    "INFORMAÇÕES DO PRODUTO",
    "GALERIA DE MÍDIA",
    "Veja a capa, as imagens da interface e as mídias de prévia disponíveis.",
    "ARQUIVOS INCLUÍDOS",
    "Confira a lista de arquivos, os formatos e a documentação incluída.",
    "ORIENTAÇÕES PARA COMPRADORES",
    "Antes de continuar",
    "Os downloads digitais ainda não estão habilitados. Esta página é uma prévia das informações do produto e do pagamento.",
    "DETALHES DO PRODUTO",
    "Informações técnicas e suporte do criador.",
    "FEEDBACK DOS CLIENTES",
    "Avaliações e notas",
    "Leia os comentários e veja a distribuição das avaliações.",
    "Mostrar mídia do produto",
    "de 5 estrelas",
    "Ainda não há avaliações verificadas.",
    "Avaliações publicadas",
    "Avaliações de exemplo",
    "COMPRA VERIFICADA",
    "AVALIAÇÃO DE COMPRADOR",
    "Prévia do produto",
    "Fechar janela",
    "PRÉVIA DO PAGAMENTO",
    "Revise seu pedido",
    "Produtos digitais não têm taxa de envio. Escolha um método de pagamento de demonstração.",
    "Método de pagamento",
    "Selecione um método para ver a etapa final de confirmação.",
    "Voltar ao produto",
    "Concluir prévia",
    "PRÉVIA CONCLUÍDA",
    "Fluxo de pagamento concluído",
    "A jornada da interface foi concluída. Nenhuma compra real foi feita.",
    "Obrigado por experimentar o Gicomm.",
    "Status do pagamento",
    "Não processado",
    "Nenhuma transação foi criada",
    "PRÉVIA DE MOVIMENTO",
    "PRÉVIA DE VÍDEO",
    "Nome do produto",
    "Tipo de produto",
    "Preço (IDR)",
    "Cancelar edição",
    "Meus produtos",
    "anúncios",
    "Criar anúncio de produto",
    "Complete os detalhes do produto digital. Novos anúncios são salvos como rascunhos.",
    "Seller Studio",
    "Este link do produto é inválido.",
    "Este produto não foi encontrado ou não está publicado.",
    "Salvo neste dispositivo por 30 dias. Entre para mantê-lo na sua conta.",
    "Removido da lista de desejos deste dispositivo.",
    "Somente prévia do pagamento. Este anúncio de demonstração não cria uma compra real nem entrega arquivos.",
    "Somente prévia. Pagamentos, pedidos e entrega de arquivos reais ainda não estão ativos.",

    "Descubra aplicativos, jogos, e-books e criações digitais de criadores independentes.",
    "Descubra. Crie. Cresça.",
    "Produtos salvos",
    "Início do marketplace",
    "Este produto",
    "Para criadores",
    "Entre para a Gicomm",
    "Políticas do vendedor",
    "Ajuda e conta",
    "Termos de uso",
    "Política de privacidade",
    "Minha conta",
    "Feito para criadores digitais e exploradores curiosos.",
    "Voltar ao topo ↑"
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
    "商品メディア",
    "作成者",
    "商品メディアはまだありません。",
    "ギャラリー画像はまだありません。",
    "ファイル一覧はまだ追加されていません。",
    "詳しい商品説明はまだありません。",
    "指定なし",
    "サンプル価格 · 決済なし",
    "一回払いのデジタル商品",
    "購入者向け商品詳細",
    "出品テンプレートを完成",
    "短いキャッチコピー",
    "主な特長",
    "1行に1つ",
    "1行に1ファイル。例：Source.fig — Figma、18 MB",
    "1行に1つの要件",
    "1行に1つの対応環境",
    "1行に1つの言語",
    "ライセンスタイプ",
    "更新方法を説明してください",
    "購入者向けサポートを説明してください",
    "カバー画像URL（HTTPS）",
    "ギャラリー画像URL",
    "1行に1つのHTTPS画像URL",
    "動画プレビューURL（HTTPS・任意）",
    "下書きは承認まで非公開です。決済とダウンロードは無効です。",
    "商品概要",
    "決済前に作成者、説明、価格を確認してください。",
    "Gicommのデジタル商品",
    "プレビューのみ。Gicommは決済やファイル配信を行いません。",
    "個人利用",
    "個人および商用利用",
    "商品情報",
    "メディアギャラリー",
    "カバー画像、インターフェース画像、利用可能なプレビュー素材を確認できます。",
    "同梱ファイル",
    "ファイル一覧、形式、付属ドキュメントを確認してください。",
    "購入者向け案内",
    "続行する前に",
    "デジタルダウンロードはまだ有効ではありません。このページは商品情報と決済画面のプレビューです。",
    "商品詳細",
    "技術情報と作成者のサポート。",
    "カスタマーフィードバック",
    "レビューと評価",
    "レビューと評価の分布を確認できます。",
    "商品メディアを表示",
    "5つ星中",
    "購入確認済みレビューはまだありません。",
    "公開済みレビュー",
    "サンプルレビュー",
    "購入確認済み",
    "購入者レビュー",
    "商品プレビュー",
    "ダイアログを閉じる",
    "決済プレビュー",
    "注文内容を確認",
    "デジタル商品には送料がかかりません。サンプルの支払い方法を選択してください。",
    "支払い方法",
    "最終確認ステップを表示するには方法を1つ選択してください。",
    "商品に戻る",
    "プレビューを完了",
    "プレビュー完了",
    "決済フローが完了しました",
    "インターフェースの操作は完了しました。実際の購入は行われていません。",
    "Gicommをお試しいただきありがとうございます。",
    "支払い状況",
    "未処理",
    "取引は作成されていません",
    "モーションプレビュー",
    "動画プレビュー",
    "商品名",
    "商品タイプ",
    "価格（IDR）",
    "編集をキャンセル",
    "自分の商品",
    "件の出品",
    "商品を出品する",
    "デジタル商品の詳細を入力してください。新しい出品は下書きとして保存されます。",
    "Seller Studio",
    "商品リンクが無効です。",
    "この商品は見つからないか、公開されていません。",
    "この端末に30日間保存されます。アカウントに保存するにはログインしてください。",
    "この端末のウィッシュリストから削除しました。",
    "決済画面のプレビューのみです。このデモ出品では実際の購入やファイル配信は行われません。",
    "プレビューのみ。実際の決済、注文、ファイル配信はまだ有効ではありません。",

    "独立系クリエイターのアプリ、ゲーム、電子書籍、デジタル作品を見つけましょう。",
    "見つける。創る。成長する。",
    "保存した商品",
    "マーケットプレイスのホーム",
    "この商品",
    "クリエイター向け",
    "Gicommに参加",
    "販売者ポリシー",
    "ヘルプとアカウント",
    "利用規約",
    "プライバシーポリシー",
    "マイアカウント",
    "デジタルクリエイターと好奇心旺盛な探求者のために。",
    "トップへ戻る ↑"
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
    "商品媒体",
    "尚未添加商品媒体。",
    "尚未添加商品媒体。",
    "图库中尚未添加图片。",
    "尚未添加文件清单。",
    "尚未添加完整商品说明。",
    "未指定",
    "演示价格 · 不会扣款",
    "一次性付款数字商品",
    "面向买家的商品详情",
    "完善商品刊登模板",
    "简短标语",
    "主要亮点",
    "每行一项",
    "每行一个文件。示例：Source.fig — Figma，18 MB",
    "每行一项要求",
    "每行一个兼容平台或应用",
    "每行一种语言",
    "许可类型",
    "说明更新方式",
    "说明买家可获得的支持",
    "封面图片网址（HTTPS）",
    "图库图片网址",
    "每行一个 HTTPS 图片网址",
    "视频预览网址（HTTPS，可选）",
    "草稿在审核前保持私密。付款和下载尚未启用。",
    "商品概览",
    "结账前请查看创作者、说明和价格。",
    "Gicomm 数字商品",
    "仅供预览。Gicomm 不处理付款，也不交付文件。",
    "个人使用",
    "个人及商业使用",
    "商品信息",
    "媒体图库",
    "查看封面、界面图片和可用的预览媒体。",
    "包含的文件",
    "查看文件清单、格式和附带文档。",
    "买家须知",
    "继续之前",
    "数字下载尚未启用。此页面仅展示商品信息和结账流程预览。",
    "商品详情",
    "技术信息和创作者支持。",
    "客户反馈",
    "评价与评分",
    "查看反馈和评分分布。",
    "显示商品媒体",
    "满 5 星",
    "暂无已验证评价。",
    "已发布评价",
    "示例评价",
    "已验证购买",
    "买家评价",
    "商品预览",
    "关闭对话框",
    "结账预览",
    "查看订单",
    "数字商品无需支付运费。请选择一个示例付款方式。",
    "付款方式",
    "选择一种方式以查看最终确认步骤。",
    "返回商品",
    "完成预览",
    "预览已完成",
    "结账流程已完成",
    "界面体验已结束。尚未进行真实购买。",
    "感谢体验 Gicomm。",
    "付款状态",
    "未处理",
    "未创建任何交易",
    "动态预览",
    "视频预览",
    "商品名称",
    "商品类型",
    "价格（IDR）",
    "取消编辑",
    "我的商品",
    "个商品",
    "创建商品刊登",
    "请完善数字商品详情。新商品刊登将保存为草稿。",
    "Seller Studio",
    "商品链接无效。",
    "未找到此商品或商品尚未发布。",
    "此设备上保存 30 天。登录后可将其保留在账户中。",
    "已从此设备的愿望清单中移除。",
    "仅为结账预览。此演示商品不会创建真实购买或交付文件。",
    "仅供预览。真实付款、订单和文件交付尚未启用。",

    "发现独立创作者带来的应用、游戏、电子书和创意数字作品。",
    "发现。创造。成长。",
    "已保存的商品",
    "市场首页",
    "此商品",
    "创作者专区",
    "加入 Gicomm",
    "卖家政策",
    "帮助与账户",
    "使用条款",
    "隐私政策",
    "我的账户",
    "为数字创作者和好奇的探索者而打造。",
    "返回顶部 ↑"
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
    "وسائط المنتج",
    "تم الإنشاء بواسطة",
    "لم تتم إضافة وسائط بعد.",
    "لم تتم إضافة صور إلى المعرض.",
    "لم تتم إضافة قائمة ملفات.",
    "لم تتم إضافة وصف كامل.",
    "غير محدد",
    "سعر تجريبي · دون دفع",
    "إعلان رقمي بدفعة واحدة",
    "تفاصيل المنتج للمشترين",
    "أكمل قالب الإعلان",
    "عبارة قصيرة",
    "أبرز المزايا",
    "ميزة واحدة في كل سطر",
    "ملف واحد في كل سطر. مثال: Source.fig — Figma، 18 MB",
    "متطلب واحد في كل سطر",
    "منصة أو تطبيق واحد في كل سطر",
    "لغة واحدة في كل سطر",
    "نوع الترخيص",
    "اشرح طريقة توفير التحديثات",
    "اشرح الدعم المقدم للمشترين",
    "رابط صورة الغلاف (HTTPS)",
    "روابط صور المعرض",
    "رابط صورة HTTPS واحد في كل سطر",
    "رابط معاينة فيديو (HTTPS، اختياري)",
    "تظل المسودات خاصة حتى الموافقة. الدفع والتنزيل غير متاحين.",
    "نظرة عامة على المنتج",
    "راجع المنشئ والوصف والسعر قبل الدفع.",
    "منتج رقمي على Gicomm",
    "معاينة فقط. لا يعالج Gicomm المدفوعات ولا يسلّم الملفات.",
    "استخدام شخصي",
    "استخدام شخصي وتجاري",
    "معلومات المنتج",
    "معرض الوسائط",
    "راجع الغلاف وصور الواجهة ووسائط المعاينة المتاحة.",
    "الملفات المضمنة",
    "راجع قائمة الملفات والتنسيقات والوثائق المضمنة.",
    "إرشادات المشتري",
    "قبل المتابعة",
    "التنزيل الرقمي غير مفعل بعد. تعرض هذه الصفحة معاينة معلومات المنتج والدفع.",
    "تفاصيل المنتج",
    "معلومات تقنية ودعم المنشئ.",
    "آراء العملاء",
    "التقييمات والدرجات",
    "اقرأ الملاحظات واطلع على توزيع التقييمات.",
    "عرض وسائط المنتج",
    "من 5 نجوم",
    "لا توجد تقييمات موثقة بعد.",
    "التقييمات المنشورة",
    "تقييمات نموذجية",
    "شراء موثق",
    "تقييم مشتري",
    "معاينة المنتج",
    "إغلاق النافذة",
    "معاينة الدفع",
    "راجع طلبك",
    "لا توجد رسوم شحن للمنتجات الرقمية. اختر طريقة دفع تجريبية.",
    "طريقة الدفع",
    "اختر طريقة واحدة لعرض خطوة التأكيد الأخيرة.",
    "العودة إلى المنتج",
    "إكمال المعاينة",
    "اكتملت المعاينة",
    "اكتمل مسار الدفع",
    "اكتملت تجربة الواجهة. لم يتم إجراء أي عملية شراء فعلية.",
    "شكراً لتجربة Gicomm.",
    "حالة الدفع",
    "لم تتم المعالجة",
    "لم يتم إنشاء أي معاملة",
    "معاينة الحركة",
    "معاينة الفيديو",
    "اسم المنتج",
    "نوع المنتج",
    "السعر (IDR)",
    "إلغاء التعديل",
    "منتجاتي",
    "قوائم",
    "إنشاء إعلان منتج",
    "أكمل تفاصيل المنتج الرقمي. تُحفظ الإعلانات الجديدة كمسودات.",
    "Seller Studio",
    "رابط المنتج غير صالح.",
    "لم يتم العثور على هذا المنتج أو لم يتم نشره.",
    "تم الحفظ على هذا الجهاز لمدة 30 يوماً. سجّل الدخول للاحتفاظ به في حسابك.",
    "تمت الإزالة من قائمة الرغبات على هذا الجهاز.",
    "معاينة الدفع فقط. لا ينشئ هذا الإعلان التجريبي عملية شراء فعلية أو يسلّم الملفات.",
    "معاينة فقط. المدفوعات والطلبات وتسليم الملفات الفعلي غير متاح بعد.",

    "اكتشف التطبيقات والألعاب والكتب الإلكترونية والأعمال الرقمية الإبداعية من المبدعين المستقلين.",
    "اكتشف. ابتكر. تطوّر.",
    "المنتجات المحفوظة",
    "الصفحة الرئيسية للسوق",
    "هذا المنتج",
    "للمبدعين",
    "انضم إلى Gicomm",
    "سياسات البائعين",
    "المساعدة والحساب",
    "شروط الاستخدام",
    "سياسة الخصوصية",
    "حسابي",
    "صُمم للمبدعين الرقميين والمستكشفين الفضوليين.",
    "العودة إلى الأعلى ↑"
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
    "द्वारा बनाया गया",
    "इस उत्पाद में अभी मीडिया नहीं जोड़ा गया है।",
    "गैलरी में अभी चित्र नहीं जोड़े गए हैं।",
    "निर्माता ने अभी फ़ाइल सूची नहीं जोड़ी है।",
    "निर्माता ने अभी पूरा उत्पाद विवरण नहीं जोड़ा है।",
    "निर्दिष्ट नहीं",
    "नमूना मूल्य · कोई भुगतान नहीं",
    "एकमुश्त भुगतान वाली डिजिटल उत्पाद सूची",
    "खरीदारों के लिए उत्पाद विवरण",
    "लिस्टिंग टेम्पलेट पूरा करें",
    "छोटी टैगलाइन",
    "मुख्य विशेषताएँ",
    "प्रति पंक्ति एक विशेषता",
    "प्रति पंक्ति एक फ़ाइल। उदाहरण: Source.fig — Figma, 18 MB",
    "प्रति पंक्ति एक आवश्यकता",
    "प्रति पंक्ति एक प्लेटफ़ॉर्म या ऐप",
    "प्रति पंक्ति एक भाषा",
    "लाइसेंस का प्रकार",
    "अपडेट देने का तरीका बताएँ",
    "खरीदारों के लिए सहायता का विवरण दें",
    "कवर छवि URL (HTTPS)",
    "गैलरी छवियों के URL",
    "प्रति पंक्ति एक HTTPS छवि URL",
    "वीडियो पूर्वावलोकन URL (HTTPS, वैकल्पिक)",
    "ड्राफ्ट मंज़ूरी तक निजी रहते हैं। भुगतान और डाउनलोड सक्रिय नहीं हैं।",
    "उत्पाद का अवलोकन",
    "चेकआउट से पहले निर्माता, विवरण और कीमत देखें।",
    "Gicomm पर डिजिटल उत्पाद",
    "केवल पूर्वावलोकन। Gicomm भुगतान संसाधित या फ़ाइलें वितरित नहीं करता।",
    "व्यक्तिगत उपयोग",
    "व्यक्तिगत और व्यावसायिक उपयोग",
    "उत्पाद जानकारी",
    "मीडिया गैलरी",
    "कवर, इंटरफ़ेस चित्र और उपलब्ध पूर्वावलोकन मीडिया देखें।",
    "शामिल फ़ाइलें",
    "फ़ाइल सूची, प्रारूप और शामिल दस्तावेज़ देखें।",
    "खरीदारों के लिए मार्गदर्शन",
    "आगे बढ़ने से पहले",
    "डिजिटल डाउनलोड अभी सक्षम नहीं हैं। यह पृष्ठ उत्पाद जानकारी और चेकआउट का पूर्वावलोकन है।",
    "उत्पाद विवरण",
    "तकनीकी जानकारी और निर्माता सहायता।",
    "ग्राहक प्रतिक्रिया",
    "समीक्षाएँ और रेटिंग",
    "प्रतिक्रिया पढ़ें और रेटिंग का वितरण देखें।",
    "उत्पाद मीडिया दिखाएँ",
    "में से 5 सितारे",
    "अभी कोई सत्यापित समीक्षा नहीं है।",
    "प्रकाशित समीक्षाएँ",
    "नमूना समीक्षाएँ",
    "सत्यापित खरीद",
    "खरीदार समीक्षा",
    "उत्पाद पूर्वावलोकन",
    "डायलॉग बंद करें",
    "चेकआउट पूर्वावलोकन",
    "अपना ऑर्डर देखें",
    "डिजिटल उत्पादों पर शिपिंग शुल्क नहीं है। नमूना भुगतान विधि चुनें।",
    "भुगतान विधि",
    "अंतिम पुष्टि चरण देखने के लिए एक विधि चुनें।",
    "उत्पाद पर वापस जाएँ",
    "पूर्वावलोकन पूरा करें",
    "पूर्वावलोकन पूरा हुआ",
    "चेकआउट प्रक्रिया पूरी हुई",
    "इंटरफ़ेस का अनुभव पूरा हुआ। कोई वास्तविक खरीदारी नहीं हुई।",
    "Gicomm आज़माने के लिए धन्यवाद।",
    "भुगतान स्थिति",
    "प्रक्रिया नहीं हुई",
    "कोई लेन-देन नहीं बनाया गया",
    "मोशन पूर्वावलोकन",
    "वीडियो पूर्वावलोकन",
    "उत्पाद का नाम",
    "उत्पाद का प्रकार",
    "कीमत (IDR)",
    "संपादन रद्द करें",
    "मेरे उत्पाद",
    "लिस्टिंग",
    "उत्पाद सूची बनाएँ",
    "डिजिटल उत्पाद का विवरण पूरा करें। नई लिस्टिंग ड्राफ्ट के रूप में सहेजी जाती हैं।",
    "Seller Studio",
    "यह उत्पाद लिंक अमान्य है।",
    "यह उत्पाद नहीं मिला या प्रकाशित नहीं है।",
    "इस डिवाइस पर 30 दिनों तक सहेजा गया। इसे अपने खाते में रखने के लिए साइन इन करें।",
    "इस डिवाइस की इच्छा-सूची से हटा दिया गया।",
    "केवल चेकआउट पूर्वावलोकन। यह डेमो लिस्टिंग वास्तविक खरीदारी या फ़ाइल डिलीवरी नहीं करती।",
    "केवल पूर्वावलोकन। वास्तविक भुगतान, ऑर्डर और फ़ाइल डिलीवरी अभी सक्रिय नहीं हैं।",

    "स्वतंत्र क्रिएटर्स के ऐप, गेम, ई-बुक और रचनात्मक डिजिटल कार्य खोजें।",
    "खोजें। बनाएँ। आगे बढ़ें।",
    "सहेजे गए उत्पाद",
    "मार्केटप्लेस होम",
    "यह उत्पाद",
    "क्रिएटर्स के लिए",
    "Gicomm से जुड़ें",
    "विक्रेता नीतियाँ",
    "सहायता और खाता",
    "उपयोग की शर्तें",
    "गोपनीयता नीति",
    "मेरा खाता",
    "डिजिटल क्रिएटर्स और जिज्ञासु खोजकर्ताओं के लिए बनाया गया।",
    "ऊपर जाएँ ↑"
  ]
};
const productUiMaps = Object.fromEntries(Object.entries(productUiTranslations).map(([locale, values]) => {
  if(values.length !== productUiMessages.length) throw new Error("Incomplete product UI translations for "+locale);
  return [locale, new Map(productUiMessages.map((message,index)=>[message,values[index]]))];
}));


const globalUiMessages = ["Skip to main content","Discover digital work.","Support independent creators.","Welcome to Gicomm.","Explore categories","Choose a category to narrow the marketplace feed.","View the full marketplace","Preparing marketplace...","All work","Digital products","Digital services","Load more work","NEW MARKETPLACE","Space for the next digital work.","No products have been published yet. Listings that pass review will appear here.","Have digital work to share?","What you should know","YOUR ACCOUNT","Welcome back","Manage your profile, saved products, and Seller access. Your account data is saved securely.","Recent activity","Latest updates from your demo workspace.","Language and appearance","These settings apply across the Gicomm website on this browser.","Display currency","Automatic · follows language","Favorite categories","Choose up to three favorite categories. You can update these anytime.","Where did you find Gicomm?","Storefront & ranking","Monitor the catalog and manage marketplace operations.","System health","Run checks","Waiting for verification","No server health report has been loaded.","Products per page","Default catalog sort","Show demo listings when no published products are available","Balanced recommendations","Newest first","Most saved first","No matching work found.","Change your search or choose another category.","Clear search and filters","No notifications yet","Save storefront & algorithm settings","Saved settings loaded from the server.","Section layout","Product ranking","Ranking strategy","Freshness window · days","Recency weight · %","Popularity weight · %","Campaign banner","Product catalog","Creator introduction","Visible","Order","Display preferences"];
const globalUiTranslations = {"id":["Lewati ke konten utama","Temukan karya digital.","Dukung kreator independen.","Selamat datang di Gicomm.","Jelajahi kategori","Pilih kategori untuk mempersempit katalog marketplace.","Lihat seluruh marketplace","Menyiapkan marketplace...","Semua karya","Produk digital","Layanan digital","Muat lebih banyak karya","MARKETPLACE BARU","Ruang untuk karya digital berikutnya.","Belum ada produk yang diterbitkan. Listing yang lolos peninjauan akan tampil di sini.","Punya karya digital untuk dibagikan?","Informasi yang perlu diketahui","AKUN ANDA","Selamat datang kembali","Kelola profil, produk tersimpan, dan akses Penjual. Data akun Anda disimpan dengan aman.","Aktivitas terbaru","Pembaruan terbaru dari ruang kerja demo Anda.","Bahasa dan tampilan","Pengaturan ini berlaku di seluruh situs Gicomm pada browser ini.","Mata uang tampilan","Otomatis · mengikuti bahasa","Kategori favorit","Pilih hingga tiga kategori favorit. Anda dapat mengubahnya kapan saja.","Dari mana Anda mengetahui Gicomm?","Tampilan toko & peringkat","Pantau katalog dan kelola operasional marketplace.","Kesehatan sistem","Jalankan pemeriksaan","Menunggu verifikasi","Belum ada laporan kesehatan server yang dimuat.","Produk per halaman","Urutan katalog default","Tampilkan listing demo saat belum ada produk terbit","Rekomendasi seimbang","Terbaru dahulu","Paling banyak disimpan","Karya yang cocok tidak ditemukan.","Ubah pencarian atau pilih kategori lain.","Hapus pencarian dan filter","Belum ada notifikasi","Simpan pengaturan toko & algoritma","Pengaturan tersimpan telah dimuat dari server.","Tata letak bagian","Pemeringkatan produk","Strategi pemeringkatan","Jendela kebaruan · hari","Bobot kebaruan · %","Bobot popularitas · %","Banner kampanye","Katalog produk","Pengenalan kreator","Tampilkan","Urutan","Preferensi tampilan"],"es":["Saltar al contenido principal","Descubre obras digitales.","Apoya a creadores independientes.","Te damos la bienvenida a Gicomm.","Explorar categorías","Elige una categoría para filtrar el catálogo.","Ver todo el marketplace","Preparando el marketplace...","Todo el contenido","Productos digitales","Servicios digitales","Cargar más contenido","NUEVO MARKETPLACE","Un espacio para la próxima creación digital.","Todavía no hay productos publicados. Aquí aparecerán los anuncios aprobados.","¿Tienes contenido digital para compartir?","Lo que debes saber","TU CUENTA","Te damos la bienvenida de nuevo.","Administra tu perfil, tus productos guardados y el acceso de vendedor. Tus datos se guardan de forma segura.","Actividad reciente","Últimas novedades de tu espacio de demostración.","Idioma y apariencia","Estos ajustes se aplican a todo el sitio web de Gicomm en este navegador.","Moneda de visualización","Automática · según el idioma","Categorías favoritas","Elige hasta tres categorías favoritas. Puedes cambiarlas cuando quieras.","¿Dónde descubriste Gicomm?","Diseño del marketplace y clasificación","Supervisa el catálogo y administra las operaciones del marketplace.","Estado del sistema","Ejecutar comprobaciones","En espera de verificación","Todavía no se ha cargado ningún informe del servidor.","Productos por página","Orden predeterminado del catálogo","Mostrar anuncios de demostración si no hay productos publicados","Recomendaciones equilibradas","Primero los más recientes","Más guardados primero","No se encontraron resultados.","Cambia la búsqueda o elige otra categoría.","Borrar búsqueda y filtros","Todavía no hay notificaciones","Guardar ajustes del marketplace y del algoritmo","Los ajustes guardados se cargaron desde el servidor.","Diseño de secciones","Clasificación de productos","Estrategia de clasificación","Ventana de actualidad · días","Peso de actualidad · %","Peso de popularidad · %","Banner de campaña","Catálogo de productos","Presentación de creadores","Se muestra","Orden","Preferencias de visualización"],"fr":["Passer au contenu principal","Découvrez des créations numériques.","Soutenez les créateurs indépendants.","Bienvenue sur Gicomm.","Explorer les catégories","Choisissez une catégorie pour filtrer le catalogue.","Voir toute la marketplace","Préparation de la marketplace...","Tout le contenu","Produits numériques","Services numériques","Afficher plus de contenu","NOUVELLE MARKETPLACE","Un espace pour la prochaine création numérique.","Aucun produit n’a encore été publié. Les annonces approuvées apparaîtront ici.","Vous avez une création numérique à partager ?","Ce qu’il faut savoir","VOTRE COMPTE","Bon retour parmi nous.","Gérez votre profil, vos produits enregistrés et votre accès vendeur. Vos données sont conservées en sécurité.","Activité récente","Dernières actualités de votre espace de démonstration.","Langue et apparence","Ces paramètres s’appliquent à tout le site Gicomm dans ce navigateur.","Devise d’affichage","Automatique · selon la langue","Catégories favorites","Choisissez jusqu’à trois catégories favorites. Vous pourrez les modifier à tout moment.","Comment avez-vous découvert Gicomm ?","Vitrine et classement","Suivez le catalogue et gérez les opérations de la marketplace.","État du système","Lancer les vérifications","En attente de vérification","Aucun rapport du serveur n’a encore été chargé.","Produits par page","Tri par défaut du catalogue","Afficher les annonces de démonstration si aucun produit n’est publié","Recommandations équilibrées","Les plus récents d’abord","Les plus enregistrés d’abord","Aucun résultat correspondant.","Modifiez votre recherche ou choisissez une autre catégorie.","Effacer la recherche et les filtres","Aucune notification pour le moment","Enregistrer les paramètres de la vitrine et de l’algorithme","Les paramètres enregistrés ont été chargés depuis le serveur.","Mise en page des sections","Classement des produits","Stratégie de classement","Fenêtre de fraîcheur · jours","Poids de récence · %","Poids de popularité · %","Bannière de campagne","Catalogue de produits","Présentation des créateurs","Afficher","Ordre","Préférences d’affichage"],"de":["Zum Hauptinhalt springen","Entdecke digitale Werke.","Unterstütze unabhängige Kreative.","Willkommen bei Gicomm.","Kategorien entdecken","Wähle eine Kategorie, um den Marktplatz zu filtern.","Den gesamten Marktplatz ansehen","Marktplatz wird vorbereitet...","Alle Inhalte","Digitale Produkte","Digitale Dienstleistungen","Weitere Inhalte laden","NEUER MARKTPLATZ","Platz für das nächste digitale Werk.","Es wurden noch keine Produkte veröffentlicht. Freigegebene Angebote erscheinen hier.","Du hast digitale Inhalte zu teilen?","Wichtige Informationen","DEIN KONTO","Willkommen zurück.","Verwalte dein Profil, gespeicherte Produkte und den Verkäuferzugang. Deine Kontodaten werden sicher gespeichert.","Letzte Aktivitäten","Neueste Aktualisierungen aus deinem Demo-Arbeitsbereich.","Sprache und Darstellung","Diese Einstellungen gelten in diesem Browser für die gesamte Gicomm-Website.","Anzeigewährung","Automatisch · folgt der Sprache","Bevorzugte Kategorien","Wähle bis zu drei bevorzugte Kategorien. Du kannst sie jederzeit ändern.","Wie hast du Gicomm entdeckt?","Shop-Aufbau und Rangfolge","Behalte den Katalog im Blick und verwalte den Marktplatzbetrieb.","Systemstatus","Prüfungen ausführen","Warten auf Verifizierung","Es wurde noch kein Serverbericht geladen.","Produkte pro Seite","Standard-Sortierung des Katalogs","Demo-Angebote anzeigen, wenn keine Produkte veröffentlicht sind","Ausgewogene Empfehlungen","Neueste zuerst","Am häufigsten gespeichert","Keine passenden Inhalte gefunden.","Ändere deine Suche oder wähle eine andere Kategorie.","Suche und Filter löschen","Noch keine Benachrichtigungen","Shop- und Algorithmuseinstellungen speichern","Gespeicherte Einstellungen wurden vom Server geladen.","Abschnittslayout","Produktrangfolge","Rangfolgestrategie","Aktualitätszeitraum · Tage","Aktualitätsgewicht · %","Popularitätsgewicht · %","Kampagnenbanner","Produktkatalog","Vorstellung der Kreativen","Sichtbar","Reihenfolge","Anzeigeeinstellungen"],"pt":["Ir para o conteúdo principal","Descubra trabalhos digitais.","Apoie criadores independentes.","Boas-vindas à Gicomm.","Explorar categorias","Escolha uma categoria para filtrar o marketplace.","Ver o marketplace completo","Preparando o marketplace...","Todos os trabalhos","Produtos digitais","Serviços digitais","Carregar mais trabalhos","NOVO MARKETPLACE","Um espaço para a próxima criação digital.","Ainda não há produtos publicados. Os anúncios aprovados aparecerão aqui.","Tem um trabalho digital para compartilhar?","O que você precisa saber","SUA CONTA","Boas-vindas de volta.","Gerencie seu perfil, produtos salvos e acesso de vendedor. Seus dados são armazenados com segurança.","Atividade recente","Atualizações recentes do seu espaço de demonstração.","Idioma e aparência","Estas configurações se aplicam a todo o site Gicomm neste navegador.","Moeda de exibição","Automática · segue o idioma","Categorias favoritas","Escolha até três categorias favoritas. Você pode alterá-las quando quiser.","Como você conheceu a Gicomm?","Composição e classificação do marketplace","Acompanhe o catálogo e gerencie as operações do marketplace.","Saúde do sistema","Executar verificações","Aguardando verificação","Nenhum relatório do servidor foi carregado ainda.","Produtos por página","Ordenação padrão do catálogo","Mostrar anúncios de demonstração quando não houver produtos publicados","Recomendações equilibradas","Mais recentes primeiro","Mais salvos primeiro","Nenhum resultado encontrado.","Altere a pesquisa ou escolha outra categoria.","Limpar pesquisa e filtros","Ainda não há notificações","Salvar configurações da vitrine e do algoritmo","As configurações salvas foram carregadas do servidor.","Layout das seções","Classificação de produtos","Estratégia de classificação","Janela de atualização · dias","Peso de recência · %","Peso de popularidade · %","Banner de campanha","Catálogo de produtos","Apresentação dos criadores","Visível","Ordem","Preferências de exibição"],"ja":["メインコンテンツへ移動","デジタル作品を見つけましょう。","独立したクリエイターを応援しましょう。","Gicomm へようこそ。","カテゴリーを見る","カテゴリーを選択してマーケットプレイスを絞り込みます。","マーケットプレイス全体を見る","マーケットプレイスを準備しています...","すべての作品","デジタル商品","デジタルサービス","さらに読み込む","新しいマーケットプレイス","次のデジタル作品のための場所。","公開済みの商品はまだありません。審査に通過した掲載商品がここに表示されます。","共有したいデジタル作品がありますか？","知っておきたいこと","アカウント","お帰りなさい。","プロフィール、保存した商品、販売者アクセスを管理できます。アカウント情報は安全に保存されます。","最近のアクティビティ","デモワークスペースの最新情報。","言語と表示設定","このブラウザーでは、Gicomm サイト全体に設定が適用されます。","表示通貨","自動 · 言語に連動","お気に入りのカテゴリー","お気に入りのカテゴリーを最大3つ選択できます。いつでも変更できます。","Gicomm をどこで知りましたか？","ストア表示とランキング","カタログを確認し、マーケットプレイスの運用を管理します。","システム状態","チェックを実行","検証待ち","サーバーの状態レポートはまだ読み込まれていません。","1ページあたりの商品数","カタログの既定の並べ替え","公開商品がない場合にデモ商品を表示","バランス型おすすめ","新着順","保存数の多い順","一致する作品が見つかりません。","検索条件を変更するか、別のカテゴリーを選択してください。","検索とフィルターをクリア","通知はありません","ストアとアルゴリズムの設定を保存","保存済みの設定をサーバーから読み込みました。","セクションのレイアウト","商品ランキング","ランキング方式","新しさの対象期間 · 日","新しさの重み · %","人気度の重み · %","キャンペーンバナー","商品カタログ","クリエイター紹介","表示","順序","表示設定"],"zh":["跳转到主要内容","发现数字作品。","支持独立创作者。","欢迎来到 Gicomm。","浏览分类","选择一个分类以筛选商品市场。","查看完整的商品市场","正在准备商品市场...","全部内容","数字商品","数字服务","加载更多内容","全新商品市场","为下一件数字作品预留空间。","目前还没有已发布的商品。通过审核的商品将在此显示。","有数字作品想要分享吗？","你需要了解的内容","你的账户","欢迎回来。","管理个人资料、已收藏的商品和卖家权限。账户数据会得到安全保存。","最近动态","演示工作区的最新更新。","语言与外观","这些设置会在此浏览器中应用于整个 Gicomm 网站。","显示货币","自动 · 跟随语言","收藏分类","最多选择三个收藏分类。你可以随时修改。","你是在哪里了解到 Gicomm 的？","商店布局与排序","监控商品目录并管理市场运营。","系统状态","运行检查","等待验证","尚未加载服务器状态报告。","每页商品数","商品目录默认排序","没有已发布商品时显示演示商品","均衡推荐","最新优先","收藏最多优先","未找到匹配的作品。","请更改搜索内容或选择其他分类。","清除搜索和筛选条件","暂无通知","保存商店与算法设置","已从服务器加载保存的设置。","版块布局","商品排序","排序策略","新鲜度窗口 · 天","新近度权重 · %","受欢迎度权重 · %","活动横幅","商品目录","创作者介绍","显示","顺序","显示偏好设置"],"ar":["الانتقال إلى المحتوى الرئيسي","اكتشف الأعمال الرقمية.","ادعم المبدعين المستقلين.","مرحباً بك في Gicomm.","استكشف الفئات","اختر فئة لتصفية سوق المنتجات.","عرض السوق بالكامل","جارٍ إعداد السوق...","كل الأعمال","منتجات رقمية","خدمات رقمية","تحميل المزيد من الأعمال","سوق جديد","مساحة للعمل الرقمي القادم.","لا توجد منتجات منشورة بعد. ستظهر هنا القوائم التي تجتاز المراجعة.","هل لديك عمل رقمي تريد مشاركته؟","ما ينبغي معرفته","حسابك","مرحباً بعودتك.","أدر ملفك الشخصي ومنتجاتك المحفوظة وصلاحية البائع. تُحفظ بيانات حسابك بأمان.","النشاط الأخير","أحدث التحديثات من مساحة العرض التجريبية.","اللغة والمظهر","تُطبّق هذه الإعدادات على موقع Gicomm بالكامل في هذا المتصفح.","عملة العرض","تلقائي · حسب اللغة","الفئات المفضلة","اختر ما يصل إلى ثلاث فئات مفضلة. يمكنك تغييرها في أي وقت.","كيف تعرّفت على Gicomm؟","تخطيط السوق والترتيب","تابع الكتالوج وأدر عمليات السوق.","حالة النظام","تشغيل الفحوصات","بانتظار التحقق","لم يتم تحميل تقرير حالة الخادم بعد.","المنتجات في كل صفحة","الترتيب الافتراضي للكتالوج","عرض القوائم التجريبية عند عدم وجود منتجات منشورة","توصيات متوازنة","الأحدث أولاً","الأكثر حفظاً أولاً","لم يتم العثور على أعمال مطابقة.","غيّر البحث أو اختر فئة أخرى.","مسح البحث وعوامل التصفية","لا توجد إشعارات بعد","حفظ إعدادات واجهة السوق والخوارزمية","تم تحميل الإعدادات المحفوظة من الخادم.","تخطيط الأقسام","ترتيب المنتجات","استراتيجية الترتيب","نافذة الحداثة · أيام","وزن الحداثة · %","وزن الشعبية · %","لافتة الحملة","كتالوج المنتجات","مقدمة المبدعين","مرئي","الترتيب","تفضيلات العرض"],"hi":["मुख्य सामग्री पर जाएँ","डिजिटल रचनाएँ खोजें।","स्वतंत्र रचनाकारों का समर्थन करें।","Gicomm में आपका स्वागत है।","श्रेणियाँ देखें","मार्केटप्लेस फ़ीड सीमित करने के लिए एक श्रेणी चुनें।","पूरा मार्केटप्लेस देखें","मार्केटप्लेस तैयार हो रहा है...","सभी काम","डिजिटल उत्पाद","डिजिटल सेवाएँ","और काम लोड करें","नया मार्केटप्लेस","अगली डिजिटल रचना के लिए जगह।","अभी कोई उत्पाद प्रकाशित नहीं हुआ है। समीक्षा में स्वीकृत लिस्टिंग यहाँ दिखाई देंगी।","क्या आपके पास साझा करने के लिए डिजिटल काम है?","जानने योग्य बातें","आपका खाता","वापसी पर स्वागत है।","अपनी प्रोफ़ाइल, सहेजे गए उत्पाद और विक्रेता पहुँच प्रबंधित करें। आपका खाता डेटा सुरक्षित रखा जाता है।","हाल की गतिविधि","आपके डेमो कार्यक्षेत्र के नवीनतम अपडेट।","भाषा और दिखावट","ये सेटिंग्स इस ब्राउज़र में पूरी Gicomm वेबसाइट पर लागू होती हैं।","प्रदर्शन मुद्रा","स्वचालित · भाषा के अनुसार","पसंदीदा श्रेणियाँ","अधिकतम तीन पसंदीदा श्रेणियाँ चुनें। आप इन्हें कभी भी बदल सकते हैं।","आपको Gicomm के बारे में कहाँ से पता चला?","मार्केटप्लेस लेआउट और रैंकिंग","कैटलॉग देखें और मार्केटप्लेस संचालन प्रबंधित करें।","सिस्टम स्वास्थ्य","जाँच चलाएँ","सत्यापन की प्रतीक्षा","अभी तक सर्वर स्वास्थ्य रिपोर्ट लोड नहीं हुई है।","प्रति पृष्ठ उत्पाद","कैटलॉग का डिफ़ॉल्ट क्रम","प्रकाशित उत्पाद न होने पर डेमो लिस्टिंग दिखाएँ","संतुलित सुझाव","नवीनतम पहले","सबसे अधिक सहेजे गए पहले","कोई मेल खाती रचना नहीं मिली।","अपनी खोज बदलें या कोई दूसरी श्रेणी चुनें।","खोज और फ़िल्टर साफ़ करें","अभी कोई सूचना नहीं","मार्केटप्लेस और एल्गोरिदम सेटिंग सहेजें","सहेजी गई सेटिंग सर्वर से लोड की गईं।","सेक्शन लेआउट","उत्पाद रैंकिंग","रैंकिंग रणनीति","ताज़गी अवधि · दिन","नवीनता भार · %","लोकप्रियता भार · %","अभियान बैनर","उत्पाद कैटलॉग","क्रिएटर परिचय","दिखाएँ","क्रम","प्रदर्शन प्राथमिकताएँ"]};
const globalUiMaps = Object.fromEntries(Object.entries(globalUiTranslations).map(([locale, translated]) => {
  if (translated.length !== globalUiMessages.length) throw new Error("Incomplete global UI translations for " + locale);
  return [locale, new Map(globalUiMessages.map((message, index) => [message, translated[index]]))];
}));

const extendedUiMessages = ["Banners & campaigns","Product types","Revision reviews","Seller applications","Marketplace settings","Users & roles","Growth analytics","Admin activity","ADMIN CONTROL CENTER","AUTHORIZED WORKSPACE","QUICK ACTIONS","SERVER VERIFICATION","Product management","Create, edit, publish, and archive digital products.","System health not verified","Open system health","Product editor","Product list","Manage the categories available in the marketplace.","Review product changes submitted by Sellers.","CREATOR ACCESS","Seller tools are being prepared as a separate workspace.","Products in your list","Digital delivery not active","Checkout not active","Seller Studio is not released yet","Unread messages","Your Gicomm inbox","Your account session is managed by the Gicomm backend.","Profile completeness","Display name","Bio","Website","FIND YOUR NEXT DIGITAL DISCOVERY","THE GICOMM MARKETPLACE"];
const extendedUiTranslations = {"id":["Banner & kampanye","Jenis produk","Tinjauan revisi","Pengajuan Penjual","Pengaturan marketplace","Pengguna & peran","Analitik pertumbuhan","Aktivitas Admin","PUSAT KENDALI ADMIN","RUANG KERJA TEROTORISASI","AKSI CEPAT","VERIFIKASI SERVER","Manajemen produk","Buat, edit, terbitkan, dan arsipkan produk digital.","Kesehatan sistem belum diverifikasi","Buka kesehatan sistem","Editor produk","Daftar produk","Kelola kategori yang tersedia di marketplace.","Tinjau perubahan produk yang diajukan Penjual.","AKSES KREATOR","Perangkat Penjual sedang disiapkan di ruang kerja terpisah.","Produk dalam daftar Anda","Pengiriman digital belum aktif","Checkout belum aktif","Seller Studio belum dirilis","Pesan belum dibaca","Kotak masuk Gicomm Anda","Sesi akun Anda dikelola oleh backend Gicomm.","Kelengkapan profil","Nama tampilan","Biografi","Situs web","TEMUKAN KARYA DIGITAL BERIKUTNYA","MARKETPLACE GICOMM"],"es":["Banners y campañas","Tipos de producto","Revisión de cambios","Solicitudes de vendedor","Configuración del marketplace","Usuarios y roles","Analítica de crecimiento","Actividad de administración","CENTRO DE CONTROL DE ADMINISTRACIÓN","ESPACIO DE TRABAJO AUTORIZADO","ACCIONES RÁPIDAS","VERIFICACIÓN DEL SERVIDOR","Gestión de productos","Crea, edita, publica y archiva productos digitales.","Estado del sistema sin verificar","Abrir estado del sistema","Editor de productos","Lista de productos","Administra las categorías disponibles en el marketplace.","Revisa los cambios de productos enviados por los vendedores.","ACCESO PARA CREADORES","Las herramientas del vendedor se preparan en un espacio de trabajo independiente.","Productos en tu lista","Entrega digital no disponible","El pago no está disponible","Seller Studio aún no se ha lanzado","Mensajes sin leer","Tu bandeja de entrada de Gicomm","La sesión de tu cuenta está gestionada por el backend de Gicomm.","Completitud del perfil","Nombre visible","Biografía","Sitio web","DESCUBRE LA PRÓXIMA CREACIÓN DIGITAL","EL MARKETPLACE DE GICOMM"],"fr":["Bannières et campagnes","Types de produits","Révisions des modifications","Candidatures vendeur","Paramètres de la marketplace","Utilisateurs et rôles","Analyses de croissance","Activité administrative","CENTRE DE CONTRÔLE ADMIN","ESPACE DE TRAVAIL AUTORISÉ","ACTIONS RAPIDES","VÉRIFICATION DU SERVEUR","Gestion des produits","Créer, modifier, publier et archiver des produits numériques.","État du système non vérifié","Ouvrir l’état du système","Éditeur de produits","Liste des produits","Gérez les catégories disponibles sur la marketplace.","Examinez les modifications de produits envoyées par les vendeurs.","ACCÈS CRÉATEUR","Les outils vendeur sont préparés dans un espace de travail distinct.","Produits dans votre liste","Livraison numérique inactive","Paiement indisponible","Seller Studio n’est pas encore lancé","Messages non lus","Votre boîte de réception Gicomm","Votre session est gérée par le backend de Gicomm.","Complétude du profil","Nom affiché","Biographie","Site web","DÉCOUVREZ LA PROCHAINE CRÉATION NUMÉRIQUE","LA MARKETPLACE GICOMM"],"de":["Banner und Kampagnen","Produkttypen","Änderungsprüfungen","Verkäuferbewerbungen","Marktplatzeinstellungen","Benutzer und Rollen","Wachstumsanalysen","Admin-Aktivität","ADMIN-KONTROLLZENTRUM","AUTORISIERTER ARBEITSBEREICH","SCHNELLZUGRIFFE","SERVERÜBERPRÜFUNG","Produktverwaltung","Digitale Produkte erstellen, bearbeiten, veröffentlichen und archivieren.","Systemstatus nicht verifiziert","Systemstatus öffnen","Produkteditor","Produktliste","Verwalte die im Marktplatz verfügbaren Kategorien.","Prüfe Produktänderungen, die von Verkäufern eingereicht wurden.","CREATOR-ZUGANG","Verkäuferwerkzeuge werden in einem separaten Arbeitsbereich vorbereitet.","Produkte in deiner Liste","Digitale Lieferung nicht aktiv","Checkout nicht aktiv","Seller Studio ist noch nicht veröffentlicht","Ungelesene Nachrichten","Dein Gicomm-Posteingang","Deine Kontositzung wird vom Gicomm-Backend verwaltet.","Profilvollständigkeit","Anzeigename","Biografie","Webseite","ENTDECKE DAS NÄCHSTE DIGITALE WERK","DER GICOMM-MARKTPLATZ"],"pt":["Banners e campanhas","Tipos de produto","Revisões de alterações","Solicitações de vendedor","Configurações do marketplace","Usuários e funções","Análise de crescimento","Atividade administrativa","CENTRAL DE CONTROLE DO ADMIN","ESPAÇO DE TRABALHO AUTORIZADO","AÇÕES RÁPIDAS","VERIFICAÇÃO DO SERVIDOR","Gestão de produtos","Criar, editar, publicar e arquivar produtos digitais.","Saúde do sistema não verificada","Abrir saúde do sistema","Editor de produtos","Lista de produtos","Gerencie as categorias disponíveis no marketplace.","Revise as alterações de produtos enviadas pelos vendedores.","ACESSO DE CRIADOR","As ferramentas do vendedor estão sendo preparadas em um espaço de trabalho separado.","Produtos na sua lista","Entrega digital inativa","Checkout inativo","O Seller Studio ainda não foi lançado","Mensagens não lidas","Sua caixa de entrada da Gicomm","Sua sessão de conta é gerenciada pelo backend da Gicomm.","Completude do perfil","Nome de exibição","Biografia","Site","DESCUBRA A PRÓXIMA CRIAÇÃO DIGITAL","O MARKETPLACE GICOMM"],"ja":["バナーとキャンペーン","商品タイプ","変更内容の審査","販売者申請","マーケットプレイス設定","ユーザーと権限","成長分析","管理者の操作履歴","管理コントロールセンター","認証済みワークスペース","クイックアクション","サーバー検証","商品管理","デジタル商品を作成、編集、公開、アーカイブします。","システム状態は未検証です","システム状態を開く","商品エディター","商品一覧","マーケットプレイスで利用できるカテゴリーを管理します。","販売者から提出された商品変更を確認します。","クリエイターアクセス","販売者ツールは別のワークスペースとして準備中です。","リスト内の商品","デジタル配信は無効です","チェックアウトは無効です","Seller Studio はまだ公開されていません","未読メッセージ","Gicomm の受信トレイ","アカウントセッションは Gicomm バックエンドによって管理されます。","プロフィールの完成度","表示名","自己紹介","ウェブサイト","次のデジタル作品を見つけよう","GICOMM マーケットプレイス"],"zh":["横幅与活动","商品类型","修改审核","卖家申请","商品市场设置","用户与角色","增长分析","管理员活动","管理员控制中心","授权工作区","快捷操作","服务器验证","商品管理","创建、编辑、发布和归档数字商品。","系统状态尚未验证","打开系统状态","商品编辑器","商品列表","管理商品市场中可用的分类。","审核卖家提交的商品修改。","创作者权限","卖家工具正在准备为独立工作区。","列表中的商品","数字交付尚未启用","结账功能尚未启用","Seller Studio 尚未发布","未读消息","你的 Gicomm 收件箱","你的账户会话由 Gicomm 后端管理。","个人资料完整度","显示名称","简介","网站","发现下一件数字作品","GICOMM 商品市场"],"ar":["اللافتات والحملات","أنواع المنتجات","مراجعات التعديلات","طلبات البائعين","إعدادات السوق","المستخدمون والأدوار","تحليلات النمو","نشاط المسؤول","مركز تحكم المسؤول","مساحة عمل مصرح بها","إجراءات سريعة","التحقق من الخادم","إدارة المنتجات","إنشاء المنتجات الرقمية وتعديلها ونشرها وأرشفتها.","لم يتم التحقق من حالة النظام","فتح حالة النظام","محرر المنتجات","قائمة المنتجات","إدارة الفئات المتاحة في السوق.","مراجعة تغييرات المنتجات المقدمة من البائعين.","صلاحية المبدع","يجري إعداد أدوات البائع ضمن مساحة عمل منفصلة.","المنتجات في قائمتك","التسليم الرقمي غير نشط","الدفع غير نشط","لم يتم إطلاق Seller Studio بعد","الرسائل غير المقروءة","صندوق وارد Gicomm الخاص بك","تتم إدارة جلسة حسابك بواسطة الواجهة الخلفية لـ Gicomm.","اكتمال الملف الشخصي","اسم العرض","نبذة","الموقع الإلكتروني","اكتشف العمل الرقمي القادم","سوق GICOMM"],"hi":["बैनर और अभियान","उत्पाद प्रकार","संशोधन समीक्षाएँ","विक्रेता आवेदन","मार्केटप्लेस सेटिंग्स","उपयोगकर्ता और भूमिकाएँ","विकास विश्लेषण","व्यवस्थापक गतिविधि","व्यवस्थापक नियंत्रण केंद्र","अधिकृत कार्यक्षेत्र","त्वरित कार्रवाइयाँ","सर्वर सत्यापन","उत्पाद प्रबंधन","डिजिटल उत्पाद बनाएँ, संपादित करें, प्रकाशित करें और संग्रहित करें।","सिस्टम स्वास्थ्य सत्यापित नहीं है","सिस्टम स्वास्थ्य खोलें","उत्पाद संपादक","उत्पाद सूची","मार्केटप्लेस में उपलब्ध श्रेणियों का प्रबंधन करें।","विक्रेताओं द्वारा भेजे गए उत्पाद परिवर्तनों की समीक्षा करें।","क्रिएटर पहुँच","विक्रेता टूल एक अलग कार्यक्षेत्र के रूप में तैयार किए जा रहे हैं।","आपकी सूची में उत्पाद","डिजिटल डिलीवरी सक्रिय नहीं है","चेकआउट सक्रिय नहीं है","Seller Studio अभी जारी नहीं हुआ है","अपठित संदेश","आपका Gicomm इनबॉक्स","आपका खाता सत्र Gicomm बैकएंड द्वारा प्रबंधित किया जाता है।","प्रोफ़ाइल पूर्णता","प्रदर्शन नाम","परिचय","वेबसाइट","अगली डिजिटल रचना खोजें","GICOMM मार्केटप्लेस"]};
const extendedUiMaps = Object.fromEntries(Object.entries(extendedUiTranslations).map(([locale, translated]) => {
  if (translated.length !== extendedUiMessages.length) throw new Error("Incomplete extended UI translations for " + locale);
  return [locale, new Map(extendedUiMessages.map((message, index) => [message, translated[index]]))];
}));
export const GLOBAL_UI_TRANSLATION_KEYS = Object.freeze([...globalUiMessages, ...extendedUiMessages]);


const searchUiMessages = ["Search products...","QUICK DISCOVERY","Find something worth exploring","Recommended","Trending now","AI tools","Website templates","E-books & courses","Minecraft assets","Notion templates","UI kits","Search results","Discover digital work","MARKETPLACE RESULTS","THE GICOMM MARKETPLACE","Search blocked","Search can't be completed because it may contain sensitive or restricted terms. Please revise your query.","results","digital listings","Catalog service unavailable"];
const searchUiTranslations = {"id":["Cari produk digital...","PENEMUAN CEPAT","Temukan sesuatu yang layak dijelajahi","Rekomendasi","Sedang populer","Alat AI","Template website","Buku elektronik & kursus","Aset Minecraft","Template Notion","Kit UI","Hasil pencarian","Jelajahi karya digital","HASIL MARKETPLACE","MARKETPLACE GICOMM","Pencarian ditolak","Pencarian tidak dapat diproses karena mungkin memuat istilah sensitif atau dibatasi. Silakan ubah kueri Anda.","hasil","produk digital","Layanan katalog tidak tersedia"],"es":["Buscar productos...","DESCUBRIMIENTO RÁPIDO","Encuentra algo que merezca la pena explorar","Recomendados","Tendencias","Herramientas de IA","Plantillas web","Libros electrónicos y cursos","Recursos de Minecraft","Plantillas de Notion","Kits de interfaz","Resultados de búsqueda","Descubre creaciones digitales","RESULTADOS DEL MARKETPLACE","EL MARKETPLACE DE GICOMM","Búsqueda bloqueada","No se puede completar la búsqueda porque puede contener términos sensibles o restringidos. Modifica la consulta.","resultados","productos digitales","El servicio de catálogo no está disponible"],"fr":["Rechercher des produits...","DÉCOUVERTE RAPIDE","Trouvez quelque chose qui mérite d’être exploré","Recommandations","Tendances","Outils d’IA","Modèles de sites web","Livres numériques et cours","Ressources Minecraft","Modèles Notion","Kits d’interface","Résultats de recherche","Découvrez des créations numériques","RÉSULTATS DE LA MARKETPLACE","LA MARKETPLACE GICOMM","Recherche bloquée","La recherche ne peut pas être effectuée, car elle peut contenir des termes sensibles ou restreints. Veuillez modifier votre requête.","résultats","produits numériques","Le service de catalogue est indisponible"],"de":["Produkte suchen...","SCHNELLE ENTDECKUNG","Finde etwas, das sich zu entdecken lohnt","Empfehlungen","Aktuelle Trends","KI-Tools","Website-Vorlagen","E-Books und Kurse","Minecraft-Assets","Notion-Vorlagen","UI-Kits","Suchergebnisse","Digitale Werke entdecken","MARKTPLATZ-ERGEBNISSE","DER GICOMM-MARKTPLATZ","Suche blockiert","Die Suche kann nicht ausgeführt werden, da sie möglicherweise sensible oder eingeschränkte Begriffe enthält. Bitte ändere deine Suchanfrage.","Ergebnisse","digitale Produkte","Katalogdienst nicht verfügbar"],"pt":["Buscar produtos...","DESCOBERTA RÁPIDA","Encontre algo que vale a pena explorar","Recomendados","Em alta","Ferramentas de IA","Modelos de sites","E-books e cursos","Recursos de Minecraft","Modelos do Notion","Kits de interface","Resultados da pesquisa","Descubra trabalhos digitais","RESULTADOS DO MARKETPLACE","O MARKETPLACE GICOMM","Pesquisa bloqueada","Não foi possível concluir a pesquisa porque ela pode conter termos sensíveis ou restritos. Altere sua consulta.","resultados","produtos digitais","O serviço de catálogo está indisponível"],"ja":["商品を検索...","クイックディスカバリー","探してみる価値のあるものを見つけましょう","おすすめ","トレンド","AIツール","ウェブサイトテンプレート","電子書籍・コース","Minecraft アセット","Notion テンプレート","UIキット","検索結果","デジタル作品を探す","マーケットプレイスの検索結果","GICOMM マーケットプレイス","検索はブロックされました","機密情報または制限対象の語句が含まれている可能性があるため、検索を実行できません。検索内容を変更してください。","件の結果","デジタル商品","カタログサービスを利用できません"],"zh":["搜索数字商品...","快速发现","发现值得探索的内容","推荐","热门趋势","AI 工具","网站模板","电子书与课程","Minecraft 资源","Notion 模板","界面套件","搜索结果","发现数字作品","市场搜索结果","GICOMM 数字商品市场","搜索已拦截","搜索内容可能包含敏感或受限词语，因此无法完成。请修改搜索内容。","条结果","数字商品","商品目录服务暂不可用"],"ar":["البحث عن المنتجات...","اكتشاف سريع","اعثر على شيء يستحق الاستكشاف","موصى به","الأكثر رواجاً","أدوات الذكاء الاصطناعي","قوالب المواقع","كتب إلكترونية ودورات","أصول Minecraft","قوالب Notion","مجموعات واجهة المستخدم","نتائج البحث","اكتشف الأعمال الرقمية","نتائج السوق","سوق GICOMM","تم حظر البحث","تعذّر إكمال البحث لأنه قد يحتوي على مصطلحات حساسة أو مقيّدة. يُرجى تعديل عبارة البحث.","نتائج","منتجات رقمية","خدمة الكتالوج غير متاحة"],"hi":["डिजिटल उत्पाद खोजें...","त्वरित खोज","खोजने लायक कुछ नया पाएँ","सुझाव","अभी लोकप्रिय","AI टूल","वेबसाइट टेम्पलेट","ई-बुक और कोर्स","Minecraft एसेट","Notion टेम्पलेट","UI किट","खोज परिणाम","डिजिटल रचनाएँ खोजें","मार्केटप्लेस परिणाम","GICOMM मार्केटप्लेस","खोज अवरुद्ध","खोज पूरी नहीं की जा सकती क्योंकि इसमें संवेदनशील या प्रतिबंधित शब्द हो सकते हैं। कृपया अपनी खोज बदलें।","परिणाम","डिजिटल उत्पाद","कैटलॉग सेवा उपलब्ध नहीं है"]};
const searchUiMaps = Object.fromEntries(Object.entries(searchUiTranslations).map(([locale, values]) => {
  if (values.length !== searchUiMessages.length) throw new Error("Incomplete search UI translations for " + locale);
  return [locale, new Map(searchUiMessages.map((message, index) => [message, values[index]]))];
}));


const dashboardUiTranslations = {
  id: {
    "CREATOR ONBOARDING":"PERSIAPAN KREATOR",
    "Turn your digital work into a Gicomm storefront.":"Ubah karya digitalmu menjadi etalase Gicomm.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"Gunakan akun Buyer yang sudah ada. Lengkapi formulir ini dan tunggu peninjauan Admin sebelum fitur Seller dibuka.",
    "Demo account":"Akun demo",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"Akun demo dapat melihat formulir ini, tetapi tidak dapat mengirim pengajuan Seller sungguhan.",
    "Seller applications are temporarily unavailable":"Pengajuan Seller sementara tidak tersedia",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"Formulir sudah tersedia, tetapi backend yang terhubung belum mengaktifkan pendaftaran Seller.",
    "SELLER APPLICATION":"PENGAJUAN SELLER",
    "Application approved":"Pengajuan disetujui",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Akses Seller telah disetujui. Muat ulang sesi akun untuk membuka Seller Studio.",
    "Refresh account":"Muat ulang akun",
    "APPLICATION STATUS":"STATUS PENGAJUAN",
    "Awaiting Admin review":"Menunggu peninjauan Admin",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Akunmu tetap menjadi Buyer sampai disetujui Admin. Kamu tidak perlu mengirim pengajuan lagi.",
    "Check status":"Periksa status",
    "01 · STORE PROFILE":"01 · PROFIL TOKO",
    "Tell us about your store":"Ceritakan tentang tokomu",
    "Help buyers and Gicomm understand what you create.":"Bantu pembeli dan Gicomm memahami karya yang kamu buat.",
    "Store or creator name":"Nama toko atau kreator",
    "Business and product description":"Deskripsi bisnis dan produk",
    "30–1,500 characters. Be specific and accurate.":"30–1.500 karakter. Jelaskan secara spesifik dan akurat.",
    "Portfolio or website (optional)":"Portofolio atau situs web (opsional)",
    "Use HTTPS. Do not submit private account credentials.":"Gunakan HTTPS. Jangan kirim kredensial akun pribadi.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · APA YANG AKAN KAMU TAWARKAN? (Pilih 1–6 kategori)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · MENGAPA INGIN MENJADI SELLER? (Pilih 1–3 alasan)",
    "Sell digital products":"Menjual produk digital",
    "Offer online services":"Menawarkan layanan online",
    "Earn from skills and expertise":"Menghasilkan pendapatan dari keahlian",
    "Build a creator or business brand":"Membangun merek kreator atau bisnis",
    "Grow an audience and customer base":"Mengembangkan audiens dan pelanggan",
    "Share useful work with a community":"Membagikan karya bermanfaat kepada komunitas",
    "04 · Your experience":"04 · Pengalamanmu",
    "I am just starting":"Saya baru memulai",
    "I have some experience":"Saya memiliki sedikit pengalaman",
    "I already create or sell digital work":"Saya sudah membuat atau menjual karya digital",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · BAGAIMANA KAMU INGIN MENERIMA PEMBAYARAN NANTINYA?",
    "E-wallet":"Dompet digital",
    "Preference only. No wallet ID or password is collected.":"Hanya pilihan preferensi. ID atau kata sandi dompet digital tidak diminta.",
    "Bank transfer":"Transfer bank",
    "Preference only. No account number or card details are collected.":"Hanya pilihan preferensi. Nomor rekening atau detail kartu tidak diminta.",
    "Set up later":"Atur nanti",
    "Security note":"Catatan keamanan",
    "Read Seller policy":"Baca kebijakan Seller",
    "Submit Seller application":"Kirim pengajuan Seller",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"Pengiriman formulir tidak langsung memberikan akses Seller. Persetujuan Admin tetap diperlukan.",
    "Choose one to six categories and one to three reasons.":"Pilih satu hingga enam kategori dan satu hingga tiga alasan.",
    "Your business description must be 30–1,500 characters.":"Deskripsi bisnis harus terdiri dari 30–1.500 karakter.",
    "Your portfolio link must use HTTPS.":"Tautan portofolio harus menggunakan HTTPS.",
    "Choose a payout preference or set it up later.":"Pilih preferensi pencairan atau atur nanti.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"Pengajuan terkirim. Akunmu tetap menjadi Buyer selama Admin melakukan peninjauan.",
    "Your application could not be submitted.":"Pengajuanmu tidak dapat dikirim.",
    "Account Active":"Akun aktif",
    "Connected account":"Akun terhubung",
    "Your account is using the configured Gicomm service.":"Akunmu menggunakan layanan Gicomm yang telah dikonfigurasi.",
    "Your conversations with Gicomm members and creators.":"Percakapanmu dengan anggota dan kreator Gicomm.",
    "Keep your conversations in one place":"Kelola semua percakapan di satu tempat",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Buka kotak pesan Gicomm untuk melanjutkan obrolan atau memulai percakapan dengan anggota lain.",
    "Open messages inbox":"Buka kotak pesan",
    "No order system yet":"Sistem pesanan belum tersedia",
    "Gicomm does not accept or process payments at this stage.":"Gicomm belum menerima atau memproses pembayaran pada tahap ini.",
    "Digital library is not active yet":"Perpustakaan digital belum aktif",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"Pembelian dan unduhan aman akan muncul di sini setelah checkout dan pengiriman digital diaktifkan. Saat ini belum ada pembelian yang diproses.",
    "Seller applications are for Buyer accounts.":"Pengajuan Seller hanya tersedia untuk akun Buyer.",
    "Open Seller Studio to manage your listings.":"Buka Seller Studio untuk mengelola listing.",
    "New password":"Kata sandi baru",
    "Confirm new password":"Konfirmasi kata sandi baru",
    "Update password":"Perbarui kata sandi",
    "Password updated. Please sign in again.":"Kata sandi diperbarui. Silakan masuk kembali.",
    "The passwords do not match.":"Kedua kata sandi tidak cocok.",
    "Use a password with at least 12 characters.":"Gunakan kata sandi minimal 12 karakter.",
    "Your account preferences are saved.":"Preferensi akun berhasil disimpan.",
    "Choose up to six categories.":"Pilih maksimal enam kategori.",
    "Choose up to three reasons.":"Pilih maksimal tiga alasan.",
    "Choose a payout method after a secure payout service is available.":"Pilih metode pencairan setelah layanan pembayaran yang aman tersedia.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"Naskah kebijakan saat ini masih berupa draf dan perlu ditinjau sebelum peluncuran publik.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"Saya telah membaca kebijakan Seller dan memastikan informasi toko serta hak distribusi produk saya akurat."
  },
  es: {
    "CREATOR ONBOARDING":"INCORPORACIÓN DE CREADORES",
    "Turn your digital work into a Gicomm storefront.":"Convierte tu trabajo digital en una tienda de Gicomm.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"Usa tu cuenta Buyer actual. Completa esta solicitud y espera la revisión del administrador antes de habilitar las herramientas de vendedor.",
    "Demo account":"Cuenta de demostración",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"Las cuentas de demostración pueden ver este formulario, pero no enviar una solicitud real de vendedor.",
    "Seller applications are temporarily unavailable":"Las solicitudes de vendedor no están disponibles temporalmente",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"El formulario está listo, pero el backend conectado aún no ha habilitado el registro de vendedores.",
    "SELLER APPLICATION":"SOLICITUD DE VENDEDOR",
    "Application approved":"Solicitud aprobada",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Se aprobó tu acceso de vendedor. Actualiza la sesión de tu cuenta para abrir Seller Studio.",
    "Refresh account":"Actualizar cuenta",
    "APPLICATION STATUS":"ESTADO DE LA SOLICITUD",
    "Awaiting Admin review":"En espera de revisión del administrador",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Tu cuenta seguirá siendo Buyer hasta que el administrador la apruebe. No necesitas enviar otra solicitud.",
    "Check status":"Comprobar estado",
    "01 · STORE PROFILE":"01 · PERFIL DE LA TIENDA",
    "Tell us about your store":"Cuéntanos sobre tu tienda",
    "Help buyers and Gicomm understand what you create.":"Ayuda a los compradores y a Gicomm a entender lo que creas.",
    "Store or creator name":"Nombre de la tienda o del creador",
    "Business and product description":"Descripción del negocio y del producto",
    "30–1,500 characters. Be specific and accurate.":"Entre 30 y 1.500 caracteres. Sé claro y preciso.",
    "Portfolio or website (optional)":"Portafolio o sitio web (opcional)",
    "Use HTTPS. Do not submit private account credentials.":"Usa HTTPS. No envíes credenciales privadas de tu cuenta.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · ¿QUÉ OFRECERÁS? (Elige entre 1 y 6 categorías)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · ¿POR QUÉ QUIERES SER VENDEDOR? (Elige entre 1 y 3 motivos)",
    "Sell digital products":"Vender productos digitales",
    "Offer online services":"Ofrecer servicios en línea",
    "Earn from skills and expertise":"Obtener ingresos con tus habilidades y conocimientos",
    "Build a creator or business brand":"Crear una marca de creador o de negocio",
    "Grow an audience and customer base":"Ampliar tu audiencia y tus clientes",
    "Share useful work with a community":"Compartir trabajo útil con una comunidad",
    "04 · Your experience":"04 · Tu experiencia",
    "I am just starting":"Estoy empezando",
    "I have some experience":"Tengo algo de experiencia",
    "I already create or sell digital work":"Ya creo o vendo contenido digital",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · ¿CÓMO PREFIERES RECIBIR LOS PAGOS MÁS ADELANTE?",
    "E-wallet":"Monedero electrónico",
    "Preference only. No wallet ID or password is collected.":"Solo es una preferencia. No se solicita el ID ni la contraseña del monedero.",
    "Bank transfer":"Transferencia bancaria",
    "Preference only. No account number or card details are collected.":"Solo es una preferencia. No se solicitan números de cuenta ni datos de tarjetas.",
    "Set up later":"Configurar más tarde",
    "Security note":"Nota de seguridad",
    "Read Seller policy":"Leer la política de vendedores",
    "Submit Seller application":"Enviar solicitud de vendedor",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"Enviar la solicitud no concede acceso de vendedor de inmediato. Se requiere la aprobación del administrador.",
    "Choose one to six categories and one to three reasons.":"Elige de una a seis categorías y de uno a tres motivos.",
    "Your business description must be 30–1,500 characters.":"La descripción del negocio debe tener entre 30 y 1.500 caracteres.",
    "Your portfolio link must use HTTPS.":"El enlace del portafolio debe usar HTTPS.",
    "Choose a payout preference or set it up later.":"Elige una preferencia de pago o configúrala más tarde.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"Solicitud enviada. Tu cuenta seguirá siendo Buyer mientras el administrador la revisa.",
    "Your application could not be submitted.":"No se pudo enviar tu solicitud.",
    "Account Active":"Cuenta activa",
    "Connected account":"Cuenta conectada",
    "Your account is using the configured Gicomm service.":"Tu cuenta utiliza el servicio de Gicomm configurado.",
    "Your conversations with Gicomm members and creators.":"Tus conversaciones con miembros y creadores de Gicomm.",
    "Keep your conversations in one place":"Mantén todas tus conversaciones en un solo lugar",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Abre la bandeja de Gicomm para continuar tus chats o iniciar una conversación con otro miembro.",
    "Open messages inbox":"Abrir mensajes",
    "No order system yet":"El sistema de pedidos aún no está disponible",
    "Gicomm does not accept or process payments at this stage.":"Gicomm todavía no acepta ni procesa pagos.",
    "Digital library is not active yet":"La biblioteca digital aún no está activa",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"Tus compras y descargas seguras aparecerán aquí cuando se activen los pagos y la entrega digital. Todavía no se procesa ninguna compra.",
    "Seller applications are for Buyer accounts.":"Las solicitudes de vendedor son para cuentas Buyer.",
    "Open Seller Studio to manage your listings.":"Abre Seller Studio para gestionar tus anuncios.",
    "New password":"Nueva contraseña",
    "Confirm new password":"Confirmar nueva contraseña",
    "Update password":"Actualizar contraseña",
    "Password updated. Please sign in again.":"Contraseña actualizada. Vuelve a iniciar sesión.",
    "The passwords do not match.":"Las contraseñas no coinciden.",
    "Use a password with at least 12 characters.":"Usa una contraseña de al menos 12 caracteres.",
    "Your account preferences are saved.":"Se guardaron las preferencias de tu cuenta.",
    "Choose up to six categories.":"Elige hasta seis categorías.",
    "Choose up to three reasons.":"Elige hasta tres motivos.",
    "Choose a payout method after a secure payout service is available.":"Elige un método de pago cuando haya un servicio seguro disponible.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"El texto actual de la política es un borrador que debe revisarse antes del lanzamiento público.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"He leído la política de vendedores y confirmo que la información de mi tienda y los derechos de distribución son correctos."
  },
  fr: {
    "CREATOR ONBOARDING":"INTÉGRATION DES CRÉATEURS",
    "Turn your digital work into a Gicomm storefront.":"Transformez vos créations numériques en boutique Gicomm.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"Utilisez votre compte Buyer actuel. Remplissez cette demande et attendez l’examen de l’administration avant l’activation des outils vendeur.",
    "Demo account":"Compte de démonstration",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"Les comptes de démonstration peuvent consulter ce formulaire, mais pas envoyer une véritable candidature vendeur.",
    "Seller applications are temporarily unavailable":"Les candidatures vendeur sont temporairement indisponibles",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"Le formulaire est prêt, mais le serveur connecté n’a pas encore activé l’intégration des vendeurs.",
    "SELLER APPLICATION":"CANDIDATURE VENDEUR",
    "Application approved":"Candidature approuvée",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Votre accès vendeur a été approuvé. Actualisez votre session pour ouvrir Seller Studio.",
    "Refresh account":"Actualiser le compte",
    "APPLICATION STATUS":"ÉTAT DE LA CANDIDATURE",
    "Awaiting Admin review":"En attente de l’examen de l’administration",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Votre compte reste Buyer jusqu’à l’approbation de l’administration. Il est inutile d’envoyer une autre candidature.",
    "Check status":"Vérifier le statut",
    "01 · STORE PROFILE":"01 · PROFIL DE LA BOUTIQUE",
    "Tell us about your store":"Présentez-nous votre boutique",
    "Help buyers and Gicomm understand what you create.":"Aidez les acheteurs et Gicomm à comprendre vos créations.",
    "Store or creator name":"Nom de la boutique ou du créateur",
    "Business and product description":"Description de l’activité et des produits",
    "30–1,500 characters. Be specific and accurate.":"De 30 à 1 500 caractères. Soyez précis et exact.",
    "Portfolio or website (optional)":"Portfolio ou site web (facultatif)",
    "Use HTTPS. Do not submit private account credentials.":"Utilisez HTTPS. Ne transmettez pas d’identifiants privés.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · QUE PROPOSEREZ-VOUS ? (Choisissez 1 à 6 catégories)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · POURQUOI DEVENIR VENDEUR ? (Choisissez 1 à 3 raisons)",
    "Sell digital products":"Vendre des produits numériques",
    "Offer online services":"Proposer des services en ligne",
    "Earn from skills and expertise":"Valoriser vos compétences et votre expertise",
    "Build a creator or business brand":"Développer une marque de créateur ou d’entreprise",
    "Grow an audience and customer base":"Développer une audience et une clientèle",
    "Share useful work with a community":"Partager des créations utiles avec une communauté",
    "04 · Your experience":"04 · Votre expérience",
    "I am just starting":"Je débute",
    "I have some experience":"J’ai déjà un peu d’expérience",
    "I already create or sell digital work":"Je crée ou vends déjà des créations numériques",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · COMMENT SOUHAITERIEZ-VOUS RECEVOIR VOS PAIEMENTS ?",
    "E-wallet":"Portefeuille électronique",
    "Preference only. No wallet ID or password is collected.":"Il s’agit uniquement d’une préférence. Aucun identifiant ni mot de passe de portefeuille n’est demandé.",
    "Bank transfer":"Virement bancaire",
    "Preference only. No account number or card details are collected.":"Il s’agit uniquement d’une préférence. Aucun numéro de compte ni renseignement de carte n’est demandé.",
    "Set up later":"Configurer plus tard",
    "Security note":"Note de sécurité",
    "Read Seller policy":"Lire la politique vendeur",
    "Submit Seller application":"Envoyer la candidature vendeur",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"L’envoi ne donne pas immédiatement accès aux outils vendeur. L’approbation de l’administration est obligatoire.",
    "Choose one to six categories and one to three reasons.":"Choisissez une à six catégories et une à trois raisons.",
    "Your business description must be 30–1,500 characters.":"La description de votre activité doit contenir entre 30 et 1 500 caractères.",
    "Your portfolio link must use HTTPS.":"Le lien de votre portfolio doit utiliser HTTPS.",
    "Choose a payout preference or set it up later.":"Choisissez une préférence de versement ou configurez-la plus tard.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"Candidature envoyée. Votre compte reste Buyer pendant son examen par l’administration.",
    "Your application could not be submitted.":"Votre candidature n’a pas pu être envoyée.",
    "Account Active":"Compte actif",
    "Connected account":"Compte connecté",
    "Your account is using the configured Gicomm service.":"Votre compte utilise le service Gicomm configuré.",
    "Your conversations with Gicomm members and creators.":"Vos échanges avec les membres et créateurs de Gicomm.",
    "Keep your conversations in one place":"Retrouvez toutes vos conversations au même endroit",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Ouvrez la messagerie Gicomm pour poursuivre vos discussions ou contacter un autre membre.",
    "Open messages inbox":"Ouvrir la messagerie",
    "No order system yet":"Le système de commandes n’est pas encore disponible",
    "Gicomm does not accept or process payments at this stage.":"Gicomm n’accepte ni ne traite de paiements à ce stade.",
    "Digital library is not active yet":"La bibliothèque numérique n’est pas encore active",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"Vos achats et téléchargements sécurisés apparaîtront ici lorsque le paiement et la livraison numérique seront activés. Aucun achat n’est actuellement traité.",
    "Seller applications are for Buyer accounts.":"Les candidatures vendeur sont réservées aux comptes Buyer.",
    "Open Seller Studio to manage your listings.":"Ouvrez Seller Studio pour gérer vos annonces.",
    "New password":"Nouveau mot de passe",
    "Confirm new password":"Confirmer le nouveau mot de passe",
    "Update password":"Mettre à jour le mot de passe",
    "Password updated. Please sign in again.":"Mot de passe modifié. Veuillez vous reconnecter.",
    "The passwords do not match.":"Les mots de passe ne correspondent pas.",
    "Use a password with at least 12 characters.":"Utilisez un mot de passe d’au moins 12 caractères.",
    "Your account preferences are saved.":"Les préférences de votre compte ont été enregistrées.",
    "Choose up to six categories.":"Choisissez jusqu’à six catégories.",
    "Choose up to three reasons.":"Choisissez jusqu’à trois raisons.",
    "Choose a payout method after a secure payout service is available.":"Choisissez un mode de versement lorsqu’un service sécurisé sera disponible.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"Le texte actuel de la politique est un brouillon à examiner avant le lancement public.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"J’ai lu la politique vendeur et confirme l’exactitude des informations de ma boutique et de mes droits de distribution."
  },
  de: {
    "CREATOR ONBOARDING":"CREATOR-ONBOARDING",
    "Turn your digital work into a Gicomm storefront.":"Mache aus deinen digitalen Werken einen Gicomm-Shop.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"Nutze dein bestehendes Buyer-Konto. Fülle den Antrag aus und warte auf die Prüfung durch den Admin, bevor Seller-Werkzeuge freigeschaltet werden.",
    "Demo account":"Demokonto",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"Demokonten können dieses Formular ansehen, aber keinen echten Verkäuferantrag einreichen.",
    "Seller applications are temporarily unavailable":"Verkäuferbewerbungen sind vorübergehend nicht verfügbar",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"Das Formular ist bereit, aber das verbundene Backend hat das Seller-Onboarding noch nicht aktiviert.",
    "SELLER APPLICATION":"VERKÄUFERBEWERBUNG",
    "Application approved":"Bewerbung genehmigt",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Dein Verkäuferzugang wurde genehmigt. Aktualisiere deine Kontositzung, um Seller Studio zu öffnen.",
    "Refresh account":"Konto aktualisieren",
    "APPLICATION STATUS":"BEWERBUNGSSTATUS",
    "Awaiting Admin review":"Wartet auf Admin-Prüfung",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Dein Konto bleibt bis zur Genehmigung durch den Admin ein Buyer-Konto. Du musst keinen weiteren Antrag stellen.",
    "Check status":"Status prüfen",
    "01 · STORE PROFILE":"01 · SHOP-PROFIL",
    "Tell us about your store":"Stelle deinen Shop vor",
    "Help buyers and Gicomm understand what you create.":"Hilf Käufern und Gicomm zu verstehen, was du erstellst.",
    "Store or creator name":"Shop- oder Creator-Name",
    "Business and product description":"Geschäfts- und Produktbeschreibung",
    "30–1,500 characters. Be specific and accurate.":"30–1.500 Zeichen. Beschreibe alles konkret und korrekt.",
    "Portfolio or website (optional)":"Portfolio oder Website (optional)",
    "Use HTTPS. Do not submit private account credentials.":"Verwende HTTPS. Übermittle keine privaten Zugangsdaten.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · WAS MÖCHTEST DU ANBIETEN? (1–6 Kategorien auswählen)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · WARUM MÖCHTEST DU VERKÄUFER WERDEN? (1–3 Gründe auswählen)",
    "Sell digital products":"Digitale Produkte verkaufen",
    "Offer online services":"Online-Dienstleistungen anbieten",
    "Earn from skills and expertise":"Mit Fähigkeiten und Fachwissen Geld verdienen",
    "Build a creator or business brand":"Eine Creator- oder Geschäftsmarke aufbauen",
    "Grow an audience and customer base":"Publikum und Kundenstamm erweitern",
    "Share useful work with a community":"Nützliche Werke mit einer Community teilen",
    "04 · Your experience":"04 · Deine Erfahrung",
    "I am just starting":"Ich fange gerade erst an",
    "I have some experience":"Ich habe bereits etwas Erfahrung",
    "I already create or sell digital work":"Ich erstelle oder verkaufe bereits digitale Werke",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · WIE MÖCHTEST DU SPÄTER AUSZAHLUNGEN ERHALTEN?",
    "E-wallet":"E-Wallet",
    "Preference only. No wallet ID or password is collected.":"Nur eine Präferenz. Es werden keine Wallet-ID und kein Passwort erfasst.",
    "Bank transfer":"Banküberweisung",
    "Preference only. No account number or card details are collected.":"Nur eine Präferenz. Es werden keine Kontonummern oder Kartendaten erfasst.",
    "Set up later":"Später einrichten",
    "Security note":"Sicherheitshinweis",
    "Read Seller policy":"Verkäuferrichtlinie lesen",
    "Submit Seller application":"Verkäuferbewerbung einreichen",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"Das Einreichen gewährt nicht sofort Verkäuferzugang. Eine Admin-Genehmigung ist erforderlich.",
    "Choose one to six categories and one to three reasons.":"Wähle eine bis sechs Kategorien und einen bis drei Gründe.",
    "Your business description must be 30–1,500 characters.":"Deine Geschäftsbeschreibung muss 30–1.500 Zeichen umfassen.",
    "Your portfolio link must use HTTPS.":"Dein Portfolio-Link muss HTTPS verwenden.",
    "Choose a payout preference or set it up later.":"Wähle eine Auszahlungspräferenz oder richte sie später ein.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"Bewerbung eingereicht. Dein Konto bleibt ein Buyer-Konto, während der Admin den Antrag prüft.",
    "Your application could not be submitted.":"Deine Bewerbung konnte nicht eingereicht werden.",
    "Account Active":"Konto aktiv",
    "Connected account":"Verbundenes Konto",
    "Your account is using the configured Gicomm service.":"Dein Konto nutzt den konfigurierten Gicomm-Dienst.",
    "Your conversations with Gicomm members and creators.":"Deine Unterhaltungen mit Gicomm-Mitgliedern und Kreativen.",
    "Keep your conversations in one place":"Behalte alle Unterhaltungen an einem Ort",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Öffne den Gicomm-Posteingang, um Chats fortzusetzen oder eine Unterhaltung zu beginnen.",
    "Open messages inbox":"Posteingang öffnen",
    "No order system yet":"Noch kein Bestellsystem",
    "Gicomm does not accept or process payments at this stage.":"Gicomm nimmt in dieser Phase keine Zahlungen an und verarbeitet sie nicht.",
    "Digital library is not active yet":"Die digitale Bibliothek ist noch nicht aktiv",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"Käufe und sichere Downloads erscheinen hier, sobald Checkout und digitale Lieferung aktiviert sind. Derzeit werden keine Käufe verarbeitet.",
    "Seller applications are for Buyer accounts.":"Verkäuferbewerbungen sind für Buyer-Konten vorgesehen.",
    "Open Seller Studio to manage your listings.":"Öffne Seller Studio, um deine Angebote zu verwalten.",
    "New password":"Neues Passwort",
    "Confirm new password":"Neues Passwort bestätigen",
    "Update password":"Passwort aktualisieren",
    "Password updated. Please sign in again.":"Passwort aktualisiert. Bitte melde dich erneut an.",
    "The passwords do not match.":"Die Passwörter stimmen nicht überein.",
    "Use a password with at least 12 characters.":"Verwende ein Passwort mit mindestens 12 Zeichen.",
    "Your account preferences are saved.":"Deine Kontoeinstellungen wurden gespeichert.",
    "Choose up to six categories.":"Wähle bis zu sechs Kategorien.",
    "Choose up to three reasons.":"Wähle bis zu drei Gründe.",
    "Choose a payout method after a secure payout service is available.":"Wähle eine Auszahlungsmethode, sobald ein sicherer Dienst verfügbar ist.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"Der aktuelle Richtlinientext ist ein Entwurf und sollte vor dem öffentlichen Start geprüft werden.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"Ich habe die Verkäuferrichtlinie gelesen und bestätige, dass meine Shop-Informationen und Vertriebsrechte korrekt sind."
  },
  pt: {
    "CREATOR ONBOARDING":"INTEGRAÇÃO DE CRIADORES",
    "Turn your digital work into a Gicomm storefront.":"Transforme seu trabalho digital em uma vitrine Gicomm.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"Use sua conta Buyer atual. Preencha a solicitação e aguarde a análise do Admin antes que as ferramentas de Seller sejam liberadas.",
    "Demo account":"Conta de demonstração",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"Contas de demonstração podem visualizar este formulário, mas não enviar uma solicitação real de Seller.",
    "Seller applications are temporarily unavailable":"As solicitações de Seller estão temporariamente indisponíveis",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"O formulário está pronto, mas o backend conectado ainda não ativou o cadastro de Sellers.",
    "SELLER APPLICATION":"SOLICITAÇÃO DE SELLER",
    "Application approved":"Solicitação aprovada",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Seu acesso de Seller foi aprovado. Atualize a sessão da conta para abrir o Seller Studio.",
    "Refresh account":"Atualizar conta",
    "APPLICATION STATUS":"STATUS DA SOLICITAÇÃO",
    "Awaiting Admin review":"Aguardando análise do Admin",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Sua conta continuará como Buyer até a aprovação do Admin. Não é necessário enviar outra solicitação.",
    "Check status":"Verificar status",
    "01 · STORE PROFILE":"01 · PERFIL DA LOJA",
    "Tell us about your store":"Conte-nos sobre sua loja",
    "Help buyers and Gicomm understand what you create.":"Ajude compradores e a Gicomm a entender o que você cria.",
    "Store or creator name":"Nome da loja ou do criador",
    "Business and product description":"Descrição do negócio e dos produtos",
    "30–1,500 characters. Be specific and accurate.":"De 30 a 1.500 caracteres. Seja específico e preciso.",
    "Portfolio or website (optional)":"Portfólio ou site (opcional)",
    "Use HTTPS. Do not submit private account credentials.":"Use HTTPS. Não envie credenciais privadas da conta.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · O QUE VOCÊ VAI OFERECER? (Escolha de 1 a 6 categorias)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · POR QUE VOCÊ QUER SE TORNAR SELLER? (Escolha de 1 a 3 motivos)",
    "Sell digital products":"Vender produtos digitais",
    "Offer online services":"Oferecer serviços online",
    "Earn from skills and expertise":"Ganhar com habilidades e conhecimentos",
    "Build a creator or business brand":"Construir uma marca de criador ou empresa",
    "Grow an audience and customer base":"Ampliar público e base de clientes",
    "Share useful work with a community":"Compartilhar trabalhos úteis com uma comunidade",
    "04 · Your experience":"04 · Sua experiência",
    "I am just starting":"Estou começando agora",
    "I have some experience":"Tenho alguma experiência",
    "I already create or sell digital work":"Já crio ou vendo trabalhos digitais",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · COMO VOCÊ PREFERE RECEBER PAGAMENTOS NO FUTURO?",
    "E-wallet":"Carteira digital",
    "Preference only. No wallet ID or password is collected.":"Apenas uma preferência. Nenhum ID ou senha da carteira é solicitado.",
    "Bank transfer":"Transferência bancária",
    "Preference only. No account number or card details are collected.":"Apenas uma preferência. Nenhum número de conta ou dado de cartão é solicitado.",
    "Set up later":"Configurar depois",
    "Security note":"Nota de segurança",
    "Read Seller policy":"Ler a política de Seller",
    "Submit Seller application":"Enviar solicitação de Seller",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"O envio não concede acesso de Seller imediatamente. É necessária a aprovação do Admin.",
    "Choose one to six categories and one to three reasons.":"Escolha de uma a seis categorias e de um a três motivos.",
    "Your business description must be 30–1,500 characters.":"A descrição do negócio deve ter de 30 a 1.500 caracteres.",
    "Your portfolio link must use HTTPS.":"O link do portfólio deve usar HTTPS.",
    "Choose a payout preference or set it up later.":"Escolha uma preferência de recebimento ou configure depois.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"Solicitação enviada. Sua conta permanece como Buyer enquanto o Admin analisa o pedido.",
    "Your application could not be submitted.":"Não foi possível enviar sua solicitação.",
    "Account Active":"Conta ativa",
    "Connected account":"Conta conectada",
    "Your account is using the configured Gicomm service.":"Sua conta está usando o serviço Gicomm configurado.",
    "Your conversations with Gicomm members and creators.":"Suas conversas com membros e criadores da Gicomm.",
    "Keep your conversations in one place":"Mantenha suas conversas em um só lugar",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Abra a caixa de mensagens da Gicomm para continuar conversas ou iniciar uma nova com outro membro.",
    "Open messages inbox":"Abrir caixa de mensagens",
    "No order system yet":"O sistema de pedidos ainda não está disponível",
    "Gicomm does not accept or process payments at this stage.":"A Gicomm ainda não recebe nem processa pagamentos nesta etapa.",
    "Digital library is not active yet":"A biblioteca digital ainda não está ativa",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"As compras e os downloads seguros aparecerão aqui quando o checkout e a entrega digital forem ativados. Nenhuma compra está sendo processada ainda.",
    "Seller applications are for Buyer accounts.":"As solicitações de Seller são destinadas a contas Buyer.",
    "Open Seller Studio to manage your listings.":"Abra o Seller Studio para gerenciar seus anúncios.",
    "New password":"Nova senha",
    "Confirm new password":"Confirmar nova senha",
    "Update password":"Atualizar senha",
    "Password updated. Please sign in again.":"Senha atualizada. Entre novamente.",
    "The passwords do not match.":"As senhas não correspondem.",
    "Use a password with at least 12 characters.":"Use uma senha com pelo menos 12 caracteres.",
    "Your account preferences are saved.":"As preferências da sua conta foram salvas.",
    "Choose up to six categories.":"Escolha até seis categorias.",
    "Choose up to three reasons.":"Escolha até três motivos.",
    "Choose a payout method after a secure payout service is available.":"Escolha um método de recebimento quando houver um serviço seguro disponível.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"O texto atual da política é um rascunho e deve ser revisado antes do lançamento público.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"Li a política de Seller e confirmo que as informações da minha loja e os direitos de distribuição dos produtos estão corretos."
  },
  ja: {
    "CREATOR ONBOARDING":"クリエイター登録",
    "Turn your digital work into a Gicomm storefront.":"あなたのデジタル作品を Gicomm のストアにしましょう。",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"現在の Buyer アカウントを使用してください。申請を完了し、管理者の審査が終わると Seller 機能が利用可能になります。",
    "Demo account":"デモアカウント",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"デモアカウントではフォームを確認できますが、実際の Seller 申請は送信できません。",
    "Seller applications are temporarily unavailable":"Seller 申請は一時的に利用できません",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"フォームは準備されていますが、接続されたバックエンドでは Seller 登録がまだ有効になっていません。",
    "SELLER APPLICATION":"SELLER 申請",
    "Application approved":"申請が承認されました",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"Seller アクセスが承認されました。アカウントセッションを更新して Seller Studio を開いてください。",
    "Refresh account":"アカウントを更新",
    "APPLICATION STATUS":"申請状況",
    "Awaiting Admin review":"管理者の審査待ち",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"管理者の承認までは Buyer アカウントのままです。再申請する必要はありません。",
    "Check status":"状況を確認",
    "01 · STORE PROFILE":"01 · ストアプロフィール",
    "Tell us about your store":"ストアについて教えてください",
    "Help buyers and Gicomm understand what you create.":"購入者と Gicomm に、あなたの制作内容を伝えましょう。",
    "Store or creator name":"ストア名またはクリエイター名",
    "Business and product description":"事業・商品の説明",
    "30–1,500 characters. Be specific and accurate.":"30〜1,500 文字で、具体的かつ正確に記入してください。",
    "Portfolio or website (optional)":"ポートフォリオまたはウェブサイト（任意）",
    "Use HTTPS. Do not submit private account credentials.":"HTTPS を使用してください。個人のアカウント認証情報は送信しないでください。",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · 何を提供しますか？（1〜6 カテゴリー）",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · Seller になりたい理由は？（1〜3 個）",
    "Sell digital products":"デジタル商品を販売する",
    "Offer online services":"オンラインサービスを提供する",
    "Earn from skills and expertise":"スキルや専門知識を収益化する",
    "Build a creator or business brand":"クリエイターまたは事業ブランドを構築する",
    "Grow an audience and customer base":"読者や顧客を増やす",
    "Share useful work with a community":"役立つ作品をコミュニティで共有する",
    "04 · Your experience":"04 · 経験",
    "I am just starting":"始めたばかりです",
    "I have some experience":"少し経験があります",
    "I already create or sell digital work":"すでにデジタル作品を制作・販売しています",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · 今後、どの方法で受け取りたいですか？",
    "E-wallet":"電子ウォレット",
    "Preference only. No wallet ID or password is collected.":"希望の確認のみです。ウォレット ID やパスワードは収集しません。",
    "Bank transfer":"銀行振込",
    "Preference only. No account number or card details are collected.":"希望の確認のみです。口座番号やカード情報は収集しません。",
    "Set up later":"後で設定する",
    "Security note":"セキュリティに関する注意",
    "Read Seller policy":"Seller ポリシーを読む",
    "Submit Seller application":"Seller 申請を送信",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"送信してもすぐに Seller 権限は付与されません。管理者の承認が必要です。",
    "Choose one to six categories and one to three reasons.":"カテゴリーを1〜6個、理由を1〜3個選択してください。",
    "Your business description must be 30–1,500 characters.":"事業の説明は30〜1,500文字で入力してください。",
    "Your portfolio link must use HTTPS.":"ポートフォリオのリンクには HTTPS が必要です。",
    "Choose a payout preference or set it up later.":"受取方法の希望を選択するか、後で設定してください。",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"申請を送信しました。管理者の審査中もアカウントは Buyer のままです。",
    "Your application could not be submitted.":"申請を送信できませんでした。",
    "Account Active":"アカウント有効",
    "Connected account":"接続済みアカウント",
    "Your account is using the configured Gicomm service.":"アカウントは設定済みの Gicomm サービスを利用しています。",
    "Your conversations with Gicomm members and creators.":"Gicomm のメンバーやクリエイターとの会話です。",
    "Keep your conversations in one place":"会話を1か所にまとめましょう",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"Gicomm の受信箱を開いて、既存のチャットを続けたり、他のメンバーと会話を始めたりできます。",
    "Open messages inbox":"受信箱を開く",
    "No order system yet":"注文システムはまだありません",
    "Gicomm does not accept or process payments at this stage.":"現段階では Gicomm は支払いを受け付けたり処理したりしません。",
    "Digital library is not active yet":"デジタルライブラリはまだ有効ではありません",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"チェックアウトとデジタル配信が有効になると、購入履歴と安全なダウンロードがここに表示されます。現在、購入処理は行われていません。",
    "Seller applications are for Buyer accounts.":"Seller 申請は Buyer アカウント向けです。",
    "Open Seller Studio to manage your listings.":"Seller Studio を開いて出品を管理してください。",
    "New password":"新しいパスワード",
    "Confirm new password":"新しいパスワードを確認",
    "Update password":"パスワードを更新",
    "Password updated. Please sign in again.":"パスワードを更新しました。もう一度ログインしてください。",
    "The passwords do not match.":"パスワードが一致しません。",
    "Use a password with at least 12 characters.":"12文字以上のパスワードを使用してください。",
    "Your account preferences are saved.":"アカウント設定を保存しました。",
    "Choose up to six categories.":"カテゴリーは最大6個まで選択できます。",
    "Choose up to three reasons.":"理由は最大3個まで選択できます。",
    "Choose a payout method after a secure payout service is available.":"安全な支払いサービスが利用可能になってから受取方法を選択してください。",
    "Current policy wording is a working draft and should be reviewed before public launch.":"現在のポリシー文面は作業中の草案です。公開前に確認が必要です。",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"Seller ポリシーを読み、ストア情報と商品の配布権が正確であることを確認しました。"
  },
  zh: {
    "CREATOR ONBOARDING":"创作者入驻",
    "Turn your digital work into a Gicomm storefront.":"将你的数字作品变成 Gicomm 店铺。",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"使用现有 Buyer 账户填写申请。等待管理员审核通过后，Seller 工具才会开放。",
    "Demo account":"演示账户",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"演示账户可以预览此表单，但不能提交真实的 Seller 申请。",
    "Seller applications are temporarily unavailable":"Seller 申请暂时不可用",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"表单已准备好，但当前连接的后端尚未启用 Seller 入驻。",
    "SELLER APPLICATION":"SELLER 申请",
    "Application approved":"申请已获批准",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"你的 Seller 权限已获批准。请刷新账户会话以打开 Seller Studio。",
    "Refresh account":"刷新账户",
    "APPLICATION STATUS":"申请状态",
    "Awaiting Admin review":"等待管理员审核",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"在管理员批准之前，你的账户仍是 Buyer。无需重复提交申请。",
    "Check status":"查看状态",
    "01 · STORE PROFILE":"01 · 店铺资料",
    "Tell us about your store":"介绍一下你的店铺",
    "Help buyers and Gicomm understand what you create.":"帮助买家和 Gicomm 了解你创作的内容。",
    "Store or creator name":"店铺或创作者名称",
    "Business and product description":"业务与产品描述",
    "30–1,500 characters. Be specific and accurate.":"30–1,500 个字符，请具体且准确地描述。",
    "Portfolio or website (optional)":"作品集或网站（选填）",
    "Use HTTPS. Do not submit private account credentials.":"请使用 HTTPS。不要提交私人账户凭据。",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · 你将提供什么？（选择 1–6 个分类）",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · 为什么想成为 Seller？（选择 1–3 个原因）",
    "Sell digital products":"销售数字商品",
    "Offer online services":"提供在线服务",
    "Earn from skills and expertise":"通过技能和专业知识获得收入",
    "Build a creator or business brand":"建立创作者或商业品牌",
    "Grow an audience and customer base":"扩大受众和客户群",
    "Share useful work with a community":"与社区分享有用的作品",
    "04 · Your experience":"04 · 你的经验",
    "I am just starting":"我刚刚起步",
    "I have some experience":"我有一些经验",
    "I already create or sell digital work":"我已经在创作或销售数字作品",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · 你希望日后如何收款？",
    "E-wallet":"电子钱包",
    "Preference only. No wallet ID or password is collected.":"仅用于记录偏好，不会收集钱包 ID 或密码。",
    "Bank transfer":"银行转账",
    "Preference only. No account number or card details are collected.":"仅用于记录偏好，不会收集银行账号或银行卡信息。",
    "Set up later":"稍后设置",
    "Security note":"安全提示",
    "Read Seller policy":"阅读 Seller 政策",
    "Submit Seller application":"提交 Seller 申请",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"提交申请不会立即获得 Seller 权限，必须经过管理员批准。",
    "Choose one to six categories and one to three reasons.":"请选择 1–6 个分类和 1–3 个原因。",
    "Your business description must be 30–1,500 characters.":"业务描述必须为 30–1,500 个字符。",
    "Your portfolio link must use HTTPS.":"作品集链接必须使用 HTTPS。",
    "Choose a payout preference or set it up later.":"请选择收款偏好，或稍后再设置。",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"申请已提交。管理员审核期间，你的账户仍为 Buyer。",
    "Your application could not be submitted.":"无法提交你的申请。",
    "Account Active":"账户正常",
    "Connected account":"已连接账户",
    "Your account is using the configured Gicomm service.":"你的账户正在使用已配置的 Gicomm 服务。",
    "Your conversations with Gicomm members and creators.":"你与 Gicomm 成员和创作者的对话。",
    "Keep your conversations in one place":"在一个地方管理所有对话",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"打开 Gicomm 收件箱，继续现有聊天或与其他成员开始对话。",
    "Open messages inbox":"打开消息收件箱",
    "No order system yet":"订单系统尚未启用",
    "Gicomm does not accept or process payments at this stage.":"Gicomm 目前尚不接受或处理付款。",
    "Digital library is not active yet":"数字资料库尚未启用",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"启用结账和数字交付后，购买记录和安全下载会显示在这里。目前尚未处理任何购买。",
    "Seller applications are for Buyer accounts.":"Seller 申请仅适用于 Buyer 账户。",
    "Open Seller Studio to manage your listings.":"打开 Seller Studio 管理你的商品。",
    "New password":"新密码",
    "Confirm new password":"确认新密码",
    "Update password":"更新密码",
    "Password updated. Please sign in again.":"密码已更新，请重新登录。",
    "The passwords do not match.":"两次输入的密码不一致。",
    "Use a password with at least 12 characters.":"密码至少需要 12 个字符。",
    "Your account preferences are saved.":"账户偏好已保存。",
    "Choose up to six categories.":"最多选择六个分类。",
    "Choose up to three reasons.":"最多选择三个原因。",
    "Choose a payout method after a secure payout service is available.":"安全收款服务上线后再选择收款方式。",
    "Current policy wording is a working draft and should be reviewed before public launch.":"当前政策文本仍为工作草案，公开发布前需要审核。",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"我已阅读 Seller 政策，并确认店铺信息和产品分发权准确无误。"
  },
  ar: {
    "CREATOR ONBOARDING":"تهيئة المبدعين",
    "Turn your digital work into a Gicomm storefront.":"حوّل أعمالك الرقمية إلى متجر على Gicomm.",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"استخدم حساب Buyer الحالي. أكمل الطلب وانتظر مراجعة المسؤول قبل تفعيل أدوات Seller.",
    "Demo account":"حساب تجريبي",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"يمكن للحسابات التجريبية معاينة هذا النموذج، لكنها لا تستطيع إرسال طلب Seller حقيقي.",
    "Seller applications are temporarily unavailable":"طلبات Seller غير متاحة مؤقتاً",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"النموذج جاهز، لكن النظام الخلفي المتصل لم يفعّل تسجيل Seller بعد.",
    "SELLER APPLICATION":"طلب Seller",
    "Application approved":"تمت الموافقة على الطلب",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"تمت الموافقة على صلاحية Seller. حدّث جلسة حسابك لفتح Seller Studio.",
    "Refresh account":"تحديث الحساب",
    "APPLICATION STATUS":"حالة الطلب",
    "Awaiting Admin review":"بانتظار مراجعة المسؤول",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"سيظل حسابك Buyer حتى موافقة المسؤول. لا حاجة لإرسال طلب آخر.",
    "Check status":"التحقق من الحالة",
    "01 · STORE PROFILE":"01 · ملف المتجر",
    "Tell us about your store":"أخبرنا عن متجرك",
    "Help buyers and Gicomm understand what you create.":"ساعد المشترين وGicomm على فهم ما تقدمه.",
    "Store or creator name":"اسم المتجر أو المبدع",
    "Business and product description":"وصف النشاط التجاري والمنتجات",
    "30–1,500 characters. Be specific and accurate.":"من 30 إلى 1,500 حرف. اكتب وصفاً دقيقاً ومحدداً.",
    "Portfolio or website (optional)":"معرض الأعمال أو الموقع (اختياري)",
    "Use HTTPS. Do not submit private account credentials.":"استخدم HTTPS. لا ترسل بيانات اعتماد حسابك الخاصة.",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · ماذا ستقدم؟ (اختر من فئة إلى ست فئات)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · لماذا تريد أن تصبح Seller؟ (اختر سبباً إلى ثلاثة أسباب)",
    "Sell digital products":"بيع منتجات رقمية",
    "Offer online services":"تقديم خدمات عبر الإنترنت",
    "Earn from skills and expertise":"تحقيق دخل من المهارات والخبرة",
    "Build a creator or business brand":"بناء علامة تجارية للمبدع أو النشاط التجاري",
    "Grow an audience and customer base":"زيادة الجمهور والعملاء",
    "Share useful work with a community":"مشاركة أعمال مفيدة مع المجتمع",
    "04 · Your experience":"04 · خبرتك",
    "I am just starting":"ما زلت في البداية",
    "I have some experience":"لدي بعض الخبرة",
    "I already create or sell digital work":"أُنشئ أو أبيع أعمالاً رقمية بالفعل",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · كيف تفضّل استلام المدفوعات لاحقاً؟",
    "E-wallet":"محفظة إلكترونية",
    "Preference only. No wallet ID or password is collected.":"هذا تفضيل فقط. لن يتم جمع معرّف المحفظة أو كلمة مرورها.",
    "Bank transfer":"تحويل بنكي",
    "Preference only. No account number or card details are collected.":"هذا تفضيل فقط. لن يتم جمع رقم الحساب أو بيانات البطاقة.",
    "Set up later":"الإعداد لاحقاً",
    "Security note":"ملاحظة أمنية",
    "Read Seller policy":"قراءة سياسة Seller",
    "Submit Seller application":"إرسال طلب Seller",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"إرسال الطلب لا يمنح صلاحية Seller فوراً. يلزم الحصول على موافقة المسؤول.",
    "Choose one to six categories and one to three reasons.":"اختر من فئة إلى ست فئات ومن سبب إلى ثلاثة أسباب.",
    "Your business description must be 30–1,500 characters.":"يجب أن يتراوح وصف النشاط بين 30 و1,500 حرف.",
    "Your portfolio link must use HTTPS.":"يجب أن يستخدم رابط معرض الأعمال HTTPS.",
    "Choose a payout preference or set it up later.":"اختر تفضيل الدفع أو اضبطه لاحقاً.",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"تم إرسال الطلب. سيظل حسابك Buyer أثناء مراجعته من المسؤول.",
    "Your application could not be submitted.":"تعذّر إرسال طلبك.",
    "Account Active":"الحساب نشط",
    "Connected account":"حساب متصل",
    "Your account is using the configured Gicomm service.":"يستخدم حسابك خدمة Gicomm المُهيأة.",
    "Your conversations with Gicomm members and creators.":"محادثاتك مع أعضاء ومبدعي Gicomm.",
    "Keep your conversations in one place":"احتفظ بكل محادثاتك في مكان واحد",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"افتح صندوق وارد Gicomm لمتابعة المحادثات أو بدء محادثة مع عضو آخر.",
    "Open messages inbox":"فتح صندوق الرسائل",
    "No order system yet":"لا يوجد نظام طلبات بعد",
    "Gicomm does not accept or process payments at this stage.":"لا تقبل Gicomm المدفوعات ولا تعالجها في هذه المرحلة.",
    "Digital library is not active yet":"المكتبة الرقمية غير نشطة بعد",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"ستظهر المشتريات والتنزيلات الآمنة هنا بعد تفعيل الدفع والتسليم الرقمي. لا تتم معالجة أي مشتريات حالياً.",
    "Seller applications are for Buyer accounts.":"طلبات Seller مخصصة لحسابات Buyer.",
    "Open Seller Studio to manage your listings.":"افتح Seller Studio لإدارة إعلاناتك.",
    "New password":"كلمة مرور جديدة",
    "Confirm new password":"تأكيد كلمة المرور الجديدة",
    "Update password":"تحديث كلمة المرور",
    "Password updated. Please sign in again.":"تم تحديث كلمة المرور. يرجى تسجيل الدخول مجدداً.",
    "The passwords do not match.":"كلمتا المرور غير متطابقتين.",
    "Use a password with at least 12 characters.":"استخدم كلمة مرور تتكون من 12 حرفاً على الأقل.",
    "Your account preferences are saved.":"تم حفظ تفضيلات حسابك.",
    "Choose up to six categories.":"اختر ما يصل إلى ست فئات.",
    "Choose up to three reasons.":"اختر ما يصل إلى ثلاثة أسباب.",
    "Choose a payout method after a secure payout service is available.":"اختر طريقة الدفع بعد توفر خدمة دفع آمنة.",
    "Current policy wording is a working draft and should be reviewed before public launch.":"صياغة السياسة الحالية مسودة عمل ويجب مراجعتها قبل الإطلاق العام.",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"قرأت سياسة Seller وأؤكد دقة معلومات متجري وحقوق توزيع المنتجات."
  },
  hi: {
    "CREATOR ONBOARDING":"क्रिएटर ऑनबोर्डिंग",
    "Turn your digital work into a Gicomm storefront.":"अपने डिजिटल काम को Gicomm स्टोर में बदलें।",
    "Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.":"अपने मौजूदा Buyer खाते का उपयोग करें। आवेदन पूरा करें और Seller टूल खुलने से पहले Admin की समीक्षा की प्रतीक्षा करें।",
    "Demo account":"डेमो खाता",
    "Demo accounts can preview this form but cannot submit a real Seller application.":"डेमो खाते इस फ़ॉर्म को देख सकते हैं, लेकिन वास्तविक Seller आवेदन जमा नहीं कर सकते।",
    "Seller applications are temporarily unavailable":"Seller आवेदन अस्थायी रूप से उपलब्ध नहीं हैं",
    "The form is ready, but the connected backend has not enabled Seller onboarding yet.":"फ़ॉर्म तैयार है, लेकिन जुड़े हुए बैकएंड ने अभी Seller ऑनबोर्डिंग सक्षम नहीं की है।",
    "SELLER APPLICATION":"SELLER आवेदन",
    "Application approved":"आवेदन स्वीकृत",
    "Your Seller access has been approved. Refresh your account session to open Seller Studio.":"आपकी Seller पहुँच स्वीकृत हो गई है। Seller Studio खोलने के लिए अपना खाता सत्र रीफ़्रेश करें।",
    "Refresh account":"खाता रीफ़्रेश करें",
    "APPLICATION STATUS":"आवेदन की स्थिति",
    "Awaiting Admin review":"Admin की समीक्षा की प्रतीक्षा",
    "Your account remains a Buyer until Admin approval. You do not need to submit another application.":"Admin की मंज़ूरी तक आपका खाता Buyer रहेगा। आपको दूसरा आवेदन जमा करने की आवश्यकता नहीं है।",
    "Check status":"स्थिति देखें",
    "01 · STORE PROFILE":"01 · स्टोर प्रोफ़ाइल",
    "Tell us about your store":"अपने स्टोर के बारे में बताएँ",
    "Help buyers and Gicomm understand what you create.":"खरीदारों और Gicomm को बताएँ कि आप क्या बनाते हैं।",
    "Store or creator name":"स्टोर या क्रिएटर का नाम",
    "Business and product description":"व्यवसाय और उत्पाद का विवरण",
    "30–1,500 characters. Be specific and accurate.":"30–1,500 अक्षर। स्पष्ट और सटीक जानकारी दें।",
    "Portfolio or website (optional)":"पोर्टफ़ोलियो या वेबसाइट (वैकल्पिक)",
    "Use HTTPS. Do not submit private account credentials.":"HTTPS का उपयोग करें। निजी खाता क्रेडेंशियल न भेजें।",
    "02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)":"02 · आप क्या पेश करेंगे? (1–6 श्रेणियाँ चुनें)",
    "03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)":"03 · आप Seller क्यों बनना चाहते हैं? (1–3 कारण चुनें)",
    "Sell digital products":"डिजिटल उत्पाद बेचें",
    "Offer online services":"ऑनलाइन सेवाएँ दें",
    "Earn from skills and expertise":"कौशल और विशेषज्ञता से कमाएँ",
    "Build a creator or business brand":"क्रिएटर या व्यवसाय ब्रांड बनाएँ",
    "Grow an audience and customer base":"दर्शक और ग्राहक बढ़ाएँ",
    "Share useful work with a community":"समुदाय के साथ उपयोगी काम साझा करें",
    "04 · Your experience":"04 · आपका अनुभव",
    "I am just starting":"मैं अभी शुरुआत कर रहा हूँ",
    "I have some experience":"मुझे थोड़ा अनुभव है",
    "I already create or sell digital work":"मैं पहले से डिजिटल काम बनाता या बेचता हूँ",
    "05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?":"05 · आप बाद में भुगतान कैसे प्राप्त करना चाहेंगे?",
    "E-wallet":"ई-वॉलेट",
    "Preference only. No wallet ID or password is collected.":"यह केवल आपकी पसंद है। वॉलेट ID या पासवर्ड नहीं लिया जाएगा।",
    "Bank transfer":"बैंक ट्रांसफ़र",
    "Preference only. No account number or card details are collected.":"यह केवल आपकी पसंद है। खाता संख्या या कार्ड विवरण नहीं लिया जाएगा।",
    "Set up later":"बाद में सेट करें",
    "Security note":"सुरक्षा सूचना",
    "Read Seller policy":"Seller नीति पढ़ें",
    "Submit Seller application":"Seller आवेदन जमा करें",
    "Submitting does not grant Seller access immediately. Admin approval is required.":"आवेदन जमा करने से तुरंत Seller पहुँच नहीं मिलती। Admin की मंज़ूरी आवश्यक है।",
    "Choose one to six categories and one to three reasons.":"एक से छह श्रेणियाँ और एक से तीन कारण चुनें।",
    "Your business description must be 30–1,500 characters.":"व्यवसाय विवरण 30–1,500 अक्षरों का होना चाहिए।",
    "Your portfolio link must use HTTPS.":"पोर्टफ़ोलियो लिंक में HTTPS होना चाहिए।",
    "Choose a payout preference or set it up later.":"भुगतान प्राप्ति की पसंद चुनें या बाद में सेट करें।",
    "Application submitted. Your account remains a Buyer while Admin reviews it.":"आवेदन जमा हो गया। Admin की समीक्षा के दौरान आपका खाता Buyer रहेगा।",
    "Your application could not be submitted.":"आपका आवेदन जमा नहीं हो सका।",
    "Account Active":"खाता सक्रिय",
    "Connected account":"कनेक्ट किया गया खाता",
    "Your account is using the configured Gicomm service.":"आपका खाता कॉन्फ़िगर की गई Gicomm सेवा का उपयोग कर रहा है।",
    "Your conversations with Gicomm members and creators.":"Gicomm सदस्यों और क्रिएटर के साथ आपकी बातचीत।",
    "Keep your conversations in one place":"अपनी सभी बातचीत एक ही जगह रखें",
    "Open the Gicomm inbox to continue existing chats or start a conversation with another member.":"मौजूदा चैट जारी रखने या किसी अन्य सदस्य से बातचीत शुरू करने के लिए Gicomm इनबॉक्स खोलें।",
    "Open messages inbox":"मैसेज इनबॉक्स खोलें",
    "No order system yet":"अभी ऑर्डर सिस्टम उपलब्ध नहीं है",
    "Gicomm does not accept or process payments at this stage.":"इस चरण में Gicomm भुगतान स्वीकार या प्रोसेस नहीं करता।",
    "Digital library is not active yet":"डिजिटल लाइब्रेरी अभी सक्रिय नहीं है",
    "Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.":"चेकआउट और डिजिटल डिलीवरी सक्रिय होने के बाद खरीद और सुरक्षित डाउनलोड यहाँ दिखाई देंगे। अभी कोई खरीद प्रोसेस नहीं हो रही है।",
    "Seller applications are for Buyer accounts.":"Seller आवेदन Buyer खातों के लिए हैं।",
    "Open Seller Studio to manage your listings.":"अपनी लिस्टिंग प्रबंधित करने के लिए Seller Studio खोलें।",
    "New password":"नया पासवर्ड",
    "Confirm new password":"नए पासवर्ड की पुष्टि करें",
    "Update password":"पासवर्ड अपडेट करें",
    "Password updated. Please sign in again.":"पासवर्ड अपडेट हो गया। कृपया फिर से साइन इन करें।",
    "The passwords do not match.":"दोनों पासवर्ड मेल नहीं खाते।",
    "Use a password with at least 12 characters.":"कम से कम 12 अक्षरों वाला पासवर्ड उपयोग करें।",
    "Your account preferences are saved.":"आपकी खाता प्राथमिकताएँ सहेज दी गई हैं।",
    "Choose up to six categories.":"अधिकतम छह श्रेणियाँ चुनें।",
    "Choose up to three reasons.":"अधिकतम तीन कारण चुनें।",
    "Choose a payout method after a secure payout service is available.":"सुरक्षित भुगतान सेवा उपलब्ध होने पर भुगतान का तरीका चुनें।",
    "Current policy wording is a working draft and should be reviewed before public launch.":"वर्तमान नीति का पाठ कार्यशील मसौदा है और सार्वजनिक लॉन्च से पहले इसकी समीक्षा होनी चाहिए।",
    "I have read the Seller policy and confirm that my store information and product distribution rights are accurate.":"मैंने Seller नीति पढ़ ली है और पुष्टि करता हूँ कि स्टोर की जानकारी तथा उत्पाद वितरण अधिकार सही हैं।"
  }
};


const dashboardUiAdditionalTranslations = {
  id: {
    "BUYER WORKSPACE":"RUANG KERJA BUYER",
    "Your digital discovery space":"Ruang untuk menemukan karya digital",
    "Keep track of saved products, contact creators, and manage your account from one place.":"Pantau produk tersimpan, hubungi kreator, dan kelola akunmu dari satu tempat.",
    "Explore marketplace":"Jelajahi marketplace",
    "Discover digital products":"Temukan produk digital",
    "Saved collection":"Koleksi tersimpan",
    "Return to your wishlist":"Kembali ke wishlist",
    "Talk with Gicomm members":"Berkomunikasi dengan anggota Gicomm",
    "Account settings":"Pengaturan akun",
    "Profile and preferences":"Profil dan preferensi",
    "My Library":"Perpustakaan saya",
    "Available after digital delivery launches.":"Tersedia setelah pengiriman digital diluncurkan.",
    "Checkout and payment are not active yet.":"Checkout dan pembayaran belum aktif.",
    "Build your creator presence":"Bangun kehadiran kreatormu",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Ajukan profil Seller, jelaskan penawaranmu, dan pilih metode pencairan yang diinginkan. Admin harus meninjau pengajuan sebelum akses Seller diaktifkan.",
    "Become a Seller":"Jadi Seller",
    "Choose if you like (optional)":"Pilih bila berkenan (opsional)",
    "Social media":"Media sosial",
    "A friend":"Teman",
    "A creator":"Kreator",
    "Somewhere else":"Sumber lainnya",
    "Demo account · This browser only":"Akun demo · Hanya di browser ini",
    "Use the same email or username and password when signing in again on this browser.":"Gunakan email atau username dan kata sandi yang sama saat masuk kembali melalui browser ini.",
    "Your wishlist is empty":"Wishlist kamu masih kosong",
    "Save products from the marketplace to find them here later.":"Simpan produk dari marketplace agar dapat menemukannya kembali di sini.",
    "Open full wishlist ↗":"Buka seluruh wishlist ↗",
    "Loading wishlist...":"Memuat wishlist...",
    "Loading account settings…":"Memuat pengaturan akun…",
    "Account settings could not be loaded":"Pengaturan akun tidak dapat dimuat",
    "Admin feedback":"Masukan Admin",
    "Please update your application and submit again.":"Perbarui pengajuanmu, lalu kirim kembali.",
    "Digital product category":"Kategori produk digital"
  },
  es: {
    "BUYER WORKSPACE":"ESPACIO DE TRABAJO BUYER",
    "Your digital discovery space":"Tu espacio para descubrir contenido digital",
    "Keep track of saved products, contact creators, and manage your account from one place.":"Consulta tus productos guardados, contacta con creadores y administra tu cuenta desde un solo lugar.",
    "Explore marketplace":"Explorar el marketplace",
    "Discover digital products":"Descubrir productos digitales",
    "Saved collection":"Colección guardada",
    "Return to your wishlist":"Volver a tu lista de deseos",
    "Talk with Gicomm members":"Hablar con miembros de Gicomm",
    "Account settings":"Configuración de la cuenta",
    "Profile and preferences":"Perfil y preferencias",
    "My Library":"Mi biblioteca",
    "Available after digital delivery launches.":"Disponible cuando se lance la entrega digital.",
    "Checkout and payment are not active yet.":"El pago y el proceso de compra aún no están activos.",
    "Build your creator presence":"Desarrolla tu presencia como creador",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Solicita un perfil de vendedor, explica qué ofrecerás y elige cómo prefieres recibir los pagos. El administrador debe revisar la solicitud antes de activar el acceso.",
    "Become a Seller":"Convertirse en vendedor",
    "Choose if you like (optional)":"Elige si quieres (opcional)",
    "Social media":"Redes sociales",
    "A friend":"Un amigo",
    "A creator":"Un creador",
    "Somewhere else":"Otro lugar",
    "Demo account · This browser only":"Cuenta de demostración · Solo en este navegador",
    "Use the same email or username and password when signing in again on this browser.":"Usa el mismo correo o nombre de usuario y contraseña al volver a iniciar sesión en este navegador.",
    "Your wishlist is empty":"Tu lista de deseos está vacía",
    "Save products from the marketplace to find them here later.":"Guarda productos del marketplace para encontrarlos aquí más tarde.",
    "Open full wishlist ↗":"Abrir lista de deseos completa ↗",
    "Loading wishlist...":"Cargando lista de deseos...",
    "Loading account settings…":"Cargando la configuración de la cuenta…",
    "Account settings could not be loaded":"No se pudo cargar la configuración de la cuenta",
    "Admin feedback":"Comentarios del administrador",
    "Please update your application and submit again.":"Actualiza tu solicitud y vuelve a enviarla.",
    "Digital product category":"Categoría de producto digital"
  },
  fr: {
    "BUYER WORKSPACE":"ESPACE BUYER",
    "Your digital discovery space":"Votre espace de découverte numérique",
    "Keep track of saved products, contact creators, and manage your account from one place.":"Retrouvez vos produits enregistrés, contactez les créateurs et gérez votre compte au même endroit.",
    "Explore marketplace":"Explorer la marketplace",
    "Discover digital products":"Découvrir des produits numériques",
    "Saved collection":"Collection enregistrée",
    "Return to your wishlist":"Revenir à votre liste de souhaits",
    "Talk with Gicomm members":"Échanger avec les membres de Gicomm",
    "Account settings":"Paramètres du compte",
    "Profile and preferences":"Profil et préférences",
    "My Library":"Ma bibliothèque",
    "Available after digital delivery launches.":"Disponible après le lancement de la livraison numérique.",
    "Checkout and payment are not active yet.":"Le paiement et la commande ne sont pas encore actifs.",
    "Build your creator presence":"Développez votre présence de créateur",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Demandez un profil vendeur, décrivez vos offres et choisissez votre mode de versement. L’administration doit examiner la demande avant l’activation de l’accès vendeur.",
    "Become a Seller":"Devenir vendeur",
    "Choose if you like (optional)":"Choisissez si vous le souhaitez (facultatif)",
    "Social media":"Réseaux sociaux",
    "A friend":"Un ami",
    "A creator":"Un créateur",
    "Somewhere else":"Autre",
    "Demo account · This browser only":"Compte démo · Ce navigateur uniquement",
    "Use the same email or username and password when signing in again on this browser.":"Utilisez le même e-mail ou identifiant et le même mot de passe pour vous reconnecter dans ce navigateur.",
    "Your wishlist is empty":"Votre liste de souhaits est vide",
    "Save products from the marketplace to find them here later.":"Enregistrez des produits de la marketplace pour les retrouver ici plus tard.",
    "Open full wishlist ↗":"Ouvrir toute la liste ↗",
    "Loading wishlist...":"Chargement de la liste de souhaits...",
    "Loading account settings…":"Chargement des paramètres du compte…",
    "Account settings could not be loaded":"Impossible de charger les paramètres du compte",
    "Admin feedback":"Retour de l’administration",
    "Please update your application and submit again.":"Veuillez modifier votre candidature et la renvoyer.",
    "Digital product category":"Catégorie de produit numérique"
  },
  de: {
    "BUYER WORKSPACE":"BUYER-ARBEITSBEREICH",
    "Your digital discovery space":"Dein Bereich zum Entdecken digitaler Inhalte",
    "Keep track of saved products, contact creators, and manage your account from one place.":"Behalte gespeicherte Produkte im Blick, kontaktiere Kreative und verwalte dein Konto an einem Ort.",
    "Explore marketplace":"Marktplatz entdecken",
    "Discover digital products":"Digitale Produkte entdecken",
    "Saved collection":"Gespeicherte Sammlung",
    "Return to your wishlist":"Zur Wunschliste zurückkehren",
    "Talk with Gicomm members":"Mit Gicomm-Mitgliedern sprechen",
    "Account settings":"Kontoeinstellungen",
    "Profile and preferences":"Profil und Einstellungen",
    "My Library":"Meine Bibliothek",
    "Available after digital delivery launches.":"Verfügbar nach dem Start der digitalen Lieferung.",
    "Checkout and payment are not active yet.":"Checkout und Zahlung sind noch nicht aktiv.",
    "Build your creator presence":"Baue deine Creator-Präsenz auf",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Beantrage ein Verkäuferprofil, beschreibe dein Angebot und wähle deine bevorzugte Auszahlungsmethode. Vor der Freischaltung ist eine Admin-Prüfung erforderlich.",
    "Become a Seller":"Verkäufer werden",
    "Choose if you like (optional)":"Bei Bedarf auswählen (optional)",
    "Social media":"Soziale Medien",
    "A friend":"Ein Freund",
    "A creator":"Ein Creator",
    "Somewhere else":"Anderswo",
    "Demo account · This browser only":"Demokonto · Nur in diesem Browser",
    "Use the same email or username and password when signing in again on this browser.":"Verwende bei der nächsten Anmeldung in diesem Browser dieselbe E-Mail oder denselben Benutzernamen und dasselbe Passwort.",
    "Your wishlist is empty":"Deine Wunschliste ist leer",
    "Save products from the marketplace to find them here later.":"Speichere Produkte aus dem Marktplatz, um sie später hier wiederzufinden.",
    "Open full wishlist ↗":"Gesamte Wunschliste öffnen ↗",
    "Loading wishlist...":"Wunschliste wird geladen...",
    "Loading account settings…":"Kontoeinstellungen werden geladen…",
    "Account settings could not be loaded":"Kontoeinstellungen konnten nicht geladen werden",
    "Admin feedback":"Admin-Rückmeldung",
    "Please update your application and submit again.":"Bitte aktualisiere deinen Antrag und reiche ihn erneut ein.",
    "Digital product category":"Kategorie für digitale Produkte"
  },
  pt: {
    "BUYER WORKSPACE":"ESPAÇO DO BUYER",
    "Your digital discovery space":"Seu espaço para descobrir conteúdos digitais",
    "Keep track of saved products, contact creators, and manage your account from one place.":"Acompanhe produtos salvos, fale com criadores e gerencie sua conta em um só lugar.",
    "Explore marketplace":"Explorar marketplace",
    "Discover digital products":"Descobrir produtos digitais",
    "Saved collection":"Coleção salva",
    "Return to your wishlist":"Voltar à lista de desejos",
    "Talk with Gicomm members":"Conversar com membros da Gicomm",
    "Account settings":"Configurações da conta",
    "Profile and preferences":"Perfil e preferências",
    "My Library":"Minha biblioteca",
    "Available after digital delivery launches.":"Disponível após o lançamento da entrega digital.",
    "Checkout and payment are not active yet.":"O checkout e os pagamentos ainda não estão ativos.",
    "Build your creator presence":"Construa sua presença como criador",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Solicite um perfil de Seller, explique o que pretende oferecer e escolha como prefere receber. O Admin precisa analisar a solicitação antes de liberar o acesso.",
    "Become a Seller":"Tornar-se Seller",
    "Choose if you like (optional)":"Escolha se desejar (opcional)",
    "Social media":"Redes sociais",
    "A friend":"Um amigo",
    "A creator":"Um criador",
    "Somewhere else":"Outro lugar",
    "Demo account · This browser only":"Conta de demonstração · Apenas neste navegador",
    "Use the same email or username and password when signing in again on this browser.":"Use o mesmo e-mail ou nome de usuário e senha ao entrar novamente neste navegador.",
    "Your wishlist is empty":"Sua lista de desejos está vazia",
    "Save products from the marketplace to find them here later.":"Salve produtos do marketplace para encontrá-los aqui depois.",
    "Open full wishlist ↗":"Abrir lista completa ↗",
    "Loading wishlist...":"Carregando lista de desejos...",
    "Loading account settings…":"Carregando configurações da conta…",
    "Account settings could not be loaded":"Não foi possível carregar as configurações da conta",
    "Admin feedback":"Feedback do Admin",
    "Please update your application and submit again.":"Atualize sua solicitação e envie novamente.",
    "Digital product category":"Categoria de produto digital"
  },
  ja: {
    "BUYER WORKSPACE":"BUYER ワークスペース",
    "Your digital discovery space":"デジタル作品を見つけるスペース",
    "Keep track of saved products, contact creators, and manage your account from one place.":"保存した商品を確認し、クリエイターに連絡し、アカウントを一か所で管理できます。",
    "Explore marketplace":"マーケットプレイスを見る",
    "Discover digital products":"デジタル商品を探す",
    "Saved collection":"保存したコレクション",
    "Return to your wishlist":"ウィッシュリストに戻る",
    "Talk with Gicomm members":"Gicomm メンバーと話す",
    "Account settings":"アカウント設定",
    "Profile and preferences":"プロフィールと設定",
    "My Library":"マイライブラリ",
    "Available after digital delivery launches.":"デジタル配信開始後に利用できます。",
    "Checkout and payment are not active yet.":"チェックアウトと決済はまだ有効ではありません。",
    "Build your creator presence":"クリエイターとしての活動を広げましょう",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Seller プロフィールを申請し、提供予定の内容と希望する受取方法を入力してください。Seller 権限の有効化には管理者の審査が必要です。",
    "Become a Seller":"Seller になる",
    "Choose if you like (optional)":"任意で選択",
    "Social media":"ソーシャルメディア",
    "A friend":"友人",
    "A creator":"クリエイター",
    "Somewhere else":"その他",
    "Demo account · This browser only":"デモアカウント · このブラウザーのみ",
    "Use the same email or username and password when signing in again on this browser.":"このブラウザーから再度ログインするときは、同じメールまたはユーザー名とパスワードを使用してください。",
    "Your wishlist is empty":"ウィッシュリストは空です",
    "Save products from the marketplace to find them here later.":"マーケットプレイスの商品を保存すると、後でここから確認できます。",
    "Open full wishlist ↗":"ウィッシュリスト全体を開く ↗",
    "Loading wishlist...":"ウィッシュリストを読み込み中...",
    "Loading account settings…":"アカウント設定を読み込み中…",
    "Account settings could not be loaded":"アカウント設定を読み込めませんでした",
    "Admin feedback":"管理者からのフィードバック",
    "Please update your application and submit again.":"申請内容を更新して、もう一度送信してください。",
    "Digital product category":"デジタル商品カテゴリー"
  },
  zh: {
    "BUYER WORKSPACE":"BUYER 工作区",
    "Your digital discovery space":"发现数字内容的空间",
    "Keep track of saved products, contact creators, and manage your account from one place.":"在一个地方查看已收藏商品、联系创作者并管理账户。",
    "Explore marketplace":"浏览商品市场",
    "Discover digital products":"发现数字商品",
    "Saved collection":"已收藏内容",
    "Return to your wishlist":"返回愿望清单",
    "Talk with Gicomm members":"联系 Gicomm 成员",
    "Account settings":"账户设置",
    "Profile and preferences":"个人资料与偏好",
    "My Library":"我的资料库",
    "Available after digital delivery launches.":"数字交付上线后即可使用。",
    "Checkout and payment are not active yet.":"结账和付款功能尚未启用。",
    "Build your creator presence":"建立你的创作者形象",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"申请 Seller 资料，说明计划提供的内容并选择收款偏好。管理员审核通过后才会开放 Seller 权限。",
    "Become a Seller":"成为 Seller",
    "Choose if you like (optional)":"按需选择（选填）",
    "Social media":"社交媒体",
    "A friend":"朋友介绍",
    "A creator":"创作者推荐",
    "Somewhere else":"其他来源",
    "Demo account · This browser only":"演示账户 · 仅限此浏览器",
    "Use the same email or username and password when signing in again on this browser.":"在此浏览器再次登录时，请使用相同的邮箱或用户名和密码。",
    "Your wishlist is empty":"愿望清单为空",
    "Save products from the marketplace to find them here later.":"收藏市场中的商品，以便稍后在此查看。",
    "Open full wishlist ↗":"打开完整愿望清单 ↗",
    "Loading wishlist...":"正在加载愿望清单...",
    "Loading account settings…":"正在加载账户设置…",
    "Account settings could not be loaded":"无法加载账户设置",
    "Admin feedback":"管理员反馈",
    "Please update your application and submit again.":"请更新申请内容后重新提交。",
    "Digital product category":"数字商品分类"
  },
  ar: {
    "BUYER WORKSPACE":"مساحة عمل BUYER",
    "Your digital discovery space":"مساحتك لاكتشاف الأعمال الرقمية",
    "Keep track of saved products, contact creators, and manage your account from one place.":"تابع المنتجات المحفوظة وتواصل مع المبدعين وأدر حسابك من مكان واحد.",
    "Explore marketplace":"استكشف السوق",
    "Discover digital products":"اكتشف المنتجات الرقمية",
    "Saved collection":"المجموعة المحفوظة",
    "Return to your wishlist":"العودة إلى قائمة الرغبات",
    "Talk with Gicomm members":"تواصل مع أعضاء Gicomm",
    "Account settings":"إعدادات الحساب",
    "Profile and preferences":"الملف الشخصي والتفضيلات",
    "My Library":"مكتبتي",
    "Available after digital delivery launches.":"تتوفر بعد إطلاق التسليم الرقمي.",
    "Checkout and payment are not active yet.":"إتمام الشراء والدفع غير نشطين بعد.",
    "Build your creator presence":"عزّز حضورك كمبدع",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"قدّم طلب ملف Seller، واشرح ما تنوي تقديمه واختر طريقة الدفع المفضلة. يجب أن يراجع المسؤول الطلب قبل تفعيل صلاحية Seller.",
    "Become a Seller":"أصبح Seller",
    "Choose if you like (optional)":"اختر إن رغبت (اختياري)",
    "Social media":"وسائل التواصل الاجتماعي",
    "A friend":"صديق",
    "A creator":"مبدع",
    "Somewhere else":"مصدر آخر",
    "Demo account · This browser only":"حساب تجريبي · هذا المتصفح فقط",
    "Use the same email or username and password when signing in again on this browser.":"استخدم البريد الإلكتروني أو اسم المستخدم وكلمة المرور نفسها عند تسجيل الدخول مجدداً من هذا المتصفح.",
    "Your wishlist is empty":"قائمة رغباتك فارغة",
    "Save products from the marketplace to find them here later.":"احفظ المنتجات من السوق للعثور عليها هنا لاحقاً.",
    "Open full wishlist ↗":"فتح قائمة الرغبات كاملة ↗",
    "Loading wishlist...":"جارٍ تحميل قائمة الرغبات...",
    "Loading account settings…":"جارٍ تحميل إعدادات الحساب…",
    "Account settings could not be loaded":"تعذّر تحميل إعدادات الحساب",
    "Admin feedback":"ملاحظات المسؤول",
    "Please update your application and submit again.":"يرجى تحديث طلبك وإرساله مرة أخرى.",
    "Digital product category":"فئة المنتجات الرقمية"
  },
  hi: {
    "BUYER WORKSPACE":"BUYER कार्यक्षेत्र",
    "Your digital discovery space":"डिजिटल सामग्री खोजने की आपकी जगह",
    "Keep track of saved products, contact creators, and manage your account from one place.":"सहेजे गए उत्पाद देखें, क्रिएटर से संपर्क करें और अपना खाता एक ही जगह से प्रबंधित करें।",
    "Explore marketplace":"मार्केटप्लेस देखें",
    "Discover digital products":"डिजिटल उत्पाद खोजें",
    "Saved collection":"सहेजा गया संग्रह",
    "Return to your wishlist":"अपनी इच्छा-सूची पर लौटें",
    "Talk with Gicomm members":"Gicomm सदस्यों से बात करें",
    "Account settings":"खाता सेटिंग्स",
    "Profile and preferences":"प्रोफ़ाइल और प्राथमिकताएँ",
    "My Library":"मेरी लाइब्रेरी",
    "Available after digital delivery launches.":"डिजिटल डिलीवरी शुरू होने के बाद उपलब्ध होगा।",
    "Checkout and payment are not active yet.":"चेकआउट और भुगतान अभी सक्रिय नहीं हैं।",
    "Build your creator presence":"क्रिएटर के रूप में अपनी पहचान बनाएँ",
    "Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.":"Seller प्रोफ़ाइल के लिए आवेदन करें, अपनी पेशकश बताएँ और भुगतान प्राप्त करने का पसंदीदा तरीका चुनें। Seller पहुँच से पहले Admin की समीक्षा आवश्यक है।",
    "Become a Seller":"Seller बनें",
    "Choose if you like (optional)":"इच्छा हो तो चुनें (वैकल्पिक)",
    "Social media":"सोशल मीडिया",
    "A friend":"मित्र",
    "A creator":"क्रिएटर",
    "Somewhere else":"कहीं और",
    "Demo account · This browser only":"डेमो खाता · केवल इस ब्राउज़र में",
    "Use the same email or username and password when signing in again on this browser.":"इस ब्राउज़र में दोबारा साइन इन करते समय वही ईमेल या यूज़रनेम और पासवर्ड उपयोग करें।",
    "Your wishlist is empty":"आपकी इच्छा-सूची खाली है",
    "Save products from the marketplace to find them here later.":"मार्केटप्लेस से उत्पाद सहेजें ताकि बाद में उन्हें यहाँ पा सकें।",
    "Open full wishlist ↗":"पूरी इच्छा-सूची खोलें ↗",
    "Loading wishlist...":"इच्छा-सूची लोड हो रही है...",
    "Loading account settings…":"खाता सेटिंग्स लोड हो रही हैं…",
    "Account settings could not be loaded":"खाता सेटिंग्स लोड नहीं हो सकीं",
    "Admin feedback":"Admin की प्रतिक्रिया",
    "Please update your application and submit again.":"कृपया अपना आवेदन अपडेट करके फिर से जमा करें।",
    "Digital product category":"डिजिटल उत्पाद श्रेणी"
  }
};
const dashboardUiApplicationStatusTranslations = {
  id: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"telah diterima. Admin akan meninjau profil toko, kategori, pengalaman, dan preferensi pencairanmu."},
  es: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"se recibió. El administrador revisará el perfil de tu tienda, las categorías, tu experiencia y tu preferencia de pago."},
  fr: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"a bien été reçue. L’administration examinera le profil de votre boutique, les catégories, votre expérience et votre préférence de versement."},
  de: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"wurde empfangen. Der Admin prüft dein Shop-Profil, die Kategorien, deine Erfahrung und deine Auszahlungseinstellung."},
  pt: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"foi recebida. O Admin analisará o perfil da sua loja, as categorias, sua experiência e sua preferência de recebimento."},
  ja: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"を受け付けました。管理者がストアプロフィール、カテゴリー、経験、受取方法の希望を確認します。"},
  zh: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"已收到。管理员将审核你的店铺资料、分类、经验和收款偏好。"},
  ar: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"تم استلامها. سيراجع المسؤول ملف متجرك والفئات وخبرتك وتفضيل الدفع."},
  hi: {"was received. Admin will review your store profile, categories, experience, and payout preference.":"प्राप्त हो गया है। Admin आपकी स्टोर प्रोफ़ाइल, श्रेणियों, अनुभव और भुगतान प्राथमिकता की समीक्षा करेगा।"}
};
Object.entries(dashboardUiApplicationStatusTranslations).forEach(([locale, additions]) => {
  Object.assign(dashboardUiTranslations[locale], additions);
});

Object.entries(dashboardUiAdditionalTranslations).forEach(([locale, additions]) => {
  Object.assign(dashboardUiTranslations[locale], additions);
});

export const DASHBOARD_UI_TRANSLATION_KEYS = Object.freeze(Object.keys(dashboardUiTranslations.id));
const dashboardUiMaps = Object.fromEntries(Object.entries(dashboardUiTranslations).map(([locale, values]) => {
  const missing = DASHBOARD_UI_TRANSLATION_KEYS.filter((key) => typeof values[key] !== "string" || !values[key].trim());
  if (missing.length) throw new Error("Incomplete dashboard UI translations for " + locale + ": " + missing.join(", "));
  return [locale, new Map(Object.entries(values))];
}));

export function translate(message, locale = "en") {
  const language = normalizeLanguageCode(locale) || "en";
  const source = String(message == null ? "" : message);
  return dashboardUiMaps[language]?.get(source) ||
    searchUiMaps[language]?.get(source) ||
    productUiMaps[language]?.get(source) ||
    extraMessageMaps[language]?.get(source) ||
    messageMaps[language]?.get(source) ||
    globalUiMaps[language]?.get(source) ||
    extendedUiMaps[language]?.get(source) ||
    message;
}

const DICTIONARY_MAP_GROUPS = [
  messageMaps, extraMessageMaps, globalUiMaps, extendedUiMaps,
  productUiMaps, searchUiMaps, dashboardUiMaps,
];

export function getTranslationCoverage() {
  const sourceKeys = new Set();
  for (const group of DICTIONARY_MAP_GROUPS) {
    for (const map of Object.values(group)) {
      for (const key of map.keys()) sourceKeys.add(key);
    }
  }
  const keys = [...sourceKeys];
  return Object.fromEntries(SUPPORTED_LANGUAGES.map(({ code }) => {
    const missing = code === "en"
      ? []
      : keys.filter((key) => !DICTIONARY_MAP_GROUPS.some((group) => {
          const value = group[code]?.get(key);
          return typeof value === "string" && value.trim().length > 0;
        }));
    return [code, {
      total: keys.length,
      translated: keys.length - missing.length,
      missing: missing.length,
      missingExamples: missing.slice(0, 20),
    }];
  }));
}

const LANGUAGE_KEY = "gicomm-language";
const textSources = new WeakMap();
const appliedTexts = new WeakMap();
const autoAppliedTexts = new WeakMap();
const attributeSources = new WeakMap();
const appliedAttributes = new WeakMap();
const autoAppliedAttributes = new WeakMap();
const translatorPromises = new Map();
const automaticTranslationCache = new Map();
const pendingAutomaticTranslations = new Map();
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
    "script,style,textarea,[data-i18n-skip],.policy-text,.product-detail-description," +
    ".market-campaign-slide,.message-body,.message-bubble," +
    "[data-user-content]"
  ));
}

function normalizeLanguageCode(code) {
  const value = String(code || "").trim().toLowerCase();
  const aliases = {
    "zh-cn": "zh", "zh-hans": "zh", "zh-hans-cn": "zh",
    "pt-br": "pt", "en-us": "en", "id-id": "id",
    "es-es": "es", "fr-fr": "fr", "de-de": "de", "ja-jp": "ja",
    "ar-sa": "ar", "hi-in": "hi",
  };
  const normalized = aliases[value] || value;
  return SUPPORTED_LANGUAGES.some((item) => item.code === normalized) ? normalized : normalized;
}

function translationTargetLanguage(code) {
  const language = SUPPORTED_LANGUAGES.find((item) => item.code === code);
  return normalizeLanguageCode(language?.locale || code);
}

function setTranslationStatus(message, kind = "info") {
  if (typeof document === "undefined") return;
  const status = document.getElementById("gicommTranslationStatus");
  if (!status) return;
  status.textContent = message || "";
  status.dataset.kind = message ? kind : "";
  status.hidden = !message;
}

function canAutoTranslate(source) {
  const value = String(source || "").trim();
  if (value.length < 10 || value.length > 4000) return false;
  if (!/\s/u.test(value)) return false;
  if ((value.match(/\p{L}{2,}/gu) || []).length < 2) return false;
  if (/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(value)) return false;
  if (/^[\d\s.,:%$€£¥₹₩₽₺₫₦₱₲₴₸₡₵₭₮₼₾+\-_/()[\]{}#@]+$/u.test(value)) return false;
  return true;
}

function guessSourceLanguage(value) {
  const source = String(value || "");
  if (/[\u0600-\u06ff]/u.test(source)) return "ar";
  if (/[\u0900-\u097f]/u.test(source)) return "hi";
  if (/[\u3040-\u30ff]/u.test(source)) return "ja";
  if (/[\uac00-\ud7af]/u.test(source)) return "ko";
  if (/[\u4e00-\u9fff]/u.test(source)) return "zh";
  if (/\b(?:yang|dan|untuk|dengan|silakan|akun|produk|belum|sudah|tidak|pencarian|tersimpan|pengaturan|berhasil|gagal|masuk|keluar|daftar|kategori|pesanan|layanan|karya|simpan|coba|ulang)\b/i.test(source)) return "id";
  return "en";
}

let languageDetectorPromise = null;

async function getLanguageDetector() {
  if (languageDetectorPromise) return languageDetectorPromise;
  if (!globalThis.LanguageDetector || typeof globalThis.LanguageDetector.create !== "function") return null;
  languageDetectorPromise = Promise.resolve()
    .then(() => globalThis.LanguageDetector.create())
    .catch(() => null);
  const detector = await languageDetectorPromise;
  if (!detector) languageDetectorPromise = null;
  return detector;
}

async function detectSourceLanguage(source) {
  const fallback = guessSourceLanguage(source);
  try {
    const detector = await getLanguageDetector();
    if (!detector || typeof detector.detect !== "function") return fallback;
    const results = await detector.detect(source);
    const best = Array.isArray(results)
      ? results.find((item) => Number(item?.confidence || 0) >= 0.35) || results[0]
      : null;
    const detected = normalizeLanguageCode(best?.detectedLanguage || "");
    return detected || fallback;
  } catch {
    return fallback;
  }
}

function splitTextForTranslation(value, maximum = 1200) {
  const source = String(value || "");
  if (source.length <= maximum) return [source];
  const chunks = [];
  let remaining = source;
  while (remaining.length > maximum) {
    const window = remaining.slice(0, maximum + 1);
    const boundaries = [
      window.lastIndexOf("\n"),
      window.lastIndexOf(". "),
      window.lastIndexOf("! "),
      window.lastIndexOf("? "),
      window.lastIndexOf("; "),
      window.lastIndexOf(" "),
    ];
    let cut = Math.max(...boundaries);
    if (cut < Math.floor(maximum * 0.55)) cut = maximum;
    else if (remaining[cut] === " " || remaining[cut] === "\n") cut += 1;
    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}


async function getTranslatorForPair(sourceLanguage, targetLanguage) {
  const source = normalizeLanguageCode(sourceLanguage);
  const target = translationTargetLanguage(targetLanguage);
  if (!source || !target || source === target) return null;
  if (!globalThis.Translator || typeof globalThis.Translator.create !== "function") return null;
  const key = source + ">" + target;
  if (translatorPromises.has(key)) return translatorPromises.get(key);

  const creation = Promise.resolve().then(async () => {
    const options = { sourceLanguage: source, targetLanguage: target };
    if (typeof globalThis.Translator.availability === "function") {
      const availability = await globalThis.Translator.availability(options);
      if (availability === "unavailable") return null;
    }
    return globalThis.Translator.create({
      ...options,
      monitor(monitor) {
        monitor?.addEventListener?.("downloadprogress", (event) => {
          const percent = Math.max(0, Math.min(100, Math.round(Number(event.loaded || 0) * 100)));
          if (activeLanguage === target) {
            setTranslationStatus(translate("Loading...", activeLanguage) + " " + percent + "%", "loading");
          }
        });
      },
    });
  }).catch(() => null);

  translatorPromises.set(key, creation);
  const translator = await creation;
  if (!translator) translatorPromises.delete(key);
  return translator;
}

async function translateWithQuota(translator, source) {
  if (typeof translator?.translate !== "function") return "";
  const text = String(source || "");
  let inputQuota = Number(translator.inputQuota || 0);
  if (typeof translator.measureInputUsage === "function" && inputQuota > 0) {
    try {
      const usage = Number(await translator.measureInputUsage(text));
      if (Number.isFinite(usage) && usage > inputQuota) {
        const estimatedLimit = Math.max(180, Math.floor(text.length * (inputQuota / usage) * 0.82));
        const chunks = splitTextForTranslation(text, Math.min(1200, estimatedLimit));
        const results = [];
        for (const chunk of chunks) {
          const translated = await translator.translate(chunk);
          if (typeof translated !== "string" || !translated.trim()) return "";
          results.push(translated);
        }
        return results.join("");
      }
    } catch {
      // A regular translation attempt below can still succeed on implementations
      // that expose measureInputUsage but do not enforce an input quota.
    }
  }
  try {
    const translated = await translator.translate(text);
    return typeof translated === "string" ? translated.trim() : "";
  } catch {
    return "";
  }
}

async function translateUnknownText(source, targetLanguage) {
  const detectedLanguage = await detectSourceLanguage(source);
  if (!detectedLanguage || detectedLanguage === targetLanguage) return "";
  const translator = await getTranslatorForPair(detectedLanguage, targetLanguage);
  if (!translator) return "";
  return translateWithQuota(translator, source);
}

function queueAutomaticTranslation(source, language, apply) {
  if (language === "en" || !canAutoTranslate(source)) return;
  const targetLanguage = translationTargetLanguage(language);
  const cacheKey = targetLanguage + "\u0000" + source;
  if (automaticTranslationCache.has(cacheKey)) {
    apply(automaticTranslationCache.get(cacheKey));
    return;
  }
  let task = pendingAutomaticTranslations.get(cacheKey);
  if (!task) {
    task = translateUnknownText(source, targetLanguage)
      .then((value) => {
        const translated = typeof value === "string" ? value.trim() : "";
        if (!translated || translated === source) return "";
        automaticTranslationCache.set(cacheKey, translated);
        return translated;
      })
      .catch(() => "")
      .finally(() => pendingAutomaticTranslations.delete(cacheKey));
    pendingAutomaticTranslations.set(cacheKey, task);
  }
  void task.then((translated) => {
    if (translated && activeLanguage === language) apply(translated);
  });
}

/**
 * Prepare Chrome's on-device translator when a language is selected or restored.
 * Curated translations always take priority; automatic translation fills unknown
 * first-party UI strings in browsers that implement the Translator API.
 */
async function prepareAutomaticTranslator(language) {
  const target = translationTargetLanguage(language);
  if (!target || target === "en") {
    setTranslationStatus("");
    return null;
  }
  if (!globalThis.Translator || typeof globalThis.Translator.create !== "function") {
    setTranslationStatus(translate("Translation unavailable in this browser.", language), "warning");
    return null;
  }

  setTranslationStatus(translate("Loading...", language), "loading");
  try {
    // Start both first-party source pairs from the language-control user gesture.
    // Gicomm UI copy is English; legacy backend notices may still be Indonesian.
    const pairPromises = ["en", "id"].map((source) => getTranslatorForPair(source, target));
    const detectorPromise = getLanguageDetector();
    const [detector, ...translators] = await Promise.all([detectorPromise, ...pairPromises]);
    if (!translators.some(Boolean)) {
      setTranslationStatus(translate("Translation unavailable in this browser.", language), "warning");
      return null;
    }
    if (activeLanguage === language) {
      setTranslationStatus("");
      localizeTree(document.head);
      localizeTree(document.body);
    }
    return { detector, translators };
  } catch {
    setTranslationStatus(translate("Translation unavailable in this browser.", language), "warning");
    return null;
  }
}

function localizeText(node) {
  if (isUserContent(node)) return;
  const current = node.nodeValue || "";
  const content = current.trim();
  if (!content) return;

  const previousAuto = autoAppliedTexts.get(node);
  const knownSource = textSources.get(node);
  const currentIsApplied = current === appliedTexts.get(node);
  const currentIsAuto = previousAuto && current === previousAuto.value;
  const source = knownSource !== undefined && (currentIsApplied || currentIsAuto)
    ? knownSource
    : content;
  textSources.set(node, source);

  if (previousAuto && previousAuto.source === source &&
      previousAuto.language === activeLanguage && current === previousAuto.value) {
    appliedTexts.set(node, current);
    return;
  }

  const translated = translate(source, activeLanguage);
  const leading = current.match(/^\s*/)?.[0] || "";
  const trailing = current.match(/\s*$/)?.[0] || "";
  const result = leading + translated + trailing;
  if (node.nodeValue !== result) node.nodeValue = result;
  appliedTexts.set(node, result);

  if (translated === source && activeLanguage !== "en") {
    const requestedLanguage = activeLanguage;
    queueAutomaticTranslation(source, requestedLanguage, (automatic) => {
      if (!node.isConnected || activeLanguage !== requestedLanguage ||
          textSources.get(node) !== source || (node.nodeValue || "") !== result) return;
      const automaticResult = leading + automatic + trailing;
      autoAppliedTexts.set(node, {
        source,
        value: automaticResult,
        language: requestedLanguage,
      });
      appliedTexts.set(node, automaticResult);
      node.nodeValue = automaticResult;
    });
  } else {
    autoAppliedTexts.delete(node);
  }
}

function localizeAttributes(element) {
  if (element.closest(".gicomm-preferences") || element.closest(
    "[data-i18n-skip],.policy-text,.product-detail-description,.market-campaign-slide,.message-body,.message-bubble,[data-user-content]"
  )) return;

  const attributes = ["aria-label", "placeholder", "title"];
  if (element.tagName === "INPUT" && ["button", "submit", "reset"].includes(String(element.type || "").toLowerCase())) {
    attributes.push("value");
  }
  if (element.tagName === "META") {
    const metadataKey = String(element.getAttribute("name") || element.getAttribute("property") || "").toLowerCase();
    if (["description", "og:title", "og:description", "twitter:title", "twitter:description"].includes(metadataKey)) {
      attributes.push("content");
    }
  }
  let sources = attributeSources.get(element);
  let applied = appliedAttributes.get(element);
  let automatic = autoAppliedAttributes.get(element);
  if (!sources) {
    sources = new Map();
    applied = new Map();
    automatic = new Map();
    attributeSources.set(element, sources);
    appliedAttributes.set(element, applied);
    autoAppliedAttributes.set(element, automatic);
  }

  for (const attribute of attributes) {
    if (!element.hasAttribute(attribute)) continue;
    const current = element.getAttribute(attribute);
    const previousAuto = automatic.get(attribute);
    const knownSource = sources.get(attribute);
    const isApplied = sources.has(attribute) && current === applied.get(attribute);
    const isAuto = previousAuto && current === previousAuto.value;
    const source = sources.has(attribute) && (isApplied || isAuto) ? knownSource : current;
    sources.set(attribute, source);

    if (previousAuto && previousAuto.source === source &&
        previousAuto.language === activeLanguage && current === previousAuto.value) continue;

    const translated = translate(source, activeLanguage);
    applied.set(attribute, translated);
    if (current !== translated) element.setAttribute(attribute, translated);

    if (translated === source && activeLanguage !== "en") {
      const requestedLanguage = activeLanguage;
      queueAutomaticTranslation(source, requestedLanguage, (automaticValue) => {
        if (!element.isConnected || activeLanguage !== requestedLanguage ||
            sources.get(attribute) !== source || element.getAttribute(attribute) !== translated) return;
        automatic.set(attribute, {
          source,
          value: automaticValue,
          language: requestedLanguage,
        });
        applied.set(attribute, automaticValue);
        element.setAttribute(attribute, automaticValue);
      });
    } else {
      automatic.delete(attribute);
    }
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

export function auditSiteTranslations() {
  if (typeof document === "undefined" || !document.body) {
    return { language: activeLanguage, scannedTextNodes: 0, untranslated: [], untranslatedAttributes: [], skippedUserContent: 0 };
  }
  const untranslated = [];
  const untranslatedAttributes = [];
  let scannedTextNodes = 0;
  let skippedUserContent = 0;
  const seenText = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (isUserContent(node)) {
      skippedUserContent += 1;
      continue;
    }
    const current = String(node.nodeValue || "");
    const value = current.trim();
    if (!value || !canAutoTranslate(value)) continue;
    scannedTextNodes += 1;
    const source = textSources.get(node) || value;
    const automatic = autoAppliedTexts.get(node);
    const isAutoTranslated = automatic?.language === activeLanguage && current === automatic.value;
    if (activeLanguage !== "en" && translate(source, activeLanguage) === source && !isAutoTranslated) {
      if (!seenText.has(source)) {
        seenText.add(source);
        untranslated.push(source);
      }
    }
  }

  const attributes = ["aria-label", "placeholder", "title", "value", "content"];
  document.querySelectorAll("body *").forEach((element) => {
    if (element.closest(".gicomm-preferences") || element.closest(
      "[data-i18n-skip],.policy-text,.product-detail-description,.market-campaign-slide,.message-body,.message-bubble,[data-user-content]"
    )) return;
    for (const attribute of attributes) {
      if (!element.hasAttribute(attribute)) continue;
      const source = attributeSources.get(element)?.get(attribute) || element.getAttribute(attribute) || "";
      if (!canAutoTranslate(source) || activeLanguage === "en" || translate(source, activeLanguage) !== source) continue;
      const automatic = autoAppliedAttributes.get(element)?.get(attribute);
      if (automatic?.language === activeLanguage && element.getAttribute(attribute) === automatic.value) continue;
      untranslatedAttributes.push({ tag: element.tagName.toLowerCase(), attribute, text: source });
    }
  });

  const coverage = getTranslationCoverage()[activeLanguage] || null;
  return {
    language: activeLanguage,
    scannedTextNodes,
    untranslated,
    untranslatedCount: untranslated.length,
    untranslatedAttributes,
    untranslatedAttributeCount: untranslatedAttributes.length,
    skippedUserContent,
    curatedDictionary: coverage,
    automaticTranslatorAvailable: Boolean(globalThis.Translator && typeof globalThis.Translator.create === "function"),
    detectedLanguageAvailable: Boolean(globalThis.LanguageDetector && typeof globalThis.LanguageDetector.create === "function"),
    pendingAutomaticTranslations: pendingAutomaticTranslations.size,
  };
}

function setTheme(theme, { persist = true } = {}) {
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
  if (!persist) return;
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
  const translationStatus = document.createElement("small");
  translationStatus.id = "gicommTranslationStatus";
  translationStatus.className = "gicomm-translation-status";
  translationStatus.setAttribute("role", "status");
  translationStatus.setAttribute("aria-live", "polite");
  translationStatus.dataset.i18nSkip = "true";
  translationStatus.hidden = true;
  panel.append(translationStatus);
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

  const setLanguage = (language, { prepareTranslation = false } = {}) => {
    activeLanguage = language;
    document.documentElement.lang = languageLocale(language);
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    selector.value = language;
    selector.setAttribute("aria-label", translate("Language", language));
    selector.closest(".gicomm-preferences")?.setAttribute("aria-label", translate("Display preferences", language));
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // The selected language remains active for this page when storage is unavailable.
    }
    localizeTree(document.head);
    localizeTree();
    setTheme(document.body.classList.contains("dark") ? "dark" : "light");
    window.dispatchEvent(new CustomEvent("gicomm:languagechange", { detail: { language } }));
    if (prepareTranslation) void prepareAutomaticTranslator(language);
  };
  languageSetter = setLanguage;

  selector.addEventListener("change", () => {
    setLanguage(selector.value, { prepareTranslation: true });
  });
  selector.addEventListener("pointerdown", () => {
    if (activeLanguage !== "en") void prepareAutomaticTranslator(activeLanguage);
  }, { passive: true });
  selector.addEventListener("keydown", (event) => {
    if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key) && activeLanguage !== "en") {
      void prepareAutomaticTranslator(activeLanguage);
    }
  });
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

  // A restored locale still gets automatic translation after the first real
  // user interaction, without attempting a model download during page load.
  let automaticTranslationStarted = false;
  const prepareFromUserGesture = () => {
    if (automaticTranslationStarted || activeLanguage === "en") return;
    automaticTranslationStarted = true;
    void prepareAutomaticTranslator(activeLanguage);
  };
  document.addEventListener("pointerdown", prepareFromUserGesture, { once: true, capture: true });
  document.addEventListener("keydown", prepareFromUserGesture, { once: true, capture: true });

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
    attributeFilter: ["aria-label", "placeholder", "title", "value", "content"],
  });

  // Keep open Gicomm tabs aligned when the user changes display preferences elsewhere.
  window.addEventListener("storage", (event) => {
    if (event.key === LANGUAGE_KEY) {
      const next = SUPPORTED_LANGUAGES.some((item) => item.code === event.newValue)
        ? event.newValue
        : "en";
      if (next !== activeLanguage) setLanguage(next);
    }
    if (event.key === "gicomm-theme") {
      setTheme(event.newValue === "dark" ? "dark" : "light", { persist: false });
    }
  });

  window.GicommI18n = {
    languages: SUPPORTED_LANGUAGES.map(({ code, label, locale }) => ({ code, label, locale })),
    getLanguage: getCurrentLanguage,
    setLanguage: setSiteLanguage,
    translate,
    coverage: getTranslationCoverage,
    audit: auditSiteTranslations,
  };
}
