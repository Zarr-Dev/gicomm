const LANGUAGES = [
  { code: "id", label: "Bahasa Indonesia", locale: "id-ID" },
  { code: "en", label: "English", locale: "en-US" },
  { code: "zh-CN", label: "简体中文", locale: "zh-CN" },
  { code: "ja", label: "日本語", locale: "ja-JP" },
  { code: "ko", label: "한국어", locale: "ko-KR" },
  { code: "es", label: "Español", locale: "es-ES" },
  { code: "fr", label: "Français", locale: "fr-FR" },
  { code: "de", label: "Deutsch", locale: "de-DE" },
  { code: "pt-BR", label: "Português (Brasil)", locale: "pt-BR" },
  { code: "ar", label: "العربية", locale: "ar" },
];

const LANGUAGE_CODES = LANGUAGES.map((item) => item.code);
const LANGUAGE_BY_CODE = new Map(LANGUAGES.map((item) => [item.code, item]));
const STORAGE_KEY = "gicomm.language";
const TRANSLATION_ROWS = [
  ["Language", "Bahasa", "Language", "语言", "言語", "언어", "Idioma", "Langue", "Sprache", "Idioma", "اللغة"],
  ["Choose site language", "Pilih bahasa situs", "Choose site language", "选择网站语言", "サイトの言語を選択", "사이트 언어 선택", "Elige el idioma del sitio", "Choisir la langue du site", "Website-Sprache auswählen", "Escolha o idioma do site", "اختر لغة الموقع"],
  ["Lewati ke konten utama", "Lewati ke konten utama", "Skip to main content", "跳转到主要内容", "メインコンテンツへ移動", "주요 콘텐츠로 건너뛰기", "Saltar al contenido principal", "Passer au contenu principal", "Zum Hauptinhalt springen", "Ir para o conteúdo principal", "انتقل إلى المحتوى الرئيسي"],
  ["Temukan karya digital.", "Temukan karya digital.", "Discover digital creations.", "探索数字作品。", "デジタル作品を見つけよう。", "디지털 창작물을 만나보세요.", "Descubre creaciones digitales.", "Découvrez des créations numériques.", "Entdecke digitale Werke.", "Descubra criações digitais.", "اكتشف الأعمال الرقمية."],
  ["Dukung kreator independen.", "Dukung kreator independen.", "Support independent creators.", "支持独立创作者。", "インディークリエイターを応援しよう。", "독립 창작자를 응원하세요.", "Apoya a creadores independientes.", "Soutenez les créateurs indépendants.", "Unterstütze unabhängige Kreative.", "Apoie criadores independentes.", "ادعم المبدعين المستقلين."],
  ["Selamat datang di Gicomm.", "Selamat datang di Gicomm.", "Welcome to Gicomm.", "欢迎来到 Gicomm。", "Gicommへようこそ。", "Gicomm에 오신 것을 환영합니다.", "Te damos la bienvenida a Gicomm.", "Bienvenue sur Gicomm.", "Willkommen bei Gicomm.", "Boas-vindas à Gicomm.", "مرحبًا بك في Gicomm."],
  ["Cari produk digital", "Cari produk digital", "Search digital products", "搜索数字产品", "デジタル商品を検索", "디지털 제품 검색", "Buscar productos digitales", "Rechercher des produits numériques", "Digitale Produkte suchen", "Buscar produtos digitais", "ابحث عن منتجات رقمية"],
  ["Cari aplikasi, e-book, game, film...", "Cari aplikasi, e-book, game, film...", "Search apps, e-books, games, films...", "搜索应用、电子书、游戏、电影……", "アプリ、電子書籍、ゲーム、映画を検索…", "앱, 전자책, 게임, 영화 검색...", "Buscar aplicaciones, libros, juegos y películas...", "Rechercher des applications, livres, jeux, films…", "Apps, E-Books, Spiele und Filme suchen …", "Pesquise apps, e-books, jogos e filmes...", "ابحث عن التطبيقات والكتب الإلكترونية والألعاب والأفلام..."],
  ["Hapus kata kunci", "Hapus kata kunci", "Clear search term", "清除搜索词", "検索語をクリア", "검색어 지우기", "Borrar término de búsqueda", "Effacer le terme recherché", "Suchbegriff löschen", "Limpar termo de pesquisa", "مسح عبارة البحث"],
  ["Cari", "Cari", "Search", "搜索", "検索", "검색", "Buscar", "Rechercher", "Suchen", "Buscar", "بحث"],
  ["Etalase", "Etalase", "Marketplace", "商城", "マーケットプレイス", "마켓플레이스", "Catálogo", "Catalogue", "Marktplatz", "Vitrine", "السوق"],
  ["Wishlist", "Wishlist", "Wishlist", "愿望清单", "お気に入りリスト", "위시리스트", "Lista de deseos", "Liste de souhaits", "Wunschliste", "Lista de desejos", "قائمة الأمنيات"],
  ["Pesan", "Pesan", "Messages", "消息", "メッセージ", "메시지", "Mensajes", "Messages", "Nachrichten", "Mensagens", "الرسائل"],
  ["Notifikasi", "Notifikasi", "Notifications", "通知", "通知", "알림", "Notificaciones", "Notifications", "Benachrichtigungen", "Notificações", "الإشعارات"],
  ["Ganti tema", "Ganti tema", "Change theme", "切换主题", "テーマを変更", "테마 변경", "Cambiar tema", "Changer de thème", "Design ändern", "Alterar tema", "تغيير السمة"],
  ["Masuk / Daftar", "Masuk / Daftar", "Sign in / Sign up", "登录 / 注册", "ログイン / 登録", "로그인 / 가입", "Iniciar sesión / Registrarse", "Connexion / Inscription", "Anmelden / Registrieren", "Entrar / Cadastrar", "تسجيل الدخول / إنشاء حساب"],
  ["Masuk", "Masuk", "Sign in", "登录", "ログイン", "로그인", "Iniciar sesión", "Se connecter", "Anmelden", "Entrar", "تسجيل الدخول"],
  ["Daftar", "Daftar", "Sign up", "注册", "登録", "가입", "Registrarse", "S’inscrire", "Registrieren", "Cadastrar", "إنشاء حساب"],
  ["Akun", "Akun", "Account", "账户", "アカウント", "계정", "Cuenta", "Compte", "Konto", "Conta", "الحساب"],
  ["Member", "Member", "Member", "会员", "メンバー", "회원", "Miembro", "Membre", "Mitglied", "Membro", "عضو"],
  ["Akun Gicomm", "Akun Gicomm", "Gicomm account", "Gicomm 账户", "Gicommアカウント", "Gicomm 계정", "Cuenta de Gicomm", "Compte Gicomm", "Gicomm-Konto", "Conta Gicomm", "حساب Gicomm"],
  ["Ruang akun", "Ruang akun", "Account dashboard", "账户中心", "アカウントダッシュボード", "계정 대시보드", "Panel de cuenta", "Espace du compte", "Kontobereich", "Painel da conta", "لوحة الحساب"],
  ["Wishlist saya", "Wishlist saya", "My wishlist", "我的愿望清单", "マイお気に入り", "내 위시리스트", "Mi lista de deseos", "Ma liste de souhaits", "Meine Wunschliste", "Minha lista de desejos", "قائمة أمنياتي"],
  ["Seller Studio", "Seller Studio", "Seller Studio", "卖家工作室", "セラースタジオ", "셀러 스튜디오", "Estudio del vendedor", "Espace vendeur", "Verkäuferstudio", "Painel do vendedor", "استوديو البائع"],
  ["Administrator", "Administrator", "Administrator", "管理员", "管理者", "관리자", "Administrador", "Administrateur", "Administrator", "Administrador", "المسؤول"],
  ["Keluar", "Keluar", "Sign out", "退出", "ログアウト", "로그아웃", "Cerrar sesión", "Se déconnecter", "Abmelden", "Sair", "تسجيل الخروج"],
  ["Tutup", "Tutup", "Close", "关闭", "閉じる", "닫기", "Cerrar", "Fermer", "Schließen", "Fechar", "إغلاق"],
  ["Banner informasi dan promosi Gicomm", "Banner informasi dan promosi Gicomm", "Gicomm information and promotion banners", "Gicomm 信息与推广横幅", "Gicommのお知らせ・プロモーションバナー", "Gicomm 정보 및 프로모션 배너", "Banners informativos y promocionales de Gicomm", "Bannières d’information et de promotion Gicomm", "Gicomm-Informations- und Werbebanner", "Banners informativos e promocionais da Gicomm", "لافتات معلومات وعروض Gicomm"],
  ["Banner umum dan komersial", "Banner umum dan komersial", "General and commercial banners", "普通与商业横幅", "一般・商用バナー", "일반 및 상업 배너", "Banners generales y comerciales", "Bannières générales et commerciales", "Allgemeine und kommerzielle Banner", "Banners gerais e comerciais", "لافتات عامة وتجارية"],
  ["Pilih banner", "Pilih banner", "Choose a banner", "选择横幅", "バナーを選択", "배너 선택", "Elegir banner", "Choisir une bannière", "Banner auswählen", "Escolher banner", "اختر لافتة"],
  ["Banner sebelumnya", "Banner sebelumnya", "Previous banner", "上一张横幅", "前のバナー", "이전 배너", "Banner anterior", "Bannière précédente", "Vorheriges Banner", "Banner anterior", "اللافتة السابقة"],
  ["Banner berikutnya", "Banner berikutnya", "Next banner", "下一张横幅", "次のバナー", "다음 배너", "Banner siguiente", "Bannière suivante", "Nächstes Banner", "Próximo banner", "اللافتة التالية"],
  ["Keunggulan Gicomm", "Keunggulan Gicomm", "Why Gicomm", "Gicomm 的优势", "Gicommの特長", "Gicomm의 장점", "Ventajas de Gicomm", "Les atouts de Gicomm", "Vorteile von Gicomm", "Vantagens da Gicomm", "مزايا Gicomm"],
  ["Serba digital", "Serba digital", "All digital", "全面数字化", "すべてデジタル", "모두 디지털", "Todo digital", "Tout numérique", "Alles digital", "Tudo digital", "كل شيء رقمي"],
  ["Karya tanpa batas fisik", "Karya tanpa batas fisik", "Creations without physical limits", "不受实体限制的作品", "物理的な制約のない作品", "물리적 제약 없는 창작물", "Creaciones sin límites físicos", "Des créations sans limites physiques", "Kreative Werke ohne physische Grenzen", "Criações sem limites físicos", "أعمال بلا حدود مادية"],
  ["Dari kreator", "Dari kreator", "From creators", "来自创作者", "クリエイターから", "창작자가 직접", "De creadores", "Par les créateurs", "Von Kreativen", "Dos criadores", "من المبدعين"],
  ["Temukan ide dan pembuatnya", "Temukan ide dan pembuatnya", "Discover ideas and their creators", "发现创意及其创作者", "アイデアと生み出した人を見つけよう", "아이디어와 창작자를 만나보세요", "Descubre ideas y a sus creadores", "Découvrez des idées et leurs créateurs", "Entdecke Ideen und ihre Urheber", "Descubra ideias e seus criadores", "اكتشف الأفكار ومبدعيها"],
  ["Wishlist pribadi", "Wishlist pribadi", "Personal wishlist", "个人愿望清单", "自分だけのお気に入り", "나만의 위시리스트", "Lista de deseos personal", "Liste de souhaits personnelle", "Persönliche Wunschliste", "Lista de desejos pessoal", "قائمة أمنيات شخصية"],
  ["Simpan karya yang menarik", "Simpan karya yang menarik", "Save creations you like", "收藏感兴趣的作品", "気になる作品を保存", "마음에 드는 작품 저장", "Guarda las creaciones que te interesan", "Enregistrez les créations qui vous intéressent", "Speichere interessante Werke", "Salve criações interessantes", "احفظ الأعمال التي تهمك"],
  ["Kurasi bertahap", "Kurasi bertahap", "Careful review", "分阶段审核", "段階的な審査", "단계별 검토", "Revisión por etapas", "Sélection progressive", "Sorgfältige Prüfung", "Curadoria por etapas", "مراجعة مرحلية"],
  ["Listing ditinjau sebelum terbit", "Listing ditinjau sebelum terbit", "Listings are reviewed before publication", "商品信息经审核后发布", "掲載前に出品内容を審査", "게시 전에 등록 내용을 검토합니다", "Los anuncios se revisan antes de publicarse", "Les annonces sont vérifiées avant publication", "Angebote werden vor der Veröffentlichung geprüft", "Os anúncios são analisados antes da publicação", "تتم مراجعة القوائم قبل النشر"],
  ["TEMUKAN SESUATU", "TEMUKAN SESUATU", "DISCOVER SOMETHING", "发现新内容", "新しい発見", "새로운 발견", "DESCUBRE ALGO", "FAITES UNE DÉCOUVERTE", "ENTDECKE ETWAS", "DESCUBRA ALGO", "اكتشف شيئًا جديدًا"],
  ["Jelajahi kategori", "Jelajahi kategori", "Explore categories", "浏览分类", "カテゴリーを探す", "카테고리 둘러보기", "Explorar categorías", "Explorer les catégories", "Kategorien entdecken", "Explorar categorias", "استكشف الفئات"],
  ["Temukan karya sesuai kebutuhan dan minatmu.", "Temukan karya sesuai kebutuhan dan minatmu.", "Find creations that match your needs and interests.", "寻找符合你需求与兴趣的作品。", "ニーズや興味に合う作品を見つけましょう。", "필요와 관심사에 맞는 창작물을 찾아보세요.", "Encuentra creaciones que se ajusten a tus necesidades e intereses.", "Trouvez des créations adaptées à vos besoins et à vos centres d’intérêt.", "Finde Werke, die zu deinen Bedürfnissen und Interessen passen.", "Encontre criações que combinam com suas necessidades e interesses.", "اعثر على أعمال تناسب احتياجاتك واهتماماتك."],
  ["Lihat seluruh etalase", "Lihat seluruh etalase", "View the full marketplace", "查看全部商品", "マーケットプレイス全体を見る", "마켓플레이스 전체 보기", "Ver todo el catálogo", "Voir tout le catalogue", "Gesamten Marktplatz ansehen", "Ver toda a vitrine", "عرض السوق بالكامل"],
  ["Pilih kategori", "Pilih kategori", "Choose a category", "选择类别", "カテゴリーを選択", "카테고리 선택", "Elige una categoría", "Choisir une catégorie", "Kategorie auswählen", "Escolha uma categoria", "اختر فئة"],
  ["Semua karya", "Semua karya", "All creations", "全部作品", "すべての作品", "모든 작품", "Todas las creaciones", "Toutes les créations", "Alle Werke", "Todas as criações", "كل الأعمال"],
  ["Jelajahi seluruh etalase", "Jelajahi seluruh etalase", "Browse the entire marketplace", "浏览整个商品区", "すべての作品を閲覧", "마켓플레이스 전체 둘러보기", "Explora todo el catálogo", "Parcourez tout le catalogue", "Den gesamten Marktplatz durchsuchen", "Explore toda a vitrine", "تصفح السوق بالكامل"],
  ["Applications", "Aplikasi", "Applications", "应用程序", "アプリケーション", "애플리케이션", "Aplicaciones", "Applications", "Anwendungen", "Aplicativos", "التطبيقات"],
  ["Aplikasi dan perangkat lunak", "Aplikasi dan perangkat lunak", "Apps and software", "应用与软件", "アプリとソフトウェア", "앱 및 소프트웨어", "Aplicaciones y software", "Applications et logiciels", "Apps und Software", "Aplicativos e software", "التطبيقات والبرامج"],
  ["E-books", "Buku digital", "E-books", "电子书", "電子書籍", "전자책", "Libros electrónicos", "Livres numériques", "E-Books", "E-books", "الكتب الإلكترونية"],
  ["Buku dan panduan digital", "Buku dan panduan digital", "Digital books and guides", "数字书籍与指南", "デジタル書籍とガイド", "디지털 도서 및 가이드", "Libros y guías digitales", "Digitale Bücher und Leitfäden", "Digitale Bücher und Anleitungen", "Livros e guias digitais", "كتب وأدلة رقمية"],
  ["Games", "Permainan", "Games", "游戏", "ゲーム", "게임", "Juegos", "Jeux", "Spiele", "Jogos", "الألعاب"],
  ["Game dan konten interaktif", "Game dan konten interaktif", "Games and interactive content", "游戏与互动内容", "ゲームとインタラクティブコンテンツ", "게임 및 인터랙티브 콘텐츠", "Juegos y contenido interactivo", "Jeux et contenus interactifs", "Spiele und interaktive Inhalte", "Jogos e conteúdo interativo", "ألعاب ومحتوى تفاعلي"],
  ["Films & Media", "Film & Media", "Films & Media", "影视与媒体", "映画・メディア", "영화 및 미디어", "Cine y medios", "Films et médias", "Filme und Medien", "Filmes e mídia", "الأفلام والوسائط"],
  ["Film dan media digital", "Film dan media digital", "Films and digital media", "电影与数字媒体", "映画とデジタルメディア", "영화 및 디지털 미디어", "Películas y medios digitales", "Films et médias numériques", "Filme und digitale Medien", "Filmes e mídia digital", "أفلام ووسائط رقمية"],
  ["ETALASE GICOMM", "ETALASE GICOMM", "GICOMM MARKETPLACE", "GICOMM 商城", "GICOMM マーケットプレイス", "GICOMM 마켓플레이스", "CATÁLOGO GICOMM", "CATALOGUE GICOMM", "GICOMM-MARKTPLATZ", "VITRINE GICOMM", "سوق GICOMM"],
  ["Produk digital unggulan", "Produk digital unggulan", "Featured digital products", "精选数字产品", "おすすめのデジタル商品", "추천 디지털 제품", "Productos digitales destacados", "Produits numériques à la une", "Ausgewählte digitale Produkte", "Produtos digitais em destaque", "منتجات رقمية مميزة"],
  ["Menyiapkan etalase...", "Menyiapkan etalase...", "Preparing the marketplace...", "正在准备商品区……", "マーケットプレイスを準備中…", "마켓플레이스 준비 중...", "Préparation du catalogue...", "Marktplatz wird vorbereitet …", "Preparando a vitrine...", "جارٍ تجهيز السوق..."],
  ["Urutkan", "Urutkan", "Sort by", "排序", "並べ替え", "정렬", "Ordenar por", "Trier par", "Sortieren nach", "Ordenar por", "ترتيب حسب"],
  ["Terbaru", "Terbaru", "Newest", "最新", "新着順", "최신순", "Más recientes", "Les plus récents", "Neueste", "Mais recentes", "الأحدث"],
  ["Nama A–Z", "Nama A–Z", "Name A–Z", "名称 A–Z", "名前 A–Z", "이름 A–Z", "Nombre A–Z", "Nom A–Z", "Name A–Z", "Nome A–Z", "الاسم A–Z"],
  ["Harga terendah", "Harga terendah", "Lowest price", "价格最低", "価格が低い順", "낮은 가격순", "Precio más bajo", "Prix le plus bas", "Niedrigster Preis", "Menor preço", "السعر الأقل"],
  ["Harga tertinggi", "Harga tertinggi", "Highest price", "价格最高", "価格が高い順", "높은 가격순", "Precio más alto", "Prix le plus élevé", "Höchster Preis", "Maior preço", "السعر الأعلى"],
  ["Tampilan katalog", "Tampilan katalog", "Catalog view", "商品目录视图", "カタログ表示", "카탈로그 보기", "Vista del catálogo", "Affichage du catalogue", "Katalogansicht", "Visualização do catálogo", "عرض الكتالوج"],
  ["Tampilan grid", "Tampilan grid", "Grid view", "网格视图", "グリッド表示", "그리드 보기", "Vista de cuadrícula", "Vue en grille", "Rasteransicht", "Visualização em grade", "عرض شبكي"],
  ["Tampilan daftar", "Tampilan daftar", "List view", "列表视图", "リスト表示", "목록 보기", "Vista de lista", "Vue en liste", "Listenansicht", "Visualização em lista", "عرض القائمة"],
  ["Etalase sedang menghubungkan layanan katalog.", "Etalase sedang menghubungkan layanan katalog.", "The marketplace is connecting to the catalog service.", "商品区正在连接目录服务。", "マーケットプレイスがカタログサービスに接続中です。", "마켓플레이스가 카탈로그 서비스에 연결 중입니다.", "El catálogo se está conectando al servicio de productos.", "Le catalogue se connecte au service de produits.", "Der Marktplatz verbindet sich mit dem Katalogdienst.", "A vitrine está se conectando ao serviço de catálogo.", "يتصل السوق بخدمة الكتالوج."],
  ["Area penjelajahan sudah siap, tetapi layanan data belum tersambung pada alamat ini. Coba muat ulang atau kunjungi kembali setelah layanan aktif.", "Area penjelajahan sudah siap, tetapi layanan data belum tersambung pada alamat ini. Coba muat ulang atau kunjungi kembali setelah layanan aktif.", "The browsing area is ready, but the data service is not connected at this address. Reload or return when the service is available.", "浏览区域已准备就绪，但此地址尚未连接数据服务。请重新加载，或在服务启用后再访问。", "閲覧エリアの準備はできていますが、このアドレスではデータサービスに接続されていません。再読み込みするか、サービスの稼働後に再度アクセスしてください。", "탐색 영역은 준비되었지만 이 주소에서는 데이터 서비스에 연결되지 않았습니다. 새로고침하거나 서비스가 활성화된 후 다시 방문하세요.", "La zone de navigation est prête, mais le service de données n’est pas connecté à cette adresse. Rechargez la page ou revenez lorsque le service sera disponible.", "Der Suchbereich ist bereit, aber der Datendienst ist unter dieser Adresse nicht verbunden. Lade die Seite neu oder besuche sie erneut, sobald der Dienst verfügbar ist.", "A área de navegação está pronta, mas o serviço de dados não está conectado neste endereço. Atualize a página ou volte quando o serviço estiver disponível.", "منطقة التصفح جاهزة، لكن خدمة البيانات غير متصلة بهذا العنوان. أعد التحميل أو عُد بعد تفعيل الخدمة."],
  ["Coba lagi", "Coba lagi", "Try again", "重试", "再試行", "다시 시도", "Intentar de nuevo", "Réessayer", "Erneut versuchen", "Tentar novamente", "حاول مجددًا"],
  ["ETALASE BARU", "ETALASE BARU", "NEW MARKETPLACE", "全新商品区", "新しいマーケットプレイス", "새로운 마켓플레이스", "NUEVO CATÁLOGO", "NOUVEAU CATALOGUE", "NEUER MARKTPLATZ", "NOVA VITRINE", "سوق جديد"],
  ["Ruang untuk karya digital berikutnya.", "Ruang untuk karya digital berikutnya.", "A space for the next digital creation.", "为下一件数字作品留出的空间。", "次のデジタル作品のための場所。", "다음 디지털 창작물을 위한 공간입니다.", "Un espace pour la prochaine création numérique.", "Ein Ort für das nächste digitale Werk.", "Um espaço para a próxima criação digital.", "مساحة للعمل الرقمي القادم."],
  ["Belum ada produk yang dipublikasikan. Listing yang lolos proses peninjauan akan tampil di sini.", "Belum ada produk yang dipublikasikan. Listing yang lolos proses peninjauan akan tampil di sini.", "No products have been published yet. Listings that pass review will appear here.", "目前还没有已发布的产品。通过审核的商品将在此显示。", "公開済みの商品はまだありません。審査を通過した出品がここに表示されます。", "아직 게시된 제품이 없습니다. 검토를 통과한 등록 항목이 여기에 표시됩니다.", "Aucun produit n’a encore été publié. Les annonces validées apparaîtront ici.", "Es wurden noch keine Produkte veröffentlicht. Geprüfte Angebote erscheinen hier.", "Nenhum produto foi publicado ainda. Os anúncios aprovados aparecerão aqui.", "لم يتم نشر أي منتجات بعد. ستظهر هنا القوائم التي تجتاز المراجعة."],
  ["Punya karya untuk dibagikan? Mulai di sini", "Punya karya untuk dibagikan? Mulai di sini", "Have something to share? Start here", "有作品想分享？从这里开始", "共有したい作品がありますか？ここから始めましょう", "공유할 작품이 있나요? 여기서 시작하세요", "Vous avez une création à partager ? Commencez ici", "Du hast etwas zu teilen? Beginne hier", "Tem algo para compartilhar? Comece aqui", "لديك عمل ترغب في مشاركته؟ ابدأ من هنا"],
  ["Belum ada karya yang cocok.", "Belum ada karya yang cocok.", "No matching creations found.", "没有找到匹配的作品。", "一致する作品が見つかりません。", "일치하는 작품이 없습니다.", "Aucune création correspondante.", "Keine passenden Werke gefunden.", "Nenhuma criação correspondente foi encontrada.", "لم يتم العثور على أعمال مطابقة."],
  ["Ubah kata kunci atau pilih kategori yang berbeda.", "Ubah kata kunci atau pilih kategori yang berbeda.", "Change your search term or choose a different category.", "更改关键词或选择其他类别。", "検索語を変更するか、別のカテゴリーを選択してください。", "검색어를 바꾸거나 다른 카테고리를 선택하세요.", "Modifiez votre recherche ou choisissez une autre catégorie.", "Ändere den Suchbegriff oder wähle eine andere Kategorie.", "Altere o termo de busca ou escolha outra categoria.", "غيّر عبارة البحث أو اختر فئة أخرى."],
  ["Hapus pencarian dan filter", "Hapus pencarian dan filter", "Clear search and filters", "清除搜索和筛选条件", "検索とフィルターをクリア", "검색 및 필터 지우기", "Effacer la recherche et les filtres", "Suche und Filter zurücksetzen", "Limpar busca e filtros", "مسح البحث وعوامل التصفية"],
  ["DIBUAT UNTUK PENJELAJAH", "DIBUAT UNTUK PENJELAJAH", "MADE FOR EXPLORERS", "为探索者打造", "探す人のために", "탐색하는 사람을 위해", "HECHO PARA EXPLORADORES", "FÜR ENTDECKER GEMACHT", "FEITO PARA QUEM EXPLORA", "صُمم للمستكشفين"],
  ["Temukan karya dengan caramu.", "Temukan karya dengan caramu.", "Discover creations your way.", "用自己的方式发现作品。", "自分らしい方法で作品を見つけよう。", "나만의 방식으로 창작물을 찾아보세요.", "Découvrez des créations à votre façon.", "Entdecke Werke auf deine Weise.", "Descubra criações do seu jeito.", "اكتشف الأعمال بطريقتك."],
  ["Pengalaman sederhana untuk mengenal karya dan kreatornya.", "Pengalaman sederhana untuk mengenal karya dan kreatornya.", "A simple way to discover creations and their makers.", "轻松了解作品及其创作者。", "作品とクリエイターを知るためのシンプルな体験。", "작품과 창작자를 알아가는 간편한 경험.", "Une expérience simple pour découvrir les créations et leurs auteurs.", "Ein einfacher Weg, Werke und ihre Urheber kennenzulernen.", "Uma experiência simples para conhecer criações e seus autores.", "طريقة بسيطة للتعرف على الأعمال ومبدعيها."],
  ["Jelajahi", "Jelajahi", "Explore", "浏览", "探す", "둘러보기", "Explorar", "Entdecken", "Entdecken", "Explorar", "استكشف"],
  ["Gunakan pencarian dan kategori untuk menemukan produk digital yang relevan dengan kebutuhanmu.", "Gunakan pencarian dan kategori untuk menemukan produk digital yang relevan dengan kebutuhanmu.", "Use search and categories to find digital products that fit your needs.", "使用搜索和分类，找到符合你需求的数字产品。", "検索とカテゴリーを使って、ニーズに合ったデジタル商品を見つけましょう。", "검색과 카테고리를 사용해 필요에 맞는 디지털 제품을 찾아보세요.", "Utilisez la recherche et les catégories pour trouver des produits numériques adaptés à vos besoins.", "Nutze Suche und Kategorien, um passende digitale Produkte zu finden.", "Use a busca e as categorias para encontrar produtos digitais relevantes para você.", "استخدم البحث والفئات للعثور على منتجات رقمية تناسب احتياجاتك."],
  ["Kenali karyanya", "Kenali karyanya", "Get to know the creation", "了解作品", "作品を知る", "작품 알아보기", "Découvrez l’œuvre", "Lerne das Werk kennen", "Conheça a criação", "تعرّف على العمل"],
  ["Baca detail produk, lihat jenis karya, dan kenali kreator yang membuatnya.", "Baca detail produk, lihat jenis karya, dan kenali kreator yang membuatnya.", "Read product details, explore the format, and meet the creator behind it.", "查看产品详情、作品类型，并了解创作者。", "商品詳細や作品の種類を確認し、制作者について知りましょう。", "제품 세부 정보를 읽고 작품 유형과 제작자를 알아보세요.", "Consultez les détails du produit, son format et son créateur.", "Lies die Produktdetails, sieh dir das Format an und lerne den Ersteller kennen.", "Leia os detalhes, veja o formato e conheça quem criou o produto.", "اقرأ تفاصيل المنتج وتعرّف على نوع العمل ومبدعه."],
  ["Simpan pilihan", "Simpan pilihan", "Save your picks", "收藏心仪作品", "お気に入りを保存", "선택한 작품 저장", "Enregistrez vos choix", "Speichere deine Favoriten", "Salve suas escolhas", "احفظ اختياراتك"],
  ["Masuk ke akun untuk menyimpan produk menarik di wishlist pribadimu.", "Masuk ke akun untuk menyimpan produk menarik di wishlist pribadimu.", "Sign in to save interesting products to your personal wishlist.", "登录后即可将感兴趣的产品保存到个人愿望清单。", "ログインすると、気になる商品をお気に入りに保存できます。", "로그인하면 관심 있는 제품을 개인 위시리스트에 저장할 수 있습니다.", "Connectez-vous pour enregistrer les produits qui vous intéressent dans votre liste de souhaits.", "Melde dich an, um interessante Produkte auf deiner Wunschliste zu speichern.", "Entre na sua conta para salvar produtos interessantes na sua lista de desejos.", "سجّل الدخول لحفظ المنتجات التي تهمك في قائمة أمنياتك."],
  ["UNTUK KREATOR", "UNTUK KREATOR", "FOR CREATORS", "面向创作者", "クリエイター向け", "창작자를 위한 공간", "PARA CREADORES", "POUR LES CRÉATEURS", "FÜR KREATIVE", "PARA CRIADORES", "للمبدعين"],
  ["Punya karya digital untuk dibagikan?", "Punya karya digital untuk dibagikan?", "Have a digital creation to share?", "有数字作品想分享吗？", "共有したいデジタル作品がありますか？", "공유할 디지털 창작물이 있나요?", "Vous avez une création numérique à partager ?", "Hast du ein digitales Werk zum Teilen?", "Tem uma criação digital para compartilhar?", "هل لديك عمل رقمي ترغب في مشاركته؟"],
  ["Bangun etalase, perkenalkan karya, dan kembangkan audiens bersama komunitas Gicomm.", "Bangun etalase, perkenalkan karya, dan kembangkan audiens bersama komunitas Gicomm.", "Build a storefront, showcase your work, and grow your audience with the Gicomm community.", "建立商品页面、展示作品，并与 Gicomm 社区一起拓展受众。", "ショップを作り、作品を紹介し、Gicommコミュニティと共にファンを増やしましょう。", "스토어를 만들고 작품을 소개하며 Gicomm 커뮤니티와 함께 고객층을 넓히세요.", "Créez votre vitrine, présentez vos créations et développez votre audience avec la communauté Gicomm.", "Erstelle deinen Shop, präsentiere deine Werke und erweitere deine Reichweite mit der Gicomm-Community.", "Monte sua vitrine, apresente suas criações e amplie seu público com a comunidade Gicomm.", "أنشئ متجرك واعرض أعمالك ووسّع جمهورك مع مجتمع Gicomm."],
  ["Kelola listing sendiri", "Kelola listing sendiri", "Manage your own listings", "管理自己的商品", "自分の出品を管理", "직접 등록 항목 관리", "Gérez vos propres annonces", "Verwalte deine eigenen Angebote", "Gerencie seus próprios anúncios", "أدر قوائمك بنفسك"],
  ["Ajukan karya untuk ditinjau", "Ajukan karya untuk ditinjau", "Submit creations for review", "提交作品以供审核", "作品を審査に提出", "작품 검토 요청", "Soumettez vos créations pour examen", "Reiche Werke zur Prüfung ein", "Envie criações para análise", "أرسل أعمالك للمراجعة"],
  ["Bangun identitas kreator", "Bangun identitas kreator", "Build your creator identity", "建立创作者身份", "クリエイターとしての個性を築く", "창작자 정체성 구축", "Développez votre identité de créateur", "Baue deine Creator-Identität auf", "Construa sua identidade de criador", "ابنِ هويتك كمبدع"],
  ["Mulai berjualan", "Mulai berjualan", "Start selling", "开始销售", "販売を始める", "판매 시작", "Commencer à vendre", "Mit dem Verkauf beginnen", "Começar a vender", "ابدأ البيع"],
  ["Registrasi sebagai Seller", "Registrasi sebagai Seller", "Register as a seller", "注册为卖家", "セラーとして登録", "판매자로 가입", "Inscrivez-vous comme vendeur", "Als Verkäufer registrieren", "Cadastre-se como vendedor", "سجّل كبائع"],
  ["INFORMASI GICOMM", "INFORMASI GICOMM", "GICOMM INFORMATION", "GICOMM 信息", "GICOMM 情報", "GICOMM 정보", "INFORMATIONS GICOMM", "GICOMM-INFORMATIONEN", "INFORMAÇÕES GICOMM", "معلومات GICOMM"],
  ["Yang perlu kamu ketahui", "Yang perlu kamu ketahui", "What you should know", "你需要了解的内容", "知っておきたいこと", "알아두면 좋은 정보", "Ce qu’il faut savoir", "Was du wissen solltest", "O que você precisa saber", "ما تحتاج إلى معرفته"],
  ["Produk apa saja yang tersedia di Gicomm?", "Produk apa saja yang tersedia di Gicomm?", "What products are available on Gicomm?", "Gicomm 提供哪些产品？", "Gicommではどのような商品を扱っていますか？", "Gicomm에서는 어떤 제품을 이용할 수 있나요?", "Quels produits sont disponibles sur Gicomm ?", "Welche Produkte gibt es auf Gicomm?", "Quais produtos estão disponíveis na Gicomm?", "ما المنتجات المتاحة على Gicomm؟"],
  ["Gicomm berfokus pada produk digital: aplikasi, e-book, game, serta film dan media digital.", "Gicomm berfokus pada produk digital: aplikasi, e-book, game, serta film dan media digital.", "Gicomm focuses on digital products: apps, e-books, games, films, and digital media.", "Gicomm 专注于数字产品：应用、电子书、游戏、电影及数字媒体。", "Gicommはアプリ、電子書籍、ゲーム、映画、デジタルメディアに特化しています。", "Gicomm은 앱, 전자책, 게임, 영화 및 디지털 미디어에 집중합니다.", "Gicomm se concentre sur les produits numériques : applications, livres électroniques, jeux, films et médias numériques.", "Gicomm konzentriert sich auf digitale Produkte: Apps, E-Books, Spiele, Filme und digitale Medien.", "A Gicomm se concentra em produtos digitais: apps, e-books, jogos, filmes e mídia digital.", "تركّز Gicomm على المنتجات الرقمية: التطبيقات والكتب الإلكترونية والألعاب والأفلام والوسائط الرقمية."],
  ["Bagaimana cara menyimpan produk?", "Bagaimana cara menyimpan produk?", "How do I save a product?", "如何收藏产品？", "商品を保存するには？", "제품을 저장하려면 어떻게 하나요?", "Comment enregistrer un produit ?", "Wie speichere ich ein Produkt?", "Como salvo um produto?", "كيف أحفظ منتجًا؟"],
  ["Masuk atau buat akun, lalu tekan tombol simpan pada produk yang ingin dimasukkan ke wishlist.", "Masuk atau buat akun, lalu tekan tombol simpan pada produk yang ingin dimasukkan ke wishlist.", "Sign in or create an account, then select the save button on the product you want to add to your wishlist.", "登录或创建账户，然后点击产品上的收藏按钮，将其加入愿望清单。", "ログインまたはアカウントを作成し、保存したい商品の保存ボタンを押してください。", "로그인하거나 계정을 만든 다음 위시리스트에 추가할 제품의 저장 버튼을 누르세요.", "Connectez-vous ou créez un compte, puis sélectionnez le bouton d’enregistrement du produit souhaité.", "Melde dich an oder erstelle ein Konto und klicke beim gewünschten Produkt auf Speichern.", "Entre ou crie uma conta e selecione o botão de salvar no produto desejado.", "سجّل الدخول أو أنشئ حسابًا، ثم اضغط زر الحفظ على المنتج الذي تريد إضافته إلى قائمة أمنياتك."],
  ["Bagaimana cara menjadi kreator?", "Bagaimana cara menjadi kreator?", "How do I become a creator?", "如何成为创作者？", "クリエイターになるには？", "창작자가 되려면 어떻게 하나요?", "Comment devenir créateur ?", "Wie werde ich Kreativer?", "Como me torno criador?", "كيف أصبح مبدعًا؟"],
  ["Buka menu Mulai berjualan dan buat akun Seller. Listing yang dikirim akan melalui proses peninjauan sebelum dapat tampil di etalase.", "Buka menu Mulai berjualan dan buat akun Seller. Listing yang dikirim akan melalui proses peninjauan sebelum dapat tampil di etalase.", "Open Start selling and create a seller account. Submitted listings are reviewed before appearing in the marketplace.", "打开“开始销售”并创建卖家账户。提交的商品将在审核通过后显示在商品区。", "「販売を始める」からセラーアカウントを作成してください。出品内容は審査後に掲載されます。", "판매 시작 메뉴에서 판매자 계정을 만드세요. 제출한 등록 항목은 마켓플레이스에 표시되기 전에 검토됩니다.", "Ouvrez « Commencer à vendre » et créez un compte vendeur. Les annonces soumises sont examinées avant leur publication.", "Öffne „Mit dem Verkauf beginnen“ und erstelle ein Verkäuferkonto. Eingereichte Angebote werden vor der Veröffentlichung geprüft.", "Abra Começar a vender e crie uma conta de vendedor. Os anúncios enviados passam por análise antes de aparecer na vitrine.", "افتح خيار ابدأ البيع وأنشئ حساب بائع. تتم مراجعة القوائم المرسلة قبل ظهورها في السوق."],
  ["Apakah pembelian dan unduhan sudah tersedia?", "Apakah pembelian dan unduhan sudah tersedia?", "Are purchases and downloads available yet?", "目前可以购买和下载吗？", "購入とダウンロードは利用できますか？", "구매 및 다운로드 기능을 사용할 수 있나요?", "Les achats et les téléchargements sont-ils disponibles ?", "Sind Käufe und Downloads bereits verfügbar?", "Compras e downloads já estão disponíveis?", "هل الشراء والتنزيل متاحان الآن؟"],
  ["Fitur checkout, pembayaran, dan pengiriman file digital belum diaktifkan pada tahap saat ini.", "Fitur checkout, pembayaran, dan pengiriman file digital belum diaktifkan pada tahap saat ini.", "Checkout, payments, and digital file delivery are not enabled at this stage.", "当前阶段尚未启用结账、付款和数字文件交付功能。", "現段階では、決済・支払い・デジタルファイル配信機能は有効になっていません。", "현재 단계에서는 결제, 지불 및 디지털 파일 전송 기능이 활성화되지 않았습니다.", "Le paiement, le règlement et la livraison de fichiers numériques ne sont pas encore activés.", "Checkout, Zahlungen und die Bereitstellung digitaler Dateien sind derzeit noch nicht aktiviert.", "Checkout, pagamentos e entrega de arquivos digitais ainda não estão habilitados nesta etapa.", "لم يتم تفعيل إتمام الشراء والدفع وتسليم الملفات الرقمية في هذه المرحلة."],
  ["Ruang untuk menemukan karya digital dan mendukung kreator di baliknya.", "Ruang untuk menemukan karya digital dan mendukung kreator di baliknya.", "A place to discover digital creations and support the people behind them.", "发现数字作品并支持创作者的平台。", "デジタル作品を見つけ、その作り手を応援する場所。", "디지털 창작물을 발견하고 제작자를 응원하는 공간입니다.", "Un espace pour découvrir des créations numériques et soutenir leurs auteurs.", "Ein Ort, um digitale Werke zu entdecken und die Menschen dahinter zu unterstützen.", "Um espaço para descobrir criações digitais e apoiar quem as produz.", "مساحة لاكتشاف الأعمال الرقمية ودعم المبدعين وراءها."],
  ["Jelajahi", "Jelajahi", "Explore", "浏览", "探す", "둘러보기", "Explorar", "Explorer", "Entdecken", "Explorar", "استكشف"],
  ["Kategori", "Kategori", "Categories", "类别", "カテゴリー", "카테고리", "Categorías", "Catégories", "Kategorien", "Categorias", "الفئات"],
  ["Semua karya", "Semua karya", "All creations", "全部作品", "すべての作品", "모든 작품", "Todas las creaciones", "Toutes les créations", "Alle Werke", "Todas as criações", "كل الأعمال"],
  ["Cara kerja", "Cara kerja", "How it works", "使用方式", "利用方法", "이용 방법", "Comment ça marche", "So funktioniert es", "Como funciona", "كيف يعمل"],
  ["Untuk kreator", "Untuk kreator", "For creators", "面向创作者", "クリエイター向け", "창작자를 위한 공간", "Para creadores", "Pour les créateurs", "Für Kreative", "Para criadores", "للمبدعين"],
  ["Tentang Seller Studio", "Tentang Seller Studio", "About Seller Studio", "关于卖家工作室", "Seller Studioについて", "Seller Studio 소개", "À propos de Seller Studio", "Über Seller Studio", "Sobre o Seller Studio", "حول استوديو البائع"],
  ["Daftar sebagai kreator", "Daftar sebagai kreator", "Register as a creator", "注册成为创作者", "クリエイターとして登録", "창작자로 가입", "Inscríbete como creador", "Als Kreativer registrieren", "Cadastre-se como criador", "سجّل كمبدع"],
  ["Akun & bantuan", "Akun & bantuan", "Account & help", "账户与帮助", "アカウントとヘルプ", "계정 및 도움말", "Cuenta y ayuda", "Konto und Hilfe", "Conta e ajuda", "الحساب والمساعدة"],
  ["Pertanyaan umum", "Pertanyaan umum", "Frequently asked questions", "常见问题", "よくある質問", "자주 묻는 질문", "Preguntas frecuentes", "Häufig gestellte Fragen", "Perguntas frequentes", "الأسئلة الشائعة"],
  ["Kembali ke atas", "Kembali ke atas", "Back to top", "返回顶部", "ページ上部へ戻る", "맨 위로", "Retour en haut", "Zurück nach oben", "Voltar ao topo", "العودة إلى الأعلى"],
  ["Marketplace karya digital · Dibuat untuk kreator dan penjelajah.", "Marketplace karya digital · Dibuat untuk kreator dan penjelajah.", "Digital creations marketplace · Built for creators and explorers.", "数字作品市场 · 为创作者和探索者打造。", "デジタル作品のマーケットプレイス · クリエイターと探す人のために。", "디지털 창작물 마켓플레이스 · 창작자와 탐색자를 위해.", "Marché de créations numériques · Conçu pour les créateurs et les explorateurs.", "Marktplatz für digitale Werke · Für Kreative und Entdecker.", "Marketplace de criações digitais · Feito para criadores e exploradores.", "سوق للأعمال الرقمية · صُمم للمبدعين والمستكشفين."],
  ["Gicomm — Semua Karya Digital", "Gicomm — Semua Karya Digital", "Gicomm — Digital Creations", "Gicomm — 数字作品", "Gicomm — デジタル作品", "Gicomm — 디지털 창작물", "Gicomm — Créations numériques", "Gicomm — Digitale Werke", "Gicomm — Criações digitais", "Gicomm — الأعمال الرقمية"],
  ["Tentang Gicomm", "Tentang Gicomm", "About Gicomm", "关于 Gicomm", "Gicommについて", "Gicomm 소개", "À propos de Gicomm", "Über Gicomm", "Sobre a Gicomm", "حول Gicomm"],
  ["Temukan karya.", "Temukan karya.", "Discover creations.", "发现作品。", "作品を見つけよう。", "창작물을 만나보세요.", "Découvrez des créations.", "Entdecke Werke.", "Descubra criações.", "اكتشف الأعمال."],
  ["Dukung kreator.", "Dukung kreator.", "Support creators.", "支持创作者。", "クリエイターを応援。", "창작자를 응원하세요.", "Soutenez les créateurs.", "Unterstütze Kreative.", "Apoie criadores.", "ادعم المبدعين."],
  ["Satu tempat untuk menjelajahi aplikasi, e-book, game, film, dan aset digital berkualitas.", "Satu tempat untuk menjelajahi aplikasi, e-book, game, film, dan aset digital berkualitas.", "One place to explore quality apps, e-books, games, films, and digital assets.", "一个探索优质应用、电子书、游戏、电影和数字资源的地方。", "アプリ、電子書籍、ゲーム、映画、良質なデジタル素材を一か所で探せます。", "고품질 앱, 전자책, 게임, 영화 및 디지털 자산을 탐색하는 공간입니다.", "Un seul endroit pour découvrir des applications, livres, jeux, films et ressources numériques de qualité.", "Ein Ort, um hochwertige Apps, E-Books, Spiele, Filme und digitale Assets zu entdecken.", "Um só lugar para explorar apps, e-books, jogos, filmes e ativos digitais de qualidade.", "مكان واحد لاستكشاف التطبيقات والكتب الإلكترونية والألعاب والأفلام والأصول الرقمية عالية الجودة."],
  ["Akses library, wishlist, dan ruang akun Gicomm milikmu.", "Akses library, wishlist, dan ruang akun Gicomm milikmu.", "Access your Gicomm library, wishlist, and account dashboard.", "访问你的 Gicomm 资料库、愿望清单和账户中心。", "Gicommのライブラリ、お気に入り、アカウントページにアクセスできます。", "Gicomm 라이브러리, 위시리스트 및 계정 대시보드에 액세스하세요.", "Accédez à votre bibliothèque Gicomm, à votre liste de souhaits et à votre espace de compte.", "Greife auf deine Gicomm-Bibliothek, Wunschliste und deinen Kontobereich zu.", "Acesse sua biblioteca Gicomm, lista de desejos e painel da conta.", "ادخل إلى مكتبتك وقائمة أمنياتك ولوحة حسابك في Gicomm."],
  ["Masuk", "Masuk", "Sign in", "登录", "ログイン", "로그인", "Iniciar sesión", "Se connecter", "Anmelden", "Entrar", "تسجيل الدخول"],
  ["Nama tampilan", "Nama tampilan", "Display name", "显示名称", "表示名", "표시 이름", "Nombre para mostrar", "Anzeigename", "Nome de exibição", "اسم العرض"],
  ["Nama yang ingin ditampilkan", "Nama yang ingin ditampilkan", "Name to display", "要显示的名称", "表示する名前", "표시할 이름", "Nombre que se mostrará", "Anzuzeigender Name", "Nome que será exibido", "الاسم الذي سيظهر"],
  ["Jenis akun", "Jenis akun", "Account type", "账户类型", "アカウントの種類", "계정 유형", "Tipo de cuenta", "Kontotyp", "Tipo de conta", "نوع الحساب"],
  ["Buyer — menjelajahi dan menyimpan karya", "Buyer — menjelajahi dan menyimpan karya", "Buyer — browse and save creations", "买家 — 浏览并收藏作品", "購入者 — 作品を閲覧・保存", "구매자 — 작품 탐색 및 저장", "Comprador — explorar y guardar creaciones", "Käufer — Werke entdecken und speichern", "Comprador — explorar e salvar criações", "مشتري — تصفح الأعمال وحفظها"],
  ["Seller — memasarkan karya digital", "Seller — memasarkan karya digital", "Seller — market digital creations", "卖家 — 推广数字作品", "販売者 — デジタル作品を販売", "판매자 — 디지털 창작물 판매", "Vendedor — comercializar creaciones digitales", "Verkäufer — digitale Werke anbieten", "Vendedor — comercializar criações digitais", "بائع — تسويق الأعمال الرقمية"],
  ["Email", "Email", "Email", "电子邮件", "メールアドレス", "이메일", "Correo electrónico", "E-Mail", "E-mail", "البريد الإلكتروني"],
  ["Password", "Kata sandi", "Password", "密码", "パスワード", "비밀번호", "Contraseña", "Passwort", "Senha", "كلمة المرور"],
  ["Minimal 12 karakter", "Minimal 12 karakter", "At least 12 characters", "至少 12 个字符", "12文字以上", "12자 이상", "12 caractères minimum", "Mindestens 12 Zeichen", "Pelo menos 12 caracteres", "12 حرفًا على الأقل"],
  ["Gunakan password yang kuat, unik, dan minimal 12 karakter.", "Gunakan kata sandi yang kuat, unik, dan minimal 12 karakter.", "Use a strong, unique password with at least 12 characters.", "请使用至少 12 个字符的强密码，且不要重复使用。", "12文字以上の強力で固有のパスワードを使用してください。", "12자 이상의 강력하고 고유한 비밀번호를 사용하세요.", "Utilisez un mot de passe fort et unique d’au moins 12 caractères.", "Verwende ein starkes, einzigartiges Passwort mit mindestens 12 Zeichen.", "Use uma senha forte e exclusiva com pelo menos 12 caracteres.", "استخدم كلمة مرور قوية وفريدة لا تقل عن 12 حرفًا."],
  ["Konfirmasi password", "Konfirmasi kata sandi", "Confirm password", "确认密码", "パスワードを確認", "비밀번호 확인", "Confirmar contraseña", "Passwort bestätigen", "Confirmar senha", "تأكيد كلمة المرور"],
  ["Konfirmasi kata sandi belum sama.", "Konfirmasi kata sandi belum sama.", "The password confirmation does not match.", "两次输入的密码不一致。", "パスワードの確認が一致しません。", "비밀번호 확인이 일치하지 않습니다.", "La confirmación de la contraseña no coincide.", "Die Passwortbestätigung stimmt nicht überein.", "A confirmação da senha não corresponde.", "تأكيد كلمة المرور غير مطابق."],
  ["Masukkan kembali password", "Masukkan kembali kata sandi", "Enter your password again", "再次输入密码", "パスワードを再入力", "비밀번호 다시 입력", "Vuelve a introducir la contraseña", "Gib dein Passwort erneut ein", "Digite sua senha novamente", "أدخل كلمة المرور مرة أخرى"],
  ["Session tersimpan aman di perangkat ini.", "Sesi tersimpan dengan aman di perangkat ini.", "Your session is stored securely on this device.", "你的会话会安全地保存在此设备上。", "セッションはこのデバイスに安全に保存されます。", "세션은 이 기기에 안전하게 저장됩니다.", "Votre session est stockée en toute sécurité sur cet appareil.", "Deine Sitzung wird sicher auf diesem Gerät gespeichert.", "Sua sessão é armazenada com segurança neste dispositivo.", "يتم حفظ جلستك بأمان على هذا الجهاز."],
  ["Lupa password?", "Lupa kata sandi?", "Forgot password?", "忘记密码？", "パスワードを忘れましたか？", "비밀번호를 잊으셨나요?", "¿Olvidaste tu contraseña?", "Passwort vergessen?", "Esqueceu a senha?", "هل نسيت كلمة المرور؟"],
  ["Lanjutkan dengan Google", "Lanjutkan dengan Google", "Continue with Google", "使用 Google 继续", "Googleで続行", "Google로 계속", "Continuar con Google", "Mit Google fortfahren", "Continuar com o Google", "المتابعة باستخدام Google"],
  ["Memeriksa ketersediaan Google Sign-In…", "Memeriksa ketersediaan Google Sign-In…", "Checking Google Sign-In availability…", "正在检查 Google 登录是否可用……", "Googleサインインの利用状況を確認中…", "Google 로그인 사용 가능 여부 확인 중...", "Vérification de la disponibilité de Google Sign-In…", "Google Sign-In-Verfügbarkeit wird geprüft …", "Verificando a disponibilidade do Google Sign-In…", "جارٍ التحقق من توفر تسجيل الدخول عبر Google..."],
  ["Akun Buyer dan Seller dapat dibuat melalui formulir ini. Akses Admin hanya diberikan oleh pengelola platform dan tidak dapat dipilih saat registrasi.", "Akun Buyer dan Seller dapat dibuat melalui formulir ini. Akses Admin hanya diberikan oleh pengelola platform dan tidak dapat dipilih saat registrasi.", "Buyer and seller accounts can be created here. Admin access is granted only by platform operators and cannot be selected during registration.", "你可以在此创建买家或卖家账户。管理员权限仅由平台管理人员授予，注册时无法选择。", "このフォームでは購入者と販売者のアカウントを作成できます。管理者権限はプラットフォーム運営者のみが付与し、登録時には選択できません。", "이 양식에서는 구매자 및 판매자 계정을 만들 수 있습니다. 관리자 권한은 플랫폼 운영자만 부여하며 가입 시 선택할 수 없습니다.", "Ce formulaire permet de créer un compte acheteur ou vendeur. L’accès administrateur est accordé uniquement par les responsables de la plateforme.", "Hier kannst du Käufer- und Verkäuferkonten erstellen. Adminrechte werden ausschließlich von der Plattformverwaltung vergeben.", "Este formulário permite criar contas de comprador e vendedor. O acesso de administrador é concedido somente pela equipe da plataforma.", "يمكن إنشاء حساب مشتري أو بائع عبر هذا النموذج. تمنح إدارة المنصة صلاحية المسؤول فقط ولا يمكن اختيارها أثناء التسجيل."],
  ["Belum punya akun?", "Belum punya akun?", "Don't have an account?", "还没有账户？", "アカウントをお持ちでないですか？", "계정이 없으신가요?", "Vous n’avez pas de compte ?", "Noch kein Konto?", "Ainda não tem uma conta?", "ليس لديك حساب؟"],
  ["Sudah punya akun?", "Sudah punya akun?", "Already have an account?", "已有账户？", "すでにアカウントをお持ちですか？", "이미 계정이 있으신가요?", "Vous avez déjà un compte ?", "Du hast bereits ein Konto?", "Já tem uma conta?", "هل لديك حساب بالفعل؟"],
  ["Buat akun", "Buat akun", "Create account", "创建账户", "アカウントを作成", "계정 만들기", "Crear cuenta", "Konto erstellen", "Criar conta", "إنشاء حساب"],
  ["Masuk di sini", "Masuk di sini", "Sign in here", "在此登录", "こちらからログイン", "여기에서 로그인", "Inicia sesión aquí", "Hier anmelden", "Entre aqui", "سجّل الدخول هنا"],
  ["Kembali masuk", "Kembali masuk", "Back to sign in", "返回登录", "ログインに戻る", "로그인으로 돌아가기", "Retour à la connexion", "Zurück zur Anmeldung", "Voltar ao login", "العودة إلى تسجيل الدخول"],
  ["Buat akun", "Buat akun", "Create account", "创建账户", "アカウントを作成", "계정 만들기", "Crear cuenta", "Konto erstellen", "Criar conta", "إنشاء حساب"],
  ["Create account", "Buat akun", "Create account", "创建账户", "アカウントを作成", "계정 만들기", "Crear cuenta", "Konto erstellen", "Criar conta", "إنشاء حساب"],
  ["Update password", "Perbarui kata sandi", "Update password", "更新密码", "パスワードを更新", "비밀번호 업데이트", "Actualizar contraseña", "Passwort aktualisieren", "Atualizar senha", "تحديث كلمة المرور"],
  ["Send recovery link", "Kirim tautan pemulihan", "Send recovery link", "发送恢复链接", "再設定リンクを送信", "복구 링크 보내기", "Enviar enlace de recuperación", "Wiederherstellungslink senden", "Enviar link de recuperação", "إرسال رابط الاسترداد"],
  ["Continue", "Lanjutkan", "Continue", "继续", "続行", "계속", "Continuar", "Weiter", "Continuar", "متابعة"],
  ["Please wait…", "Mohon tunggu…", "Please wait…", "请稍候……", "お待ちください…", "잠시 기다려 주세요…", "Veuillez patienter…", "Bitte warten …", "Aguarde…", "يرجى الانتظار..."],
  ["Show", "Tampilkan", "Show", "显示", "表示", "표시", "Mostrar", "Anzeigen", "Mostrar", "إظهار"],
  ["Hide", "Sembunyikan", "Hide", "隐藏", "非表示", "숨기기", "Ocultar", "Ausblenden", "Ocultar", "إخفاء"],
  ["Tampilkan password", "Tampilkan kata sandi", "Show password", "显示密码", "パスワードを表示", "비밀번호 표시", "Mostrar contraseña", "Passwort anzeigen", "Mostrar senha", "إظهار كلمة المرور"],
  ["Sembunyikan password", "Sembunyikan kata sandi", "Hide password", "隐藏密码", "パスワードを隠す", "비밀번호 숨기기", "Ocultar contraseña", "Passwort ausblenden", "Ocultar senha", "إخفاء كلمة المرور"],
  ["Masukkan nama tampilan terlebih dahulu.", "Masukkan nama tampilan terlebih dahulu.", "Enter a display name first.", "请先输入显示名称。", "先に表示名を入力してください。", "먼저 표시 이름을 입력하세요.", "Saisissez d’abord un nom à afficher.", "Gib zuerst einen Anzeigenamen ein.", "Digite primeiro um nome de exibição.", "أدخل اسم العرض أولاً."],
  ["Password harus terdiri dari minimal 12 karakter.", "Kata sandi harus terdiri dari minimal 12 karakter.", "Your password must contain at least 12 characters.", "密码至少需要 12 个字符。", "パスワードは12文字以上である必要があります。", "비밀번호는 12자 이상이어야 합니다.", "Le mot de passe doit contenir au moins 12 caractères.", "Das Passwort muss mindestens 12 Zeichen lang sein.", "A senha deve ter pelo menos 12 caracteres.", "يجب أن تتكون كلمة المرور من 12 حرفًا على الأقل."],
  ["Akun berhasil dibuat. Selamat datang di Gicomm.", "Akun berhasil dibuat. Selamat datang di Gicomm.", "Your account has been created. Welcome to Gicomm.", "账户创建成功。欢迎来到 Gicomm。", "アカウントが作成されました。Gicommへようこそ。", "계정이 생성되었습니다. Gicomm에 오신 것을 환영합니다.", "Votre compte a été créé. Bienvenue sur Gicomm.", "Dein Konto wurde erstellt. Willkommen bei Gicomm.", "Sua conta foi criada. Boas-vindas à Gicomm.", "تم إنشاء حسابك. مرحبًا بك في Gicomm."],
  ["If an account exists for that email, a password recovery link has been sent.", "Jika akun dengan email tersebut tersedia, tautan pemulihan kata sandi telah dikirim.", "If an account exists for that email, a password recovery link has been sent.", "如果该邮箱对应的账户存在，密码恢复链接已发送。", "そのメールアドレスのアカウントが存在する場合、パスワード再設定リンクを送信しました。", "해당 이메일의 계정이 존재하면 비밀번호 복구 링크를 보냈습니다.", "Si un compte existe pour cette adresse e-mail, un lien de récupération a été envoyé.", "Falls ein Konto mit dieser E-Mail-Adresse existiert, wurde ein Link zur Passwortwiederherstellung gesendet.", "Se houver uma conta para esse e-mail, um link de recuperação de senha foi enviado.", "إذا كان هناك حساب لهذا البريد الإلكتروني، فقد تم إرسال رابط استعادة كلمة المرور."],
  ["The passwords do not match.", "Kata sandi tidak cocok.", "The passwords do not match.", "两次密码不一致。", "パスワードが一致しません。", "비밀번호가 일치하지 않습니다.", "Les mots de passe ne correspondent pas.", "Die Passwörter stimmen nicht überein.", "As senhas não correspondem.", "كلمتا المرور غير متطابقتين."],
  ["Use a password with at least 12 characters.", "Gunakan kata sandi minimal 12 karakter.", "Use a password with at least 12 characters.", "请使用至少 12 个字符的密码。", "12文字以上のパスワードを使用してください。", "12자 이상의 비밀번호를 사용하세요.", "Utilisez un mot de passe d’au moins 12 caractères.", "Verwende ein Passwort mit mindestens 12 Zeichen.", "Use uma senha com pelo menos 12 caracteres.", "استخدم كلمة مرور مكونة من 12 حرفًا على الأقل."],
  ["Password updated. You can now sign in with your new password.", "Kata sandi diperbarui. Sekarang kamu dapat masuk dengan kata sandi baru.", "Password updated. You can now sign in with your new password.", "密码已更新。现在可以使用新密码登录。", "パスワードを更新しました。新しいパスワードでログインできます。", "비밀번호가 업데이트되었습니다. 이제 새 비밀번호로 로그인할 수 있습니다.", "Mot de passe mis à jour. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.", "Passwort aktualisiert. Du kannst dich jetzt mit deinem neuen Passwort anmelden.", "Senha atualizada. Agora você pode entrar com sua nova senha.", "تم تحديث كلمة المرور. يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة."],
  ["Authentication failed. Please try again.", "Autentikasi gagal. Silakan coba lagi.", "Authentication failed. Please try again.", "身份验证失败。请重试。", "認証に失敗しました。もう一度お試しください。", "인증에 실패했습니다. 다시 시도하세요.", "Échec de l’authentification. Veuillez réessayer.", "Authentifizierung fehlgeschlagen. Bitte versuche es erneut.", "Falha na autenticação. Tente novamente.", "فشلت المصادقة. يُرجى المحاولة مرة أخرى."],
  ["Gicomm &mdash; Dashboard", "Gicomm — Dasbor", "Gicomm — Dashboard", "Gicomm — 控制台", "Gicomm — ダッシュボード", "Gicomm — 대시보드", "Gicomm — Panel", "Gicomm — Dashboard", "Gicomm — Painel", "Gicomm — لوحة التحكم"],
  ["Marketplace", "Marketplace", "Marketplace", "商城", "マーケットプレイス", "마켓플레이스", "Catálogo", "Marktplatz", "Marketplace", "Vitrine", "السوق"],
  ["YOUR ACCOUNT", "AKUNMU", "YOUR ACCOUNT", "你的账户", "あなたのアカウント", "내 계정", "TU CUENTA", "DEIN KONTO", "SUA CONTA", "حسابك"],
  ["Welcome back.", "Selamat datang kembali.", "Welcome back.", "欢迎回来。", "おかえりなさい。", "다시 오신 것을 환영합니다.", "Bon retour.", "Willkommen zurück.", "Boas-vindas de volta.", "مرحبًا بعودتك."],
  ["Kelola akun, wishlist, dan ruang kreator Gicomm. Checkout dan pembayaran akan hadir pada tahap berikutnya.", "Kelola akun, wishlist, dan ruang kreator Gicomm. Fitur checkout dan pembayaran akan hadir pada tahap berikutnya.", "Manage your account, wishlist, and Gicomm creator space. Checkout and payments will be introduced in a later phase.", "管理你的账户、愿望清单和 Gicomm 创作者空间。结账和付款功能将在后续阶段推出。", "アカウント、お気に入り、Gicommのクリエイタースペースを管理できます。決済機能は今後の段階で追加されます。", "계정, 위시리스트 및 Gicomm 창작자 공간을 관리하세요. 결제 기능은 다음 단계에서 제공될 예정입니다.", "Gérez votre compte, votre liste de souhaits et votre espace créateur Gicomm. Le paiement sera ajouté dans une prochaine phase.", "Verwalte dein Konto, deine Wunschliste und deinen Gicomm-Creator-Bereich. Checkout und Zahlungen folgen in einer späteren Phase.", "Gerencie sua conta, lista de desejos e espaço de criador da Gicomm. O checkout e os pagamentos serão adicionados em uma próxima etapa.", "أدر حسابك وقائمة أمنياتك ومساحة المبدعين في Gicomm. ستتوفر عملية الدفع والمدفوعات في مرحلة لاحقة."],
  ["Explore products", "Jelajahi produk", "Explore products", "浏览产品", "商品を探す", "제품 둘러보기", "Explorar productos", "Produkte entdecken", "Explorar produtos", "استكشف المنتجات"],
  ["Overview", "Ringkasan", "Overview", "概览", "概要", "개요", "Resumen", "Übersicht", "Visão geral", "نظرة عامة"],
  ["My Library", "Perpustakaan saya", "My Library", "我的资料库", "マイライブラリ", "내 라이브러리", "Mi biblioteca", "Meine Bibliothek", "Minha biblioteca", "مكتبتي"],
  ["Saved", "Tersimpan", "Saved", "已收藏", "保存済み", "저장됨", "Guardados", "Gespeichert", "Salvos", "المحفوظات"],
  ["Orders", "Pesanan", "Orders", "订单", "注文", "주문", "Pedidos", "Bestellungen", "Pedidos", "الطلبات"],
  ["Selling", "Penjualan", "Selling", "销售", "販売", "판매", "Ventas", "Verkaufen", "Vendas", "البيع"],
  ["Settings", "Pengaturan", "Settings", "设置", "設定", "설정", "Configuración", "Einstellungen", "Configurações", "الإعدادات"],
  ["Sign out", "Keluar", "Sign out", "退出", "ログアウト", "로그아웃", "Cerrar sesión", "Abmelden", "Sair", "تسجيل الخروج"],
  ["Library", "Perpustakaan", "Library", "资料库", "ライブラリ", "라이브러리", "Biblioteca", "Bibliothek", "Biblioteca", "المكتبة"],
  ["not connected yet", "belum terhubung", "not connected yet", "尚未连接", "未接続", "아직 연결되지 않음", "aún no conectado", "noch nicht verbunden", "ainda não conectado", "غير متصل بعد"],
  ["Saved", "Tersimpan", "Saved", "已收藏", "保存済み", "저장됨", "Guardados", "Gespeichert", "Salvos", "المحفوظات"],
  ["Orders", "Pesanan", "Orders", "订单", "注文", "주문", "Pedidos", "Bestellungen", "Pedidos", "الطلبات"],
  ["Sales", "Penjualan", "Sales", "销售额", "売上", "매출", "Ventas", "Umsätze", "Vendas", "المبيعات"],
  ["Recent activity", "Aktivitas terbaru", "Recent activity", "最近活动", "最近のアクティビティ", "최근 활동", "Actividad reciente", "Letzte Aktivitäten", "Atividade recente", "النشاط الأخير"],
  ["Latest updates from your demo workspace.", "Pembaruan terbaru dari ruang kerja demo-mu.", "Latest updates from your demo workspace.", "演示工作区的最新更新。", "デモワークスペースの最新情報。", "데모 작업 공간의 최신 업데이트입니다.", "Dernières mises à jour de votre espace de démonstration.", "Neueste Aktualisierungen deines Demo-Arbeitsbereichs.", "Atualizações recentes do seu espaço de demonstração.", "أحدث التحديثات من مساحة العمل التجريبية."],
  ["Export", "Ekspor", "Export", "导出", "エクスポート", "내보내기", "Exporter", "Exportieren", "Exportar", "تصدير"],
  ["Identitas Gicomm", "Identitas Gicomm", "Gicomm identity", "Gicomm 身份", "Gicommのアカウント情報", "Gicomm 계정 정보", "Identité Gicomm", "Gicomm-Identität", "Identidade Gicomm", "هوية Gicomm"],
  ["Sesi akun dikelola oleh layanan backend Gicomm.", "Sesi akun dikelola oleh layanan backend Gicomm.", "Account sessions are managed by Gicomm's backend service.", "账户会话由 Gicomm 后端服务管理。", "アカウントセッションはGicommのバックエンドサービスによって管理されます。", "계정 세션은 Gicomm 백엔드 서비스에서 관리합니다.", "Les sessions de compte sont gérées par le service backend de Gicomm.", "Kontositzungen werden vom Backend-Dienst von Gicomm verwaltet.", "As sessões da conta são gerenciadas pelo serviço de backend da Gicomm.", "تتم إدارة جلسات الحساب بواسطة خدمة Gicomm الخلفية."],
  ["Now", "Sekarang", "Now", "现在", "現在", "지금", "Maintenant", "Jetzt", "Agora", "الآن"],
  ["Pending", "Menunggu", "Pending", "待处理", "保留中", "대기 중", "En attente", "Ausstehend", "Pendente", "قيد الانتظار"],
  ["Marketplace digital", "Marketplace digital", "Digital marketplace", "数字商品市场", "デジタルマーケットプレイス", "디지털 마켓플레이스", "Marché numérique", "Digitaler Marktplatz", "Marketplace digital", "السوق الرقمي"],
  ["Jelajahi katalog dan akses ruang kerja sesuai peran akunmu.", "Jelajahi katalog dan akses ruang kerja sesuai peran akunmu.", "Browse the catalog and access the workspace for your account role.", "浏览目录并根据账户角色访问相应工作区。", "カタログを閲覧し、アカウントの役割に応じたワークスペースにアクセスできます。", "카탈로그를 둘러보고 계정 역할에 맞는 작업 공간에 액세스하세요.", "Parcourez le catalogue et accédez à l’espace de travail correspondant à votre rôle.", "Durchsuche den Katalog und öffne den Arbeitsbereich passend zu deiner Kontorolle.", "Explore o catálogo e acesse o espaço de trabalho conforme o perfil da sua conta.", "تصفح الكتالوج وادخل إلى مساحة العمل المناسبة لدور حسابك."],
  ["PROFILE", "PROFIL", "PROFILE", "个人资料", "プロフィール", "프로필", "PERFIL", "PROFIL", "PERFIL", "الملف الشخصي"],
  ["Account", "Akun", "Account", "账户", "アカウント", "계정", "Cuenta", "Konto", "Conta", "الحساب"],
  ["Profile completion pending", "Kelengkapan profil belum tersedia", "Profile completion pending", "资料完善进度待定", "プロフィールの完成状況は未設定です", "프로필 완성도 대기 중", "Complétion du profil en attente", "Profilvervollständigung ausstehend", "Conclusão do perfil pendente", "استكمال الملف الشخصي قيد الانتظار"],
  ["Profile editing coming soon", "Pengeditan profil akan segera hadir", "Profile editing coming soon", "个人资料编辑功能即将推出", "プロフィール編集機能は近日公開", "프로필 편집 기능이 곧 제공됩니다", "Modification du profil bientôt disponible", "Profilbearbeitung folgt in Kürze", "Edição de perfil em breve", "تعديل الملف الشخصي قريبًا"],
  ["NEXT PHASE", "TAHAP BERIKUTNYA", "NEXT PHASE", "下一阶段", "次のフェーズ", "다음 단계", "PROCHAINE PHASE", "NÄCHSTE PHASE", "PRÓXIMA ETAPA", "المرحلة التالية"],
  ["Live marketplace data", "Data marketplace langsung", "Live marketplace data", "实时市场数据", "ライブマーケットプレイスデータ", "실시간 마켓플레이스 데이터", "Données du catalogue en direct", "Aktuelle Marktplatzdaten", "Dados do marketplace ao vivo", "بيانات السوق المباشرة"],
  ["View marketplace", "Lihat marketplace", "View marketplace", "查看商城", "マーケットプレイスを見る", "마켓플레이스 보기", "Voir le catalogue", "Marktplatz ansehen", "Ver marketplace", "عرض السوق"],
  ["Product recommendations will appear here after the live catalog is connected.", "Rekomendasi produk akan tampil di sini setelah katalog langsung terhubung.", "Product recommendations will appear here after the live catalog is connected.", "实时目录连接后，产品推荐将在此显示。", "ライブカタログに接続すると、ここにおすすめ商品が表示されます。", "실시간 카탈로그가 연결되면 여기에 제품 추천이 표시됩니다.", "Les recommandations apparaîtront ici une fois le catalogue connecté.", "Produktempfehlungen erscheinen hier, sobald der Live-Katalog verbunden ist.", "As recomendações aparecerão aqui quando o catálogo ao vivo estiver conectado.", "ستظهر توصيات المنتجات هنا بعد توصيل الكتالوج المباشر."],
  ["Ringkasan akun", "Ringkasan akun", "Account overview", "账户概览", "アカウント概要", "계정 개요", "Resumen de la cuenta", "Kontoübersicht", "Visão geral da conta", "نظرة عامة على الحساب"],
  ["Identitas Gicomm dan aktivitas lokapasar digital.", "Identitas Gicomm dan aktivitas lokapasar digital.", "Gicomm identity and digital marketplace activity.", "Gicomm 身份信息与数字市场活动。", "Gicommのアカウント情報とデジタル市場での活動。", "Gicomm 계정 정보 및 디지털 마켓플레이스 활동.", "Identité Gicomm et activité sur le marché numérique.", "Gicomm-Identität und Aktivitäten auf dem digitalen Marktplatz.", "Identidade Gicomm e atividade no marketplace digital.", "هوية Gicomm ونشاط السوق الرقمي."],
  ["Koleksi produk yang kamu peroleh akan muncul di sini.", "Koleksi produk yang kamu peroleh akan muncul di sini.", "Products you acquire will appear here.", "你获得的产品将显示在这里。", "入手した商品がここに表示されます。", "구매한 제품이 여기에 표시됩니다.", "Les produits que vous obtenez apparaîtront ici.", "Hier erscheinen die Produkte, die du erworben hast.", "Os produtos que você adquirir aparecerão aqui.", "ستظهر هنا المنتجات التي تحصل عليها."],
  ["Wishlist produk digital yang ingin kamu kunjungi lagi.", "Wishlist produk digital yang ingin kamu kunjungi lagi.", "Your wishlist of digital products to revisit.", "保存想再次查看的数字产品。", "また見たいデジタル商品のお気に入りリスト。", "다시 방문하고 싶은 디지털 제품 위시리스트.", "Votre liste de produits numériques à consulter de nouveau.", "Deine Wunschliste mit digitalen Produkten, die du wieder ansehen möchtest.", "Sua lista de produtos digitais para visitar novamente.", "قائمة المنتجات الرقمية التي تريد العودة إليها."],
  ["Sistem checkout dan pembayaran belum diaktifkan.", "Sistem checkout dan pembayaran belum diaktifkan.", "Checkout and payment systems are not enabled yet.", "结账和付款系统尚未启用。", "チェックアウトと決済システムはまだ有効になっていません。", "결제 및 체크아웃 시스템은 아직 활성화되지 않았습니다.", "Les systèmes de paiement ne sont pas encore activés.", "Checkout und Zahlungssysteme sind noch nicht aktiviert.", "Os sistemas de checkout e pagamento ainda não estão habilitados.", "لم يتم تفعيل نظام إتمام الشراء والدفع بعد."],
  ["Kelola listing produk digital dan ajukan untuk moderasi.", "Kelola listing produk digital dan ajukan untuk moderasi.", "Manage digital product listings and submit them for moderation.", "管理数字产品并提交审核。", "デジタル商品の出品を管理し、審査に提出できます。", "디지털 제품 등록을 관리하고 검토를 요청하세요.", "Gérez vos annonces de produits numériques et soumettez-les à la modération.", "Verwalte digitale Produktangebote und reiche sie zur Moderation ein.", "Gerencie anúncios de produtos digitais e envie-os para moderação.", "أدر قوائم المنتجات الرقمية وأرسلها للمراجعة."],
  ["Informasi identitas akun Gicomm.", "Informasi identitas akun Gicomm.", "Gicomm account identity information.", "Gicomm 账户身份信息。", "Gicommアカウントの本人情報。", "Gicomm 계정 신원 정보.", "Informations d’identité du compte Gicomm.", "Identitätsinformationen des Gicomm-Kontos.", "Informações de identidade da conta Gicomm.", "معلومات هوية حساب Gicomm."],
  ["Akun Gicomm aktif", "Akun Gicomm aktif", "Gicomm account is active", "Gicomm 账户已启用", "Gicommアカウントは有効です", "Gicomm 계정이 활성화되었습니다", "Compte Gicomm actif", "Gicomm-Konto ist aktiv", "Conta Gicomm ativa", "حساب Gicomm نشط"],
  ["Jelajahi produk digital, simpan karya favorit, atau kelola listing sesuai peran akunmu.", "Jelajahi produk digital, simpan karya favorit, atau kelola listing sesuai peran akunmu.", "Explore digital products, save favorites, or manage listings based on your account role.", "浏览数字产品、收藏喜爱的作品，或根据账户角色管理商品。", "デジタル商品を閲覧し、お気に入りを保存し、アカウントの役割に応じて出品を管理できます。", "디지털 제품을 둘러보고 즐겨찾기를 저장하거나 계정 역할에 따라 등록 항목을 관리하세요.", "Découvrez des produits numériques, enregistrez vos favoris ou gérez vos annonces selon votre rôle.", "Entdecke digitale Produkte, speichere Favoriten oder verwalte Angebote entsprechend deiner Kontorolle.", "Explore produtos digitais, salve favoritos ou gerencie anúncios conforme o perfil da sua conta.", "تصفح المنتجات الرقمية واحفظ المفضلة أو أدر القوائم حسب دور حسابك."],
  ["Library saya", "Perpustakaan saya", "My library", "我的资料库", "マイライブラリ", "내 라이브러리", "Ma bibliothèque", "Meine Bibliothek", "Minha biblioteca", "مكتبتي"],
  ["Produk tersimpan", "Produk tersimpan", "Saved products", "已收藏产品", "保存した商品", "저장된 제품", "Produits enregistrés", "Gespeicherte Produkte", "Produtos salvos", "المنتجات المحفوظة"],
  ["Pesanan", "Pesanan", "Orders", "订单", "注文", "주문", "Pedidos", "Bestellungen", "Pedidos", "الطلبات"],
  ["Pengaturan akun", "Pengaturan akun", "Account settings", "账户设置", "アカウント設定", "계정 설정", "Configuración de la cuenta", "Kontoeinstellungen", "Configurações da conta", "إعدادات الحساب"],
  ["Wishlist belum dapat dimuat", "Wishlist belum dapat dimuat", "Wishlist could not be loaded", "无法加载愿望清单", "お気に入りを読み込めませんでした", "위시리스트를 불러올 수 없습니다", "Impossible de charger la liste de souhaits", "Wunschliste konnte nicht geladen werden", "Não foi possível carregar a lista de desejos", "تعذر تحميل قائمة الأمنيات"],
  ["Wishlist masih kosong", "Wishlist masih kosong", "Your wishlist is empty", "愿望清单为空", "お気に入りはまだありません", "위시리스트가 비어 있습니다", "Votre liste de souhaits est vide", "Deine Wunschliste ist leer", "Sua lista de desejos está vazia", "قائمة أمنياتك فارغة"],
  ["Simpan produk dari etalase untuk menemukannya kembali di sini.", "Simpan produk dari etalase untuk menemukannya kembali di sini.", "Save products from the marketplace to find them here again.", "从商品区收藏产品，以便在此再次找到。", "マーケットプレイスで商品を保存すると、ここから再び見つけられます。", "마켓플레이스에서 제품을 저장하면 여기에서 다시 찾을 수 있습니다.", "Enregistrez des produits du catalogue pour les retrouver ici.", "Speichere Produkte vom Marktplatz, um sie hier wiederzufinden.", "Salve produtos da vitrine para encontrá-los aqui novamente.", "احفظ المنتجات من السوق لتجدها هنا مرة أخرى."],
  ["Jelajahi produk", "Jelajahi produk", "Explore products", "浏览产品", "商品を探す", "제품 둘러보기", "Explorer les produits", "Produkte entdecken", "Explorar produtos", "استكشف المنتجات"],
  ["Produk belum dapat dimuat", "Produk belum dapat dimuat", "Products could not be loaded", "无法加载产品", "商品を読み込めませんでした", "제품을 불러올 수 없습니다", "Impossible de charger les produits", "Produkte konnten nicht geladen werden", "Não foi possível carregar os produtos", "تعذر تحميل المنتجات"],
  ["Memuat ruang kreator...", "Memuat ruang kreator...", "Loading creator workspace...", "正在加载创作者工作区……", "クリエイタースペースを読み込み中…", "창작자 작업 공간 불러오는 중...", "Chargement de l’espace créateur...", "Creator-Bereich wird geladen …", "Carregando o espaço do criador...", "جارٍ تحميل مساحة المبدعين..."],
  ["Seller Studio belum dapat dimuat", "Seller Studio belum dapat dimuat", "Seller Studio could not be loaded", "无法加载卖家工作室", "Seller Studioを読み込めませんでした", "Seller Studio를 불러올 수 없습니다", "Impossible de charger Seller Studio", "Seller Studio konnte nicht geladen werden", "Não foi possível carregar o Seller Studio", "تعذر تحميل استوديو البائع"],
  ["Seller Studio", "Seller Studio", "Seller Studio", "卖家工作室", "セラースタジオ", "셀러 스튜디오", "Estudio del vendedor", "Verkäuferstudio", "Painel do vendedor", "استوديو البائع"],
  ["Ruang kreator tersedia untuk akun Seller.", "Ruang kreator tersedia untuk akun Seller.", "The creator workspace is available to seller accounts.", "创作者工作区仅对卖家账户开放。", "クリエイタースペースはセラーアカウントで利用できます。", "창작자 작업 공간은 판매자 계정에서 사용할 수 있습니다.", "L’espace créateur est réservé aux comptes vendeurs.", "Der Creator-Bereich steht Verkäuferkonten zur Verfügung.", "O espaço do criador está disponível para contas de vendedor.", "مساحة المبدعين متاحة لحسابات البائعين."],
  ["Mulai sebagai kreator", "Mulai sebagai kreator", "Get started as a creator", "开始成为创作者", "クリエイターとして始める", "창작자로 시작하기", "Commencer en tant que créateur", "Als Kreativer starten", "Comece como criador", "ابدأ كمبدع"],
  ["Akun ini terdaftar sebagai Buyer. Keluar lalu buat akun Seller dengan alamat email berbeda untuk mengelola produk digital.", "Akun ini terdaftar sebagai Buyer. Keluar lalu buat akun Seller dengan alamat email berbeda untuk mengelola produk digital.", "This account is registered as a buyer. Sign out and create a seller account with a different email address to manage digital products.", "此账户注册为买家。请退出并使用其他电子邮件地址创建卖家账户，以管理数字产品。", "このアカウントは購入者として登録されています。ログアウトし、別のメールアドレスでセラーアカウントを作成してください。", "이 계정은 구매자로 등록되어 있습니다. 로그아웃한 후 다른 이메일 주소로 판매자 계정을 만들어 디지털 제품을 관리하세요.", "Ce compte est enregistré comme acheteur. Déconnectez-vous et créez un compte vendeur avec une autre adresse e-mail.", "Dieses Konto ist als Käufer registriert. Melde dich ab und erstelle mit einer anderen E-Mail-Adresse ein Verkäuferkonto.", "Esta conta está registrada como comprador. Saia e crie uma conta de vendedor com outro e-mail.", "هذا الحساب مسجل كمشتري. سجّل الخروج وأنشئ حساب بائع باستخدام بريد إلكتروني مختلف لإدارة المنتجات الرقمية."],
  ["Keluar dan buat akun Seller", "Keluar dan buat akun Seller", "Sign out and create a seller account", "退出并创建卖家账户", "ログアウトしてセラーアカウントを作成", "로그아웃하고 판매자 계정 만들기", "Se déconnecter et créer un compte vendeur", "Abmelden und Verkäuferkonto erstellen", "Sair e criar uma conta de vendedor", "تسجيل الخروج وإنشاء حساب بائع"],
  ["Nama produk", "Nama produk", "Product name", "产品名称", "商品名", "제품 이름", "Nom du produit", "Produktname", "Nome do produto", "اسم المنتج"],
  ["Contoh: Template desain digital", "Contoh: Template desain digital", "Example: Digital design template", "例如：数字设计模板", "例：デジタルデザインテンプレート", "예: 디지털 디자인 템플릿", "Exemple : modèle de design numérique", "Beispiel: Digitale Designvorlage", "Exemplo: modelo de design digital", "مثال: قالب تصميم رقمي"],
  ["Deskripsi", "Deskripsi", "Description", "描述", "説明", "설명", "Descripción", "Beschreibung", "Descrição", "الوصف"],
  ["Jelaskan isi, format, dan manfaat produk", "Jelaskan isi, format, dan manfaat produk", "Describe the product's contents, format, and benefits", "说明产品内容、格式和优势", "商品の内容、形式、利点を説明してください", "제품의 구성, 형식 및 이점을 설명하세요", "Décrivez le contenu, le format et les avantages du produit", "Beschreibe Inhalt, Format und Vorteile des Produkts", "Descreva o conteúdo, o formato e os benefícios do produto", "اشرح محتوى المنتج وتنسيقه وفوائده"],
  ["Harga (IDR)", "Harga (IDR)", "Price (IDR)", "价格 (IDR)", "価格 (IDR)", "가격 (IDR)", "Precio (IDR)", "Preis (IDR)", "Preço (IDR)", "السعر (IDR)"],
  ["Simpan sebagai draft", "Simpan sebagai draft", "Save as draft", "保存为草稿", "下書きとして保存", "초안으로 저장", "Enregistrer comme brouillon", "Als Entwurf speichern", "Salvar como rascunho", "حفظ كمسودة"],
  ["Batal edit", "Batal edit", "Cancel editing", "取消编辑", "編集をキャンセル", "편집 취소", "Annuler la modification", "Bearbeitung abbrechen", "Cancelar edição", "إلغاء التعديل"],
  ["Upload file dan pembayaran belum diaktifkan.", "Upload file dan pembayaran belum diaktifkan.", "File uploads and payments are not enabled yet.", "文件上传和付款功能尚未启用。", "ファイルのアップロードと決済はまだ有効になっていません。", "파일 업로드 및 결제 기능은 아직 활성화되지 않았습니다.", "Les téléversements de fichiers et les paiements ne sont pas encore activés.", "Datei-Uploads und Zahlungen sind noch nicht aktiviert.", "O envio de arquivos e os pagamentos ainda não estão habilitados.", "لم يتم تفعيل رفع الملفات والمدفوعات بعد."],
  ["Produk saya", "Produk saya", "My products", "我的产品", "マイ商品", "내 제품", "Mes produits", "Meine Produkte", "Meus produtos", "منتجاتي"],
  ["listing", "listing", "listing", "商品", "出品", "등록 항목", "annonce", "Angebot", "anúncio", "قائمة"],
  ["Edit draft", "Edit draft", "Edit draft", "编辑草稿", "下書きを編集", "초안 편집", "Modifier le brouillon", "Entwurf bearbeiten", "Editar rascunho", "تعديل المسودة"],
  ["Ajukan review", "Ajukan review", "Submit for review", "提交审核", "審査に提出", "검토 요청", "Soumettre à l’examen", "Zur Prüfung einreichen", "Enviar para análise", "إرسال للمراجعة"],
  ["Menunggu proses moderasi atau telah diterbitkan", "Menunggu proses moderasi atau telah diterbitkan", "Awaiting moderation or already published", "等待审核或已发布", "審査中または公開済み", "검토 대기 중이거나 이미 게시됨", "En attente de modération ou déjà publié", "Wartet auf Moderation oder wurde bereits veröffentlicht", "Aguardando moderação ou já publicado", "بانتظار الإشراف أو تم نشره بالفعل"],
  ["Belum ada produk", "Belum ada produk", "No products yet", "暂无产品", "商品はまだありません", "아직 제품이 없습니다", "Aucun produit pour le moment", "Noch keine Produkte", "Ainda não há produtos", "لا توجد منتجات بعد"],
  ["Buat listing pertama untuk memulai etalase kreatormu.", "Buat listing pertama untuk memulai etalase kreatormu.", "Create your first listing to start your creator storefront.", "创建第一个商品，开始搭建创作者店铺。", "最初の商品を登録して、クリエイターショップを始めましょう。", "첫 등록 항목을 만들어 창작자 스토어를 시작하세요.", "Créez votre première annonce pour lancer votre vitrine de créateur.", "Erstelle dein erstes Angebot, um deinen Creator-Shop zu starten.", "Crie seu primeiro anúncio para iniciar sua vitrine de criador.", "أنشئ قائمتك الأولى لبدء واجهة متجرك كمبدع."],
  ["Buat listing produk", "Buat listing produk", "Create product listing", "创建商品", "商品を出品", "제품 등록 만들기", "Créer une annonce produit", "Produktangebot erstellen", "Criar anúncio de produto", "إنشاء قائمة منتج"],
  ["Edit draft produk", "Edit draft produk", "Edit product draft", "编辑产品草稿", "商品下書きを編集", "제품 초안 편집", "Modifier le brouillon du produit", "Produktentwurf bearbeiten", "Editar rascunho do produto", "تعديل مسودة المنتج"],
  ["Simpan perubahan", "Simpan perubahan", "Save changes", "保存更改", "変更を保存", "변경 사항 저장", "Enregistrer les modifications", "Änderungen speichern", "Salvar alterações", "حفظ التغييرات"],
  ["Lengkapi nama, jenis, kategori, dan harga produk dengan benar.", "Lengkapi nama, jenis, kategori, dan harga produk dengan benar.", "Enter a valid product name, type, category, and price.", "请正确填写产品名称、类型、类别和价格。", "商品名、種類、カテゴリー、価格を正しく入力してください。", "제품 이름, 유형, 카테고리 및 가격을 올바르게 입력하세요.", "Renseignez correctement le nom, le type, la catégorie et le prix du produit.", "Gib Produktname, Typ, Kategorie und Preis korrekt ein.", "Preencha corretamente o nome, o tipo, a categoria e o preço do produto.", "أدخل اسم المنتج ونوعه وفئته وسعره بشكل صحيح."],
  ["Listing gagal disimpan.", "Listing gagal disimpan.", "The listing could not be saved.", "无法保存商品信息。", "出品を保存できませんでした。", "등록 항목을 저장하지 못했습니다.", "Impossible d’enregistrer l’annonce.", "Das Angebot konnte nicht gespeichert werden.", "Não foi possível salvar o anúncio.", "تعذر حفظ القائمة."],
  ["Tidak dapat keluar dari akun.", "Tidak dapat keluar dari akun.", "Unable to sign out of the account.", "无法退出账户。", "アカウントからログアウトできません。", "계정에서 로그아웃할 수 없습니다.", "Impossible de se déconnecter du compte.", "Abmelden vom Konto nicht möglich.", "Não foi possível sair da conta.", "تعذر تسجيل الخروج من الحساب."],
  ["Produk gagal diajukan.", "Produk gagal diajukan.", "The product could not be submitted.", "无法提交产品。", "商品を送信できませんでした。", "제품을 제출하지 못했습니다.", "Impossible de soumettre le produit.", "Das Produkt konnte nicht eingereicht werden.", "Não foi possível enviar o produto.", "تعذر إرسال المنتج."],
  ["Tidak dapat keluar.", "Tidak dapat keluar.", "Unable to sign out.", "无法退出。", "ログアウトできません。", "로그아웃할 수 없습니다.", "Impossible de se déconnecter.", "Abmelden nicht möglich.", "Não foi possível sair.", "تعذر تسجيل الخروج."],
  ["Dibuat oleh", "Dibuat oleh", "Created by", "创作者", "制作：", "제작자", "Créé par", "Erstellt von", "Criado por", "أنشأه"],
  ["Kreator Gicomm", "Kreator Gicomm", "Gicomm creator", "Gicomm 创作者", "Gicommクリエイター", "Gicomm 창작자", "Créateur Gicomm", "Gicomm-Kreativer", "Criador Gicomm", "مبدع Gicomm"],
  ["Kreator belum menambahkan deskripsi untuk produk ini.", "Kreator belum menambahkan deskripsi untuk produk ini.", "The creator has not added a description for this product.", "创作者尚未为此产品添加描述。", "クリエイターはこの商品に説明を追加していません。", "창작자가 이 제품에 대한 설명을 추가하지 않았습니다.", "Le créateur n’a pas ajouté de description pour ce produit.", "Der Ersteller hat diesem Produkt noch keine Beschreibung hinzugefügt.", "O criador ainda não adicionou uma descrição para este produto.", "لم يضف المبدع وصفًا لهذا المنتج."],
  ["Produk digital", "Produk digital", "Digital product", "数字产品", "デジタル商品", "디지털 제품", "Produit numérique", "Digitales Produkt", "Produto digital", "منتج رقمي"],
  ["Digital", "Digital", "Digital", "数字", "デジタル", "디지털", "Numérique", "Digital", "Digital", "رقمي"],
  ["Tersimpan di wishlist", "Tersimpan di wishlist", "Saved to wishlist", "已保存到愿望清单", "お気に入りに保存済み", "위시리스트에 저장됨", "Enregistré dans la liste de souhaits", "Auf der Wunschliste gespeichert", "Salvo na lista de desejos", "تم الحفظ في قائمة الأمنيات"],
  ["Simpan ke wishlist", "Simpan ke wishlist", "Save to wishlist", "保存到愿望清单", "お気に入りに保存", "위시리스트에 저장", "Ajouter à la liste de souhaits", "Auf die Wunschliste setzen", "Salvar na lista de desejos", "حفظ في قائمة الأمنيات"],
  ["Hapus dari wishlist", "Hapus dari wishlist", "Remove from wishlist", "从愿望清单移除", "お気に入りから削除", "위시리스트에서 제거", "Retirer de la liste de souhaits", "Von der Wunschliste entfernen", "Remover da lista de desejos", "إزالة من قائمة الأمنيات"],
  ["Beli sekarang", "Beli sekarang", "Buy now", "立即购买", "今すぐ購入", "지금 구매", "Acheter maintenant", "Jetzt kaufen", "Comprar agora", "اشترِ الآن"],
  ["Checkout dan pembayaran belum diaktifkan. Gicomm belum memiliki order, payment, dan entitlement/download workflow di backend.", "Checkout dan pembayaran belum diaktifkan. Gicomm belum memiliki alur pesanan, pembayaran, dan hak akses/unduhan di backend.", "Checkout and payments are not enabled. Gicomm does not yet have backend workflows for orders, payments, or download entitlements.", "结账和付款尚未启用。Gicomm 后端目前尚未实现订单、付款和下载权限流程。", "決済はまだ有効になっていません。Gicommのバックエンドには注文、支払い、ダウンロード権限のワークフローがまだありません。", "결제 기능은 아직 활성화되지 않았습니다. Gicomm 백엔드에는 주문, 결제 및 다운로드 권한 워크플로가 아직 없습니다.", "Le paiement n’est pas activé. Le backend de Gicomm ne gère pas encore les commandes, les paiements ni les droits de téléchargement.", "Checkout und Zahlungen sind nicht aktiviert. Gicomm verfügt noch nicht über Backend-Workflows für Bestellungen, Zahlungen und Downloadberechtigungen.", "Checkout e pagamentos não estão habilitados. O backend da Gicomm ainda não possui fluxos de pedidos, pagamentos ou permissões de download.", "لم يتم تفعيل إتمام الشراء والدفع. لا تتوفر لدى Gicomm بعد عمليات خلفية للطلبات والمدفوعات وصلاحيات التنزيل."],
  ["Kembali ke etalase", "Kembali ke etalase", "Back to marketplace", "返回商品区", "マーケットプレイスに戻る", "마켓플레이스로 돌아가기", "Retour au catalogue", "Zurück zum Marktplatz", "Voltar à vitrine", "العودة إلى السوق"],
  ["Detail produk", "Detail produk", "Product details", "产品详情", "商品詳細", "제품 상세 정보", "Détails du produit", "Produktdetails", "Detalhes do produto", "تفاصيل المنتج"],
  ["Memuat detail produk...", "Memuat detail produk...", "Loading product details...", "正在加载产品详情……", "商品詳細を読み込み中…", "제품 상세 정보 불러오는 중...", "Chargement des détails du produit...", "Produktdetails werden geladen …", "Carregando detalhes do produto...", "جارٍ تحميل تفاصيل المنتج..."],
  ["Produk digital terkurasi di Gicomm", "Produk digital terkurasi di Gicomm", "Curated digital products on Gicomm", "Gicomm 精选数字产品", "Gicommが厳選したデジタル商品", "Gicomm에서 엄선한 디지털 제품", "Produits numériques sélectionnés sur Gicomm", "Kuratierte digitale Produkte auf Gicomm", "Produtos digitais selecionados na Gicomm", "منتجات رقمية منتقاة على Gicomm"],
  ["Harga", "Harga", "Price", "价格", "価格", "가격", "Precio", "Preis", "Preço", "السعر"],
  ["Tautan produk tidak valid.", "Tautan produk tidak valid.", "Invalid product link.", "产品链接无效。", "商品リンクが無効です。", "제품 링크가 올바르지 않습니다.", "Lien du produit invalide.", "Ungültiger Produktlink.", "Link do produto inválido.", "رابط المنتج غير صالح."],
  ["Produk tidak ditemukan atau belum dipublikasikan.", "Produk tidak ditemukan atau belum dipublikasikan.", "Product not found or not yet published.", "未找到产品或产品尚未发布。", "商品が見つからないか、まだ公開されていません。", "제품을 찾을 수 없거나 아직 게시되지 않았습니다.", "Produit introuvable ou pas encore publié.", "Produkt nicht gefunden oder noch nicht veröffentlicht.", "Produto não encontrado ou ainda não publicado.", "المنتج غير موجود أو لم يتم نشره بعد."],
  ["Detail produk gagal dimuat.", "Detail produk gagal dimuat.", "Product details could not be loaded.", "无法加载产品详情。", "商品詳細を読み込めませんでした。", "제품 상세 정보를 불러오지 못했습니다.", "Impossible de charger les détails du produit.", "Produktdetails konnten nicht geladen werden.", "Não foi possível carregar os detalhes do produto.", "تعذر تحميل تفاصيل المنتج."],
  ["ADMIN CONTROL CENTER", "PUSAT KONTROL ADMIN", "ADMIN CONTROL CENTER", "管理员控制中心", "管理コントロールセンター", "관리자 제어 센터", "CENTRE DE CONTRÔLE ADMIN", "ADMIN-KONTROLLZENTRUM", "CENTRAL DE CONTROLE ADMIN", "مركز تحكم المسؤول"],
  ["WORKSPACE", "RUANG KERJA", "WORKSPACE", "工作区", "ワークスペース", "작업 공간", "ESPACE DE TRAVAIL", "ARBEITSBEREICH", "ESPAÇO DE TRABALHO", "مساحة العمل"],
  ["Ringkasan", "Ringkasan", "Overview", "概览", "概要", "개요", "Resumen", "Übersicht", "Visão geral", "نظرة عامة"],
  ["Banner & Kampanye", "Banner & Kampanye", "Banners & campaigns", "横幅与活动", "バナーとキャンペーン", "배너 및 캠페인", "Bannières et campagnes", "Banner und Kampagnen", "Banners e campanhas", "اللافتات والحملات"],
  ["Produk", "Produk", "Products", "产品", "商品", "제품", "Produits", "Produkte", "Produtos", "المنتجات"],
  ["Jenis produk", "Jenis produk", "Product types", "产品类型", "商品タイプ", "제품 유형", "Types de produits", "Produkttypen", "Tipos de produto", "أنواع المنتجات"],
  ["Moderasi revisi", "Moderasi revisi", "Revision moderation", "修改审核", "変更の審査", "수정 검토", "Modération des révisions", "Überarbeitung moderieren", "Moderação de revisões", "مراجعة التعديلات"],
  ["Pengguna & Admin", "Pengguna & Admin", "Users & admins", "用户与管理员", "ユーザーと管理者", "사용자 및 관리자", "Utilisateurs et administrateurs", "Benutzer und Administratoren", "Usuários e administradores", "المستخدمون والمسؤولون"],
  ["Kembali ke marketplace", "Kembali ke marketplace", "Back to marketplace", "返回商城", "マーケットプレイスに戻る", "마켓플레이스로 돌아가기", "Retour au catalogue", "Zurück zum Marktplatz", "Voltar ao marketplace", "العودة إلى السوق"],
  ["Gicomm Admin · Marketplace operations", "Gicomm Admin · Operasional marketplace", "Gicomm Admin · Marketplace operations", "Gicomm 管理 · 市场运营", "Gicomm管理 · マーケットプレイス運用", "Gicomm 관리자 · 마켓플레이스 운영", "Gicomm Admin · Opérations du catalogue", "Gicomm Admin · Marktplatzbetrieb", "Gicomm Admin · Operações do marketplace", "Gicomm Admin · عمليات السوق"],
  ["GICOMM / ADMINISTRATION", "GICOMM / ADMINISTRASI", "GICOMM / ADMINISTRATION", "GICOMM / 管理", "GICOMM / 管理", "GICOMM / 관리", "GICOMM / ADMINISTRATION", "GICOMM / VERWALTUNG", "GICOMM / ADMINISTRAÇÃO", "GICOMM / الإدارة"],
  ["Pantau katalog dan kelola operasional marketplace.", "Pantau katalog dan kelola operasional marketplace.", "Monitor the catalog and manage marketplace operations.", "监控目录并管理市场运营。", "カタログを監視し、マーケットプレイスを運営します。", "카탈로그를 모니터링하고 마켓플레이스 운영을 관리하세요.", "Surveillez le catalogue et gérez les opérations du marché.", "Überwache den Katalog und verwalte den Marktplatzbetrieb.", "Monitore o catálogo e gerencie as operações do marketplace.", "راقب الكتالوج وأدر عمليات السوق."],
  ["ADMIN ACCESS", "AKSES ADMIN", "ADMIN ACCESS", "管理员权限", "管理者アクセス", "관리자 액세스", "ACCÈS ADMIN", "ADMIN-ZUGRIFF", "ACESSO ADMIN", "صلاحية المسؤول"],
  ["SELURUH PRODUK", "SELURUH PRODUK", "ALL PRODUCTS", "全部产品", "すべての商品", "전체 제품", "TOUS LES PRODUITS", "ALLE PRODUKTE", "TODOS OS PRODUTOS", "كل المنتجات"],
  ["PRODUK TERBIT", "PRODUK TERBIT", "PUBLISHED PRODUCTS", "已发布产品", "公開済み商品", "게시된 제품", "PRODUITS PUBLIÉS", "VERÖFFENTLICHTE PRODUKTE", "PRODUTOS PUBLICADOS", "المنتجات المنشورة"],
  ["MENUNGGU REVIEW", "MENUNGGU REVIEW", "PENDING REVIEW", "待审核", "審査待ち", "검토 대기", "EN ATTENTE D’EXAMEN", "AUSSTEHENDE PRÜFUNG", "AGUARDANDO ANÁLISE", "قيد المراجعة"],
  ["KATEGORI AKTIF", "KATEGORI AKTIF", "ACTIVE CATEGORIES", "启用的类别", "有効なカテゴリー", "활성 카테고리", "CATÉGORIES ACTIVES", "AKTIVE KATEGORIEN", "CATEGORIAS ATIVAS", "الفئات النشطة"],
  ["Draft, review, dan terbit", "Draft, review, dan terbit", "Draft, review, and published", "草稿、审核中和已发布", "下書き・審査中・公開済み", "초안, 검토 및 게시", "Brouillons, examens et publications", "Entwürfe, Prüfungen und Veröffentlichungen", "Rascunhos, análises e publicados", "المسودات والمراجعات والمنشورات"],
  ["Tampil di marketplace", "Tampil di marketplace", "Visible on the marketplace", "显示在商城", "マーケットプレイスに表示", "마켓플레이스에 표시", "Visible sur le catalogue", "Auf dem Marktplatz sichtbar", "Visível no marketplace", "ظاهر في السوق"],
  ["Antrean moderasi", "Antrean moderasi", "Moderation queue", "审核队列", "審査キュー", "검토 대기열", "File de modération", "Moderationswarteschlange", "Fila de moderação", "قائمة انتظار المراجعة"],
  ["Pengelompokan katalog", "Pengelompokan katalog", "Catalog grouping", "目录分类", "カタログの分類", "카탈로그 분류", "Organisation du catalogue", "Kataloggruppierung", "Agrupamento do catálogo", "تصنيف الكتالوج"],
  ["QUICK ACTIONS", "AKSI CEPAT", "QUICK ACTIONS", "快捷操作", "クイックアクション", "빠른 작업", "ACTIONS RAPIDES", "SCHNELLZUGRIFFE", "AÇÕES RÁPIDAS", "إجراءات سريعة"],
  ["Kelola Gicomm", "Kelola Gicomm", "Manage Gicomm", "管理 Gicomm", "Gicommを管理", "Gicomm 관리", "Gérer Gicomm", "Gicomm verwalten", "Gerenciar Gicomm", "إدارة Gicomm"],
  ["Tambah produk", "Tambah produk", "Add product", "添加产品", "商品を追加", "제품 추가", "Ajouter un produit", "Produkt hinzufügen", "Adicionar produto", "إضافة منتج"],
  ["Tambah kategori", "Tambah kategori", "Add category", "添加类别", "カテゴリーを追加", "카테고리 추가", "Ajouter une catégorie", "Kategorie hinzufügen", "Adicionar categoria", "إضافة فئة"],
  ["Periksa revisi produk", "Periksa revisi produk", "Review product revisions", "审核产品修改", "商品変更を確認", "제품 수정 검토", "Examiner les révisions du produit", "Produktänderungen prüfen", "Revisar alterações do produto", "مراجعة تعديلات المنتج"],
  ["Kelola role Admin", "Kelola peran Admin", "Manage admin roles", "管理管理员角色", "管理者ロールを管理", "관리자 역할 관리", "Gérer les rôles administrateur", "Adminrollen verwalten", "Gerenciar funções de administrador", "إدارة أدوار المسؤول"],
  ["STATUS PLATFORM", "STATUS PLATFORM", "PLATFORM STATUS", "平台状态", "プラットフォームの状態", "플랫폼 상태", "ÉTAT DE LA PLATEFORME", "PLATTFORMSTATUS", "STATUS DA PLATAFORMA", "حالة المنصة"],
  ["Backend marketplace aktif", "Backend marketplace aktif", "Marketplace backend active", "市场后端已启用", "マーケットプレイスのバックエンドは稼働中", "마켓플레이스 백엔드 활성화됨", "Backend du marché actif", "Marktplatz-Backend aktiv", "Backend do marketplace ativo", "الواجهة الخلفية للسوق نشطة"],
  ["Identitas, akses berbasis role, katalog, taksonomi, dan moderasi diproses oleh layanan backend Gicomm.", "Identitas, akses berbasis peran, katalog, taksonomi, dan moderasi diproses oleh layanan backend Gicomm.", "Identity, role-based access, catalog, taxonomy, and moderation are handled by Gicomm's backend service.", "身份、基于角色的访问、目录、分类体系和审核均由 Gicomm 后端服务处理。", "アカウント情報、ロールベースのアクセス、カタログ、分類、モデレーションはGicommのバックエンドで処理されます。", "Gicomm 백엔드 서비스가 신원, 역할 기반 액세스, 카탈로그, 분류 및 검토를 처리합니다.", "L’identité, les accès par rôle, le catalogue, la taxonomie et la modération sont gérés par le backend de Gicomm.", "Identität, rollenbasierter Zugriff, Katalog, Taxonomie und Moderation werden vom Gicomm-Backend verarbeitet.", "Identidade, acesso por função, catálogo, taxonomia e moderação são processados pelo backend da Gicomm.", "تتم معالجة الهوية والوصول حسب الدور والكتالوج والتصنيف والإشراف بواسطة النظام الخلفي لـ Gicomm."],
  ["Server sessions", "Server sessions", "Server sessions", "服务器会话", "サーバーセッション", "서버 세션", "Sessions serveur", "Serversitzungen", "Sessões do servidor", "جلسات الخادم"],
  ["Marketplace database", "Database marketplace", "Marketplace database", "市场数据库", "マーケットプレイスデータベース", "마켓플레이스 데이터베이스", "Base de données du catalogue", "Marktplatzdatenbank", "Banco de dados do marketplace", "قاعدة بيانات السوق"],
  ["Role enforcement", "Penegakan peran", "Role enforcement", "角色强制执行", "ロールの適用", "역할 적용", "Application des rôles", "Durchsetzung von Rollen", "Aplicação de funções", "فرض الأدوار"],
  ["Manajemen produk", "Manajemen produk", "Product management", "产品管理", "商品管理", "제품 관리", "Gestion des produits", "Produktverwaltung", "Gerenciamento de produtos", "إدارة المنتجات"],
  ["Buat, edit, publikasikan, dan arsipkan produk digital.", "Buat, edit, publikasikan, dan arsipkan produk digital.", "Create, edit, publish, and archive digital products.", "创建、编辑、发布和归档数字产品。", "デジタル商品を作成、編集、公開、アーカイブします。", "디지털 제품을 만들고 편집, 게시 및 보관하세요.", "Créez, modifiez, publiez et archivez des produits numériques.", "Erstelle, bearbeite, veröffentliche und archiviere digitale Produkte.", "Crie, edite, publique e arquive produtos digitais.", "أنشئ المنتجات الرقمية وعدّلها وانشرها وأرشفها."],
  ["Produk baru", "Produk baru", "New product", "新产品", "新しい商品", "새 제품", "Nouveau produit", "Neues Produkt", "Novo produto", "منتج جديد"],
  ["PRODUCT EDITOR", "EDITOR PRODUK", "PRODUCT EDITOR", "产品编辑器", "商品エディター", "제품 편집기", "ÉDITEUR DE PRODUIT", "PRODUKTEDITOR", "EDITOR DE PRODUTO", "محرر المنتجات"],
  ["Tambah produk", "Tambah produk", "Add product", "添加产品", "商品を追加", "제품 추가", "Ajouter un produit", "Produkt hinzufügen", "Adicionar produto", "إضافة منتج"],
  ["Tutup", "Tutup", "Close", "关闭", "閉じる", "닫기", "Fermer", "Schließen", "Fechar", "إغلاق"],
  ["Nama produk", "Nama produk", "Product name", "产品名称", "商品名", "제품 이름", "Nom du produit", "Produktname", "Nome do produto", "اسم المنتج"],
  ["Contoh: Paket ikon minimalis", "Contoh: Paket ikon minimalis", "Example: Minimal icon pack", "例如：极简图标包", "例：ミニマルアイコンパック", "예: 미니멀 아이콘 팩", "Exemple : pack d’icônes minimalistes", "Beispiel: Minimalistisches Icon-Paket", "Exemplo: pacote de ícones minimalistas", "مثال: حزمة أيقونات بسيطة"],
  ["Slug", "Slug", "Slug", "URL 别名", "スラッグ", "슬러그", "Slug", "Slug", "Slug", "المعرّف"],
  ["paket-ikon-minimalis", "paket-ikon-minimalis", "minimal-icon-pack", "minimal-icon-pack", "minimal-icon-pack", "minimal-icon-pack", "pack-icones-minimalistes", "minimal-icon-pack", "pacote-icones-minimalistas", "حزمة-أيقونات-بسيطة"],
  ["Kategori", "Kategori", "Category", "类别", "カテゴリー", "카테고리", "Catégorie", "Kategorie", "Categoria", "الفئة"],
  ["Status", "Status", "Status", "状态", "ステータス", "상태", "Statut", "Status", "Status", "الحالة"],
  ["Draft", "Draf", "Draft", "草稿", "下書き", "초안", "Brouillon", "Entwurf", "Rascunho", "مسودة"],
  ["Terbitkan", "Terbitkan", "Publish", "发布", "公開", "게시", "Publier", "Veröffentlichen", "Publicar", "نشر"],
  ["Arsipkan", "Arsipkan", "Archive", "归档", "アーカイブ", "보관", "Archiver", "Archivieren", "Arquivar", "أرشفة"],
  ["Deskripsi", "Deskripsi", "Description", "描述", "説明", "설명", "Description", "Beschreibung", "Descrição", "الوصف"],
  ["Jelaskan isi, manfaat, dan format produk...", "Jelaskan isi, manfaat, dan format produk...", "Describe the product's contents, benefits, and format...", "说明产品内容、优势和格式……", "商品の内容、メリット、形式を説明してください…", "제품의 구성, 장점 및 형식을 설명하세요...", "Décrivez le contenu, les avantages et le format du produit…", "Beschreibe Inhalt, Nutzen und Format des Produkts …", "Descreva o conteúdo, os benefícios e o formato do produto...", "اشرح محتوى المنتج وفوائده وتنسيقه..."],
  ["Gambar sampul", "Gambar sampul", "Cover image", "封面图片", "カバー画像", "표지 이미지", "Image de couverture", "Titelbild", "Imagem de capa", "صورة الغلاف"],
  ["Upload file belum termasuk lingkup P0", "Upload file belum termasuk lingkup P0", "File upload is not included in P0 scope", "文件上传不在 P0 范围内", "ファイルアップロードはP0の対象外です", "파일 업로드는 P0 범위에 포함되지 않습니다", "Le téléversement de fichiers n’est pas inclus dans le périmètre P0", "Datei-Upload ist nicht Teil des P0-Umfangs", "O envio de arquivos não está incluído no escopo P0", "رفع الملفات غير مشمول في نطاق P0"],
  ["File digital utama", "File digital utama", "Primary digital file", "主要数字文件", "メインのデジタルファイル", "기본 디지털 파일", "Fichier numérique principal", "Primäre digitale Datei", "Arquivo digital principal", "الملف الرقمي الأساسي"],
  ["Upload dinonaktifkan pada mode demo", "Upload dinonaktifkan pada mode demo", "Uploads are disabled in demo mode", "演示模式下已禁用上传", "デモモードではアップロードできません", "데모 모드에서는 업로드가 비활성화됩니다", "Les téléversements sont désactivés en mode démo", "Uploads sind im Demomodus deaktiviert", "O envio está desativado no modo de demonstração", "تم تعطيل الرفع في الوضع التجريبي"],
  ["Simpan produk", "Simpan produk", "Save product", "保存产品", "商品を保存", "제품 저장", "Enregistrer le produit", "Produkt speichern", "Salvar produto", "حفظ المنتج"],
  ["Mode demo lokal: metadata disimpan sementara. Upload aset dinonaktifkan sampai Storage backend diaktifkan.", "Mode demo lokal: metadata disimpan sementara. Upload aset dinonaktifkan sampai Storage backend diaktifkan.", "Local demo mode: metadata is stored temporarily. Asset uploads remain disabled until backend storage is enabled.", "本地演示模式：元数据会暂时保存。在启用后端存储之前，资源上传功能将保持禁用。", "ローカルデモモードではメタデータが一時保存されます。バックエンドストレージが有効になるまでアセットのアップロードは無効です。", "모의 데모 모드에서는 메타데이터가 임시 저장됩니다. 백엔드 저장소가 활성화될 때까지 자산 업로드는 비활성화됩니다.", "Mode démo local : les métadonnées sont stockées temporairement. Le téléversement des ressources reste désactivé jusqu’à l’activation du stockage backend.", "Lokaler Demomodus: Metadaten werden vorübergehend gespeichert. Asset-Uploads bleiben deaktiviert, bis der Backend-Speicher aktiviert ist.", "Modo de demonstração local: os metadados são armazenados temporariamente. O envio de arquivos fica desativado até a ativação do armazenamento no backend.", "وضع العرض المحلي: يتم حفظ البيانات الوصفية مؤقتًا. يظل رفع الملفات معطلاً حتى يتم تفعيل التخزين الخلفي."],
  ["Daftar produk", "Daftar produk", "Product list", "产品列表", "商品一覧", "제품 목록", "Liste des produits", "Produktliste", "Lista de produtos", "قائمة المنتجات"],
  ["Cari produk...", "Cari produk...", "Search products...", "搜索产品……", "商品を検索…", "제품 검색...", "Rechercher des produits…", "Produkte suchen …", "Buscar produtos...", "ابحث عن المنتجات..."],
  ["Memuat produk...", "Memuat produk...", "Loading products...", "正在加载产品……", "商品を読み込み中…", "제품 불러오는 중...", "Chargement des produits...", "Produkte werden geladen …", "Carregando produtos...", "جارٍ تحميل المنتجات..."],
  ["Atur kategori yang tampil pada marketplace.", "Atur kategori yang tampil pada marketplace.", "Manage the categories shown on the marketplace.", "管理商城中显示的类别。", "マーケットプレイスに表示するカテゴリーを管理します。", "마켓플레이스에 표시되는 카테고리를 관리하세요.", "Gérez les catégories affichées sur le catalogue.", "Verwalte die auf dem Marktplatz angezeigten Kategorien.", "Gerencie as categorias exibidas no marketplace.", "أدر الفئات المعروضة في السوق."],
  ["Nama kategori", "Nama kategori", "Category name", "类别名称", "カテゴリー名", "카테고리 이름", "Nom de la catégorie", "Kategoriename", "Nome da categoria", "اسم الفئة"],
  ["Deskripsi singkat", "Deskripsi singkat", "Short description", "简短描述", "簡単な説明", "간단한 설명", "Description courte", "Kurzbeschreibung", "Descrição curta", "وصف مختصر"],
  ["Tambah kategori", "Tambah kategori", "Add category", "添加类别", "カテゴリーを追加", "카테고리 추가", "Ajouter une catégorie", "Kategorie hinzufügen", "Adicionar categoria", "إضافة فئة"],
  ["Kelola format utama produk digital dan hubungannya dengan kategori.", "Kelola format utama produk digital dan hubungannya dengan kategori.", "Manage primary digital product formats and their category relationships.", "管理数字产品的主要格式及其类别关系。", "デジタル商品の主な形式とカテゴリーの関係を管理します。", "디지털 제품의 주요 형식과 카테고리 관계를 관리하세요.", "Gérez les formats principaux des produits numériques et leurs catégories.", "Verwalte die wichtigsten digitalen Produktformate und ihre Kategorien.", "Gerencie os principais formatos de produtos digitais e suas categorias.", "أدر التنسيقات الرئيسية للمنتجات الرقمية وعلاقاتها بالفئات."],
  ["Nama jenis", "Nama jenis", "Type name", "类型名称", "種類名", "유형 이름", "Nom du type", "Typname", "Nome do tipo", "اسم النوع"],
  ["Contoh: Template", "Contoh: Template", "Example: Template", "例如：模板", "例：テンプレート", "예: 템플릿", "Exemple : modèle", "Beispiel: Vorlage", "Exemplo: modelo", "مثال: قالب"],
  ["Tambah jenis", "Tambah jenis", "Add type", "添加类型", "種類を追加", "유형 추가", "Ajouter un type", "Typ hinzufügen", "Adicionar tipo", "إضافة نوع"],
  ["TAXONOMY", "TAKSONOMI", "TAXONOMY", "分类体系", "分類体系", "분류 체계", "TAXONOMIE", "TAXONOMIE", "TAXONOMIA", "التصنيف"],
  ["Pemetaan jenis ↔ kategori", "Pemetaan jenis ↔ kategori", "Type ↔ category mapping", "类型 ↔ 类别映射", "種類 ↔ カテゴリーの対応", "유형 ↔ 카테고리 매핑", "Correspondance type ↔ catégorie", "Zuordnung Typ ↔ Kategorie", "Mapeamento tipo ↔ categoria", "ربط النوع ↔ الفئة"],
  ["Jenis", "Jenis", "Type", "类型", "種類", "유형", "Type", "Typ", "Tipo", "النوع"],
  ["Hubungkan", "Hubungkan", "Connect", "关联", "関連付ける", "연결", "Associer", "Verbinden", "Conectar", "ربط"],
  ["Periksa usulan perubahan produk dari kreator.", "Periksa usulan perubahan produk dari kreator.", "Review product change requests from creators.", "审核创作者提交的产品修改请求。", "クリエイターからの商品の変更申請を確認します。", "창작자가 제출한 제품 변경 요청을 검토하세요.", "Examinez les demandes de modification des créateurs.", "Prüfe Produktänderungen von Kreativen.", "Revise solicitações de alteração de produtos dos criadores.", "راجع طلبات تعديل المنتجات المقدمة من المبدعين."],
  ["Muat ulang", "Muat ulang", "Refresh", "刷新", "再読み込み", "새로고침", "Actualiser", "Aktualisieren", "Atualizar", "تحديث"],
  ["Produk / Usulan", "Produk / Usulan", "Product / Proposal", "产品 / 提案", "商品 / 提案", "제품 / 제안", "Produit / Proposition", "Produkt / Vorschlag", "Produto / Proposta", "المنتج / المقترح"],
  ["Kreator", "Kreator", "Creator", "创作者", "クリエイター", "창작자", "Créateur", "Kreativer", "Criador", "المبدع"],
  ["Perubahan", "Perubahan", "Changes", "更改", "変更", "변경 사항", "Modifications", "Änderungen", "Alterações", "التغييرات"],
  ["Catatan review", "Catatan review", "Review notes", "审核备注", "審査メモ", "검토 메모", "Notes de révision", "Prüfnotizen", "Notas de análise", "ملاحظات المراجعة"],
  ["Keputusan", "Keputusan", "Decision", "决定", "決定", "결정", "Décision", "Entscheidung", "Decisão", "القرار"],
  ["Banner & kampanye", "Banner & kampanye", "Banners & campaigns", "横幅与活动", "バナーとキャンペーン", "배너 및 캠페인", "Bannières et campagnes", "Banner und Kampagnen", "Banners e campanhas", "اللافتات والحملات"],
  ["Tambahkan, ganti, edit, nonaktifkan, atau hapus gambar banner umum dan komersial.", "Tambahkan, ganti, edit, nonaktifkan, atau hapus gambar banner umum dan komersial.", "Add, replace, edit, deactivate, or remove general and commercial banner images.", "添加、替换、编辑、停用或删除普通及商业横幅图片。", "一般・商用バナー画像の追加、差し替え、編集、無効化、削除ができます。", "일반 및 상업 배너 이미지를 추가, 교체, 편집, 비활성화 또는 삭제하세요.", "Ajoutez, remplacez, modifiez, désactivez ou supprimez des bannières générales et commerciales.", "Füge allgemeine und kommerzielle Banner hinzu, ersetze, bearbeite, deaktiviere oder entferne sie.", "Adicione, substitua, edite, desative ou remova imagens de banners gerais e comerciais.", "أضف صور اللافتات العامة والتجارية أو استبدلها أو عدّلها أو عطّلها أو احذفها."],
  ["Banner baru", "Banner baru", "New banner", "新横幅", "新しいバナー", "새 배너", "Nouvelle bannière", "Neues Banner", "Novo banner", "لافتة جديدة"],
  ["Template bawaan", "Template bawaan", "Default templates", "默认模板", "標準テンプレート", "기본 템플릿", "Modèles par défaut", "Standardvorlagen", "Modelos padrão", "القوالب الافتراضية"],
  ["Gicomm menyediakan dua banner polos: Umum dan Komersial. Unggah gambar pengganti untuk mengubah tampilannya. Banner tidak menampilkan teks atau tombol otomatis.", "Gicomm menyediakan dua banner polos: Umum dan Komersial. Unggah gambar pengganti untuk mengubah tampilannya. Banner tidak menampilkan teks atau tombol otomatis.", "Gicomm provides two plain banners: General and Commercial. Upload a replacement image to change their appearance. Banners do not display automatic text or buttons.", "Gicomm 提供两种空白横幅：普通和商业。上传替换图片即可更改外观。横幅不会自动显示文字或按钮。", "Gicommには一般用と商用の2種類のシンプルなバナーがあります。画像をアップロードして差し替えできます。バナーにテキストやボタンは自動表示されません。", "Gicomm은 일반 및 상업용 기본 배너 두 가지를 제공합니다. 대체 이미지를 업로드해 모양을 변경할 수 있습니다. 배너에는 텍스트나 버튼이 자동으로 표시되지 않습니다.", "Gicomm propose deux bannières vierges : générale et commerciale. Téléversez une image de remplacement pour modifier leur apparence. Aucun texte ni bouton n’est ajouté automatiquement.", "Gicomm bietet zwei schlichte Banner: Allgemein und Kommerziell. Lade ein Ersatzbild hoch, um das Aussehen zu ändern. Banner zeigen keine automatischen Texte oder Schaltflächen.", "A Gicomm oferece dois banners simples: Geral e Comercial. Envie uma imagem substituta para alterar a aparência. Os banners não exibem textos ou botões automaticamente.", "توفر Gicomm لافتتين فارغتين: عامة وتجارية. ارفع صورة بديلة لتغيير مظهرهما. لا تعرض اللافتات نصوصًا أو أزرارًا تلقائيًا."],
  ["Pratinjau gambar", "Pratinjau gambar", "Image preview", "图片预览", "画像プレビュー", "이미지 미리보기", "Aperçu de l’image", "Bildvorschau", "Prévia da imagem", "معاينة الصورة"],
  ["Umum", "Umum", "General", "普通", "一般", "일반", "Général", "Allgemein", "Geral", "عام"],
  ["Komersial", "Komersial", "Commercial", "商业", "商用", "상업용", "Commercial", "Kommerziell", "Comercial", "تجاري"],
  ["Gambar banner", "Gambar banner", "Banner image", "横幅图片", "バナー画像", "배너 이미지", "Image de bannière", "Bannerbild", "Imagem do banner", "صورة اللافتة"],
  ["JPG, PNG, WebP, atau AVIF · maksimal 8 MB. Kosongkan untuk tetap memakai gambar saat ini.", "JPG, PNG, WebP, atau AVIF · maksimal 8 MB. Kosongkan untuk tetap memakai gambar saat ini.", "JPG, PNG, WebP, or AVIF · up to 8 MB. Leave empty to keep the current image.", "JPG、PNG、WebP 或 AVIF，最大 8 MB。留空则保留当前图片。", "JPG、PNG、WebP、AVIF形式、最大8MB。空欄にすると現在の画像を維持します。", "JPG, PNG, WebP 또는 AVIF · 최대 8MB. 비워 두면 현재 이미지를 유지합니다.", "JPG, PNG, WebP ou AVIF · 8 Mo maximum. Laissez vide pour conserver l’image actuelle.", "JPG, PNG, WebP oder AVIF · maximal 8 MB. Leer lassen, um das aktuelle Bild beizubehalten.", "JPG, PNG, WebP ou AVIF · máximo de 8 MB. Deixe vazio para manter a imagem atual.", "JPG أو PNG أو WebP أو AVIF · بحد أقصى 8 ميجابايت. اتركه فارغًا للاحتفاظ بالصورة الحالية."],
  ["Teks alternatif", "Teks alternatif", "Alt text", "替代文本", "代替テキスト", "대체 텍스트", "Texte alternatif", "Alternativtext", "Texto alternativo", "النص البديل"],
  ["Tujuan klik (opsional)", "Tujuan klik (opsional)", "Click destination (optional)", "点击目标（可选）", "クリック先（任意）", "클릭 대상(선택 사항)", "Destination du clic (facultatif)", "Klickziel (optional)", "Destino do clique (opcional)", "وجهة النقر (اختياري)"],
  ["Urutan", "Urutan", "Order", "顺序", "順序", "순서", "Ordre", "Reihenfolge", "Ordem", "الترتيب"],
  ["Aktif di etalase", "Aktif di etalase", "Active in marketplace", "在商城中启用", "マーケットプレイスで有効", "마켓플레이스에서 활성화", "Actif dans le catalogue", "Auf dem Marktplatz aktiv", "Ativo na vitrine", "نشط في السوق"],
  ["Simpan banner", "Simpan banner", "Save banner", "保存横幅", "バナーを保存", "배너 저장", "Enregistrer la bannière", "Banner speichern", "Salvar banner", "حفظ اللافتة"],
  ["Perubahan disimpan ke database backend dan file media pada disk persisten server.", "Perubahan disimpan ke database backend dan file media pada disk persisten server.", "Changes are saved to the backend database and media files on persistent server storage.", "更改将保存到后端数据库，并将媒体文件存储在服务器持久化磁盘中。", "変更はバックエンドデータベースとサーバーの永続ストレージに保存されます。", "변경 사항은 백엔드 데이터베이스와 서버 영구 저장소에 저장됩니다.", "Les modifications sont enregistrées dans la base de données backend et les fichiers médias sur le stockage persistant du serveur.", "Änderungen werden in der Backend-Datenbank und Mediendateien auf dem persistenten Serverspeicher gespeichert.", "As alterações são salvas no banco de dados do backend e os arquivos de mídia no armazenamento persistente do servidor.", "يتم حفظ التغييرات في قاعدة البيانات الخلفية وملفات الوسائط على وحدة تخزين الخادم الدائمة."],
  ["Banner tersimpan", "Banner tersimpan", "Saved banners", "已保存的横幅", "保存済みバナー", "저장된 배너", "Bannières enregistrées", "Gespeicherte Banner", "Banners salvos", "اللافتات المحفوظة"],
  ["Memuat banner…", "Memuat banner…", "Loading banners…", "正在加载横幅……", "バナーを読み込み中…", "배너 불러오는 중...", "Chargement des bannières…", "Banner werden geladen …", "Carregando banners…", "جارٍ تحميل اللافتات..."],
  ["Pengguna & Admin", "Pengguna & Admin", "Users & admins", "用户与管理员", "ユーザーと管理者", "사용자 및 관리자", "Utilisateurs et administrateurs", "Benutzer und Administratoren", "Usuários e administradores", "المستخدمون والمسؤولون"],
  ["Role pengguna diverifikasi oleh backend. Promosi Admin tidak tersedia melalui panel publik.", "Peran pengguna diverifikasi oleh backend. Promosi Admin tidak tersedia melalui panel publik.", "User roles are verified by the backend. Admin promotion is not available through the public panel.", "用户角色由后端验证。公共面板不提供管理员升级功能。", "ユーザーのロールはバックエンドで検証されます。公開パネルから管理者権限に昇格することはできません。", "사용자 역할은 백엔드에서 확인합니다. 공개 패널에서는 관리자 권한으로 승격할 수 없습니다.", "Les rôles des utilisateurs sont vérifiés par le backend. La promotion au rôle administrateur n’est pas disponible dans le panneau public.", "Benutzerrollen werden vom Backend geprüft. Eine Hochstufung zum Admin ist über das öffentliche Panel nicht möglich.", "As funções dos usuários são verificadas pelo backend. A promoção a administrador não está disponível no painel público.", "يتم التحقق من أدوار المستخدمين بواسطة النظام الخلفي. لا يمكن ترقية المستخدم إلى مسؤول من خلال اللوحة العامة."],
  ["Kontrol keamanan:", "Kontrol keamanan:", "Security control:", "安全控制：", "セキュリティ管理：", "보안 제어:", "Contrôle de sécurité :", "Sicherheitskontrolle:", "Controle de segurança:", "التحكم الأمني:"],
  ["perubahan role hanya dilakukan melalui Edge Function server-side. Role tidak dapat diubah dari form profil atau user_metadata.", "perubahan peran hanya dilakukan melalui Edge Function di server. Peran tidak dapat diubah dari formulir profil atau user_metadata.", "role changes are performed only through a server-side Edge Function. Roles cannot be changed from profile forms or user_metadata.", "角色更改只能通过服务器端 Edge Function 执行。无法通过个人资料表单或 user_metadata 更改角色。", "ロールの変更はサーバー側のEdge Functionでのみ実行されます。プロフィールフォームやuser_metadataからは変更できません。", "역할 변경은 서버 측 Edge Function을 통해서만 수행됩니다. 프로필 양식이나 user_metadata에서는 변경할 수 없습니다.", "les changements de rôle sont effectués uniquement via une Edge Function côté serveur. Ils ne peuvent pas être modifiés depuis le profil ou user_metadata.", "Rollenänderungen erfolgen ausschließlich über eine serverseitige Edge Function. Sie können nicht über Profilformulare oder user_metadata geändert werden.", "as alterações de função são realizadas somente por uma Edge Function no servidor. Elas não podem ser feitas pelo formulário de perfil ou user_metadata.", "لا يتم تغيير الأدوار إلا عبر Edge Function على الخادم. لا يمكن تغييرها من نموذج الملف الشخصي أو user_metadata."],
  ["Akun", "Akun", "Account", "账户", "アカウント", "계정", "Cuenta", "Konto", "Conta", "الحساب"],
  ["Terdaftar", "Terdaftar", "Registered", "注册时间", "登録日", "가입일", "Inscrit", "Registriert", "Cadastrado", "تاريخ التسجيل"],
  ["Login terakhir", "Login terakhir", "Last sign-in", "上次登录", "最終ログイン", "마지막 로그인", "Dernière connexion", "Letzte Anmeldung", "Último acesso", "آخر تسجيل دخول"],
  ["Role", "Peran", "Role", "角色", "ロール", "역할", "Rol", "Rolle", "Função", "الدور"],
  ["Aksi", "Aksi", "Actions", "操作", "操作", "작업", "Actions", "Aktionen", "Ações", "الإجراءات"],
  ["Memuat pengguna...", "Memuat pengguna...", "Loading users...", "正在加载用户……", "ユーザーを読み込み中…", "사용자 불러오는 중...", "Chargement des utilisateurs...", "Benutzer werden geladen …", "Carregando usuários...", "جارٍ تحميل المستخدمين..."],
  ["Tidak ada revisi yang menunggu persetujuan.", "Tidak ada revisi yang menunggu persetujuan.", "No revisions are awaiting approval.", "没有等待批准的修改。", "承認待ちの変更はありません。", "승인을 기다리는 수정 사항이 없습니다.", "Aucune révision n’attend d’approbation.", "Keine Überarbeitungen warten auf Freigabe.", "Não há revisões aguardando aprovação.", "لا توجد تعديلات بانتظار الموافقة."],
  ["Catatan, wajib jika ditolak", "Catatan, wajib jika ditolak", "Notes, required when rejecting", "备注，拒绝时必填", "メモ（却下時は必須）", "메모, 거부 시 필수", "Notes, obligatoires en cas de refus", "Notiz, bei Ablehnung erforderlich", "Observações, obrigatórias em caso de rejeição", "ملاحظات، مطلوبة عند الرفض"],
  ["Setujui", "Setujui", "Approve", "批准", "承認", "승인", "Approuver", "Genehmigen", "Aprovar", "موافقة"],
  ["Tolak", "Tolak", "Reject", "拒绝", "却下", "거부", "Refuser", "Ablehnen", "Rejeitar", "رفض"],
  ["Menunggu review", "Menunggu review", "Pending review", "待审核", "審査待ち", "검토 대기", "En attente d’examen", "Prüfung ausstehend", "Aguardando análise", "قيد المراجعة"],
  ["Menunggu moderasi", "Menunggu moderasi", "Awaiting moderation", "等待审核", "モデレーション待ち", "검토 대기 중", "En attente de modération", "Wartet auf Moderation", "Aguardando moderação", "بانتظار الإشراف"],
  ["Dipublikasikan", "Dipublikasikan", "Published", "已发布", "公開済み", "게시됨", "Publié", "Veröffentlicht", "Publicado", "تم النشر"],
  ["Diarsipkan", "Diarsipkan", "Archived", "已归档", "アーカイブ済み", "보관됨", "Archivé", "Archiviert", "Arquivado", "مؤرشف"],
  ["Aktif", "Aktif", "Active", "启用", "有効", "활성", "Actif", "Aktiv", "Ativo", "نشط"],
  ["Nonaktif", "Nonaktif", "Inactive", "停用", "無効", "비활성", "Inactif", "Inaktiv", "Inativo", "غير نشط"],
  ["Aktifkan", "Aktifkan", "Activate", "启用", "有効にする", "활성화", "Activer", "Aktivieren", "Ativar", "تفعيل"],
  ["Nonaktifkan", "Nonaktifkan", "Deactivate", "停用", "無効にする", "비활성화", "Désactiver", "Deaktivieren", "Desativar", "إلغاء التفعيل"],
  ["Edit", "Edit", "Edit", "编辑", "編集", "편집", "Modifier", "Bearbeiten", "Editar", "تعديل"],
  ["Hapus", "Hapus", "Delete", "删除", "削除", "삭제", "Supprimer", "Löschen", "Excluir", "حذف"],
  ["Pulihkan", "Pulihkan", "Restore", "恢复", "復元", "복원", "Restaurer", "Wiederherstellen", "Restaurar", "استعادة"],
  ["Belum ada kategori.", "Belum ada kategori.", "No categories yet.", "暂无类别。", "カテゴリーはまだありません。", "아직 카테고리가 없습니다.", "Aucune catégorie pour le moment.", "Noch keine Kategorien.", "Ainda não há categorias.", "لا توجد فئات بعد."],
  ["Belum ada jenis produk.", "Belum ada jenis produk.", "No product types yet.", "暂无产品类型。", "商品タイプはまだありません。", "아직 제품 유형이 없습니다.", "Aucun type de produit pour le moment.", "Noch keine Produkttypen.", "Ainda não há tipos de produto.", "لا توجد أنواع منتجات بعد."],
  ["Belum ada pemetaan.", "Belum ada pemetaan.", "No mappings yet.", "暂无映射关系。", "マッピングはまだありません。", "아직 매핑이 없습니다.", "Aucune correspondance pour le moment.", "Noch keine Zuordnungen.", "Ainda não há mapeamentos.", "لا توجد عمليات ربط بعد."],
  ["Hubungkan jenis dan kategori terlebih dahulu", "Hubungkan jenis dan kategori terlebih dahulu", "Connect a type and category first", "请先关联类型和类别", "先に種類とカテゴリーを関連付けてください", "먼저 유형과 카테고리를 연결하세요", "Associez d’abord un type et une catégorie", "Verknüpfe zuerst einen Typ und eine Kategorie", "Conecte primeiro um tipo e uma categoria", "اربط النوع بالفئة أولاً"],
  ["Jenis tidak diketahui", "Jenis tidak diketahui", "Unknown type", "未知类型", "不明な種類", "알 수 없는 유형", "Type inconnu", "Unbekannter Typ", "Tipo desconhecido", "نوع غير معروف"],
  ["Belum ada produk. Tambahkan produk pertama untuk mulai membangun katalog.", "Belum ada produk. Tambahkan produk pertama untuk mulai membangun katalog.", "No products yet. Add your first product to start building the catalog.", "暂无产品。添加第一个产品以开始构建目录。", "商品はまだありません。最初の商品を追加してカタログを作成しましょう。", "아직 제품이 없습니다. 첫 제품을 추가해 카탈로그를 만들어 보세요.", "Aucun produit pour le moment. Ajoutez votre premier produit pour commencer le catalogue.", "Noch keine Produkte. Füge dein erstes Produkt hinzu, um den Katalog aufzubauen.", "Ainda não há produtos. Adicione seu primeiro produto para começar a montar o catálogo.", "لا توجد منتجات بعد. أضف منتجك الأول لبدء إنشاء الكتالوج."],
  ["Banner tidak dapat dimuat", "Banner tidak dapat dimuat", "Banners could not be loaded", "无法加载横幅", "バナーを読み込めませんでした", "배너를 불러올 수 없습니다", "Impossible de charger les bannières", "Banner konnten nicht geladen werden", "Não foi possível carregar os banners", "تعذر تحميل اللافتات"],
  ["Isi teks alternatif banner.", "Isi teks alternatif banner.", "Enter the banner alt text.", "请输入横幅替代文本。", "バナーの代替テキストを入力してください。", "배너 대체 텍스트를 입력하세요.", "Saisissez le texte alternatif de la bannière.", "Gib den Alternativtext des Banners ein.", "Preencha o texto alternativo do banner.", "أدخل النص البديل للافتة."],
  ["Urutan banner tidak valid.", "Urutan banner tidak valid.", "Invalid banner order.", "横幅顺序无效。", "バナーの順序が無効です。", "배너 순서가 올바르지 않습니다.", "Ordre de bannière invalide.", "Ungültige Bannerreihenfolge.", "Ordem do banner inválida.", "ترتيب اللافتة غير صالح."],
  ["Pilih JPG, PNG, WebP, atau AVIF dengan ukuran maksimal 8 MB.", "Pilih JPG, PNG, WebP, atau AVIF dengan ukuran maksimal 8 MB.", "Choose a JPG, PNG, WebP, or AVIF file up to 8 MB.", "请选择不超过 8 MB 的 JPG、PNG、WebP 或 AVIF 文件。", "8MB以下のJPG、PNG、WebP、AVIFファイルを選択してください。", "최대 8MB의 JPG, PNG, WebP 또는 AVIF 파일을 선택하세요.", "Choisissez un fichier JPG, PNG, WebP ou AVIF de 8 Mo maximum.", "Wähle eine JPG-, PNG-, WebP- oder AVIF-Datei mit maximal 8 MB.", "Escolha um arquivo JPG, PNG, WebP ou AVIF de até 8 MB.", "اختر ملف JPG أو PNG أو WebP أو AVIF بحجم لا يتجاوز 8 ميجابايت."],
  ["Banner berhasil disimpan.", "Banner berhasil disimpan.", "Banner saved successfully.", "横幅已成功保存。", "バナーを保存しました。", "배너가 저장되었습니다.", "Bannière enregistrée avec succès.", "Banner erfolgreich gespeichert.", "Banner salvo com sucesso.", "تم حفظ اللافتة بنجاح."],
  ["Banner gagal disimpan.", "Banner gagal disimpan.", "Banner could not be saved.", "无法保存横幅。", "バナーを保存できませんでした。", "배너를 저장하지 못했습니다.", "Impossible d’enregistrer la bannière.", "Banner konnte nicht gespeichert werden.", "Não foi possível salvar o banner.", "تعذر حفظ اللافتة."],
  ["Hapus banner ini secara permanen?", "Hapus banner ini secara permanen?", "Permanently delete this banner?", "永久删除此横幅？", "このバナーを完全に削除しますか？", "이 배너를 영구적으로 삭제하시겠습니까?", "Supprimer définitivement cette bannière ?", "Dieses Banner dauerhaft löschen?", "Excluir este banner permanentemente?", "هل تريد حذف هذه اللافتة نهائيًا؟"],
  ["Banner berhasil dihapus.", "Banner berhasil dihapus.", "Banner deleted successfully.", "横幅已删除。", "バナーを削除しました。", "배너가 삭제되었습니다.", "Bannière supprimée avec succès.", "Banner erfolgreich gelöscht.", "Banner excluído com sucesso.", "تم حذف اللافتة بنجاح."],
  ["Menyimpan…", "Menyimpan…", "Saving…", "正在保存……", "保存中…", "저장 중...", "Enregistrement…", "Wird gespeichert …", "Salvando…", "جارٍ الحفظ..."],
  ["Menyimpan...", "Menyimpan...", "Saving...", "正在保存……", "保存中…", "저장 중...", "Enregistrement...", "Wird gespeichert ...", "Salvando...", "جارٍ الحفظ..."],
  ["Produk berhasil disimpan.", "Produk berhasil disimpan.", "Product saved successfully.", "产品已成功保存。", "商品を保存しました。", "제품이 저장되었습니다.", "Produit enregistré avec succès.", "Produkt erfolgreich gespeichert.", "Produto salvo com sucesso.", "تم حفظ المنتج بنجاح."],
  ["Produk gagal disimpan.", "Produk gagal disimpan.", "Product could not be saved.", "无法保存产品。", "商品を保存できませんでした。", "제품을 저장하지 못했습니다.", "Impossible d’enregistrer le produit.", "Produkt konnte nicht gespeichert werden.", "Não foi possível salvar o produto.", "تعذر حفظ المنتج."],
  ["Status produk diperbarui.", "Status produk diperbarui.", "Product status updated.", "产品状态已更新。", "商品ステータスを更新しました。", "제품 상태가 업데이트되었습니다.", "Statut du produit mis à jour.", "Produktstatus aktualisiert.", "Status do produto atualizado.", "تم تحديث حالة المنتج."],
  ["Kategori ditambahkan.", "Kategori ditambahkan.", "Category added.", "类别已添加。", "カテゴリーを追加しました。", "카테고리가 추가되었습니다.", "Catégorie ajoutée.", "Kategorie hinzugefügt.", "Categoria adicionada.", "تمت إضافة الفئة."],
  ["Status kategori diperbarui.", "Status kategori diperbarui.", "Category status updated.", "类别状态已更新。", "カテゴリーのステータスを更新しました。", "카테고리 상태가 업데이트되었습니다.", "Statut de la catégorie mis à jour.", "Kategor status aktualisiert.", "Status da categoria atualizado.", "تم تحديث حالة الفئة."],
  ["Jenis produk ditambahkan.", "Jenis produk ditambahkan.", "Product type added.", "产品类型已添加。", "商品タイプを追加しました。", "제품 유형이 추가되었습니다.", "Type de produit ajouté.", "Produkttyp hinzugefügt.", "Tipo de produto adicionado.", "تمت إضافة نوع المنتج."],
  ["Status jenis produk diperbarui.", "Status jenis produk diperbarui.", "Product type status updated.", "产品类型状态已更新。", "商品タイプのステータスを更新しました。", "제품 유형 상태가 업데이트되었습니다.", "Statut du type de produit mis à jour.", "Status des Produkttyps aktualisiert.", "Status do tipo de produto atualizado.", "تم تحديث حالة نوع المنتج."],
  ["Pemetaan kategori ditambahkan.", "Pemetaan kategori ditambahkan.", "Category mapping added.", "类别映射已添加。", "カテゴリーのマッピングを追加しました。", "카테고리 매핑이 추가되었습니다.", "Correspondance de catégorie ajoutée.", "Kategoriezuordnung hinzugefügt.", "Mapeamento de categoria adicionado.", "تمت إضافة ربط الفئة."],
  ["Hapus hubungan jenis dan kategori ini? Produk yang masih menggunakan hubungan tersebut dapat mencegah penghapusan.", "Hapus hubungan jenis dan kategori ini? Produk yang masih menggunakan hubungan tersebut dapat mencegah penghapusan.", "Delete this type and category relationship? Products still using it may prevent deletion.", "删除此类型与类别的关联？仍在使用该关联的产品可能会阻止删除。", "この種類とカテゴリーの関連付けを削除しますか？使用中の商品がある場合、削除できないことがあります。", "이 유형과 카테고리의 연결을 삭제할까요? 해당 연결을 사용하는 제품이 있으면 삭제하지 못할 수 있습니다.", "Supprimer cette relation entre type et catégorie ? Les produits qui l’utilisent encore peuvent empêcher sa suppression.", "Diese Zuordnung zwischen Typ und Kategorie löschen? Produkte, die sie noch verwenden, können die Löschung verhindern.", "Excluir esta relação entre tipo e categoria? Produtos que ainda a utilizam podem impedir a exclusão.", "هل تريد حذف العلاقة بين النوع والفئة؟ قد تمنع المنتجات التي لا تزال تستخدمها عملية الحذف."],
  ["Pemetaan dihapus.", "Pemetaan dihapus.", "Mapping deleted.", "映射已删除。", "マッピングを削除しました。", "매핑이 삭제되었습니다.", "Correspondance supprimée.", "Zuordnung gelöscht.", "Mapeamento excluído.", "تم حذف الربط."],
  ["Catatan wajib diisi saat menolak revisi.", "Catatan wajib diisi saat menolak revisi.", "A note is required when rejecting a revision.", "拒绝修改时必须填写备注。", "変更を却下する場合はメモが必須です。", "수정을 거부할 때는 메모가 필요합니다.", "Une note est obligatoire pour rejeter une révision.", "Beim Ablehnen einer Überarbeitung ist eine Notiz erforderlich.", "É obrigatório incluir uma observação ao rejeitar uma revisão.", "يجب إدخال ملاحظة عند رفض التعديل."],
  ["Revisi disetujui.", "Revisi disetujui.", "Revision approved.", "修改已批准。", "変更を承認しました。", "수정이 승인되었습니다.", "Révision approuvée.", "Überarbeitung genehmigt.", "Revisão aprovada.", "تمت الموافقة على التعديل."],
  ["Revisi ditolak.", "Revisi ditolak.", "Revision rejected.", "修改已拒绝。", "変更を却下しました。", "수정이 거부되었습니다.", "Révision rejetée.", "Überarbeitung abgelehnt.", "Revisão rejeitada.", "تم رفض التعديل."],
  ["Direktori pengguna demo belum tersedia pada sesi ini.", "Direktori pengguna demo belum tersedia pada sesi ini.", "The demo user directory is not available in this session.", "此会话中无法使用演示用户目录。", "このセッションではデモユーザーディレクトリを利用できません。", "이 세션에서는 데모 사용자 디렉터리를 사용할 수 없습니다.", "L’annuaire des utilisateurs de démonstration n’est pas disponible pour cette session.", "Das Demo-Benutzerverzeichnis ist in dieser Sitzung nicht verfügbar.", "O diretório de usuários de demonstração não está disponível nesta sessão.", "دليل المستخدمين التجريبي غير متاح في هذه الجلسة."],
  ["Belum ada akun.", "Belum ada akun.", "No accounts yet.", "暂无账户。", "アカウントはまだありません。", "아직 계정이 없습니다.", "Aucun compte pour le moment.", "Noch keine Konten.", "Ainda não há contas.", "لا توجد حسابات بعد."],
  ["Tanpa email", "Tanpa email", "No email", "无电子邮件", "メールアドレスなし", "이메일 없음", "Sans e-mail", "Keine E-Mail", "Sem e-mail", "بلا بريد إلكتروني"],
  ["Admin utama yang sedang digunakan", "Admin utama yang sedang digunakan", "Current primary administrator", "当前主管理员", "現在使用中のメイン管理者", "현재 사용 중인 기본 관리자", "Administrateur principal actuel", "Aktueller Hauptadministrator", "Administrador principal atual", "المسؤول الرئيسي الحالي"],
  ["Admin utama / legacy", "Admin utama / lama", "Primary / legacy admin", "主要管理员 / 旧版", "メイン / 旧管理者", "기본 / 레거시 관리자", "Administrateur principal / ancien", "Haupt-/Legacy-Admin", "Administrador principal / legado", "المسؤول الرئيسي / القديم"],
  ["Turunkan ke Member", "Turunkan ke Member", "Demote to member", "降级为会员", "メンバーに変更", "회원으로 강등", "Rétrograder en membre", "Zum Mitglied herabstufen", "Rebaixar para membro", "تخفيض إلى عضو"],
  ["Turunkan role", "Turunkan role", "Demote role", "降低角色", "ロールを降格", "역할 강등", "Rétrograder le rôle", "Rolle herabstufen", "Rebaixar função", "خفض الدور"],
  ["Role Member standar · tidak dapat dipromosikan menjadi Admin", "Peran Member standar · tidak dapat dipromosikan menjadi Admin", "Standard member role · cannot be promoted to admin", "标准会员角色 · 无法提升为管理员", "標準メンバーロール · 管理者に昇格できません", "표준 회원 역할 · 관리자로 승격할 수 없습니다", "Rôle membre standard · ne peut pas être promu administrateur", "Standard-Mitgliedsrolle · kann nicht zum Admin befördert werden", "Função padrão de membro · não pode ser promovido a administrador", "دور عضو قياسي · لا يمكن ترقيته إلى مسؤول"],
  ["Role pengguna berhasil diperbarui. Pengguna mungkin perlu masuk ulang agar token diperbarui.", "Peran pengguna berhasil diperbarui. Pengguna mungkin perlu masuk ulang agar token diperbarui.", "User role updated. The user may need to sign in again to refresh their token.", "用户角色已更新。用户可能需要重新登录以刷新令牌。", "ユーザーのロールを更新しました。トークンを更新するため、再ログインが必要な場合があります。", "사용자 역할이 업데이트되었습니다. 토큰을 갱신하려면 사용자가 다시 로그인해야 할 수 있습니다.", "Rôle utilisateur mis à jour. L’utilisateur devra peut-être se reconnecter pour actualiser son jeton.", "Benutzerrolle aktualisiert. Der Benutzer muss sich möglicherweise erneut anmelden, um sein Token zu aktualisieren.", "Função do usuário atualizada. Talvez seja necessário entrar novamente para atualizar o token.", "تم تحديث دور المستخدم. قد يحتاج المستخدم إلى تسجيل الدخول مجددًا لتحديث الرمز."],
  ["Backend Gicomm aktif. Role, kepemilikan listing, dan moderasi diperiksa di server. Upload file belum termasuk lingkup P0.", "Backend Gicomm aktif. Peran, kepemilikan listing, dan moderasi diperiksa di server. Upload file belum termasuk lingkup P0.", "Gicomm backend is active. Roles, listing ownership, and moderation are verified on the server. File uploads are outside the P0 scope.", "Gicomm 后端已启用。角色、商品所有权和审核均在服务器端验证。文件上传不属于 P0 范围。", "Gicommのバックエンドは稼働中です。ロール、出品者、モデレーションはサーバーで確認されます。ファイルアップロードはP0の対象外です。", "Gicomm 백엔드가 활성화되었습니다. 역할, 등록 항목 소유권 및 검토는 서버에서 확인됩니다. 파일 업로드는 P0 범위에 포함되지 않습니다.", "Le backend de Gicomm est actif. Les rôles, la propriété des annonces et la modération sont vérifiés côté serveur. Le téléversement de fichiers est hors périmètre P0.", "Das Gicomm-Backend ist aktiv. Rollen, Angebotsinhaberschaft und Moderation werden serverseitig geprüft. Datei-Uploads gehören nicht zum P0-Umfang.", "O backend da Gicomm está ativo. Funções, propriedade dos anúncios e moderação são verificadas no servidor. O envio de arquivos está fora do escopo P0.", "النظام الخلفي لـ Gicomm نشط. يتم التحقق من الأدوار وملكية القوائم والإشراف على الخادم. رفع الملفات خارج نطاق P0."],
  ["Sebagian data admin gagal dimuat:", "Sebagian data admin gagal dimuat:", "Some admin data failed to load:", "部分管理员数据加载失败：", "一部の管理者データを読み込めませんでした：", "일부 관리자 데이터를 불러오지 못했습니다:", "Certaines données d’administration n’ont pas pu être chargées :", "Einige Admin-Daten konnten nicht geladen werden:", "Falha ao carregar alguns dados do administrador:", "تعذر تحميل بعض بيانات المسؤول:"],
  ["Belum ada akun", "Belum ada akun", "No account yet", "暂无账户", "アカウントはまだありません", "아직 계정이 없습니다", "Aucun compte pour le moment", "Noch kein Konto", "Ainda não há conta", "لا يوجد حساب بعد"],
  ["Hapus banner Umum ini secara permanen?", "Hapus banner Umum ini secara permanen?", "Permanently delete this General banner?", "永久删除此普通横幅？", "この一般バナーを完全に削除しますか？", "이 일반 배너를 영구적으로 삭제하시겠습니까?", "Supprimer définitivement cette bannière générale ?", "Dieses allgemeine Banner dauerhaft löschen?", "Excluir este banner geral permanentemente?", "هل تريد حذف هذه اللافتة العامة نهائيًا؟"],
  ["Hapus banner Komersial ini secara permanen?", "Hapus banner Komersial ini secara permanen?", "Permanently delete this Commercial banner?", "永久删除此商业横幅？", "この商用バナーを完全に削除しますか？", "이 상업용 배너를 영구적으로 삭제하시겠습니까?", "Supprimer définitivement cette bannière commerciale ?", "Dieses kommerzielle Banner dauerhaft löschen?", "Excluir este banner comercial permanentemente?", "هل تريد حذف هذه اللافتة التجارية نهائيًا؟"],
  ["Pesan langsung belum diaktifkan. Informasi bantuan dan pembaruan resmi dapat kamu temukan di", "Pesan langsung belum diaktifkan. Informasi bantuan dan pembaruan resmi dapat kamu temukan di", "Direct messages are not enabled yet. You can find help and official updates in", "私信功能尚未启用。你可以在此处查看帮助和官方更新：", "ダイレクトメッセージはまだ有効になっていません。ヘルプと公式アップデートはこちらで確認できます：", "다이렉트 메시지는 아직 활성화되지 않았습니다. 도움말과 공식 업데이트는 여기에서 확인할 수 있습니다:", "Les messages directs ne sont pas encore activés. Consultez l’aide et les mises à jour officielles dans", "Direktnachrichten sind noch nicht aktiviert. Hilfe und offizielle Updates findest du hier:", "As mensagens diretas ainda não estão habilitadas. Você encontra ajuda e atualizações oficiais em", "الرسائل المباشرة غير مفعّلة بعد. يمكنك العثور على المساعدة والتحديثات الرسمية في"],
  ["Pusat pesan Gicomm", "Pusat pesan Gicomm", "Gicomm message center", "Gicomm 消息中心", "Gicommメッセージセンター", "Gicomm 메시지 센터", "Centre de messages Gicomm", "Gicomm-Nachrichtenzentrale", "Central de mensagens Gicomm", "مركز رسائل Gicomm"],
  ["Belum ada notifikasi", "Belum ada notifikasi", "No notifications yet", "暂无通知", "通知はまだありません", "아직 알림이 없습니다", "Aucune notification pour le moment", "Noch keine Benachrichtigungen", "Ainda não há notificações", "لا توجد إشعارات بعد"],
  ["Pembaruan akun, status listing, dan informasi marketplace akan muncul di sini setelah pusat notifikasi diaktifkan.", "Pembaruan akun, status listing, dan informasi marketplace akan muncul di sini setelah pusat notifikasi diaktifkan.", "Account updates, listing status, and marketplace information will appear here once notifications are enabled.", "启用通知中心后，账户更新、商品状态和市场信息将在此显示。", "通知センターが有効になると、アカウントの更新、出品状況、マーケットプレイス情報がここに表示されます。", "알림 센터가 활성화되면 계정 업데이트, 등록 상태 및 마켓플레이스 정보가 여기에 표시됩니다.", "Les mises à jour du compte, l’état des annonces et les informations du catalogue apparaîtront ici une fois le centre de notifications activé.", "Kontoupdates, Angebotsstatus und Marktplatzinformationen erscheinen hier, sobald das Benachrichtigungszentrum aktiviert ist.", "Atualizações da conta, status dos anúncios e informações do marketplace aparecerão aqui quando a central de notificações for ativada.", "ستظهر هنا تحديثات الحساب وحالة القوائم ومعلومات السوق بعد تفعيل مركز الإشعارات."],
  ["Koneksi katalog berhasil diperbarui.", "Koneksi katalog berhasil diperbarui.", "Catalog connection updated successfully.", "目录连接已成功更新。", "カタログ接続を更新しました。", "카탈로그 연결이 업데이트되었습니다.", "Connexion au catalogue mise à jour.", "Katalogverbindung erfolgreich aktualisiert.", "Conexão do catálogo atualizada com sucesso.", "تم تحديث اتصال الكتالوج بنجاح."],
  ["Layanan katalog masih belum tersedia.", "Layanan katalog masih belum tersedia.", "The catalog service is still unavailable.", "目录服务仍不可用。", "カタログサービスはまだ利用できません。", "카탈로그 서비스를 아직 사용할 수 없습니다.", "Le service de catalogue est toujours indisponible.", "Der Katalogdienst ist weiterhin nicht verfügbar.", "O serviço de catálogo ainda está indisponível.", "لا تزال خدمة الكتالوج غير متاحة."],
  ["Etalase belum terhubung ke layanan katalog.", "Etalase belum terhubung ke layanan katalog.", "The marketplace is not connected to the catalog service.", "商品区尚未连接目录服务。", "マーケットプレイスがカタログサービスに接続されていません。", "마켓플레이스가 카탈로그 서비스에 연결되지 않았습니다.", "Le catalogue n’est pas connecté au service de produits.", "Der Marktplatz ist nicht mit dem Katalogdienst verbunden.", "A vitrine não está conectada ao serviço de catálogo.", "السوق غير متصل بخدمة الكتالوج."],
  ["Kategori tetap bisa dijelajahi, tetapi data produk dan akun belum tersedia di alamat ini. Periksa koneksi layanan lalu coba lagi.", "Kategori tetap bisa dijelajahi, tetapi data produk dan akun belum tersedia di alamat ini. Periksa koneksi layanan lalu coba lagi.", "You can still browse categories, but product and account data are not available at this address. Check the service connection and try again.", "你仍可浏览类别，但此地址无法获取产品和账户数据。请检查服务连接后重试。", "カテゴリーは引き続き閲覧できますが、このアドレスでは商品とアカウントのデータを利用できません。サービス接続を確認して再試行してください。", "카테고리는 계속 둘러볼 수 있지만 이 주소에서는 제품 및 계정 데이터를 사용할 수 없습니다. 서비스 연결을 확인하고 다시 시도하세요.", "Vous pouvez toujours parcourir les catégories, mais les données des produits et des comptes ne sont pas disponibles à cette adresse. Vérifiez la connexion au service et réessayez.", "Du kannst weiterhin Kategorien durchsuchen, aber Produkt- und Kontodaten sind unter dieser Adresse nicht verfügbar. Prüfe die Dienstverbindung und versuche es erneut.", "Você ainda pode explorar as categorias, mas os dados de produtos e contas não estão disponíveis neste endereço. Verifique a conexão do serviço e tente novamente.", "لا يزال بإمكانك تصفح الفئات، لكن بيانات المنتجات والحسابات غير متاحة على هذا العنوان. تحقق من اتصال الخدمة ثم أعد المحاولة."],
  ["Memuat karya digital...", "Memuat karya digital...", "Loading digital creations...", "正在加载数字作品……", "デジタル作品を読み込み中…", "디지털 창작물 불러오는 중...", "Chargement des créations numériques...", "Digitale Werke werden geladen …", "Carregando criações digitais...", "جارٍ تحميل الأعمال الرقمية..."],
  ["karya tersedia", "karya tersedia", "creations available", "件作品可用", "点の作品が利用可能", "개 작품 이용 가능", "créations disponibles", "Werke verfügbar", "criações disponíveis", "عمل متاح"],
  ["Detail", "Detail", "Details", "详情", "詳細", "상세 정보", "Détails", "Details", "Detalhes", "التفاصيل"],
  ["Karya digital dari kreator Gicomm.", "Karya digital dari kreator Gicomm.", "Digital creation by a Gicomm creator.", "来自 Gicomm 创作者的数字作品。", "Gicommクリエイターによるデジタル作品。", "Gicomm 창작자의 디지털 창작물입니다.", "Création numérique d’un créateur Gicomm.", "Digitales Werk eines Gicomm-Kreativen.", "Criação digital de um criador da Gicomm.", "عمل رقمي من أحد مبدعي Gicomm."],
  ["Karya", "Karya", "Creations", "作品", "作品", "작품", "Créations", "Werke", "Criações", "الأعمال"],
  ["Menyiapkan...", "Menyiapkan...", "Preparing...", "正在准备……", "準備中…", "준비 중...", "Préparation...", "Wird vorbereitet ...", "Preparando...", "جارٍ التحضير..."],
  ["Memeriksa...", "Memeriksa...", "Checking...", "正在检查……", "確認中…", "확인 중...", "Vérification...", "Wird geprüft ...", "Verificando...", "جارٍ التحقق..."],
  ["Lihat", "Lihat", "View", "查看", "見る", "보기", "Voir", "Ansehen", "Ver", "عرض"],
  ["Tampilkan banner", "Tampilkan banner", "Show banner", "显示横幅", "バナーを表示", "배너 표시", "Afficher la bannière", "Banner anzeigen", "Mostrar banner", "عرض اللافتة"],
  ["Banner", "Banner", "Banner", "横幅", "バナー", "배너", "Bannière", "Banner", "Banner", "لافتة"],
  ["BELUM ADA", "BELUM ADA", "NONE YET", "暂无", "まだありません", "아직 없음", "AUCUN POUR LE MOMENT", "NOCH KEINE", "AINDA NÃO HÁ", "لا يوجد بعد"],
  ["Aktivitas terbaru", "Aktivitas terbaru", "Recent activity", "最近活动", "最近のアクティビティ", "최근 활동", "Actividad reciente", "Letzte Aktivitäten", "Atividade recente", "النشاط الأخير"],
  ["Karya digital", "Karya digital", "Digital creations", "数字作品", "デジタル作品", "디지털 창작물", "Créations numériques", "Digitale Werke", "Criações digitais", "أعمال رقمية"],
  ["Tidak ada produk", "Tidak ada produk", "No products", "没有产品", "商品はありません", "제품이 없습니다", "Aucun produit", "Keine Produkte", "Nenhum produto", "لا توجد منتجات"],
  ["Belum ada", "Belum ada", "None yet", "暂无", "まだありません", "아직 없음", "Aucun pour le moment", "Noch keine", "Ainda não há", "لا يوجد بعد"],
  ["Unknown error", "Kesalahan tidak diketahui", "Unknown error", "未知错误", "不明なエラー", "알 수 없는 오류", "Erreur inconnue", "Unbekannter Fehler", "Erro desconhecido", "خطأ غير معروف"],

  ["Ganti ke tema terang", "Ganti ke tema terang", "Switch to light theme", "切换为浅色主题", "ライトテーマに切り替え", "라이트 테마로 전환", "Cambiar al tema claro", "Passer au thème clair", "Zum hellen Design wechseln", "Mudar para o tema claro", "切换浅色主题"],
  ["Ganti ke tema gelap", "Ganti ke tema gelap", "Switch to dark theme", "切换为深色主题", "ダークテーマに切り替え", "다크 테마로 전환", "Cambiar al tema oscuro", "Passer au thème sombre", "Zum dunklen Design wechseln", "Mudar para o tema escuro", "切换深色主题"],
  ["Terbit", "Terbit", "Published", "已发布", "公開済み", "게시됨", "Publicado", "Publié", "Veröffentlicht", "Publicado", "منشور"],
  ["Workspace", "Ruang kerja", "Workspace", "工作区", "ワークスペース", "작업 공간", "Espacio de trabajo", "Espace de travail", "Arbeitsbereich", "Espaço de trabalho", "مساحة العمل"],
  ["Seller", "Penjual", "Seller", "卖家", "販売者", "판매자", "Vendedor", "Vendeur", "Verkäufer", "Vendedor", "بائع"],
  ["Buyer", "Pembeli", "Buyer", "买家", "購入者", "구매자", "Comprador", "Acheteur", "Käufer", "Comprador", "مشتري"],
  ["Gicomm Admin Control Center", "Pusat Kontrol Admin Gicomm", "Gicomm Admin Control Center", "Gicomm 管理控制中心", "Gicomm管理コントロールセンター", "Gicomm 관리자 제어 센터", "Centro de control de administración de Gicomm", "Centre de contrôle administrateur Gicomm", "Gicomm-Admin-Kontrollzentrum", "Central de controle administrativo da Gicomm", "مركز تحكم مسؤولي Gicomm"],
  ["Detail Produk — Gicomm", "Detail Produk — Gicomm", "Product Details — Gicomm", "产品详情 — Gicomm", "商品詳細 — Gicomm", "제품 상세 정보 — Gicomm", "Detalles del producto — Gicomm", "Détails du produit — Gicomm", "Produktdetails — Gicomm", "Detalhes do produto — Gicomm", "تفاصيل المنتج — Gicomm"],
  ["Masuk / Daftar — Gicomm", "Masuk / Daftar — Gicomm", "Sign in / Sign up — Gicomm", "登录 / 注册 — Gicomm", "ログイン / 登録 — Gicomm", "로그인 / 가입 — Gicomm", "Iniciar sesión / Registrarse — Gicomm", "Connexion / Inscription — Gicomm", "Anmelden / Registrieren — Gicomm", "Entrar / Cadastrar — Gicomm", "تسجيل الدخول / إنشاء حساب — Gicomm"],
  ["DIGITAL GOODS MARKETPLACE", "MARKETPLACE PRODUK DIGITAL", "DIGITAL GOODS MARKETPLACE", "数字商品市场", "デジタル商品マーケットプレイス", "디지털 상품 마켓플레이스", "MERCADO DE PRODUCTOS DIGITALES", "MARCHÉ DE PRODUITS NUMÉRIQUES", "MARKTPLATZ FÜR DIGITALE PRODUKTE", "MARKETPLACE DE PRODUTOS DIGITAIS", "سوق المنتجات الرقمية"],
  ["Digital discovery", "Penjelajahan digital", "Digital discovery", "数字探索", "デジタルとの出会い", "디지털 발견", "Descubrimiento digital", "Découverte numérique", "Digitale Entdeckungen", "Descoberta digital", "اكتشاف رقمي"],
  ["CREATE · EXPLORE · COLLECT", "BUAT · JELAJAHI · KUMPULKAN", "CREATE · EXPLORE · COLLECT", "创作 · 探索 · 收藏", "創作 · 発見 · 収集", "만들기 · 탐색 · 수집", "CREA · EXPLORA · COLECCIONA", "CRÉER · EXPLORER · COLLECTIONNER", "ERSCHAFFEN · ENTDECKEN · SAMMELN", "CRIAR · EXPLORAR · COLETAR", "أنشئ · استكشف · اجمع"],
  ["CREATORS", "KREATOR", "CREATORS", "创作者", "クリエイター", "창작자", "CREADORES", "CRÉATEURS", "KREATIVE", "CRIADORES", "المبدعون"],
  ["NEW IDEAS", "IDE BARU", "NEW IDEAS", "新创意", "新しいアイデア", "새로운 아이디어", "NUEVAS IDEAS", "NOUVELLES IDÉES", "NEUE IDEEN", "NOVAS IDEIAS", "أفكار جديدة"],
  ["Discover something meaningful.", "Temukan sesuatu yang bermakna.", "Discover something meaningful.", "发现有意义的内容。", "心に響く何かを見つけよう。", "의미 있는 무언가를 발견하세요.", "Descubre algo significativo.", "Découvrez quelque chose qui a du sens.", "Entdecke etwas Bedeutungsvolles.", "Descubra algo significativo.", "اكتشف شيئًا ذا معنى."],
  ["SECURE ACCOUNT ACCESS", "AKSES AKUN AMAN", "SECURE ACCOUNT ACCESS", "安全账户访问", "安全なアカウントアクセス", "안전한 계정 액세스", "ACCESO SEGURO A LA CUENTA", "ACCÈS SÉCURISÉ AU COMPTE", "SICHERER KONTOZUGRIFF", "ACESSO SEGURO À CONTA", "وصول آمن إلى الحساب"],
  ["← Marketplace", "← Marketplace", "← Marketplace", "← 商城", "← マーケットプレイス", "← 마켓플레이스", "← Catálogo", "← Catalogue", "← Marktplatz", "← Vitrine", "← السوق"],
  ["WELCOME BACK", "SELAMAT DATANG KEMBALI", "WELCOME BACK", "欢迎回来", "おかえりなさい", "다시 오신 것을 환영합니다", "TE DAMOS LA BIENVENIDA", "BON RETOUR", "WILLKOMMEN ZURÜCK", "BOAS-VINDAS DE VOLTA", "مرحبًا بعودتك"],
  ["Sign in to Gicomm.", "Masuk ke Gicomm.", "Sign in to Gicomm.", "登录 Gicomm。", "Gicommにログイン。", "Gicomm에 로그인하세요.", "Inicia sesión en Gicomm.", "Connectez-vous à Gicomm.", "Melde dich bei Gicomm an.", "Entre na Gicomm.", "سجّل الدخول إلى Gicomm."],
  ["Join Gicomm.", "Bergabung dengan Gicomm.", "Join Gicomm.", "加入 Gicomm。", "Gicommに参加。", "Gicomm에 가입하세요.", "Únete a Gicomm.", "Rejoignez Gicomm.", "Werde Teil von Gicomm.", "Entre para a Gicomm.", "انضم إلى Gicomm."],
  ["Set a new password.", "Atur kata sandi baru.", "Set a new password.", "设置新密码。", "新しいパスワードを設定。", "새 비밀번호를 설정하세요.", "Establece una nueva contraseña.", "Définissez un nouveau mot de passe.", "Lege ein neues Passwort fest.", "Defina uma nova senha.", "عيّن كلمة مرور جديدة."],
  ["Reset your password.", "Atur ulang kata sandi.", "Reset your password.", "重置密码。", "パスワードを再設定。", "비밀번호를 재설정하세요.", "Restablece tu contraseña.", "Réinitialisez votre mot de passe.", "Setze dein Passwort zurück.", "Redefina sua senha.", "أعد تعيين كلمة المرور."],
  ["CREATE YOUR ACCOUNT", "BUAT AKUNMU", "CREATE YOUR ACCOUNT", "创建账户", "アカウントを作成", "계정 만들기", "CREA TU CUENTA", "CRÉEZ VOTRE COMPTE", "ERSTELLE DEIN KONTO", "CRIE SUA CONTA", "أنشئ حسابك"],
  ["CHOOSE A NEW PASSWORD", "PILIH KATA SANDI BARU", "CHOOSE A NEW PASSWORD", "选择新密码", "新しいパスワードを選択", "새 비밀번호 선택", "ELIGE UNA NUEVA CONTRASEÑA", "CHOISISSEZ UN NOUVEAU MOT DE PASSE", "WÄHLE EIN NEUES PASSWORT", "ESCOLHA UMA NOVA SENHA", "اختر كلمة مرور جديدة"],
  ["PASSWORD RECOVERY", "PEMULIHAN KATA SANDI", "PASSWORD RECOVERY", "密码恢复", "パスワードの再設定", "비밀번호 복구", "RECUPERACIÓN DE CONTRASEÑA", "RÉCUPÉRATION DU MOT DE PASSE", "PASSWORTWIEDERHERSTELLUNG", "RECUPERAÇÃO DE SENHA", "استعادة كلمة المرور"],
  ["ACCOUNT ACCESS", "AKSES AKUN", "ACCOUNT ACCESS", "账户访问", "アカウントアクセス", "계정 액세스", "ACCESO A LA CUENTA", "ACCÈS AU COMPTE", "KONTOZUGANG", "ACESSO À CONTA", "الوصول إلى الحساب"],
  ["ATAU DENGAN", "ATAU DENGAN", "OR", "或", "または", "또는", "O", "OU", "ODER", "OU", "أو"],
  ["Masuk dengan Google", "Masuk dengan Google", "Sign in with Google", "使用 Google 登录", "Googleでログイン", "Google로 로그인", "Iniciar sesión con Google", "Se connecter avec Google", "Mit Google anmelden", "Entrar com o Google", "تسجيل الدخول باستخدام Google"],
  ["Sign in to Gicomm.", "Masuk ke Gicomm.", "Sign in to Gicomm.", "登录 Gicomm。", "Gicommにログイン。", "Gicomm에 로그인하세요.", "Inicia sesión en Gicomm.", "Connectez-vous à Gicomm.", "Melde dich bei Gicomm an.", "Entre na Gicomm.", "سجّل الدخول إلى Gicomm."],
  ["Already have an account?", "Sudah punya akun?", "Already have an account?", "已有账户？", "すでにアカウントをお持ちですか？", "이미 계정이 있으신가요?", "¿Ya tienes una cuenta?", "Vous avez déjà un compte ?", "Hast du bereits ein Konto?", "Já tem uma conta?", "هل لديك حساب بالفعل؟"],
  ["Continue", "Lanjutkan", "Continue", "继续", "続行", "계속", "Continuar", "Continuer", "Weiter", "Continuar", "متابعة"],
  ["Password", "Kata sandi", "Password", "密码", "パスワード", "비밀번호", "Contraseña", "Mot de passe", "Passwort", "Senha", "كلمة المرور"],
  ["Confirm new password", "Konfirmasi kata sandi baru", "Confirm new password", "确认新密码", "新しいパスワードを確認", "새 비밀번호 확인", "Confirma la nueva contraseña", "Confirmez le nouveau mot de passe", "Neues Passwort bestätigen", "Confirme a nova senha", "تأكيد كلمة المرور الجديدة"],
  ["New password", "Kata sandi baru", "New password", "新密码", "新しいパスワード", "새 비밀번호", "Nueva contraseña", "Nouveau mot de passe", "Neues Passwort", "Nova senha", "كلمة مرور جديدة"],
  ["Enter your account email and we will send a recovery link.", "Masukkan email akunmu dan kami akan mengirimkan tautan pemulihan.", "Enter your account email and we will send a recovery link.", "输入账户邮箱，我们将发送恢复链接。", "アカウントのメールアドレスを入力すると、再設定リンクをお送りします。", "계정 이메일을 입력하면 복구 링크를 보내드립니다.", "Introduce el correo de tu cuenta y te enviaremos un enlace de recuperación.", "Saisissez l’adresse e-mail de votre compte et nous vous enverrons un lien de récupération.", "Gib die E-Mail-Adresse deines Kontos ein. Wir senden dir einen Wiederherstellungslink.", "Digite o e-mail da sua conta e enviaremos um link de recuperação.", "أدخل البريد الإلكتروني لحسابك وسنرسل رابط الاسترداد."],
  ["Continue with Google", "Lanjutkan dengan Google", "Continue with Google", "使用 Google 继续", "Googleで続行", "Google로 계속", "Continuar con Google", "Continuer avec Google", "Mit Google fortfahren", "Continuar com o Google", "المتابعة باستخدام Google"],
  ["Digital marketplace for everyone.", "Marketplace digital untuk semua orang.", "Digital marketplace for everyone.", "面向所有人的数字市场。", "誰もが利用できるデジタルマーケットプレイス。", "모두를 위한 디지털 마켓플레이스.", "Un mercado digital para todos.", "Un marché numérique pour tous.", "Ein digitaler Marktplatz für alle.", "Marketplace digital para todos.", "سوق رقمي للجميع."],
  ["Create your account to discover and manage digital products.", "Buat akun untuk menemukan dan mengelola produk digital.", "Create your account to discover and manage digital products.", "创建账户以发现和管理数字产品。", "アカウントを作成してデジタル商品を見つけ、管理しましょう。", "계정을 만들어 디지털 제품을 발견하고 관리하세요.", "Crea una cuenta para descubrir y gestionar productos digitales.", "Créez un compte pour découvrir et gérer des produits numériques.", "Erstelle ein Konto, um digitale Produkte zu entdecken und zu verwalten.", "Crie uma conta para descobrir e gerenciar produtos digitais.", "أنشئ حسابًا لاكتشاف المنتجات الرقمية وإدارتها."],
  ["Access your library, saved products, and dashboard.", "Akses perpustakaan, produk tersimpan, dan dasbor akunmu.", "Access your library, saved products, and dashboard.", "访问你的资料库、收藏产品和控制台。", "ライブラリ、保存した商品、ダッシュボードにアクセスできます。", "라이브러리, 저장된 제품 및 대시보드에 액세스하세요.", "Accede a tu biblioteca, productos guardados y panel.", "Accédez à votre bibliothèque, à vos produits enregistrés et à votre tableau de bord.", "Greife auf deine Bibliothek, gespeicherten Produkte und dein Dashboard zu.", "Acesse sua biblioteca, produtos salvos e painel.", "ادخل إلى مكتبتك والمنتجات المحفوظة ولوحة التحكم."],
  ["Choose a new password for your Gicomm account.", "Pilih kata sandi baru untuk akun Gicomm.", "Choose a new password for your Gicomm account.", "为你的 Gicomm 账户选择新密码。", "Gicommアカウントの新しいパスワードを設定してください。", "Gicomm 계정의 새 비밀번호를 설정하세요.", "Elige una nueva contraseña para tu cuenta de Gicomm.", "Choisissez un nouveau mot de passe pour votre compte Gicomm.", "Wähle ein neues Passwort für dein Gicomm-Konto.", "Escolha uma nova senha para sua conta Gicomm.", "اختر كلمة مرور جديدة لحساب Gicomm."],
  ["Pusat pesan", "Pusat pesan", "Message center", "消息中心", "メッセージセンター", "메시지 센터", "Centro de mensajes", "Centre de messages", "Nachrichtenzentrale", "Central de mensagens", "مركز الرسائل"],
  ["Halaman tidak ditemukan", "Halaman tidak ditemukan", "Page not found", "页面未找到", "ページが見つかりません", "페이지를 찾을 수 없습니다", "Página no encontrada", "Page introuvable", "Seite nicht gefunden", "Página não encontrada", "الصفحة غير موجودة"],
  ["Gicomm beranda","Beranda Gicomm","Gicomm home","Gicomm 首页","Gicommホーム","Gicomm 홈","Inicio de Gicomm","Accueil Gicomm","Gicomm-Startseite","Início da Gicomm","الصفحة الرئيسية لـ Gicomm"],
  ["Pilih akses akun","Pilih akses akun","Choose account access","选择账户访问方式","アカウントのアクセス方法を選択","계정 액세스 선택","Elige el acceso a tu cuenta","Choisir le mode d’accès au compte","Kontozugriff auswählen","Escolha o acesso à conta","اختر طريقة الوصول إلى الحساب"],
  ["Urutkan produk","Urutkan produk","Sort products","排序产品","商品を並べ替え","제품 정렬","Ordenar productos","Trier les produits","Produkte sortieren","Ordenar produtos","ترتيب المنتجات"],
  ["Tampilan katalog","Tampilan katalog","Catalog view","目录视图","カタログ表示","카탈로그 보기","Vista del catálogo","Vue du catalogue","Katalogansicht","Visualização do catálogo","عرض الكتالوج"],
  ["Tampilan grid","Tampilan kisi","Grid view","网格视图","グリッド表示","그리드 보기","Vista de cuadrícula","Vue en grille","Rasteransicht","Visualização em grade","عرض الشبكة"],
  ["Tampilan daftar","Tampilan daftar","List view","列表视图","リスト表示","목록 보기","Vista de lista","Vue en liste","Listenansicht","Visualização em lista","عرض القائمة"],
  ["Kembali ke beranda","Kembali ke beranda","Back to home","返回首页","ホームに戻る","홈으로 돌아가기","Volver al inicio","Retour à l’accueil","Zurück zur Startseite","Voltar ao início","العودة إلى الصفحة الرئيسية"],
  ["Banner tanpa deskripsi","Banner tanpa deskripsi","Banner without a description","无描述横幅","説明のないバナー","설명이 없는 배너","Banner sin descripción","Bannière sans description","Banner ohne Beschreibung","Banner sem descrição","لافتة بلا وصف"],
  ["Tanpa tautan tujuan","Tanpa tautan tujuan","No destination link","没有目标链接","リンク先なし","연결 대상 없음","Sin enlace de destino","Aucun lien de destination","Kein Ziellink","Sem link de destino","لا يوجد رابط وجهة"],
  ["Belum ada transaksi","Belum ada transaksi","No transactions yet","暂无交易","取引はまだありません","아직 거래가 없습니다","Aún no hay transacciones","Aucune transaction pour le moment","Noch keine Transaktionen","Ainda não há transações","لا توجد معاملات بعد"],
  ["Memuat wishlist","Memuat wishlist","Loading wishlist","正在加载愿望清单","お気に入りを読み込み中","위시리스트 불러오는 중","Cargando la lista de deseos","Chargement de la liste de souhaits","Wunschliste wird geladen","Carregando a lista de desejos","جارٍ تحميل قائمة الأمنيات"],
  ["Memuat wishlist...","Memuat wishlist...","Loading wishlist...","正在加载愿望清单……","お気に入りを読み込み中…","위시리스트 불러오는 중...","Cargando la lista de deseos...","Chargement de la liste de souhaits...","Wunschliste wird geladen...","Carregando a lista de desejos...","جارٍ تحميل قائمة الأمنيات..."],
  ["Belum diaktifkan","Belum diaktifkan","Not enabled yet","尚未启用","まだ有効になっていません","아직 활성화되지 않음","Aún no está habilitado","Pas encore activé","Noch nicht aktiviert","Ainda não foi habilitado","لم يتم تفعيله بعد"],
  ["Listings","Listing","Listings","商品列表","出品","등록 항목","Anuncios","Annonces","Angebote","Anúncios","القوائم"],
  ["Produk kreator","Produk kreator","Creator products","创作者产品","クリエイターの商品","창작자 제품","Productos del creador","Produits du créateur","Produkte des Erstellers","Produtos do criador","منتجات المبدع"],
  ["Akses sesuai role","Akses sesuai peran","Access based on role","根据角色访问","役割に応じたアクセス","역할에 따른 액세스","Acceso según el rol","Accès selon le rôle","Zugriff je nach Rolle","Acesso conforme a função","الوصول حسب الدور"],
  ["Library belum tersedia","Perpustakaan belum tersedia","Library is not available yet","资料库尚不可用","ライブラリはまだ利用できません","라이브러리를 아직 사용할 수 없습니다","La biblioteca aún no está disponible","La bibliothèque n’est pas encore disponible","Die Bibliothek ist noch nicht verfügbar","A biblioteca ainda não está disponível","المكتبة غير متاحة بعد"],
  ["Riwayat pembelian dan hak akses unduhan akan diaktifkan setelah sistem transaksi selesai dibangun.","Riwayat pembelian dan hak akses unduhan akan diaktifkan setelah sistem transaksi selesai dibangun.","Purchase history and download entitlements will be enabled once the transaction system is complete.","交易系统完成后，将启用购买记录和下载权限。","取引システムの完成後、購入履歴とダウンロード権限が有効になります。","거래 시스템이 완성되면 구매 내역 및 다운로드 권한이 활성화됩니다.","El historial de compras y los permisos de descarga se habilitarán cuando se complete el sistema de transacciones.","L’historique des achats et les droits de téléchargement seront activés une fois le système de transaction terminé.","Kaufhistorie und Downloadberechtigungen werden aktiviert, sobald das Transaktionssystem fertiggestellt ist.","O histórico de compras e as permissões de download serão ativados quando o sistema de transações estiver concluído.","سيتم تفعيل سجل الشراء وصلاحيات التنزيل بعد اكتمال نظام المعاملات."],
  ["Jelajahi produk ↗","Jelajahi produk ↗","Explore products ↗","浏览产品 ↗","商品を探す ↗","제품 둘러보기 ↗","Explorar productos ↗","Explorer les produits ↗","Produkte entdecken ↗","Explorar produtos ↗","استكشف المنتجات ↗"],
  ["Produk dalam wishlist","Produk dalam wishlist","Products in wishlist","愿望清单中的产品","お気に入りの商品","위시리스트에 저장된 제품","Productos en la lista de deseos","Produits dans la liste de souhaits","Produkte auf der Wunschliste","Produtos na lista de desejos","المنتجات في قائمة الأمنيات"],
  ["Produk tidak lagi tersedia","Produk tidak lagi tersedia","Product is no longer available","产品已不再提供","商品は現在ご利用いただけません","제품을 더 이상 사용할 수 없습니다","El producto ya no está disponible","Le produit n’est plus disponible","Produkt ist nicht mehr verfügbar","O produto não está mais disponível","المنتج لم يعد متاحًا"],
  ["Produk yang ditarik dari etalase tidak ditampilkan dalam wishlist publik.","Produk yang ditarik dari etalase tidak ditampilkan dalam wishlist publik.","Products withdrawn from the marketplace are not shown in public wishlists.","从商品区撤下的产品不会显示在公开愿望清单中。","マーケットプレイスから取り下げられた商品は、公開ウィッシュリストには表示されません。","마켓플레이스에서 철회된 제품은 공개 위시리스트에 표시되지 않습니다.","Los productos retirados del catálogo no aparecen en las listas de deseos públicas.","Les produits retirés du catalogue n’apparaissent pas dans les listes de souhaits publiques.","Vom Marktplatz entfernte Produkte werden nicht in öffentlichen Wunschlisten angezeigt.","Produtos removidos da vitrine não aparecem em listas de desejos públicas.","لا تظهر المنتجات المسحوبة من السوق في قوائم الأمنيات العامة."],
  ["Memuat ruang kreator...","Memuat ruang kreator...","Loading creator workspace...","正在加载创作者工作区……","クリエイタースペースを読み込み中…","창작자 작업 공간 불러오는 중...","Cargando el espacio del creador...","Chargement de l’espace créateur...","Creator-Bereich wird geladen...","Carregando o espaço do criador...","جارٍ تحميل مساحة المبدعين..."],
  ["Ruang kreator tersedia untuk akun Seller.","Ruang kreator tersedia untuk akun Penjual.","The creator workspace is available to seller accounts.","创作者工作区仅对卖家账户开放。","クリエイタースペースは販売者アカウントで利用できます。","창작자 작업 공간은 판매자 계정에서 사용할 수 있습니다.","El espacio del creador está disponible para cuentas de vendedor.","L’espace créateur est réservé aux comptes vendeurs.","Der Creator-Bereich steht Verkäuferkonten zur Verfügung.","O espaço do criador está disponível para contas de vendedor.","مساحة المبدعين متاحة لحسابات البائعين."],
  ["SELLER STUDIO","STUDIO PENJUAL","SELLER STUDIO","卖家工作室","セラースタジオ","셀러 스튜디오","ESTUDIO DEL VENDEDOR","ESPACE VENDEUR","VERKÄUFERSTUDIO","PAINEL DO VENDEDOR","استوديو البائع"],
  ["Buat listing produk","Buat listing produk","Create product listing","创建产品列表","商品を出品","제품 등록 만들기","Crear anuncio de producto","Créer une annonce produit","Produktangebot erstellen","Criar anúncio de produto","إنشاء قائمة منتج"],
  ["Lengkapi informasi produk digital. Listing baru akan disimpan sebagai draft.","Lengkapi informasi produk digital. Listing baru akan disimpan sebagai draf.","Complete the digital product information. The new listing will be saved as a draft.","请完善数字产品信息。新商品将保存为草稿。","デジタル商品の情報を入力してください。新しい出品は下書きとして保存されます。","디지털 제품 정보를 입력하세요. 새 등록 항목은 초안으로 저장됩니다.","Completa la información del producto digital. El nuevo anuncio se guardará como borrador.","Complétez les informations du produit numérique. La nouvelle annonce sera enregistrée comme brouillon.","Vervollständige die Angaben zum digitalen Produkt. Das neue Angebot wird als Entwurf gespeichert.","Complete as informações do produto digital. O novo anúncio será salvo como rascunho.","أكمل معلومات المنتج الرقمي. سيتم حفظ القائمة الجديدة كمسودة."],
  ["Upload file dan pembayaran belum diaktifkan.","Upload file dan pembayaran belum diaktifkan.","File uploads and payments are not enabled yet.","文件上传和付款功能尚未启用。","ファイルのアップロードと決済はまだ有効になっていません。","파일 업로드 및 결제 기능은 아직 활성화되지 않았습니다.","La carga de archivos y los pagos aún no están habilitados.","Le téléversement de fichiers et les paiements ne sont pas encore activés.","Datei-Uploads und Zahlungen sind noch nicht aktiviert.","O envio de arquivos e os pagamentos ainda não estão habilitados.","لم يتم تفعيل رفع الملفات والمدفوعات بعد."],
  ["Produk saya","Produk saya","My products","我的产品","マイ商品","내 제품","Mis productos","Mes produits","Meine Produkte","Meus produtos","منتجاتي"],
  ["Buat listing pertama untuk memulai etalase kreatormu.","Buat listing pertama untuk memulai etalase kreatormu.","Create your first listing to start your creator storefront.","创建第一个商品，开始搭建创作者店铺。","最初の商品を登録して、クリエイターショップを始めましょう。","첫 등록 항목을 만들어 창작자 스토어를 시작하세요.","Crea tu primer anuncio para iniciar tu escaparate de creador.","Créez votre première annonce pour lancer votre vitrine de créateur.","Erstelle dein erstes Angebot, um deinen Creator-Shop zu starten.","Crie seu primeiro anúncio para iniciar sua vitrine de criador.","أنشئ قائمتك الأولى لبدء واجهة متجرك كمبدع."],
  ["Buat listing pertama","Buat listing pertama","Create your first listing","创建第一个商品","最初の商品を登録","첫 등록 항목 만들기","Crea tu primer anuncio","Créez votre première annonce","Erstelle dein erstes Angebot","Crie seu primeiro anúncio","أنشئ قائمتك الأولى"],
  ["Belum ada sistem pesanan","Belum ada sistem pesanan","Order system is not available yet","订单系统尚不可用","注文システムはまだ利用できません","주문 시스템을 아직 사용할 수 없습니다","El sistema de pedidos aún no está disponible","Le système de commande n’est pas encore disponible","Das Bestellsystem ist noch nicht verfügbar","O sistema de pedidos ainda não está disponível","نظام الطلبات غير متاح بعد"],
  ["Gicomm belum meminta atau memproses pembayaran pada tahap P0.","Gicomm belum meminta atau memproses pembayaran pada tahap P0.","Gicomm does not request or process payments in the P0 phase.","Gicomm 在 P0 阶段不会请求或处理付款。","GicommはP0段階では支払いを要求または処理しません。","Gicomm은 P0 단계에서 결제를 요청하거나 처리하지 않습니다.","Gicomm no solicita ni procesa pagos durante la fase P0.","Gicomm ne demande ni ne traite de paiements pendant la phase P0.","Gicomm fordert oder verarbeitet in der P0-Phase keine Zahlungen.","A Gicomm não solicita nem processa pagamentos na fase P0.","لا تطلب Gicomm المدفوعات ولا تعالجها في مرحلة P0."],
  ["Profil akun","Profil akun","Account profile","账户资料","アカウントプロフィール","계정 프로필","Perfil de la cuenta","Profil du compte","Kontoprofil","Perfil da conta","ملف الحساب"],
  ["Nama:","Nama:","Name:","姓名：","名前：","이름:","Nombre:","Nom :","Name:","Nome:","الاسم:"],
  ["Email:","Email:","Email:","电子邮件：","メールアドレス：","이메일:","Correo electrónico:","E-mail :","E-Mail:","E-mail:","البريد الإلكتروني:"],
  ["Role:","Peran:","Role:","角色：","役割：","역할:","Rol:","Rôle :","Rolle:","Função:","الدور:"],
  ["Belum ada kategori untuk jenis ini","Belum ada kategori untuk jenis ini","No categories are available for this type","此类型暂无类别","この種類に該当するカテゴリーはありません","이 유형에 사용할 수 있는 카테고리가 없습니다","No hay categorías disponibles para este tipo","Aucune catégorie n’est disponible pour ce type","Für diesen Typ sind keine Kategorien verfügbar","Não há categorias disponíveis para este tipo","لا توجد فئات متاحة لهذا النوع"],
  ["Ajukan review","Ajukan peninjauan","Submit for review","提交审核","審査に提出","검토 요청","Enviar para revisión","Soumettre à l’examen","Zur Prüfung einreichen","Enviar para análise","إرسال للمراجعة"],
  ["Menunggu proses moderasi atau telah diterbitkan","Menunggu proses moderasi atau telah diterbitkan","Awaiting moderation or already published","等待审核或已发布","審査中または公開済み","검토 대기 중이거나 이미 게시됨","En espera de moderación o ya publicado","En attente de modération ou déjà publié","Wartet auf Moderation oder wurde bereits veröffentlicht","Aguardando moderação ou já publicado","بانتظار الإشراف أو تم نشره بالفعل"],
  ["Banner tidak dapat dimuat","Banner tidak dapat dimuat","Banners could not be loaded","无法加载横幅","バナーを読み込めませんでした","배너를 불러올 수 없습니다","No se pudieron cargar los banners","Impossible de charger les bannières","Banner konnten nicht geladen werden","Não foi possível carregar os banners","تعذر تحميل اللافتات"],
  ["Belum ada banner","Belum ada banner","No banners yet","暂无横幅","バナーはまだありません","아직 배너가 없습니다","Aún no hay banners","Aucune bannière pour le moment","Noch keine Banner","Ainda não há banners","لا توجد لافتات بعد"],
  ["Tambahkan banner umum atau komersial untuk mulai mengisi slot kampanye beranda.","Tambahkan banner umum atau komersial untuk mulai mengisi slot kampanye beranda.","Add a general or commercial banner to start filling the homepage campaign slots.","添加普通或商业横幅，以开始填充首页活动位置。","ホームページのキャンペーン枠に表示する一般または商用バナーを追加してください。","홈페이지 캠페인 슬롯을 채우려면 일반 또는 상업용 배너를 추가하세요.","Añade un banner general o comercial para empezar a completar los espacios de campaña de la página principal.","Ajoutez une bannière générale ou commerciale pour commencer à remplir les emplacements de campagne de la page d’accueil.","Füge ein allgemeines oder kommerzielles Banner hinzu, um die Kampagnenplätze auf der Startseite zu füllen.","Adicione um banner geral ou comercial para começar a preencher os espaços de campanha da página inicial.","أضف لافتة عامة أو تجارية لبدء ملء مواضع الحملات في الصفحة الرئيسية."],
  ["Memuat antrean...","Memuat antrean...","Loading queue...","正在加载队列……","キューを読み込み中…","대기열 불러오는 중...","Cargando la cola...","Chargement de la file...","Warteschlange wird geladen...","Carregando a fila...","جارٍ تحميل قائمة الانتظار..."],
  ["Jenis tidak diketahui","Jenis tidak diketahui","Unknown type","未知类型","不明な種類","알 수 없는 유형","Tipo desconocido","Type inconnu","Unbekannter Typ","Tipo desconhecido","نوع غير معروف"],
  ["Usulan:","Usulan:","Proposal:","提案：","提案：","제안:","Propuesta:","Proposition :","Vorschlag:","Proposta:","مقترح:"],
  ["Memuat akun pengguna...","Memuat akun pengguna...","Loading user accounts...","正在加载用户账户……","ユーザーアカウントを読み込み中…","사용자 계정 불러오는 중...","Cargando cuentas de usuario...","Chargement des comptes utilisateurs...","Benutzerkonten werden geladen...","Carregando contas de usuário...","جارٍ تحميل حسابات المستخدمين..."],
  ["Belum pernah","Belum pernah","Never","从未","未ログイン","없음","Nunca","Jamais","Nie","Nunca","مطلقًا"],
  ["Tanpa email","Tanpa email","No email","无电子邮件","メールアドレスなし","이메일 없음","Sin correo electrónico","Sans e-mail","Keine E-Mail","Sem e-mail","بلا بريد إلكتروني"],
  ["Admin utama yang sedang digunakan","Admin utama yang sedang digunakan","Current primary administrator","当前主管理员","現在使用中のメイン管理者","현재 사용 중인 기본 관리자","Administrador principal actual","Administrateur principal actuel","Aktueller Hauptadministrator","Administrador principal atual","المسؤول الرئيسي الحالي"],
  ["Admin utama / legacy","Admin utama / lama","Primary / legacy admin","主要管理员 / 旧版","メイン / 旧管理者","기본 / 레거시 관리자","Administrador principal / heredado","Administrateur principal / ancien","Haupt-/Legacy-Administrator","Administrador principal / legado","المسؤول الرئيسي / القديم"],
  ["Turunkan ke Member","Turunkan ke Anggota","Demote to member","降级为会员","メンバーに変更","회원으로 강등","Degradar a miembro","Rétrograder en membre","Zum Mitglied herabstufen","Rebaixar para membro","تخفيض إلى عضو"],
  ["Turunkan role","Turunkan peran","Demote role","降低角色","ロールを降格","역할 강등","Degradar el rol","Rétrograder le rôle","Rolle herabstufen","Rebaixar função","خفض الدور"],
  ["Catatan, wajib jika ditolak","Catatan, wajib jika ditolak","Notes, required when rejecting","备注，拒绝时必填","メモ（却下時は必須）","메모, 거부 시 필수","Notas, obligatorias al rechazar","Notes, obligatoires en cas de refus","Notiz, bei Ablehnung erforderlich","Observações, obrigatórias ao rejeitar","ملاحظات، مطلوبة عند الرفض"],
  ["Catatan wajib diisi saat menolak revisi.","Catatan wajib diisi saat menolak revisi.","A note is required when rejecting a revision.","拒绝修改时必须填写备注。","変更を却下する場合はメモが必須です。","수정을 거부할 때는 메모가 필요합니다.","Debes añadir una nota al rechazar una revisión.","Une note est obligatoire pour rejeter une révision.","Beim Ablehnen einer Überarbeitung ist eine Notiz erforderlich.","É obrigatório incluir uma observação ao rejeitar uma revisão.","يجب إدخال ملاحظة عند رفض التعديل."],
  ["Tujuan:","Tujuan:","Destination:","目标：","リンク先：","대상:","Destino:","Destination :","Ziel:","Destino:","الوجهة:"],
  ["Muat ulang","Muat ulang","Refresh","刷新","再読み込み","새로고침","Actualizar","Actualiser","Aktualisieren","Atualizar","تحديث"],
  ["Memuat karya digital...","Memuat karya digital...","Loading digital creations...","正在加载数字作品……","デジタル作品を読み込み中…","디지털 창작물 불러오는 중...","Cargando creaciones digitales...","Chargement des créations numériques...","Digitale Werke werden geladen...","Carregando criações digitais...","جارٍ تحميل الأعمال الرقمية..."],
  ["Memeriksa...","Memeriksa...","Checking...","正在检查……","確認中…","확인 중...","Comprobando...","Vérification...","Wird geprüft...","Verificando...","جارٍ التحقق..."],
  ["Karya digital dari kreator Gicomm.","Karya digital dari kreator Gicomm.","Digital creation by a Gicomm creator.","来自 Gicomm 创作者的数字作品。","Gicommクリエイターによるデジタル作品。","Gicomm 창작자의 디지털 창작물입니다.","Creación digital de un creador de Gicomm.","Création numérique d’un créateur Gicomm.","Digitales Werk eines Gicomm-Kreativen.","Criação digital de um criador da Gicomm.","عمل رقمي من أحد مبدعي Gicomm."],
  ["Kreator belum menambahkan deskripsi untuk produk ini.","Kreator belum menambahkan deskripsi untuk produk ini.","The creator has not added a description for this product.","创作者尚未为此产品添加描述。","クリエイターはこの商品に説明を追加していません。","창작자가 이 제품에 대한 설명을 추가하지 않았습니다.","El creador no ha añadido una descripción para este producto.","Le créateur n’a pas ajouté de description pour ce produit.","Der Ersteller hat diesem Produkt noch keine Beschreibung hinzugefügt.","O criador ainda não adicionou uma descrição para este produto.","لم يضف المبدع وصفًا لهذا المنتج."],
  ["Tautan produk tidak valid.","Tautan produk tidak valid.","Invalid product link.","产品链接无效。","商品リンクが無効です。","제품 링크가 올바르지 않습니다.","Enlace de producto no válido.","Lien du produit invalide.","Ungültiger Produktlink.","Link do produto inválido.","رابط المنتج غير صالح."],
  ["Produk tidak ditemukan atau belum dipublikasikan.","Produk tidak ditemukan atau belum dipublikasikan.","Product not found or not yet published.","未找到产品或产品尚未发布。","商品が見つからないか、まだ公開されていません。","제품을 찾을 수 없거나 아직 게시되지 않았습니다.","Producto no encontrado o aún no publicado.","Produit introuvable ou pas encore publié.","Produkt nicht gefunden oder noch nicht veröffentlicht.","Produto não encontrado ou ainda não publicado.","المنتج غير موجود أو لم يتم نشره بعد."],
  ["Detail produk gagal dimuat.","Detail produk gagal dimuat.","Product details could not be loaded.","无法加载产品详情。","商品詳細を読み込めませんでした。","제품 상세 정보를 불러오지 못했습니다.","No se pudieron cargar los detalles del producto.","Impossible de charger les détails du produit.","Produktdetails konnten nicht geladen werden.","Não foi possível carregar os detalhes do produto.","تعذر تحميل تفاصيل المنتج."],
  ["Kembali ke etalase","Kembali ke etalase","Back to marketplace","返回商品区","マーケットプレイスに戻る","마켓플레이스로 돌아가기","Volver al catálogo","Retour au catalogue","Zurück zum Marktplatz","Voltar à vitrine","العودة إلى السوق"],
  ["Detail produk","Detail produk","Product details","产品详情","商品詳細","제품 상세 정보","Detalles del producto","Détails du produit","Produktdetails","Detalhes do produto","تفاصيل المنتج"],
  ["Memuat detail produk...","Memuat detail produk...","Loading product details...","正在加载产品详情……","商品詳細を読み込み中…","제품 상세 정보 불러오는 중...","Cargando detalles del producto...","Chargement des détails du produit...","Produktdetails werden geladen...","Carregando detalhes do produto...","جارٍ تحميل تفاصيل المنتج..."],
  ["discovery","penemuan","discovery","探索","発見","발견","descubrimiento","découverte","Entdeckung","descoberta","اكتشاف"],
  ["Discover. Trade. Grow.","Temukan. Perdagangkan. Berkembang.","Discover. Trade. Grow.","发现。交易。成长。","発見する。取引する。成長する。","발견하고. 거래하고. 성장하세요.","Descubre. Intercambia. Crece.","Découvrez. Échangez. Progressez.","Entdecken. Handeln. Wachsen.","Descubra. Negocie. Cresça.","اكتشف. تبادل. انمُ."],
  ["Breadcrumb","Jejak navigasi","Breadcrumb","面包屑导航","パンくずリスト","이동 경로","Ruta de navegación","Fil d’Ariane","Navigationspfad","Trilha de navegação","مسار التنقل"],
  ["Gicomm — Dashboard","Gicomm — Dasbor","Gicomm — Dashboard","Gicomm — 控制台","Gicomm — ダッシュボード","Gicomm — 대시보드","Gicomm — Panel","Gicomm — Tableau de bord","Gicomm — Dashboard","Gicomm — Painel","Gicomm — لوحة التحكم"],
  ["Urutan","Urutan","Order","顺序","順序","순서","Orden","Ordre","Reihenfolge","Ordem","الترتيب"],
  ["Belum ada produk. Tambahkan produk pertama untuk mulai membangun katalog.","Belum ada produk. Tambahkan produk pertama untuk mulai membangun katalog.","No products yet. Add your first product to start building the catalog.","暂无产品。添加第一个产品以开始构建目录。","商品はまだありません。最初の商品を追加してカタログを作成しましょう。","아직 제품이 없습니다. 첫 제품을 추가해 카탈로그를 만들어 보세요.","Aún no hay productos. Añade tu primer producto para empezar a crear el catálogo.","Aucun produit pour le moment. Ajoutez votre premier produit pour commencer le catalogue.","Noch keine Produkte. Füge dein erstes Produkt hinzu, um den Katalog aufzubauen.","Ainda não há produtos. Adicione seu primeiro produto para começar a montar o catálogo.","لا توجد منتجات بعد. أضف منتجك الأول لبدء إنشاء الكتالوج."],
  ["Belum ada akun.","Belum ada akun.","No accounts yet.","暂无账户。","アカウントはまだありません。","아직 계정이 없습니다.","Aún no hay cuentas.","Aucun compte pour le moment.","Noch keine Konten.","Ainda não há contas.","لا توجد حسابات بعد."],
  ["Menyiapkan etalase...","","","","","","Preparando el catálogo...","","","",""],
  ["Ruang untuk karya digital berikutnya.","","","","","","Un espacio para la próxima creación digital.","","","",""],
  ["Belum ada produk yang dipublikasikan. Listing yang lolos proses peninjauan akan tampil di sini.","","","","","","Aún no hay productos publicados. Los anuncios que superen la revisión aparecerán aquí.","","","",""],
  ["Punya karya untuk dibagikan? Mulai di sini","","","","","","¿Tienes algo que compartir? Empieza aquí.","","","",""],
  ["Belum ada karya yang cocok.","","","","","","No se encontraron creaciones que coincidan.","","","",""],
  ["Ubah kata kunci atau pilih kategori yang berbeda.","","","","","","Cambia los términos de búsqueda o elige otra categoría.","","","",""],
  ["Hapus pencarian dan filter","","","","","","Borrar búsqueda y filtros","","","",""],
  ["Temukan karya dengan caramu.","","","","","","Descubre creaciones a tu manera.","","","",""],
  ["Pengalaman sederhana untuk mengenal karya dan kreatornya.","","","","","","Una forma sencilla de conocer las creaciones y a quienes las crean.","","","",""],
  ["Gunakan pencarian dan kategori untuk menemukan produk digital yang relevan dengan kebutuhanmu.","","","","","","Usa la búsqueda y las categorías para encontrar productos digitales que se ajusten a tus necesidades.","","","",""],
  ["Kenali karyanya","","","","","","Conoce la creación","","","",""],
  ["Baca detail produk, lihat jenis karya, dan kenali kreator yang membuatnya.","","","","","","Consulta los detalles del producto, explora su formato y conoce a la persona que lo creó.","","","",""],
  ["Simpan pilihan","","","","","","Guarda tus selecciones","","","",""],
  ["Masuk ke akun untuk menyimpan produk menarik di wishlist pribadimu.","","","","","","Inicia sesión para guardar los productos que te interesan en tu lista de deseos.","","","",""],
  ["Punya karya digital untuk dibagikan?","","","","","","¿Tienes una creación digital para compartir?","","","",""],
  ["Bangun etalase, perkenalkan karya, dan kembangkan audiens bersama komunitas Gicomm.","","","","","","Crea tu escaparate, presenta tu trabajo y amplía tu audiencia junto con la comunidad Gicomm.","","","",""],
  ["Kelola listing sendiri","","","","","","Gestiona tus propios anuncios","","","",""],
  ["Ajukan karya untuk ditinjau","","","","","","Envía tus creaciones para revisión","","","",""],
  ["Bangun identitas kreator","","","","","","Construye tu identidad como creador","","","",""],
  ["Mulai berjualan","","","","","","Empieza a vender","","","",""],
  ["Registrasi sebagai Seller","","","","","","Regístrate como vendedor","","","",""],
  ["INFORMASI GICOMM","","","","","","INFORMACIÓN DE GICOMM","","","",""],
  ["Yang perlu kamu ketahui","","","","","","Lo que necesitas saber","","","",""],
  ["Gicomm berfokus pada produk digital: aplikasi, e-book, game, serta film dan media digital.","","","","","","Gicomm se centra en productos digitales: aplicaciones, libros electrónicos, juegos, películas y medios digitales.","","","",""],
  ["Bagaimana cara menyimpan produk?","","","","","","¿Cómo puedo guardar un producto?","","","",""],
  ["Masuk atau buat akun, lalu tekan tombol simpan pada produk yang ingin dimasukkan ke wishlist.","","","","","","Inicia sesión o crea una cuenta y pulsa el botón de guardar del producto que quieras añadir a tu lista de deseos.","","","",""],
  ["Bagaimana cara menjadi kreator?","","","","","","¿Cómo puedo convertirme en creador?","","","",""],
  ["Buka menu Mulai berjualan dan buat akun Seller. Listing yang dikirim akan melalui proses peninjauan sebelum dapat tampil di etalase.","","","","","","Abre la opción «Empezar a vender» y crea una cuenta de vendedor. Los anuncios enviados se revisan antes de aparecer en el catálogo.","","","",""],
  ["Fitur checkout, pembayaran, dan pengiriman file digital belum diaktifkan pada tahap saat ini.","","","","","","Las funciones de compra, pago y entrega de archivos digitales aún no están habilitadas en esta etapa.","","","",""],
  ["Ruang untuk menemukan karya digital dan mendukung kreator di baliknya.","","","","","","Un espacio para descubrir creaciones digitales y apoyar a quienes las crean.","","","",""],
  ["Cara kerja","","","","","","Cómo funciona","","","",""],
  ["Tentang Seller Studio","","","","","","Acerca de Seller Studio","","","",""],
  ["Kembali ke atas","","","","","","Volver arriba","","","",""],
  ["Marketplace karya digital · Dibuat untuk kreator dan penjelajah.","","","","","","Mercado de creaciones digitales · Creado para creadores y exploradores.","","","",""],
  ["Gicomm — Semua Karya Digital","","","","","","Gicomm — Todas las creaciones digitales","","","",""],
  ["Tentang Gicomm","","","","","","Acerca de Gicomm","","","",""],
  ["Temukan karya.","","","","","","Descubre creaciones.","","","",""],
  ["Dukung kreator.","","","","","","Apoya a los creadores.","","","",""],
  ["Satu tempat untuk menjelajahi aplikasi, e-book, game, film, dan aset digital berkualitas.","","","","","","Un solo lugar para explorar aplicaciones, libros electrónicos, juegos, películas y recursos digitales de calidad.","","","",""],
  ["Akses library, wishlist, dan ruang akun Gicomm milikmu.","","","","","","Accede a tu biblioteca, lista de deseos y espacio de cuenta de Gicomm.","","","",""],
  ["Minimal 12 karakter","","","","","","Mínimo 12 caracteres","","","",""],
  ["Gunakan password yang kuat, unik, dan minimal 12 karakter.","","","","","","Usa una contraseña segura y única de al menos 12 caracteres.","","","",""],
  ["Session tersimpan aman di perangkat ini.","","","","","","Tu sesión se guarda de forma segura en este dispositivo.","","","",""],
  ["Memeriksa ketersediaan Google Sign-In…","","","","","","Comprobando la disponibilidad de Google Sign-In…","","","",""],
  ["Akun Buyer dan Seller dapat dibuat melalui formulir ini. Akses Admin hanya diberikan oleh pengelola platform dan tidak dapat dipilih saat registrasi.","","","","","","Puedes crear cuentas de comprador y vendedor con este formulario. El acceso de administrador solo lo concede el equipo de la plataforma y no se puede elegir durante el registro.","","","",""],
  ["Belum punya akun?","","","","","","¿Aún no tienes una cuenta?","","","",""],
  ["Sudah punya akun?","","","","","","¿Ya tienes una cuenta?","","","",""],
  ["Kembali masuk","","","","","","Volver a iniciar sesión","","","",""],
  ["Please wait…","","","","","","Espera…","","","",""],
  ["Masukkan nama tampilan terlebih dahulu.","","","","","","Introduce primero un nombre para mostrar.","","","",""],
  ["Password harus terdiri dari minimal 12 karakter.","","","","","","La contraseña debe tener al menos 12 caracteres.","","","",""],
  ["Akun berhasil dibuat. Selamat datang di Gicomm.","","","","","","Tu cuenta se ha creado correctamente. Te damos la bienvenida a Gicomm.","","","",""],
  ["If an account exists for that email, a password recovery link has been sent.","","","","","","Si existe una cuenta asociada a ese correo electrónico, se ha enviado un enlace para restablecer la contraseña.","","","",""],
  ["The passwords do not match.","","","","","","Las contraseñas no coinciden.","","","",""],
  ["Use a password with at least 12 characters.","","","","","","Usa una contraseña de al menos 12 caracteres.","","","",""],
  ["Password updated. You can now sign in with your new password.","","","","","","La contraseña se ha actualizado. Ya puedes iniciar sesión con tu nueva contraseña.","","","",""],
  ["Authentication failed. Please try again.","","","","","","La autenticación ha fallado. Inténtalo de nuevo.","","","",""],
  ["Welcome back.","","","","","","Te damos la bienvenida de nuevo.","","","",""],
  ["Kelola akun, wishlist, dan ruang kreator Gicomm. Checkout dan pembayaran akan hadir pada tahap berikutnya.","","","","","","Gestiona tu cuenta, tu lista de deseos y tu espacio de creador en Gicomm. Las funciones de compra y pago llegarán en una etapa posterior.","","","",""],
  ["Latest updates from your demo workspace.","","","","","","Últimas novedades de tu espacio de trabajo de demostración.","","","",""],
  ["Export","","","","","","Exportar","","","",""],
  ["Identitas Gicomm","","","","","","Identidad de Gicomm","","","",""],
  ["Sesi akun dikelola oleh layanan backend Gicomm.","","","","","","Las sesiones de la cuenta son gestionadas por el servicio backend de Gicomm.","","","",""],
  ["Now","","","","","","Ahora","","","",""],
  ["Pending","","","","","","Pendiente","","","",""],
  ["Marketplace digital","","","","","","Mercado digital","","","",""],
  ["Jelajahi katalog dan akses ruang kerja sesuai peran akunmu.","","","","","","Explora el catálogo y accede al espacio de trabajo correspondiente al rol de tu cuenta.","","","",""],
  ["Profile completion pending","","","","","","Pendiente de completar el perfil","","","",""],
  ["NEXT PHASE","","","","","","PRÓXIMA ETAPA","","","",""],
  ["Live marketplace data","","","","","","Datos del marketplace en tiempo real","","","",""],
  ["View marketplace","","","","","","Ver marketplace","","","",""],
  ["Product recommendations will appear here after the live catalog is connected.","","","","","","Las recomendaciones de productos aparecerán aquí cuando se conecte el catálogo en tiempo real.","","","",""],
  ["Identitas Gicomm dan aktivitas lokapasar digital.","","","","","","Identidad de Gicomm y actividad del mercado digital.","","","",""],
  ["Koleksi produk yang kamu peroleh akan muncul di sini.","","","","","","Los productos que adquieras aparecerán aquí.","","","",""],
  ["Wishlist produk digital yang ingin kamu kunjungi lagi.","","","","","","Tu lista de deseos de productos digitales para volver a consultar.","","","",""],
  ["Sistem checkout dan pembayaran belum diaktifkan.","","","","","","Los sistemas de compra y pago aún no están habilitados.","","","",""],
  ["Kelola listing produk digital dan ajukan untuk moderasi.","","","","","","Gestiona los anuncios de productos digitales y envíalos a moderación.","","","",""],
  ["Informasi identitas akun Gicomm.","","","","","","Información de identidad de tu cuenta de Gicomm.","","","",""],
  ["Akun Gicomm aktif","","","","","","La cuenta de Gicomm está activa","","","",""],
  ["Jelajahi produk digital, simpan karya favorit, atau kelola listing sesuai peran akunmu.","","","","","","Explora productos digitales, guarda tus favoritos o gestiona anuncios según el rol de tu cuenta.","","","",""],
  ["Library saya","","","","","","Mi biblioteca","","","",""],
  ["Produk tersimpan","","","","","","Productos guardados","","","",""],
  ["Wishlist belum dapat dimuat","","","","","","No se pudo cargar la lista de deseos","","","",""],
  ["Wishlist masih kosong","","","","","","Tu lista de deseos está vacía","","","",""],
  ["Simpan produk dari etalase untuk menemukannya kembali di sini.","","","","","","Guarda productos del catálogo para volver a encontrarlos aquí.","","","",""],
  ["Jelajahi produk","","","","","","Explorar productos","","","",""],
  ["Produk belum dapat dimuat","","","","","","No se pudieron cargar los productos","","","",""],
  ["Seller Studio belum dapat dimuat","","","","","","No se pudo cargar Seller Studio","","","",""],
  ["Mulai sebagai kreator","","","","","","Empieza como creador","","","",""],
  ["Akun ini terdaftar sebagai Buyer. Keluar lalu buat akun Seller dengan alamat email berbeda untuk mengelola produk digital.","","","","","","Esta cuenta está registrada como comprador. Cierra sesión y crea una cuenta de vendedor con otra dirección de correo electrónico para gestionar productos digitales.","","","",""],
  ["Keluar dan buat akun Seller","","","","","","Cerrar sesión y crear una cuenta de vendedor","","","",""],
  ["Nama produk","","","","","","Nombre del producto","","","",""],
  ["Contoh: Template desain digital","","","","","","Ejemplo: Plantilla de diseño digital","","","",""],
  ["Jelaskan isi, format, dan manfaat produk","","","","","","Describe el contenido, el formato y las ventajas del producto","","","",""],
  ["Simpan sebagai draft","","","","","","Guardar como borrador","","","",""],
  ["Batal edit","","","","","","Cancelar edición","","","",""],
  ["listing","","","","","","anuncio","","","",""],
  ["Edit draft","","","","","","Editar borrador","","","",""],
  ["Belum ada produk","","","","","","Aún no hay productos","","","",""],
  ["Edit draft produk","","","","","","Editar borrador del producto","","","",""],
  ["Simpan perubahan","","","","","","Guardar cambios","","","",""],
  ["Lengkapi nama, jenis, kategori, dan harga produk dengan benar.","","","","","","Introduce correctamente el nombre, el tipo, la categoría y el precio del producto.","","","",""],
  ["Listing gagal disimpan.","","","","","","No se pudo guardar el anuncio.","","","",""],
  ["Tidak dapat keluar dari akun.","","","","","","No se pudo cerrar la sesión de la cuenta.","","","",""],
  ["Produk gagal diajukan.","","","","","","No se pudo enviar el producto.","","","",""],
  ["Tidak dapat keluar.","","","","","","No se pudo cerrar la sesión.","","","",""],
  ["Dibuat oleh","","","","","","Creado por","","","",""],
  ["Kreator Gicomm","","","","","","Creador de Gicomm","","","",""],
  ["Produk digital","","","","","","Producto digital","","","",""],
  ["Digital","","","","","","Digital","","","",""],
  ["Tersimpan di wishlist","","","","","","Guardado en la lista de deseos","","","",""],
  ["Simpan ke wishlist","","","","","","Guardar en la lista de deseos","","","",""],
  ["Hapus dari wishlist","","","","","","Quitar de la lista de deseos","","","",""],
  ["Beli sekarang","","","","","","Comprar ahora","","","",""],
  ["Checkout dan pembayaran belum diaktifkan. Gicomm belum memiliki order, payment, dan entitlement/download workflow di backend.","","","","","","Las compras y los pagos aún no están habilitados. El backend de Gicomm todavía no cuenta con flujos de pedidos, pagos ni permisos de descarga.","","","",""],
  ["Produk digital terkurasi di Gicomm","","","","","","Productos digitales seleccionados en Gicomm","","","",""],
  ["ADMIN CONTROL CENTER","","","","","","CENTRO DE CONTROL DE ADMINISTRACIÓN","","","",""],
  ["WORKSPACE","","","","","","ESPACIO DE TRABAJO","","","",""],
  ["Banner & Kampanye","","","","","","Banners y campañas","","","",""],
  ["Produk","","","","","","Productos","","","",""],
  ["Jenis produk","","","","","","Tipos de productos","","","",""],
  ["Moderasi revisi","","","","","","Moderación de revisiones","","","",""],
  ["Pengguna & Admin","","","","","","Usuarios y administradores","","","",""],
  ["Kembali ke marketplace","","","","","","Volver al marketplace","","","",""],
  ["Gicomm Admin · Marketplace operations","","","","","","Gicomm Admin · Operaciones del marketplace","","","",""],
  ["GICOMM / ADMINISTRATION","","","","","","GICOMM / ADMINISTRACIÓN","","","",""],
  ["Pantau katalog dan kelola operasional marketplace.","","","","","","Supervisa el catálogo y gestiona las operaciones del marketplace.","","","",""],
  ["ADMIN ACCESS","","","","","","ACCESO DE ADMINISTRACIÓN","","","",""],
  ["SELURUH PRODUK","","","","","","TODOS LOS PRODUCTOS","","","",""],
  ["PRODUK TERBIT","","","","","","PRODUCTOS PUBLICADOS","","","",""],
  ["MENUNGGU REVIEW","","","","","","PENDIENTES DE REVISIÓN","","","",""],
  ["KATEGORI AKTIF","","","","","","CATEGORÍAS ACTIVAS","","","",""],
  ["Draft, review, dan terbit","","","","","","Borradores, en revisión y publicados","","","",""],
  ["Tampil di marketplace","","","","","","Visible en el marketplace","","","",""],
  ["Antrean moderasi","","","","","","Cola de moderación","","","",""],
  ["Pengelompokan katalog","","","","","","Organización del catálogo","","","",""],
  ["QUICK ACTIONS","","","","","","ACCIONES RÁPIDAS","","","",""],
  ["Kelola Gicomm","","","","","","Gestionar Gicomm","","","",""],
  ["Tambah produk","","","","","","Añadir producto","","","",""],
  ["Tambah kategori","","","","","","Añadir categoría","","","",""],
  ["Periksa revisi produk","","","","","","Revisar cambios de productos","","","",""],
  ["Kelola role Admin","","","","","","Gestionar los roles de administrador","","","",""],
  ["STATUS PLATFORM","","","","","","ESTADO DE LA PLATAFORMA","","","",""],
  ["Backend marketplace aktif","","","","","","Backend del marketplace activo","","","",""],
  ["Identitas, akses berbasis role, katalog, taksonomi, dan moderasi diproses oleh layanan backend Gicomm.","","","","","","El servicio backend de Gicomm gestiona la identidad, el acceso basado en roles, el catálogo, la taxonomía y la moderación.","","","",""],
  ["Server sessions","","","","","","Sesiones del servidor","","","",""],
  ["Marketplace database","","","","","","Base de datos del marketplace","","","",""],
  ["Role enforcement","","","","","","Aplicación de controles de acceso por rol","","","",""],
  ["Manajemen produk","","","","","","Gestión de productos","","","",""],
  ["Buat, edit, publikasikan, dan arsipkan produk digital.","","","","","","Crea, edita, publica y archiva productos digitales.","","","",""],
  ["Produk baru","","","","","","Nuevo producto","","","",""],
  ["PRODUCT EDITOR","","","","","","EDITOR DE PRODUCTOS","","","",""],
  ["Tutup","","","","","","Cerrar","","","",""],
  ["Contoh: Paket ikon minimalis","","","","","","Ejemplo: Paquete de iconos minimalistas","","","",""],
  ["Slug","","","","","","Slug","","","",""],
  ["paket-ikon-minimalis","","","","","","paquete-iconos-minimalistas","","","",""],
  ["Kategori","","","","","","Categoría","","","",""],
  ["Status","","","","","","Estado","","","",""],
  ["Draft","","","","","","Borrador","","","",""],
  ["Terbitkan","","","","","","Publicar","","","",""],
  ["Arsipkan","","","","","","Archivar","","","",""],
  ["Deskripsi","","","","","","Descripción","","","",""],
  ["Jelaskan isi, manfaat, dan format produk...","","","","","","Describe el contenido, las ventajas y el formato del producto...","","","",""],
  ["Gambar sampul","","","","","","Imagen de portada","","","",""],
  ["Upload file belum termasuk lingkup P0","","","","","","La carga de archivos no está incluida en el alcance de P0","","","",""],
  ["File digital utama","","","","","","Archivo digital principal","","","",""],
  ["Upload dinonaktifkan pada mode demo","","","","","","Las cargas están deshabilitadas en el modo de demostración","","","",""],
  ["Simpan produk","","","","","","Guardar producto","","","",""],
  ["Mode demo lokal: metadata disimpan sementara. Upload aset dinonaktifkan sampai Storage backend diaktifkan.","","","","","","Modo de demostración local: los metadatos se guardan temporalmente. La carga de recursos está deshabilitada hasta que se active el almacenamiento del backend.","","","",""],
  ["Daftar produk","","","","","","Lista de productos","","","",""],
  ["Cari produk...","","","","","","Buscar productos...","","","",""],
  ["Memuat produk...","","","","","","Cargando productos...","","","",""],
  ["Atur kategori yang tampil pada marketplace.","","","","","","Configura las categorías que aparecen en el marketplace.","","","",""],
  ["Nama kategori","","","","","","Nombre de la categoría","","","",""],
  ["Deskripsi singkat","","","","","","Descripción breve","","","",""],
  ["Kelola format utama produk digital dan hubungannya dengan kategori.","","","","","","Gestiona los formatos principales de los productos digitales y su relación con las categorías.","","","",""],
  ["Nama jenis","","","","","","Nombre del tipo","","","",""],
  ["Contoh: Template","","","","","","Ejemplo: Plantilla","","","",""],
  ["Tambah jenis","","","","","","Añadir tipo","","","",""],
  ["TAXONOMY","","","","","","TAXONOMÍA","","","",""],
  ["Pemetaan jenis ↔ kategori","","","","","","Relación entre tipo y categoría","","","",""],
  ["Jenis","","","","","","Tipo","","","",""],
  ["Hubungkan","","","","","","Vincular","","","",""],
  ["Periksa usulan perubahan produk dari kreator.","","","","","","Revisa las solicitudes de cambio de productos enviadas por los creadores.","","","",""],
  ["Produk / Usulan","","","","","","Producto / Propuesta","","","",""],
  ["Kreator","","","","","","Creador","","","",""],
  ["Perubahan","","","","","","Cambios","","","",""],
  ["Catatan review","","","","","","Notas de revisión","","","",""],
  ["Keputusan","","","","","","Decisión","","","",""],
  ["Banner & kampanye","","","","","","Banners y campañas","","","",""],
  ["Tambahkan, ganti, edit, nonaktifkan, atau hapus gambar banner umum dan komersial.","","","","","","Añade, sustituye, edita, desactiva o elimina imágenes de banners generales y comerciales.","","","",""],
  ["Banner baru","","","","","","Nuevo banner","","","",""],
  ["Template bawaan","","","","","","Plantillas predeterminadas","","","",""],
  ["Gicomm menyediakan dua banner polos: Umum dan Komersial. Unggah gambar pengganti untuk mengubah tampilannya. Banner tidak menampilkan teks atau tombol otomatis.","","","","","","Gicomm ofrece dos banners sencillos: General y Comercial. Sube una imagen de reemplazo para cambiar su apariencia. Los banners no muestran texto ni botones automáticamente.","","","",""],
  ["Pratinjau gambar","","","","","","Vista previa de la imagen","","","",""],
  ["Umum","","","","","","General","","","",""],
  ["Komersial","","","","","","Comercial","","","",""],
  ["Gambar banner","","","","","","Imagen del banner","","","",""],
  ["JPG, PNG, WebP, atau AVIF · maksimal 8 MB. Kosongkan untuk tetap memakai gambar saat ini.","","","","","","JPG, PNG, WebP o AVIF · máximo 8 MB. Déjalo vacío para conservar la imagen actual.","","","",""],
  ["Teks alternatif","","","","","","Texto alternativo","","","",""],
  ["Tujuan klik (opsional)","","","","","","Destino del enlace (opcional)","","","",""],
  ["Aktif di etalase","","","","","","Activo en el marketplace","","","",""],
  ["Simpan banner","","","","","","Guardar banner","","","",""],
  ["Perubahan disimpan ke database backend dan file media pada disk persisten server.","","","","","","Los cambios se guardan en la base de datos del backend y los archivos multimedia en el almacenamiento persistente del servidor.","","","",""],
  ["Banner tersimpan","","","","","","Banners guardados","","","",""],
  ["Memuat banner…","","","","","","Cargando banners…","","","",""],
  ["Kontrol keamanan:","","","","","","Control de seguridad:","","","",""],
  ["perubahan role hanya dilakukan melalui Edge Function server-side. Role tidak dapat diubah dari form profil atau user_metadata.","","","","","","Los cambios de rol solo se realizan mediante una Edge Function en el servidor. Los roles no se pueden cambiar desde los formularios de perfil ni desde user_metadata.","","","",""],
  ["Terdaftar","","","","","","Registrado","","","",""],
  ["Login terakhir","","","","","","Último inicio de sesión","","","",""],
  ["Role","","","","","","Rol","","","",""],
  ["Aksi","","","","","","Acciones","","","",""],
  ["Memuat pengguna...","","","","","","Cargando usuarios...","","","",""],
  ["Tidak ada revisi yang menunggu persetujuan.","","","","","","No hay revisiones pendientes de aprobación.","","","",""],
  ["Setujui","","","","","","Aprobar","","","",""],
  ["Dipublikasikan","","","","","","Publicado","","","",""],
  ["Diarsipkan","","","","","","Archivado","","","",""],
  ["Aktif","","","","","","Activo","","","",""],
  ["Nonaktif","","","","","","Inactivo","","","",""],
  ["Aktifkan","","","","","","Activar","","","",""],
  ["Nonaktifkan","","","","","","Desactivar","","","",""],
  ["Edit","","","","","","Editar","","","",""],
  ["Hapus","","","","","","Eliminar","","","",""],
  ["Pulihkan","","","","","","Restaurar","","","",""],
  ["Belum ada kategori.","","","","","","Aún no hay categorías.","","","",""],
  ["Belum ada jenis produk.","","","","","","Aún no hay tipos de productos.","","","",""],
  ["Belum ada pemetaan.","","","","","","Aún no hay relaciones configuradas.","","","",""],
  ["Hubungkan jenis dan kategori terlebih dahulu","","","","","","Primero, vincula un tipo con una categoría.","","","",""],
  ["Isi teks alternatif banner.","","","","","","Introduce el texto alternativo del banner.","","","",""],
  ["Urutan banner tidak valid.","","","","","","El orden del banner no es válido.","","","",""],
  ["Pilih JPG, PNG, WebP, atau AVIF dengan ukuran maksimal 8 MB.","","","","","","Selecciona un archivo JPG, PNG, WebP o AVIF de hasta 8 MB.","","","",""],
  ["Banner berhasil disimpan.","","","","","","El banner se ha guardado correctamente.","","","",""],
  ["Banner gagal disimpan.","","","","","","No se pudo guardar el banner.","","","",""],
  ["Hapus banner ini secara permanen?","","","","","","¿Eliminar este banner de forma permanente?","","","",""],
  ["Banner berhasil dihapus.","","","","","","El banner se ha eliminado correctamente.","","","",""],
  ["Menyimpan…","","","","","","Guardando…","","","",""],
  ["Menyimpan...","","","","","","Guardando...","","","",""],
  ["Produk berhasil disimpan.","","","","","","El producto se ha guardado correctamente.","","","",""],
  ["Produk gagal disimpan.","","","","","","No se pudo guardar el producto.","","","",""],
  ["Status produk diperbarui.","","","","","","Se ha actualizado el estado del producto.","","","",""],
  ["Kategori ditambahkan.","","","","","","Se ha añadido la categoría.","","","",""],
  ["Status kategori diperbarui.","","","","","","Se ha actualizado el estado de la categoría.","","","",""],
  ["Jenis produk ditambahkan.","","","","","","Se ha añadido el tipo de producto.","","","",""],
  ["Status jenis produk diperbarui.","","","","","","Se ha actualizado el estado del tipo de producto.","","","",""],
  ["Pemetaan kategori ditambahkan.","","","","","","Se ha añadido la relación de categorías.","","","",""],
  ["Hapus hubungan jenis dan kategori ini? Produk yang masih menggunakan hubungan tersebut dapat mencegah penghapusan.","","","","","","¿Eliminar esta relación entre el tipo y la categoría? Los productos que aún la utilicen pueden impedir su eliminación.","","","",""],
  ["Pemetaan dihapus.","","","","","","Se ha eliminado la relación.","","","",""],
  ["Revisi disetujui.","","","","","","Revisión aprobada.","","","",""],
  ["Revisi ditolak.","","","","","","Revisión rechazada.","","","",""],
  ["Role Member standar · tidak dapat dipromosikan menjadi Admin","","","","","","Rol estándar de miembro · no se puede ascender a administrador","","","",""],
  ["Role pengguna berhasil diperbarui. Pengguna mungkin perlu masuk ulang agar token diperbarui.","","","","","","El rol del usuario se ha actualizado. Es posible que tenga que iniciar sesión de nuevo para renovar el token.","","","",""],
  ["Backend Gicomm aktif. Role, kepemilikan listing, dan moderasi diperiksa di server. Upload file belum termasuk lingkup P0.","","","","","","El backend de Gicomm está activo. Los roles, la propiedad de los anuncios y la moderación se verifican en el servidor. La carga de archivos no forma parte del alcance de P0.","","","",""],
  ["Sebagian data admin gagal dimuat:","","","","","","No se pudieron cargar algunos datos de administración:","","","",""],
  ["Belum ada akun","","","","","","Aún no hay cuentas","","","",""],
  ["Hapus banner Umum ini secara permanen?","","","","","","¿Eliminar este banner general de forma permanente?","","","",""],
  ["Hapus banner Komersial ini secara permanen?","","","","","","¿Eliminar este banner comercial de forma permanente?","","","",""],
  ["Pesan langsung belum diaktifkan. Informasi bantuan dan pembaruan resmi dapat kamu temukan di","","","","","","Los mensajes directos aún no están habilitados. Puedes encontrar ayuda y novedades oficiales en","","","",""],
  ["Pusat pesan Gicomm","","","","","","Centro de mensajes de Gicomm","","","",""],
  ["Belum ada notifikasi","","","","","","Aún no hay notificaciones","","","",""],
  ["Pembaruan akun, status listing, dan informasi marketplace akan muncul di sini setelah pusat notifikasi diaktifkan.","","","","","","Las actualizaciones de la cuenta, el estado de los anuncios y la información del marketplace aparecerán aquí cuando se active el centro de notificaciones.","","","",""],
  ["Koneksi katalog berhasil diperbarui.","","","","","","La conexión del catálogo se ha actualizado correctamente.","","","",""],
  ["Layanan katalog masih belum tersedia.","","","","","","El servicio de catálogo todavía no está disponible.","","","",""],
  ["Etalase belum terhubung ke layanan katalog.","","","","","","El marketplace no está conectado al servicio de catálogo.","","","",""],
  ["Detail","","","","","","Detalles","","","",""],
  ["Karya","","","","","","Creaciones","","","",""],
  ["Menyiapkan...","","","","","","Preparando...","","","",""],
  ["Lihat","","","","","","Ver","","","",""],
  ["Tampilkan banner","","","","","","Mostrar banner","","","",""],
  ["Banner","","","","","","Banner","","","",""],
  ["BELUM ADA","","","","","","AÚN NO HAY","","","",""],
  ["Karya digital","","","","","","Creaciones digitales","","","",""],
  ["Tidak ada produk","","","","","","No hay productos","","","",""],
  ["Belum ada","","","","","","Todavía no hay ninguno","","","",""],
  ["Unknown error","","","","","","Error desconocido","","","",""],
  ["Area penjelajahan sudah siap, tetapi layanan data belum tersambung pada alamat ini. Coba muat ulang atau kunjungi kembali setelah layanan aktif.","","","","","","","La zone de navigation est prête, mais le service de données n’est pas connecté à cette adresse. Rechargez la page ou revenez lorsque le service sera disponible.","","",""],
  ["DIBUAT UNTUK PENJELAJAH","","","","","","","CRÉÉ POUR LES EXPLORATEURS","","",""],
  ["Produk apa saja yang tersedia di Gicomm?","","","","","","","Quels types de produits sont proposés sur Gicomm ?","","",""],
  ["Apakah pembelian dan unduhan sudah tersedia?","","","","","","","Les achats et les téléchargements sont-ils déjà disponibles ?","","",""],
  ["Daftar sebagai kreator","","","","","","","S’inscrire comme créateur","","",""],
  ["Akun & bantuan","","","","","","","Compte et assistance","","",""],
  ["Pertanyaan umum","","","","","","","Questions fréquentes","","",""],
  ["Nama tampilan","","","","","","","Nom d’affichage","","",""],
  ["Nama yang ingin ditampilkan","","","","","","","Nom à afficher","","",""],
  ["Jenis akun","","","","","","","Type de compte","","",""],
  ["Buyer — menjelajahi dan menyimpan karya","","","","","","","Acheteur — parcourir et enregistrer des créations","","",""],
  ["Seller — memasarkan karya digital","","","","","","","Vendeur — commercialiser des créations numériques","","",""],
  ["Email","","","","","","","Adresse e-mail","","",""],
  ["Konfirmasi password","","","","","","","Confirmer le mot de passe","","",""],
  ["Konfirmasi kata sandi belum sama.","","","","","","","Les mots de passe ne correspondent pas.","","",""],
  ["Masukkan kembali password","","","","","","","Saisissez à nouveau votre mot de passe","","",""],
  ["Lupa password?","","","","","","","Mot de passe oublié ?","","",""],
  ["Lanjutkan dengan Google","","","","","","","Continuer avec Google","","",""],
  ["Buat akun","","","","","","","Créer un compte","","",""],
  ["Masuk di sini","","","","","","","Se connecter ici","","",""],
  ["Create account","","","","","","","Créer un compte","","",""],
  ["Update password","","","","","","","Mettre à jour le mot de passe","","",""],
  ["Send recovery link","","","","","","","Envoyer le lien de récupération","","",""],
  ["Show","","","","","","","Afficher","","",""],
  ["Hide","","","","","","","Masquer","","",""],
  ["Tampilkan password","","","","","","","Afficher le mot de passe","","",""],
  ["Sembunyikan password","","","","","","","Masquer le mot de passe","","",""],
  ["Gicomm &mdash; Dashboard","","","","","","","Gicomm — Tableau de bord","","",""],
  ["YOUR ACCOUNT","","","","","","","VOTRE COMPTE","","",""],
  ["Explore products","","","","","","","Découvrir les produits","","",""],
  ["Overview","","","","","","","Vue d’ensemble","","",""],
  ["My Library","","","","","","","Ma bibliothèque","","",""],
  ["Saved","","","","","","","Enregistrés","","",""],
  ["Orders","","","","","","","Commandes","","",""],
  ["Selling","","","","","","","Ventes","","",""],
  ["Settings","","","","","","","Paramètres","","",""],
  ["Sign out","","","","","","","Se déconnecter","","",""],
  ["Library","","","","","","","Bibliothèque","","",""],
  ["not connected yet","","","","","","","pas encore connecté","","",""],
  ["Sales","","","","","","","Ventes","","",""],
  ["Recent activity","","","","","","","Activité récente","","",""],
  ["PROFILE","","","","","","","PROFIL","","",""],
  ["Account","","","","","","","Compte","","",""],
  ["Profile editing coming soon","","","","","","","La modification du profil sera bientôt disponible","","",""],
  ["Ringkasan akun","","","","","","","Aperçu du compte","","",""],
  ["Pesanan","","","","","","","Commandes","","",""],
  ["Pengaturan akun","","","","","","","Paramètres du compte","","",""],
  ["Deskripsi","","","","","","","Description","","",""],
  ["Harga (IDR)","","","","","","","Prix (IDR)","","",""],
  ["Harga","","","","","","","Prix","","",""],
  ["Ringkasan","","","","","","","Vue d’ensemble","","",""],
  ["Role pengguna diverifikasi oleh backend. Promosi Admin tidak tersedia melalui panel publik.","","","","","","","Les rôles des utilisateurs sont vérifiés par le backend. La promotion au rôle administrateur n’est pas disponible depuis le panneau public.","","",""],
  ["Akun","","","","","","","Compte","","",""],
  ["Direktori pengguna demo belum tersedia pada sesi ini.","","","","","","","L’annuaire des utilisateurs de démonstration n’est pas disponible pendant cette session.","","",""],
  ["Kategori tetap bisa dijelajahi, tetapi data produk dan akun belum tersedia di alamat ini. Periksa koneksi layanan lalu coba lagi.","","","","","","","Vous pouvez toujours parcourir les catégories, mais les données des produits et des comptes ne sont pas disponibles à cette adresse. Vérifiez la connexion au service, puis réessayez.","","",""],
  ["karya tersedia","","","","","","","créations disponibles","","",""],
  ["Aktivitas terbaru","","","","","","","Activité récente","","",""],
  ["Tolak","","","","","","Rechazar","","","",""],
  ["Menunggu review","","","","","","Pendiente de revisión","","","",""],
  ["Menunggu moderasi","","","","","","En espera de moderación","","","",""],
];

const TAIL_LOCALES = ["es", "fr", "de", "pt-BR", "ar"];
const SPANISH_FALLBACK_KEYS = new Set();
const FRENCH_FALLBACK_KEYS = new Set();

function firstTrailingValueIsSpanish(value) {
  const source = String(value || "");
  const lower = source.toLowerCase();
  if (/[ñ¿¡áíóú]/.test(source)) return true;
  return /\b(hecho|mostrar|ocultar|cuenta|tipo|correo|electrónico|contraseña|comprador|vendedor|creador|guardados|pedidos|ventas|resumen|precio|descripción|perfil|continuar|cerrar|acceso|enlace|búsqueda|publicado|categoría|categorías|deseos|sesión|configuración|inscríbete|regístrate|registrarse|inicia|iniciar|crear|actualizar|elige|selecciona|preguntas|frecuentes|explorar|explora|descubre|creaciones|producto|productos|biblioteca|volver|siguiente|anterior|administrador|usuarios|mensaje|mensajes|notificaciones|página|opciones|ayuda|ninguno|ninguna|registrar|comprar|guardar|buscar|publicar|editar|eliminar|menú|favoritos|correo|información|vacío|vacía|pendiente|activo|inactivo|próximo|próxima|tienes|puedes|está|aquí|todavía|aún|vuelve|envía|restablecer|recuperación|panel|hay|desconocido|desconocida|actividad|archivado|archivada|aprobar|rechazar|ver|cargando|cancelar|abrir|compartir|subir|descargar|archivo|archivos|compras|pago|pagos|compra|vender|ventas|usuario|usuarios|administración|administrador|sistema|seguridad|acerca|registro|crear cuenta|iniciar sesión|disponible|disponibles|error)\b/.test(lower)
    || /\bpara mostrar\b/.test(lower);
}

function normalizeTranslationRow(originalRow) {
  if (originalRow.length !== 10) return { row: originalRow, fallbackLocale: null };
  // The original data omitted either Spanish or French on a row-by-row basis.
  // Detect the first trailing locale, then preserve the ordered DE/PT/AR columns.
  const missingLocale = firstTrailingValueIsSpanish(originalRow[6]) ? "fr" : "es";
  const providedLocales = TAIL_LOCALES.filter((locale) => locale !== missingLocale);
  const provided = Object.fromEntries(
    providedLocales.map((locale, index) => [locale, originalRow[6 + index]])
  );
  const aligned = [
    ...originalRow.slice(0, 6),
    ...TAIL_LOCALES.map((locale) => locale === missingLocale ? originalRow[2] : provided[locale]),
  ];
  return { row: aligned, fallbackLocale: missingLocale };
}

const DICTIONARY = new Map();
for (const originalRow of TRANSLATION_ROWS) {
  const normalized = normalizeTranslationRow(originalRow);
  const row = normalized.row;
  if (row.length !== LANGUAGES.length + 1) continue;
  const key = row[0];
  if (!DICTIONARY.has(key)) {
    DICTIONARY.set(key, Object.fromEntries(LANGUAGES.map((language, index) => [language.code, row[index + 1]])));
    if (normalized.fallbackLocale === "es") SPANISH_FALLBACK_KEYS.add(key);
    if (normalized.fallbackLocale === "fr") FRENCH_FALLBACK_KEYS.add(key);
  } else if (originalRow.length === 11) {
    const entry = DICTIONARY.get(key);
    if (SPANISH_FALLBACK_KEYS.has(key)) {
      entry.es = row[6];
      SPANISH_FALLBACK_KEYS.delete(key);
    }
    if (FRENCH_FALLBACK_KEYS.has(key)) {
      entry.fr = row[7];
      FRENCH_FALLBACK_KEYS.delete(key);
    }
  }
}

const LOCALE_FALLBACKS = {
  id: "id-ID", en: "en-US", "zh-CN": "zh-CN", ja: "ja-JP", ko: "ko-KR",
  es: "es-ES", fr: "fr-FR", de: "de-DE", "pt-BR": "pt-BR", ar: "ar",
};

function normalizeWhitespace(value) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
}

function translateCore(value, language) {
  const source = normalizeWhitespace(value);
  const entry = DICTIONARY.get(source);
  if (entry && entry[language]) return entry[language];
  if (language === "id") return value;

  const patterns = [
    {
      regex: /^(\d[\d.,]*) dari (\d[\d.,]*) karya tersedia$/,
      render: (match, lang) => {
        const variants = {
          en: match[1] + " of " + match[2] + " creations available",
          "zh-CN": "共 " + match[2] + " 件作品，显示 " + match[1] + " 件",
          ja: match[2] + "件中" + match[1] + "件の作品を表示",
          ko: "전체 " + match[2] + "개 중 " + match[1] + "개 작품",
          es: match[1] + " de " + match[2] + " creaciones disponibles",
          fr: match[1] + " sur " + match[2] + " créations disponibles",
          de: match[1] + " von " + match[2] + " verfügbaren Werken",
          "pt-BR": match[1] + " de " + match[2] + " criações disponíveis",
          ar: "عرض " + match[1] + " من أصل " + match[2] + " عمل متاح",
        };
        return variants[lang] || value;
      },
    },
    {
      regex: /^(\d[\d.,]*) karya$/,
      render: (match, lang) => {
        const variants = {
          en: match[1] + " creations", "zh-CN": match[1] + " 件作品", ja: match[1] + "件の作品",
          ko: match[1] + "개 작품", es: match[1] + " creaciones", fr: match[1] + " créations",
          de: match[1] + " Werke", "pt-BR": match[1] + " criações", ar: match[1] + " عمل",
        };
        return variants[lang] || value;
      },
    },
    {
      regex: /^(\d[\d.,]*) listing$/,
      render: (match, lang) => {
        const variants = {
          en: match[1] + " listings", "zh-CN": match[1] + " 个商品", ja: match[1] + "件の出品",
          ko: match[1] + "개 등록 항목", es: match[1] + " anuncios", fr: match[1] + " annonces",
          de: match[1] + " Angebote", "pt-BR": match[1] + " anúncios", ar: match[1] + " قائمة",
        };
        return variants[lang] || value;
      },
    },
    {
      regex: /^Karya (.+)$/,
      render: (match, lang) => {
        const prefixes = {
          en: "Work by ", "zh-CN": "创作者作品：", ja: "作品：", ko: "작품: ",
          es: "Obra de ", fr: "Création de ", de: "Werk von ", "pt-BR": "Criação de ", ar: "عمل من ",
        };
        return (prefixes[lang] || "Karya ") + match[1];
      },
    },
    {
      regex: /^Dibuat oleh (.+)$/,
      render: (match, lang) => {
        const prefixes = {
          en: "Created by ", "zh-CN": "创作者：", ja: "制作：", ko: "제작자: ",
          es: "Creado por ", fr: "Créé par ", de: "Erstellt von ", "pt-BR": "Criado por ", ar: "أنشأه ",
        };
        return (prefixes[lang] || "Dibuat oleh ") + match[1];
      },
    },
    {
      regex: /^Lihat (.+)$/,
      render: (match, lang) => {
        const prefixes = {
          en: "View ", "zh-CN": "查看", ja: "表示：", ko: "보기: ",
          es: "Ver ", fr: "Voir ", de: "Ansehen: ", "pt-BR": "Ver ", ar: "عرض ",
        };
        return (prefixes[lang] || "Lihat ") + match[1];
      },
    },
  ];

  for (const item of patterns) {
    const match = source.match(item.regex);
    if (match) return item.render(match, language);
  }
  return value;
}

export function translateText(value, language = "id") {
  const safeLanguage = LANGUAGE_BY_CODE.has(language) ? language : "id";
  const source = String(value == null ? "" : value);
  if (!source.trim()) return source;
  const leading = source.match(/^\s*/)[0];
  const trailing = source.match(/\s*$/)[0];
  const core = source.slice(leading.length, source.length - trailing.length);
  return leading + translateCore(core, safeLanguage) + trailing;
}

export function getLocaleTag(language = getLanguage()) {
  return LOCALE_FALLBACKS[language] || LOCALE_FALLBACKS.id;
}

export function getLanguage() {
  if (typeof window === "undefined") return "id";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (LANGUAGE_BY_CODE.has(saved)) return saved;
  } catch {}
  return "id";
}

export function t(source, values = {}) {
  let output = translateText(source, getLanguage());
  for (const [key, value] of Object.entries(values || {})) {
    output = output.replaceAll("{" + key + "}", String(value));
  }
  return output;
}

export function formatNumber(value, options = {}) {
  return new Intl.NumberFormat(getLocaleTag(), options).format(Number(value));
}

export function formatCurrency(value, currency = "IDR", options = {}) {
  try {
    return new Intl.NumberFormat(getLocaleTag(), {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
      ...options,
    }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
}

export function formatDate(value, options = {}) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(getLocaleTag(), {
    year: "numeric", month: "short", day: "numeric", ...options,
  }).format(date);
}

const textState = new WeakMap();
const attributeState = new WeakMap();
let activeLanguage = getLanguage();
let observer = null;
let started = false;

function ignoredElement(element) {
  if (!element || element.nodeType !== 1) return false;
  return Boolean(element.closest(
    "[data-no-i18n], [data-i18n-ignore], script, style, noscript, code, pre, textarea, input, [contenteditable='true'], .gicomm-language-control"
  ));
}

function protectedUserContent(element) {
  if (!element || element.nodeType !== 1) return false;
  return Boolean(element.closest(
    "#productTitle, #productDescription, #profileDisplayName, #headerAccountName, #headerAccountEmail, #accountLink, #adminEmail, .market-product-info h3, .market-product-info > p, .saved-product-copy b, .saved-product-copy small"
  ));
}

function translateTextNode(node) {
  if (!node || node.nodeType !== 3 || ignoredElement(node.parentElement) || protectedUserContent(node.parentElement)) return;
  const current = node.nodeValue || "";
  const previous = textState.get(node);
  const source = previous && current === previous.rendered ? previous.source : current;
  const rendered = translateText(source, activeLanguage);
  textState.set(node, { source, rendered });
  if (current !== rendered) node.nodeValue = rendered;
}

const TRANSLATABLE_ATTRIBUTES = [
  "placeholder", "title", "aria-label", "aria-description", "alt", "data-tooltip",
];

function translateAttributes(element) {
  if (!element || element.nodeType !== 1 || ignoredElement(element) || protectedUserContent(element)) return;
  let state = attributeState.get(element);
  if (!state) {
    state = new Map();
    attributeState.set(element, state);
  }

  const names = TRANSLATABLE_ATTRIBUTES.slice();
  if (element.matches("button, input[type='button'], input[type='submit']")) names.push("value");

  for (const name of names) {
    if (!element.hasAttribute(name)) continue;
    const current = element.getAttribute(name) || "";
    const previous = state.get(name);
    const source = previous && current === previous.rendered ? previous.source : current;
    const rendered = translateText(source, activeLanguage);
    state.set(name, { source, rendered });
    if (current !== rendered) element.setAttribute(name, rendered);
  }
}

function translateTree(root) {
  if (!root || typeof document === "undefined") return;
  if (root.nodeType === 1) translateAttributes(root);
  translateTextNode(root);

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT
  );
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeType === 1) translateAttributes(node);
    else translateTextNode(node);
  }
}

function translateDocumentMetadata() {
  if (typeof document === "undefined") return;
  const title = document.querySelector("title");
  if (title) {
    const current = title.textContent || "";
    const source = title.dataset.i18nSource || current;
    title.dataset.i18nSource = source;
    title.textContent = translateText(source, activeLanguage);
  }
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    const current = description.getAttribute("content") || "";
    const source = description.dataset.i18nSource || current;
    description.dataset.i18nSource = source;
    description.setAttribute("content", translateText(source, activeLanguage));
  }
}

function injectLanguageStyles() {
  if (document.getElementById("gicomm-i18n-style")) return;
  const style = document.createElement("style");
  style.id = "gicomm-i18n-style";
  style.textContent = [
    ".gicomm-language-control{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;position:relative;z-index:30}",
    ".gicomm-language-label{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
    ".gicomm-language-select{max-width:142px;min-width:104px;min-height:36px;padding:7px 28px 7px 10px;border:1px solid rgba(120,120,140,.28);border-radius:11px;background:var(--surface,#fff);color:var(--text,#25232b);font:600 12px/1.2 Inter,system-ui,sans-serif;cursor:pointer;outline-offset:3px}",
    ".gicomm-language-select:focus-visible{outline:2px solid #8b5cf6}",
    ".auth-card-top .gicomm-language-control{margin-inline-start:auto;margin-inline-end:12px}",
    ".market-header-tools>.gicomm-language-control{margin-inline:4px}",
    ".actions>.gicomm-language-control,.admin-topbar-user>.gicomm-language-control,.product-header-links>.gicomm-language-control{margin-inline-end:8px}",
    "html[dir='rtl'] body{direction:rtl}",
    "html[dir='rtl'] .gicomm-language-select{padding:7px 10px 7px 28px}",
    "html[dir='rtl'] .market-search,html[dir='rtl'] .auth-form,html[dir='rtl'] .admin-form,html[dir='rtl'] .dash-content{direction:rtl}",
    "html[lang='zh-CN'] body{font-family:'Noto Sans SC',Inter,system-ui,sans-serif}",
    "html[lang='ja'] body{font-family:'Noto Sans JP',Inter,system-ui,sans-serif}",
    "html[lang='ko'] body{font-family:'Noto Sans KR',Inter,system-ui,sans-serif}",
    "html[lang='ar'] body{font-family:'Noto Sans Arabic',Tahoma,Arial,sans-serif}",
    "@media(max-width:760px){.gicomm-language-select{min-width:92px;max-width:116px;font-size:11px;padding-inline:7px}.market-header-tools>.gicomm-language-control{margin-inline:1px}}",
  ].join("");
  document.head.append(style);
}

function installLanguageSwitcher() {
  if (document.getElementById("gicommLanguageSelect")) return;
  const host =
    document.querySelector(".market-header-tools") ||
    document.querySelector(".auth-card-top") ||
    document.querySelector(".actions") ||
    document.querySelector(".admin-topbar-user") ||
    document.querySelector(".product-header-links");
  if (!host) return;

  const wrapper = document.createElement("div");
  wrapper.className = "gicomm-language-control";
  wrapper.setAttribute("data-i18n-ignore", "true");

  const label = document.createElement("label");
  label.className = "gicomm-language-label";
  label.htmlFor = "gicommLanguageSelect";
  label.textContent = "Language";

  const select = document.createElement("select");
  select.className = "gicomm-language-select";
  select.id = "gicommLanguageSelect";
  select.setAttribute("aria-label", "Choose site language");
  select.title = "Choose site language";

  for (const language of LANGUAGES) {
    const option = document.createElement("option");
    option.value = language.code;
    option.textContent = language.label;
    select.append(option);
  }

  select.value = activeLanguage;
  select.addEventListener("change", () => setLanguage(select.value));
  wrapper.append(label, select);
  host.prepend(wrapper);
}

function applyLanguage(language, notify = true) {
  activeLanguage = LANGUAGE_BY_CODE.has(language) ? language : "id";
  const selected = LANGUAGE_BY_CODE.get(activeLanguage);
  document.documentElement.lang = activeLanguage;
  document.documentElement.dir = activeLanguage === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.language = activeLanguage;

  const select = document.getElementById("gicommLanguageSelect");
  if (select) {
    if (select.value !== activeLanguage) select.value = activeLanguage;
    const accessibleLabel = translateText("Choose site language", activeLanguage);
    select.setAttribute("aria-label", accessibleLabel);
    select.title = accessibleLabel;
    const visibleLabel = document.querySelector(".gicomm-language-label");
    if (visibleLabel) visibleLabel.textContent = translateText("Language", activeLanguage);
  }

  translateTree(document.documentElement);
  translateDocumentMetadata();

  if (notify) {
    document.dispatchEvent(new CustomEvent("gicomm:languagechange", {
      detail: { language: activeLanguage, locale: selected.locale },
    }));
  }
}

export function setLanguage(language) {
  if (!LANGUAGE_BY_CODE.has(language)) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {}
  applyLanguage(language);
  return true;
}

export function auditTranslations() {
  if (typeof document === "undefined") return { language: activeLanguage, untranslated: [] };
  const untranslated = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (ignoredElement(node.parentElement) || protectedUserContent(node.parentElement)) continue;
    const text = normalizeWhitespace(node.nodeValue);
    if (!text || !/[A-Za-zÀ-ÿ\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\u0600-\u06ff]/.test(text)) continue;
    if (text !== translateText(text, activeLanguage)) continue;
    if (!DICTIONARY.has(text) && activeLanguage !== "id") {
      untranslated.push(text);
    }
  }
  return {
    language: activeLanguage,
    untranslated: [...new Set(untranslated)],
    spanishFallbackCount: activeLanguage === "es" ? SPANISH_FALLBACK_KEYS.size : 0,
    frenchFallbackCount: activeLanguage === "fr" ? FRENCH_FALLBACK_KEYS.size : 0,
  };
}

export function getSupportedLanguages() {
  return LANGUAGES.map(({ code, label, locale }) => ({ code, label, locale }));
}

function initI18n() {
  if (started || typeof document === "undefined") return;
  started = true;
  injectLanguageStyles();
  installLanguageSwitcher();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (LANGUAGE_BY_CODE.has(saved)) activeLanguage = saved;
  } catch {}

  applyLanguage(activeLanguage, false);

  observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") {
        translateTextNode(record.target);
      } else if (record.type === "attributes") {
        translateAttributes(record.target);
      } else if (record.type === "childList") {
        for (const added of record.addedNodes) translateTree(added);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATABLE_ATTRIBUTES,
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY && LANGUAGE_BY_CODE.has(event.newValue)) {
      applyLanguage(event.newValue);
    }
  });

  window.GicommI18n = {
    languages: getSupportedLanguages(),
    t,
    translateText,
    getLanguage,
    getLocaleTag,
    formatNumber,
    formatCurrency,
    formatDate,
    setLanguage,
    audit: auditTranslations,
  };
}

if (typeof document !== "undefined") initI18n();

export { LANGUAGES as SUPPORTED_LANGUAGES };
