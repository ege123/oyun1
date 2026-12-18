(() => {
  "use strict";

  // =========================================================
  // 1. TEMEL YAPILANDIRMA VE DURUM (STATE)
  // =========================================================
  const canvas = document.getElementById("campusCanvas");
  const ctx = canvas.getContext("2d");

  const LOGICAL_WIDTH = 840;
  const LOGICAL_HEIGHT = 560;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PALETTE = {
    navy: "#0F2744",
    navySoft: "#1B3A5F",
    blue: "#2563EB",
    blueSoft: "#DBEAFE",
    cream: "#F6F1E7",
    stone: "#EAE1D0",
    stoneLine: "#D9CEBA",
    grass: "#2E7D5B",
    grassLight: "#378E68",
    amber: "#D97706",
    amberSoft: "#FEF3C7",
    lavazzaRed: "#B91C1C",
    wood: "#8B5A2B",
    woodLight: "#C68B59",
    white: "#FFFDF9",
  };

  const state = {
    started: false,
    pausedByModal: false,
    currentMap: "main", // "main" | "west" | "east"
    zeka: 10,
    sosyallik: 10,
    enerji: 100,
    aclik: 75,
    fizik: 5,
    para: 250,
    dayMinutes: 9 * 60, // 09:00 başlangıç
    currentZoneId: "avlu",
    currentZoneName: "Merkez Avlu",
    visitedKahve: false,
    visitedLavazza: false,
    visitedClass: false,
    visitedBado: false,
    visitedYurt: false,
    visitedGym: false,
    girlfriendId: null,
    girlfriendName: null,
    relationshipAffection: 0,
    lineCycleTimer: 0,
    quests: {
      classDone: false,
      kahveDone: false,
      lavazzaDone: false,
    },
    soundEnabled: false,
    musicEnabled: false,
    lastStatMilestone: {
      zeka: 10,
      sosyallik: 10,
      enerji: 100,
      aclik: 75,
      fizik: 5,
    },
    floatingTexts: [],
    activeBubble: null,
    bubbleTimer: 0,
    quizIndex: 0,
    quizCooldown: 0,
    proteinBuffTimer: 0,
  };

  const player = {
    x: 420,
    y: 280,
    radius: 14,
    speed: 175,
    vx: 0,
    vy: 0,
    facing: "down",
    walkPhase: 0,
    sittingSeat: null,
    sitMode: null, // "class" | "kahve" | "lavazza" | null
    targetPoint: null,
    pendingSeat: null,
    pendingNpc: null,
    pendingShop: null,
    outfit: {
      gender: "male",
      skin: "#F1C29B",
      hairColor: "#1E293B",
      hairStyle: "quiff",
      topType: "jacket",
      topColor: "#1D4ED8",
      innerColor: "#F8FAFC",
      bottomType: "jeans",
      bottomColor: "#1E293B",
      shoeColor: "#E2E8F0",
    },
  };

  // =========================================================
  // 2. HARİTA BÖLGELERİ, DUVARLAR, OTURMA NOKTALARI VE TRAFİK
  // =========================================================
  const maps = {
    main: {
      defaultZoneId: "avlu",
      defaultZoneName: "Merkez Avlu",
      zones: [
        { id: "lab", name: "A Blok · YÖBİ2213 Lab", type: "class", x: 44, y: 36, w: 288, h: 174 },
        { id: "amfi", name: "Büyük Amfi", type: "class", x: 508, y: 36, w: 288, h: 174 },
        { id: "kahve", name: "Kahve Dünyası Bölgesi", type: "kahve", x: 44, y: 334, w: 304, h: 190 },
        { id: "lavazza", name: "Lavazza Bölgesi", type: "lavazza", x: 492, y: 334, w: 304, h: 190 },
      ],
      colliders: [
        // A Blok Lab duvarları (alt ortada 156..220 kapı açıklığı)
        { x: 44, y: 36, w: 288, h: 16 },
        { x: 44, y: 36, w: 14, h: 174 },
        { x: 318, y: 36, w: 14, h: 174 },
        { x: 44, y: 196, w: 112, h: 14 },
        { x: 220, y: 196, w: 112, h: 14 },
        { x: 146, y: 74, w: 84, h: 22 },

        // Büyük Amfi duvarları (alt ortada 620..684 kapı açıklığı)
        { x: 508, y: 36, w: 288, h: 16 },
        { x: 508, y: 36, w: 14, h: 174 },
        { x: 782, y: 36, w: 14, h: 174 },
        { x: 508, y: 196, w: 112, h: 14 },
        { x: 684, y: 196, w: 112, h: 14 },
        { x: 610, y: 74, w: 84, h: 22 },

        // Kahve Dünyası dış duvarları (üstte 224..292 kapı açıklığı) ve tezgah/masalar
        { x: 44, y: 334, w: 180, h: 14 },
        { x: 292, y: 334, w: 56, h: 14 },
        { x: 44, y: 334, w: 12, h: 190 },
        { x: 336, y: 334, w: 12, h: 190 },
        { x: 44, y: 512, w: 304, h: 12 },
        { x: 56, y: 348, w: 54, h: 148 },
        { x: 184, y: 378, w: 42, h: 28 },
        { x: 266, y: 446, w: 42, h: 28 },

        // Lavazza dış duvarları (üstte 552..620 kapı açıklığı) ve tezgah/masalar
        { x: 492, y: 334, w: 60, h: 14 },
        { x: 620, y: 334, w: 176, h: 14 },
        { x: 492, y: 334, w: 12, h: 190 },
        { x: 784, y: 334, w: 12, h: 190 },
        { x: 492, y: 512, w: 304, h: 12 },
        { x: 730, y: 348, w: 54, h: 148 },
        { x: 546, y: 378, w: 42, h: 28 },
        { x: 626, y: 446, w: 42, h: 28 },
      ],
      seats: [
        { id: "lab-1", zoneId: "lab", mode: "class", x: 114, y: 142, label: "Lab Sırası 1", facing: "up" },
        { id: "lab-2", zoneId: "lab", mode: "class", x: 188, y: 142, label: "Lab Sırası 2", facing: "up" },
        { id: "lab-3", zoneId: "lab", mode: "class", x: 262, y: 142, label: "Lab Sırası 3", facing: "up" },
        { id: "amfi-1", zoneId: "amfi", mode: "class", x: 578, y: 142, label: "Amfi Sırası 1", facing: "up" },
        { id: "amfi-2", zoneId: "amfi", mode: "class", x: 652, y: 142, label: "Amfi Sırası 2", facing: "up" },
        { id: "amfi-3", zoneId: "amfi", mode: "class", x: 726, y: 142, label: "Amfi Sırası 3", facing: "up" },
        { id: "kd-1", zoneId: "kahve", mode: "kahve", x: 158, y: 392, label: "Kahve Dünyası Masası", facing: "right" },
        { id: "kd-2", zoneId: "kahve", mode: "kahve", x: 252, y: 392, label: "Kahve Dünyası Masası", facing: "left" },
        { id: "kd-3", zoneId: "kahve", mode: "kahve", x: 240, y: 460, label: "Kahve Dünyası Koltuğu", facing: "right" },
        { id: "lv-1", zoneId: "lavazza", mode: "lavazza", x: 520, y: 392, label: "Lavazza Masası", facing: "right" },
        { id: "lv-2", zoneId: "lavazza", mode: "lavazza", x: 614, y: 392, label: "Lavazza Masası", facing: "left" },
        { id: "lv-3", zoneId: "lavazza", mode: "lavazza", x: 600, y: 460, label: "Lavazza Teras Masası", facing: "right" },
      ],
    },
    west: {
      defaultZoneId: "bati_yol",
      defaultZoneName: "Batı Kampüs Yolu",
      zones: [
        { id: "yurt", name: "Bordo Yurt", type: "yurt", x: 42, y: 34, w: 300, h: 158 },
        { id: "bado", name: "Bado Yemekhanesi", type: "bado", x: 428, y: 34, w: 310, h: 158 },
        { id: "nizamiye", name: "Nizamiye · Kampüs Girişi", type: "nizamiye", x: 44, y: 406, w: 330, h: 124 },
      ],
      colliders: [
        // Bordo Yurt duvarları (alt ortada 168..232 kapı açıklığı)
        { x: 42, y: 34, w: 300, h: 16 },
        { x: 42, y: 34, w: 14, h: 158 },
        { x: 328, y: 34, w: 14, h: 158 },
        { x: 42, y: 178, w: 126, h: 14 },
        { x: 232, y: 178, w: 110, h: 14 },
        // Bordo Yurt iç çalışma masaları
        { x: 86, y: 82, w: 62, h: 24 },
        { x: 238, y: 82, w: 62, h: 24 },

        // Bado Yemekhanesi duvarları (alt ortada 552..616 kapı açıklığı)
        { x: 428, y: 34, w: 310, h: 16 },
        { x: 428, y: 34, w: 14, h: 158 },
        { x: 724, y: 34, w: 14, h: 158 },
        { x: 428, y: 178, w: 124, h: 14 },
        { x: 616, y: 178, w: 122, h: 14 },
        // Bado yemek servis tezgahı & yemek masaları
        { x: 486, y: 58, w: 194, h: 22 },
        { x: 492, y: 118, w: 50, h: 28 },
        { x: 624, y: 118, w: 50, h: 28 },

        // Nizamiye güvenlik kulübesi
        { x: 48, y: 424, w: 102, h: 92 },
      ],
      seats: [
        // Bordo Yurt dinlenme & çalışma koltukları
        { id: "yurt-1", zoneId: "yurt", mode: "yurt", x: 117, y: 132, label: "Bordo Yurt Çalışma Koltuğu", facing: "up" },
        { id: "yurt-2", zoneId: "yurt", mode: "yurt", x: 269, y: 132, label: "Bordo Yurt Dinlenme Koltuğu", facing: "up" },
        // Bado yemekhane sandalyeleri
        { id: "bado-1", zoneId: "bado", mode: "bado", x: 468, y: 132, label: "Bado Yemek Masası", facing: "right" },
        { id: "bado-2", zoneId: "bado", mode: "bado", x: 564, y: 132, label: "Bado Yemek Masası", facing: "left" },
        { id: "bado-3", zoneId: "bado", mode: "bado", x: 696, y: 132, label: "Bado Yemek Masası", facing: "left" },
      ],
    },
    east: {
      defaultZoneId: "dogu_yol",
      defaultZoneName: "Doğu Kampüs · Spor Alanı",
      zones: [
        { id: "gym", name: "Gym Salonu", type: "gym", x: 220, y: 80, w: 460, h: 370 },
      ],
      colliders: [
        // Gym Salonu dış duvarları (solda 236..304 kapı açıklığı)
        { x: 220, y: 80, w: 460, h: 16 },
        { x: 220, y: 80, w: 14, h: 156 },
        { x: 220, y: 304, w: 14, h: 146 },
        { x: 666, y: 80, w: 14, h: 370 },
        { x: 220, y: 436, w: 460, h: 14 },
        // Gym spor aletleri (koşu bantları, bench press, dambıl sehpası, kondisyon bisikleti) ve Protein/İçecek Barı Tezgahı
        { x: 306, y: 128, w: 48, h: 28 },
        { x: 386, y: 128, w: 48, h: 28 },
        { x: 506, y: 132, w: 68, h: 28 },
        { x: 396, y: 302, w: 68, h: 24 },
        { x: 536, y: 302, w: 48, h: 26 },
        { x: 244, y: 342, w: 48, h: 78 },
      ],
      seats: [
        { id: "gym-1", zoneId: "gym", mode: "gym", x: 330, y: 174, label: "Koşu Bandı 1", facing: "up" },
        { id: "gym-2", zoneId: "gym", mode: "gym", x: 410, y: 174, label: "Koşu Bandı 2", facing: "up" },
        { id: "gym-3", zoneId: "gym", mode: "gym", x: 540, y: 178, label: "Ağırlık İstasyonu", facing: "up" },
        { id: "gym-4", zoneId: "gym", mode: "gym", x: 430, y: 344, label: "Dambıl & Minder", facing: "up" },
        { id: "gym-5", zoneId: "gym", mode: "gym", x: 560, y: 346, label: "Kondisyon Bisikleti", facing: "up" },
      ],
    },
  };

  function getCurrentMap() {
    return maps[state.currentMap];
  }

  // Kafe, Yemekhane ve Gym tezgah menüleri
  const shopCounters = [
    {
      id: "menu-kahve",
      map: "main",
      zoneId: "kahve",
      title: "Kahve Dünyası Menüsü",
      badge: "KAHVE BAR",
      badgeClass: "badge badge-amber",
      subtitle: "Taze kahve ve sıcak içeceklerle enerjini hemen yenile.",
      boardX: 112,
      boardY: 428,
      approachX: 130,
      approachY: 428,
      counterRect: { x: 56, y: 348, w: 68, h: 148 },
      accentColor: "#D97706",
      items: [
        {
          id: "kd-turk",
          name: "Türk Kahvesi",
          price: 20,
          enerji: 22,
          aclik: 0,
          sosyallik: 4,
          proteinSec: 0,
          effectText: "+22 Enerji · +4 Sosyallik",
          bubble: "Türk kahvesi içildi, zihnin açıldı!",
        },
        {
          id: "kd-filtre",
          name: "Büyük Boy Filtre Kahve",
          price: 30,
          enerji: 38,
          aclik: 0,
          sosyallik: 3,
          proteinSec: 0,
          effectText: "+38 Enerji · +3 Sosyallik",
          bubble: "Sıcak filtre kahve enerjini tazeledi!",
        },
        {
          id: "kd-cikolata",
          name: "Sıcak Çikolata & Kurabiye",
          price: 36,
          enerji: 32,
          aclik: 18,
          sosyallik: 6,
          proteinSec: 0,
          effectText: "+32 Enerji · +18 Tokluk · +6 Sosyallik",
          bubble: "Kahve Dünyası'ndan sıcak çikolata ve kurabiye harika!",
        },
      ],
    },
    {
      id: "menu-lavazza",
      map: "main",
      zoneId: "lavazza",
      title: "Lavazza Kahve Bar Menüsü",
      badge: "LAVAZZA BAR",
      badgeClass: "badge badge-amber",
      subtitle: "İtalyan kahve çeşitleriyle yorgunluğu geride bırak.",
      boardX: 726,
      boardY: 428,
      approachX: 708,
      approachY: 428,
      counterRect: { x: 718, y: 348, w: 66, h: 148 },
      accentColor: "#B91C1C",
      items: [
        {
          id: "lv-espresso",
          name: "Double Espresso",
          price: 25,
          enerji: 32,
          aclik: 0,
          sosyallik: 4,
          proteinSec: 0,
          effectText: "+32 Enerji · +4 Sosyallik",
          bubble: "Double espresso ile enerjin anında yükseldi!",
        },
        {
          id: "lv-latte",
          name: "Iced Latte",
          price: 34,
          enerji: 40,
          aclik: 0,
          sosyallik: 8,
          proteinSec: 0,
          effectText: "+40 Enerji · +8 Sosyallik",
          bubble: "Buzlu latte çok ferahlatıcı!",
        },
        {
          id: "lv-panini",
          name: "Cappuccino & Panini Tost",
          price: 48,
          enerji: 42,
          aclik: 26,
          sosyallik: 6,
          proteinSec: 0,
          effectText: "+42 Enerji · +26 Tokluk · +6 Sosyallik",
          bubble: "Cappuccino ve sıcak panini keyfi!",
        },
      ],
    },
    {
      id: "menu-bado",
      map: "west",
      zoneId: "bado",
      title: "Bado Yemekhanesi Menüsü",
      badge: "YEMEK SERVİSİ",
      badgeClass: "badge badge-amber",
      subtitle: "Sıcak yemeklerle açlığını gider ve güne devam et.",
      boardX: 686,
      boardY: 69,
      approachX: 583,
      approachY: 98,
      counterRect: { x: 486, y: 58, w: 208, h: 28 },
      accentColor: "#B45309",
      items: [
        {
          id: "bado-corba",
          name: "Günün Çorbası & Ekmek",
          price: 22,
          enerji: 10,
          aclik: 30,
          sosyallik: 2,
          proteinSec: 0,
          effectText: "+30 Tokluk (Açlığı Giderir) · +10 Enerji",
          bubble: "Sıcacık çorba açlığını hemen yatıştırdı!",
        },
        {
          id: "bado-tavuk",
          name: "Izgara Tavuk Tabldot",
          price: 40,
          enerji: 18,
          aclik: 48,
          sosyallik: 4,
          proteinSec: 0,
          effectText: "+48 Tokluk · +18 Enerji · +4 Sosyallik",
          bubble: "Bado'da doyurucu tabldot yendi!",
        },
        {
          id: "bado-menu",
          name: "Tam Öğün & Tatlı Menüsü",
          price: 55,
          enerji: 24,
          aclik: 62,
          sosyallik: 5,
          proteinSec: 0,
          effectText: "+62 Tokluk · +24 Enerji · +5 Sosyallik",
          bubble: "Tam menüyle karnın tamamen doydu!",
        },
      ],
    },
    {
      id: "menu-gym",
      map: "east",
      zoneId: "gym",
      title: "Gym Spor İçecek & Protein Barı",
      badge: "SPOR BARI",
      badgeClass: "badge badge-blue",
      subtitle: "Enerji içeceği ile anında toparlan, protein tozuyla Fiziği hızlandır!",
      boardX: 298,
      boardY: 380,
      approachX: 314,
      approachY: 380,
      counterRect: { x: 244, y: 342, w: 62, h: 78 },
      accentColor: "#0F766E",
      items: [
        {
          id: "gym-energy",
          name: "İzotonik Enerji İçeceği",
          price: 28,
          enerji: 45,
          aclik: 4,
          sosyallik: 0,
          proteinSec: 0,
          effectText: "+45 Enerji · Anında Antrenman Desteği",
          bubble: "Enerji içeceği ile antrenmana hazırsın!",
        },
        {
          id: "gym-protein",
          name: "Whey Protein Tozu Shake",
          price: 52,
          enerji: 18,
          aclik: 16,
          sosyallik: 0,
          proteinSec: 60,
          effectText: "60 sn Hızlı Fizik (2x) · +18 Enerji · +16 Tokluk",
          bubble: "Protein tozu içildi! Spor yaparken Fizik şimdi daha hızlı artacak.",
        },
        {
          id: "gym-pro",
          name: "Kreatin & Protein Pro Karışım",
          price: 75,
          enerji: 28,
          aclik: 20,
          sosyallik: 0,
          proteinSec: 95,
          effectText: "95 sn Hızlı Fizik (2x) · +28 Enerji · +20 Tokluk",
          bubble: "Pro karışım içildi! Fizik gelişim hızı 95 saniyeliğine arttı.",
        },
      ],
    },
  ];

  // Batı Haritası Yaya Geçitleri (arabalar yaya yaklaşınca burada durup yol verir)
  const westCrosswalks = [
    { id: "cw-bordo", x: 164, y: 246, w: 72, h: 42, orientation: "verticalRoad" },
    { id: "cw-nizamiye", x: 274, y: 320, w: 46, h: 68, orientation: "horizontalRoad" },
    { id: "cw-bado", x: 558, y: 320, w: 46, h: 68, orientation: "horizontalRoad" },
    { id: "cw-gate", x: 164, y: 424, w: 72, h: 36, orientation: "verticalRoad" },
  ];

  // Trafik araçları (Batı haritasındaki yollarda ara sıra geçer)
  const carStyles = [
    { body: "#1E40AF", roof: "#60A5FA", label: "Kampüs Ring" },
    { body: "#991B1B", roof: "#FCA5A5", label: "Sedan" },
    { body: "#0F766E", roof: "#5EEAD4", label: "Hibrit" },
    { body: "#D97706", roof: "#FDE68A", label: "Servis" },
    { body: "#334155", roof: "#CBD5E1", label: "Sedan" },
  ];

  const cars = [];
  let carSpawnTimer = 1.4;

  // Kafe / yemekhane davetlerinde arkadaşların oturabileceği eşlikçi noktaları
  const cafeCompanionSpots = {
    kahve: [
      { x: 205, y: 424 },
      { x: 287, y: 424 },
      { x: 287, y: 490 },
      { x: 205, y: 364 },
    ],
    lavazza: [
      { x: 567, y: 424 },
      { x: 647, y: 424 },
      { x: 684, y: 460 },
      { x: 567, y: 356 },
    ],
    bado: [
      { x: 517, y: 162 },
      { x: 649, y: 162 },
      { x: 600, y: 132 },
    ],
  };

  // Kampüs NPC'leri (oturan, bekleyen ve yürüyen 8 öğrenci - gerçekçi kıyafet ve cinsiyet profilleriyle)
  const initialNpcs = [
    {
      id: "deniz",
      name: "Deniz",
      role: "İşletme · 2. Sınıf",
      x: 205,
      y: 364,
      color: "#D97706",
      outfit: {
        gender: "female",
        skin: "#F5CAA6",
        hairColor: "#5C3A21",
        hairStyle: "long",
        topType: "cardigan",
        topColor: "#D97706",
        innerColor: "#FFFDF9",
        bottomType: "skirt",
        bottomColor: "#1E293B",
        shoeColor: "#451A03",
      },
      sitting: true,
      currentCafe: "kahve",
      patrol: null,
      line: "Kahve Dünyası'nda sıcak çikolata molası gibisi yok!",
      lines: [
        "Kahve Dünyası'nda sıcak çikolata molası gibisi yok!",
        "Hem derslerine özen gösteren hem sporu aksatmayan biri çok dikkat çekici.",
        "Sunum öncesi biraz kafein iyi geliyor, sen de otursana!",
      ],
      classReply: "YÖBİ2213'te fonksiyonları küçük parçalara bölünce kod çok daha kolay anlatılıyor.",
      classReplies: [
        "YÖBİ2213'te fonksiyonları küçük parçalara bölünce kod çok daha kolay anlatılıyor.",
        "Hafta 12 sunumunda kodun bir bölümünü açıp açıklamak gerekiyor, şimdiden hazırız!",
      ],
      campusReply: "Sabah rüzgarında Kahve Dünyası masaları günün en iyi başlangıcı.",
      campusReplies: [
        "Sabah rüzgarında Kahve Dünyası masaları günün en iyi başlangıcı.",
        "Öğleden sonra Gym tarafına yürümeyi düşünüyorum, kampüs çok hareketli.",
      ],
    },
    {
      id: "ece",
      name: "Ece",
      role: "YBS · 3. Sınıf",
      x: 567,
      y: 364,
      color: "#B91C1C",
      outfit: {
        gender: "female",
        skin: "#F7D3B5",
        hairColor: "#1F2937",
        hairStyle: "ponytail",
        topType: "blazer",
        topColor: "#991B1B",
        innerColor: "#FFFFFF",
        bottomType: "jeans",
        bottomColor: "#1E3A5F",
        shoeColor: "#111827",
      },
      sitting: true,
      currentCafe: "lavazza",
      patrol: null,
      line: "Lavazza'da espresso içip proje fikri konuşuyoruz.",
      lines: [
        "Lavazza'da espresso içip proje fikri konuşuyoruz.",
        "Üst yoldan sağa gidince Gym Salonu varmış, spor yapanlar çok formda görünüyor.",
        "Bugün ders çıkışı sahil havası almak harika olur.",
      ],
      classReply: "Hafta 12 sunumu 5 dakika sürüyor; imza etkileşimini mutlaka canlı göstereceğim!",
      classReplies: [
        "Hafta 12 sunumu 5 dakika sürüyor; imza etkileşimini mutlaka canlı göstereceğim!",
        "Canvas üzerinde gerçek zamanlı animasyon kurmak projeye ayrı bir ruh katıyor.",
      ],
      campusReply: "Lavazza terasında hem kod yazıp hem sosyalleşmek çok keyifli.",
      campusReplies: [
        "Lavazza terasında hem kod yazıp hem sosyalleşmek çok keyifli.",
        "Bado'da yemek yiyip buraya kahveye geçmek en iyi kampüs rotası.",
      ],
    },
    {
      id: "mert",
      name: "Mert",
      role: "Bilgisayar · 2. Sınıf",
      x: 685,
      y: 108,
      color: "#2563EB",
      outfit: {
        gender: "male",
        skin: "#EBB894",
        hairColor: "#3B2618",
        hairStyle: "sidepart",
        topType: "shirt",
        topColor: "#2563EB",
        innerColor: "#FFFFFF",
        bottomType: "chinos",
        bottomColor: "#A88B68",
        shoeColor: "#3F2E21",
      },
      sitting: false,
      currentCafe: null,
      patrol: null,
      line: "Bugünkü YÖBİ2213 dersinde olaylar ve fonksiyonlar var!",
      lines: [
        "Bugünkü YÖBİ2213 dersinde olaylar ve fonksiyonlar var!",
        "Amfi'de not tutarken bazen hızla soru çözmek Zeka puanını uçuruyor.",
        "Proje deposunu GitHub Pages'e yüklemeyi unutma!",
      ],
      classReply: "Tıklama (click) ve klavye (keydown) olaylarını tek yerde yönetmek bug'ları azaltıyor.",
      campusReply: "Amfide notları tamamladım, şimdi biraz kahve molası fena olmaz.",
    },
    {
      id: "kaan",
      name: "Kaan",
      role: "Endüstri · 2. Sınıf",
      x: 380,
      y: 266,
      color: "#2E7D5B",
      outfit: {
        gender: "male",
        skin: "#F2C49E",
        hairColor: "#27272A",
        hairStyle: "curls",
        topType: "sweater",
        topColor: "#2E7D5B",
        innerColor: "#F8FAFC",
        bottomType: "jeans",
        bottomColor: "#1E3A5F",
        shoeColor: "#F1F5F9",
      },
      sitting: false,
      currentCafe: null,
      patrol: { axis: "x", min: 300, max: 465, dir: 1, speed: 34 },
      line: "Şile havası harika! Dersten sonra Lavazza'ya geçelim mi?",
      lines: [
        "Şile havası harika! Dersten sonra Lavazza'ya geçelim mi?",
        "Merkez Avlu'dan sola Bado'ya, sağa Gym Salonu'na yürüyebiliyorsun.",
        "Bugün kampüste herkes bir yerlere yetişiyor, çok canlı!",
      ],
      classReply: "GitHub Pages sadece tarayıcı dosyalarını yayınlıyor; göreli yollar çok önemli.",
      campusReply: "Merkez avluda yürümek enerjiyi topluyor, istersen bir kafeye oturalım.",
    },
    {
      id: "zeynep",
      name: "Zeynep",
      role: "YBS · 2. Sınıf",
      x: 188,
      y: 222,
      color: "#4F46E5",
      outfit: {
        gender: "female",
        skin: "#F8D5BA",
        hairColor: "#78350F",
        hairStyle: "bob",
        topType: "jacket",
        topColor: "#4338CA",
        innerColor: "#FEF3C7",
        bottomType: "skirt",
        bottomColor: "#334155",
        shoeColor: "#451A03",
      },
      sitting: false,
      currentCafe: null,
      patrol: { axis: "x", min: 132, max: 245, dir: 1, speed: 24 },
      line: "A Blok YÖBİ2213 Lab başlamak üzere, içeri geçelim!",
      lines: [
        "A Blok YÖBİ2213 Lab başlamak üzere, içeri geçelim!",
        "Zeki ve kendini geliştiren öğrencilerle sohbet etmek gerçekten keyifli.",
        "Ders aralarında Bado'ya uğramayı unutma, açlık çabuk düşebiliyor.",
      ],
      classReply: "Lab'daki mini soruları çözünce Zeka puanı daha hızlı artıyor, mutlaka dene!",
      campusReply: "Ders çıkışlarında Kahve Dünyası'nda ekipçe buluşuyoruz.",
    },
    {
      id: "emre",
      name: "Emre",
      role: "Mimarlık · 3. Sınıf",
      x: 438,
      y: 175,
      color: "#0F766E",
      outfit: {
        gender: "male",
        skin: "#E4AF86",
        hairColor: "#18181B",
        hairStyle: "neat",
        topType: "coat",
        topColor: "#926B46",
        innerColor: "#1E293B",
        bottomType: "chinos",
        bottomColor: "#1F2937",
        shoeColor: "#111827",
      },
      sitting: false,
      currentCafe: null,
      patrol: { axis: "y", min: 130, max: 245, dir: 1, speed: 28 },
      line: "Kampüsün renk paleti ve taş yolları bugün çok fotojenik.",
      classReply: "Renk paletinde tutarlılık olunca arayüz gerçekten aynı dünyadan gelmiş gibi duruyor.",
      campusReply: "Üst avludan aşağı inerken hem çam kokusu hem deniz esintisi geliyor.",
    },
    {
      id: "selin",
      name: "Selin",
      role: "Psikoloji · 1. Sınıf",
      x: 318,
      y: 305,
      color: "#B45309",
      outfit: {
        gender: "female",
        skin: "#F5CBB0",
        hairColor: "#4A2C18",
        hairStyle: "bun",
        topType: "sweater",
        topColor: "#D97706",
        innerColor: "#FFFDF9",
        bottomType: "jeans",
        bottomColor: "#1E3A5F",
        shoeColor: "#78350F",
      },
      sitting: false,
      currentCafe: null,
      patrol: null,
      line: "Kahve Dünyası'na geçecektim, sen de geliyor musun?",
      lines: [
        "Kahve Dünyası'na geçecektim, sen de geliyor musun?",
        "Hem dersinde başarılı hem de Gym'de disiplinli birini görmek insanı etkiliyor.",
        "Kahve Dünyası'nın sıcak atmosferi kış günlerinde çok iyi geliyor.",
      ],
      classReply: "Derslere düzenli girince hem Zeka artıyor hem de sunuma hazır hissediyorsun.",
      campusReply: "Kahve Dünyası tarafındaki ahşap masalar çok rahat, birlikte oturabiliriz!",
    },
    {
      id: "burak",
      name: "Burak",
      role: "Yazılım · 4. Sınıf",
      x: 525,
      y: 305,
      color: "#7C2D12",
      outfit: {
        gender: "male",
        skin: "#DDA57E",
        hairColor: "#18181B",
        hairStyle: "short",
        topType: "hoodie",
        topColor: "#7C2D12",
        innerColor: "#E2E8F0",
        bottomType: "jeans",
        bottomColor: "#1F2937",
        shoeColor: "#CBD5E1",
      },
      sitting: false,
      currentCafe: null,
      patrol: null,
      line: "Lavazza'nın orada boş masa var, mola verelim mi?",
      classReply: "Kodda `prefers-reduced-motion` kontrolü koymak erişilebilirlik için harika detay.",
      campusReply: "Lavazza'da bir kahve içip sonra Amfi'deki derse yetişeceğim.",
    },
    // Batı Haritası Öğrencileri (Bado, Bordo Yurt, Nizamiye)
    {
      id: "aylin",
      name: "Aylin",
      role: "Gastronomi · 2. Sınıf",
      map: "west",
      x: 517,
      y: 162,
      color: "#D97706",
      outfit: {
        gender: "female",
        skin: "#F7D3B5",
        hairColor: "#4A2C18",
        hairStyle: "long",
        topType: "sweater",
        topColor: "#0F766E",
        innerColor: "#FFFDF9",
        bottomType: "jeans",
        bottomColor: "#1E293B",
        shoeColor: "#451A03",
      },
      sitting: true,
      currentCafe: "bado",
      patrol: null,
      line: "Bado'da bugünün menüsü çok güzel, biraz oturup enerji topla!",
      lines: [
        "Bado'da bugünün menüsü çok güzel, biraz oturup enerji topla!",
        "Gym çıkışında Bado'da yemek yemek toparlanmak için birebir.",
        "Yaya geçitlerinden geçerken araçların durması çok düzenli görünüyor.",
      ],
      classReply: "Öğleden sonraki derse tok karnına girince odaklanmak çok daha kolay oluyor.",
      campusReply: "Yemekten sonra yaya geçidinden geçip Bordo Yurt tarafına yürüyorum.",
    },
    {
      id: "kerem",
      name: "Kerem",
      role: "Elektrik · 3. Sınıf",
      map: "west",
      x: 270,
      y: 230,
      color: "#7F1D1D",
      outfit: {
        gender: "male",
        skin: "#EAB68E",
        hairColor: "#18181B",
        hairStyle: "sidepart",
        topType: "hoodie",
        topColor: "#7F1D1D",
        innerColor: "#F8FAFC",
        bottomType: "chinos",
        bottomColor: "#334155",
        shoeColor: "#1E293B",
      },
      sitting: false,
      currentCafe: null,
      patrol: { axis: "x", min: 130, max: 350, dir: 1, speed: 26 },
      line: "Bordo Yurt önünde yaya geçidine basınca arabalar hemen yol veriyor.",
      classReply: "YÖBİ2213 projesinde farklı haritaları birleştirmek sahneyi çok büyütüyor!",
      campusReply: "Bordo Yurt'tan çıkıp Bado'da yemek yemek sadece iki dakikalık yol.",
    },
    {
      id: "tarik",
      name: "Tarık",
      role: "Kampüs Güvenlik · Nizamiye",
      map: "west",
      x: 268,
      y: 448,
      color: "#0F2744",
      outfit: {
        gender: "male",
        skin: "#DDA57E",
        hairColor: "#1F2937",
        hairStyle: "short",
        topType: "shirt",
        topColor: "#0F2744",
        innerColor: "#93C5FD",
        bottomType: "chinos",
        bottomColor: "#1E293B",
        shoeColor: "#111827",
      },
      sitting: false,
      currentCafe: null,
      patrol: null,
      line: "Nizamiye'ye hoş geldin! Karşıya geçerken yaya geçidini kullanabilirsin.",
      classReply: "Sabah derslere yetişen öğrenciler Nizamiye'den girip doğrudan A Blok'a geçiyor.",
      campusReply: "Arabalar yaya geçidine yaklaşan öğrencilere her zaman öncelik verir.",
    },
    // Doğu Haritası Öğrencileri (Gym Salonu)
    {
      id: "melis",
      name: "Melis",
      role: "Beden Eğitimi · 3. Sınıf",
      map: "east",
      x: 296,
      y: 268,
      color: "#0F766E",
      outfit: {
        gender: "female",
        skin: "#F5CAA6",
        hairColor: "#27272A",
        hairStyle: "ponytail",
        topType: "hoodie",
        topColor: "#0F766E",
        innerColor: "#FFFDF9",
        bottomType: "jeans",
        bottomColor: "#1E293B",
        shoeColor: "#F8FAFC",
      },
      sitting: false,
      currentCafe: null,
      patrol: null,
      line: "Gym'e hoş geldin! Fizik statı sabır ister, düzenli antrenmanla yükselir.",
      lines: [
        "Gym'e hoş geldin! Fizik statı sabır ister, düzenli antrenmanla yükselir.",
        "Ağırlık antrenmanından sonra enerjin düşerse Bado'ya uğramayı unutma.",
        "Hem derslerinde zeki hem de spor salonunda azimli biri benim favorimdir!",
      ],
      classReply: "Spor sonrası derse girince zihin de çok daha dinç oluyor.",
      campusReply: "Antrenmandan sonra Bado'da proteinli yemek ve Lavazza'da kahve harika olur.",
    },
    {
      id: "arda",
      name: "Arda",
      role: "Makine · 2. Sınıf",
      map: "east",
      x: 500,
      y: 256,
      color: "#1E40AF",
      outfit: {
        gender: "male",
        skin: "#EAB68E",
        hairColor: "#18181B",
        hairStyle: "short",
        topType: "sweater",
        topColor: "#1E40AF",
        innerColor: "#E2E8F0",
        bottomType: "chinos",
        bottomColor: "#1F2937",
        shoeColor: "#F1F5F9",
      },
      sitting: false,
      currentCafe: null,
      patrol: { axis: "x", min: 445, max: 605, dir: 1, speed: 24 },
      line: "Ağırlık istasyonu ve koşu bandı hazır; enerjin varsa setlere başla!",
      classReply: "Fizik çalışmak gibi kodlama da düzenli pratikle yavaş yavaş oturuyor.",
      campusReply: "Burada yorulunca sol yoldan Bado'ya geçip açlığını doldurabilirsin.",
    },
  ];

  const npcDialogueBank = {
    deniz: {
      friendship: 28,
      lines: [
        "Kahve Dünyası'nda sıcak çikolata molası gibisi yok!",
        "Hem derslerine özen gösteren hem sporu aksatmayan biri çok dikkat çekici.",
        "Sunum öncesi biraz kafein iyi geliyor, sen de otursana!",
        "Kampüs bahçesindeki çam kokusu insanın stresini hemen alıyor.",
      ],
      classReplies: [
        "YÖBİ2213'te fonksiyonları küçük parçalara bölünce kod çok daha kolay anlatılıyor.",
        "Hafta 12 sunumunda kodun bir bölümünü açıp açıklamak gerekiyor, şimdiden hazırız!",
        "Tasarım ve renk uyumunu baştan belirleyince tüm arayüz tek kalemden çıkmış gibi duruyor.",
      ],
      campusReplies: [
        "Sabah rüzgarında Kahve Dünyası masaları günün en iyi başlangıcı.",
        "Öğleden sonra Gym tarafına yürümeyi düşünüyorum, kampüs çok hareketli.",
        "Hafta sonu proje grubuyla burada tekrar buluşmayı planlıyoruz.",
      ],
    },
    ece: {
      friendship: 26,
      lines: [
        "Lavazza'da espresso içip proje fikri konuşuyoruz.",
        "Üst yoldan sağa gidince Gym Salonu varmış, spor yapanlar çok formda görünüyor.",
        "Bugün ders çıkışı sahil havası almak harika olur.",
        "İyi bir UI geçişi, oyunu oynayan kişiye her zaman daha akıcı hissettirir.",
      ],
      classReplies: [
        "Hafta 12 sunumu 5 dakika sürüyor; imza etkileşimini mutlaka canlı göstereceğim!",
        "Canvas üzerinde gerçek zamanlı animasyon kurmak projeye ayrı bir ruh katıyor.",
        "Kod okunabilirliğini korumak için yardımcı fonksiyonları hep ayrı tutuyorum.",
      ],
      campusReplies: [
        "Lavazza terasında hem kod yazıp hem sosyalleşmek çok keyifli.",
        "Bado'da yemek yiyip buraya kahveye geçmek en iyi kampüs rotası.",
        "Kampüste herkes farklı bir projeyle uğraşıyor, enerji çok yüksek.",
      ],
    },
    mert: {
      friendship: 24,
      lines: [
        "Bugünkü YÖBİ2213 dersinde olaylar ve fonksiyonlar var!",
        "Amfi'de not tutarken bazen hızla soru çözmek Zeka puanını uçuruyor.",
        "Proje deposunu GitHub Pages'e yüklemeyi unutma!",
        "Klavye ve dokunmatik kontrolleri aynı anda test etmek çok önemli.",
      ],
      classReplies: [
        "Tıklama (click) ve klavye (keydown) olaylarını tek yerde yönetmek bug'ları azaltıyor.",
        "GSAP ile panel açılışlarını yumuşatınca arayüz bir anda profesyonel görünüyor.",
        "Hata ayıklarken konsolu temiz tutmak tüm sunum boyunca içini rahatlatır.",
      ],
      campusReplies: [
        "Amfide notları tamamladım, şimdi biraz kahve molası fena olmaz.",
        "Akşam Bordo Yurt tarafında biraz dinlenip algoritmalara bakacağım.",
        "Kampüste yürürken yeni arkadaşlarla tanışmak günü çok güzelleştiriyor.",
      ],
    },
    kaan: {
      friendship: 22,
      lines: [
        "Yol üstünde karşılaştık! Amfi dersi az önce bitti, kahve molası iyi gelir.",
        "Sol yolu takip edip Bado'ya uğradın mı? Öğle menüsü bugün çok iyi.",
        "Ders aralarında kısa yürüyüş yapmak zihnimi açıyor.",
      ],
      classReplies: [
        "Süreç yönetiminde darboğazı görmek, koddaki performans sorununu bulmaya çok benziyor.",
        "Verileri temiz gruplayınca hem raporlamak hem karar vermek hızlanıyor.",
      ],
      campusReplies: [
        "Kampüs yolları bugün çok sakin, bir Kahve Dünyası oturması yaparız.",
        "Yurt ile Nizamiye arasındaki yaya geçidi çok düzenli olmuş.",
      ],
    },
    zeynep: {
      friendship: 25,
      lines: [
        "Selam! A Blok Lab'dan yeni çıktım, biraz güneşleniyorum.",
        "Hem algoritmalara kafa yoran hem de kendine bakan öğrenciler her zaman öne çıkıyor.",
        "Tasarım detaylarına gösterilen özen kendini ilk bakışta belli ediyor.",
      ],
      classReplies: [
        "Canvas koordinatlarını doğru kurduğunda tüm çarpışma testleri tereyağından kıl çeker gibi çalışıyor.",
        "Kullanıcı arayüzünde boşluk ve kontrast dengesini korumak okunabilirliği iki katına çıkarıyor.",
      ],
      campusReplies: [
        "Lavazza tarafındaki masalar kod tartışmak için birebir.",
        "Bazen sadece bahçede yürüyüp yeni fikirler not etmek bile yetiyor.",
      ],
    },
    emre: {
      friendship: 20,
      lines: [
        "Derse yetişmeye çalışıyorum, ama selam vermeden geçmeyeyim!",
        "A Blok Lab bilgisayarları bugün çok hızlı, hemen pratik yapabilirsin.",
        "Vize öncesi ders notlarını birleştirmek hayat kurtarıyor.",
      ],
      classReplies: [
        "DOM güncellemelerini tek bir fonksiyonda toplamak senkron hatalarını önler.",
        "Her özellikten sonra küçük testler yapmak büyük zaman kazandırıyor.",
      ],
      campusReplies: [
        "Laboratuvardan çıkınca soluğu Bado'da alacağım, çok acıktım.",
        "Kampüsün her köşesinde tanıdık bir yüz görmek güzel.",
      ],
    },
    selin: {
      friendship: 24,
      lines: [
        "Bado'da yemekler bugün çok lezzetli! Bir tabldot alıp otursana.",
        "Çalışkanlığını ve enerjini koruduğun sürece kampüste her kapı açılır!",
        "Kahve molası kadar dengeli öğünler de performansı etkiliyor.",
      ],
      classReplies: [
        "Kullanıcı deneyimi dersinde geri bildirim animasyonlarının önemini konuştuk.",
        "Küçük ses efektleri etkileşimi inanılmaz canlı kılıyor.",
      ],
      campusReplies: [
        "Yemekhaneden sonra Bordo Yurt bahçesinde yürüyüş yapmayı seviyorum.",
        "Merkez kampüsteki Lavazza ekibiyle arada buluşuyoruz.",
      ],
    },
    burak: {
      friendship: 19,
      lines: [
        "Bordo Yurtlar ve Nizamiye arasında yürüyüş yapıyorum.",
        "Yaya geçidine girince arabaların durması gerçekten harika bir kural.",
        "Akşam yurtta sessizce çalışmak için erkenden yer kapmak lazım.",
      ],
      classReplies: [
        "Devre ve yazılım mantığı birleşince ortaya çok keyifli otomasyonlar çıkıyor.",
        "Planlı çalışınca son gece sabahlamaya hiç gerek kalmıyor.",
      ],
      campusReplies: [
        "Batı kampüste yurt, Bado ve Nizamiye çok yakın olduğu için ulaşım kolay.",
        "Arada Merkez kampüse geçip kahve içmek iyi değişiklik oluyor.",
      ],
    },
    aylin: {
      friendship: 23,
      lines: [
        "Kampüsün bu tarafı hem sakin hem manzarası çok güzel.",
        "Bence hem kafası çalışan hem de spor yapan biriyle sohbet etmek çok keyifli!",
        "Mimari çizimlerden sonra açık hava her zaman iyi geliyor.",
      ],
      classReplies: [
        "Binaların iç mekan ve dış çatı katmanlarını ayırmak derinlik hissini güçlendiriyor.",
        "Renk paletine sadık kalmak tüm projeyi bütüncül gösteriyor.",
      ],
      campusReplies: [
        "Kampüs binalarının taş ve lacivert uyumu çizimlerde de çok şık duruyor.",
        "Kahve Dünyası'na geçersen haber ver, biraz sohbet ederiz.",
      ],
    },
    kerem: {
      friendship: 21,
      lines: [
        "Nizamiye girişinde arkadaşları bekliyorum, kampüs çok canlı!",
        "Karşıya geçerken mutlaka yaya geçidini kullan, sürücüler dikkatli.",
        "Sabah servisinden inip doğru derse yetişmek günlük rutinim oldu.",
      ],
      classReplies: [
        "Haritayı modüler bölgelere ayırmak yeni bina eklemeyi çok kolaylaştırıyor.",
        "Kodun temiz kalması ekip arkadaşlarının işini de hızlandırıyor.",
      ],
      campusReplies: [
        "Nizamiye önü buluşma noktası gibi, herkes buradan geçiyor.",
        "Birazdan Merkez kampüse yürüyüp Lavazza'da kahve alacağım.",
      ],
    },
    tarik: {
      friendship: 18,
      lines: [
        "Gym Salonu'nda ağırlık ve kardiyo çalışıyorum! Fizik sabır işidir.",
        "Antrenman öncesi karnın tok ve enerjin yüksek olmalı, yoksa çabuk yorulursun!",
        "Düzenli spor sadece vücudu değil odaklanmayı da güçlendirir.",
      ],
      classReplies: [
        "Spor disiplini ders çalışmaya da doğrudan yansıyor; pes etmemeyi öğretiyor.",
        "Her gün küçük bir ilerleme uzun vadede devasa fark yaratır.",
      ],
      campusReplies: [
        "Lavazza'dan sağa dönüp buraya kadar yürümek bile iyi ısınma oluyor.",
        "Antrenman çıkışı Bado Yemekhanesi'nde protein ağırlıklı öğün şart!",
      ],
    },
    melis: {
      friendship: 25,
      lines: [
        "Spor sonrası esneme çok önemli, kampüsün bu köşesi çok ferah.",
        "Hem zihinsel hem fiziksel olarak kendini geliştiren biri çok etkileyici oluyor!",
        "Gym ekipmanları yenilenmiş, çalışması çok keyifli.",
      ],
      classReplies: [
        "Sağlıklı rutinler oluşturunca karmaşık ödevleri bile daha sakin çözüyorsun.",
        "Zaman yönetimi bu dönemin en önemli becerisi bence.",
      ],
      campusReplies: [
        "Gym çıkışında kahve içmeye Merkez kampüse geçeceğim.",
        "Arkadaşlarla ortak hedef koyup birlikte çalışmak motivasyonu artırıyor.",
      ],
    },
    arda: {
      friendship: 20,
      lines: [
        "Doğu kampüs yolunda koşuyorum! Antrenman için harika bir rota.",
        "Gym Salonu'nda istikrarlı çalışırsan farkı mutlaka görürsün.",
        "Koşu temposunu ayarlamak maratonun yarısıdır.",
      ],
      classReplies: [
        "Simülasyon oyunlarında akıcı zaman döngüsü kurmak tüm mekaniklerin temelidir.",
        "Deneme-yanılma ile denge değerlerini oturtmak çok zevkli.",
      ],
      campusReplies: [
        "Doğu kampüs yolu açık hava koşusu için en rahat parkur.",
        "Akşam arkadaşlarla Kafeler Sokağı tarafında buluşacağız.",
      ],
    },
  };

  let npcs = [];
  let activeDialogueNpc = null;
  let friendsRefreshTimer = 0;

  function resetNpcs() {
    activeDialogueNpc = null;
    npcs = initialNpcs.map((item) => {
      const bank = npcDialogueBank[item.id] || {};
      const lines = bank.lines || item.lines || [item.line];
      return {
        ...item,
        lines,
        line: lines[0] || item.line,
        classReplies: bank.classReplies || item.classReplies || [item.classReply],
        campusReplies: bank.campusReplies || item.campusReplies || [item.campusReply],
        friendship: clamp(bank.friendship ?? item.friendship ?? 20, 1, 100),
        greetCooldown: 0,
        map: item.map || "main",
        patrol: item.patrol ? { ...item.patrol } : null,
        waypoints: [],
        targetCafe: null,
        walkPhase: 0,
        facing: "down",
        talkedClass: false,
        talkedCampus: false,
        invited: false,
        lineIndex: 0,
        replyIndex: 0,
        campusIndex: 0,
      };
    });
  }
  resetNpcs();

  // Hafta 12 kapsamına uygun kısa ders soruları
  const quizBank = [
    {
      q: "Hafta 12 dersinde bir düğmeye tıklandığında fonksiyon çalıştırmak için hangi olay kullanılır?",
      options: ["click (tıklama)", "scroll (kaydırma)", "resize (boyutlandırma)"],
      answer: 0,
    },
    {
      q: "GitHub Pages üzerinde yayınlanacak bir projede ana sayfa dosyasının adı ne olmalıdır?",
      options: ["main.php", "index.html", "server.js"],
      answer: 1,
    },
    {
      q: "Hafta 12 kurallarına göre projede harici olarak en çok kaç kütüphane önerilir?",
      options: ["En çok 3 kütüphane", "En az 10 kütüphane", "Sadece sunucu kütüphaneleri"],
      answer: 0,
    },
    {
      q: "Form doğrulama (validation) hangi tarafta kullanıcıya anlık geri bildirim verir?",
      options: ["Yalnızca veritabanında", "Tarayıcıda JavaScript ile", "Yalnızca CSS dosyasında"],
      answer: 1,
    },
  ];

  // =========================================================
  // 3. HOWLER.JS İLE SES SİSTEMİ (HARİCİ DOSYA GEREKTİRMEZ)
  // =========================================================
  function createToneDataUri(freq, durationSec, volume = 0.22) {
    const sampleRate = 22050;
    const numSamples = Math.floor(sampleRate * durationSec);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i += 1) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    for (let i = 0; i < numSamples; i += 1) {
      const t = i / sampleRate;
      const env = Math.exp(-t * 9);
      const sample = Math.sin(2 * Math.PI * freq * t) * env * volume;
      view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
    }

    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return "data:audio/wav;base64," + btoa(binary);
  }

  function createThemeMusicDataUri() {
    // Sıcak, yumuşak Stardew esintili 16 saniyelik döngüsel kampüs tema müziği (Fmaj7 - G6 - Em7 - Am7)
    const sampleRate = 22050;
    const stepSec = 0.28; // 16. adım * 2 = 32 adım (~8.96 sn) -> 64 adım = 17.92 sn
    const totalSteps = 32;
    const totalSec = totalSteps * stepSec;
    const numSamples = Math.floor(sampleRate * totalSec);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i += 1) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    // Akorlar (4 ölçü x 8 adım)
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0],  // Am7
    ];

    // Melodi notaları (0 = sessiz adım)
    const melody = [
      523.25, 0, 659.25, 587.33, 523.25, 0, 440.0, 0,
      493.88, 0, 587.33, 659.25, 587.33, 0, 493.88, 0,
      440.0, 0, 493.88, 523.25, 659.25, 0, 587.33, 0,
      523.25, 0, 440.0, 392.0, 440.0, 0, 0, 0,
    ];

    const mix = new Float32Array(numSamples);

    // 1) Yumuşak bas ve arpej eşliği
    for (let bar = 0; bar < 4; bar += 1) {
      const chord = chords[bar];
      const barStart = Math.floor(bar * 8 * stepSec * sampleRate);
      const barLen = Math.floor(8 * stepSec * sampleRate);
      for (let i = 0; i < barLen && barStart + i < numSamples; i += 1) {
        const t = i / sampleRate;
        const padEnv = Math.sin((Math.PI * i) / barLen);
        const bass = Math.sin(2 * Math.PI * (chord[0] * 0.5) * t) * 0.09 * padEnv;
        const fifth = Math.sin(2 * Math.PI * chord[2] * t) * 0.045 * padEnv;
        mix[barStart + i] += bass + fifth;
      }

      // Ölçü içi 4'lü yumuşak arpej
      for (let a = 0; a < 4; a += 1) {
        const noteFreq = chord[a];
        const nStart = Math.floor((bar * 8 + a * 2) * stepSec * sampleRate);
        const nLen = Math.floor(stepSec * 2.2 * sampleRate);
        for (let i = 0; i < nLen && nStart + i < numSamples; i += 1) {
          const t = i / sampleRate;
          const attack = Math.min(1, t / 0.025);
          const env = attack * Math.exp(-t * 3.4);
          mix[nStart + i] += Math.sin(2 * Math.PI * noteFreq * t) * 0.075 * env;
        }
      }
    }

    // 2) Üst melodi (sıcak kalimba / flüt tınısı)
    for (let step = 0; step < totalSteps; step += 1) {
      const freq = melody[step];
      if (!freq) continue;
      const nStart = Math.floor(step * stepSec * sampleRate);
      const nLen = Math.floor(stepSec * 2.4 * sampleRate);
      for (let i = 0; i < nLen && nStart + i < numSamples; i += 1) {
        const t = i / sampleRate;
        const attack = Math.min(1, t / 0.02);
        const env = attack * Math.exp(-t * 3.8);
        const tone =
          Math.sin(2 * Math.PI * freq * t) * 0.13 +
          Math.sin(2 * Math.PI * freq * 2 * t) * 0.025;
        mix[nStart + i] += tone * env;
      }
    }

    for (let i = 0; i < numSamples; i += 1) {
      const s = clamp(mix[i], -0.85, 0.85);
      view.setInt16(44 + i * 2, s * 32767, true);
    }

    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return "data:audio/wav;base64," + btoa(binary);
  }

  let sfx = null;
  let themeMusic = null;
  function initAudio() {
    if (typeof Howl === "undefined") return;
    if (!sfx) {
      sfx = {
        sit: new Howl({ src: [createToneDataUri(523.25, 0.16, 0.2)], volume: 0.5 }),
        stat: new Howl({ src: [createToneDataUri(659.25, 0.12, 0.16)], volume: 0.4 }),
        quest: new Howl({ src: [createToneDataUri(880, 0.28, 0.24)], volume: 0.6 }),
      };
    }
    if (!themeMusic) {
      themeMusic = new Howl({
        src: [createThemeMusicDataUri()],
        loop: true,
        volume: 0.26,
      });
    }
  }

  function setMusicEnabled(enabled) {
    state.musicEnabled = enabled;
    initAudio();
    if (themeMusic) {
      if (enabled && !themeMusic.playing()) {
        themeMusic.play();
      } else if (!enabled && themeMusic.playing()) {
        themeMusic.pause();
      }
    }
    if (dom.musicToggleBtn) {
      dom.musicToggleBtn.setAttribute("aria-pressed", String(enabled));
      dom.musicBtnLabel.textContent = enabled ? "Müzik: Açık" : "Müzik: Kapalı";
    }
  }

  function playSound(name) {
    if (!state.soundEnabled || !sfx || !sfx[name]) return;
    sfx[name].play();
  }

  // =========================================================
  // 4. DOM REFERANSLARI VE OLAY DİNLEYİCİLERİ
  // =========================================================
  const dom = {
    introOverlay: document.getElementById("introOverlay"),
    startGameBtn: document.getElementById("startGameBtn"),
    musicToggleBtn: document.getElementById("musicToggleBtn"),
    musicBtnLabel: document.getElementById("musicBtnLabel"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundBtnLabel: document.getElementById("soundBtnLabel"),
    helpBtn: document.getElementById("helpBtn"),
    helpModal: document.getElementById("helpModal"),
    closeHelpBtn: document.getElementById("closeHelpBtn"),
    resetBtn: document.getElementById("resetBtn"),
    currentZoneText: document.getElementById("currentZoneText"),
    rankBadge: document.getElementById("rankBadge"),
    dayTimeText: document.getElementById("dayTimeText"),
    zekaValue: document.getElementById("zekaValue"),
    zekaBar: document.getElementById("zekaBar"),
    sosyallikValue: document.getElementById("sosyallikValue"),
    sosyallikBar: document.getElementById("sosyallikBar"),
    enerjiValue: document.getElementById("enerjiValue"),
    enerjiBar: document.getElementById("enerjiBar"),
    aclikValue: document.getElementById("aclikValue"),
    aclikBar: document.getElementById("aclikBar"),
    fizikValue: document.getElementById("fizikValue"),
    fizikBar: document.getElementById("fizikBar"),
    proteinBuffBadge: document.getElementById("proteinBuffBadge"),
    relationshipBox: document.getElementById("relationshipBox"),
    relationshipValue: document.getElementById("relationshipValue"),
    relationshipHint: document.getElementById("relationshipHint"),
    activityPill: document.getElementById("activityPill"),
    activityPillDot: document.getElementById("activityPillDot"),
    activityPillText: document.getElementById("activityPillText"),
    actionBar: document.getElementById("actionBar"),
    contextActionBtn: document.getElementById("contextActionBtn"),
    talkActionBtn: document.getElementById("talkActionBtn"),
    shopActionBtn: document.getElementById("shopActionBtn"),
    quizActionBtn: document.getElementById("quizActionBtn"),
    mobileInteractBtn: document.getElementById("mobileInteractBtn"),
    friendsToggleBtn: document.getElementById("friendsToggleBtn"),
    friendsPanel: document.getElementById("friendsPanel"),
    closeFriendsBtn: document.getElementById("closeFriendsBtn"),
    friendsList: document.getElementById("friendsList"),
    dialogueModal: document.getElementById("dialogueModal"),
    dialogueAvatar: document.getElementById("dialogueAvatar"),
    dialogueNpcName: document.getElementById("dialogueNpcName"),
    dialogueNpcRole: document.getElementById("dialogueNpcRole"),
    dialogueFriendshipBar: document.getElementById("dialogueFriendshipBar"),
    dialogueFriendshipText: document.getElementById("dialogueFriendshipText"),
    dialoguePortraitCanvas: document.getElementById("dialoguePortraitCanvas"),
    dialoguePortraitTag: document.getElementById("dialoguePortraitTag"),
    dialogueText: document.getElementById("dialogueText"),
    dialogueOptions: document.getElementById("dialogueOptions"),
    dialogueFeedback: document.getElementById("dialogueFeedback"),
    closeDialogueBtn: document.getElementById("closeDialogueBtn"),
    quizModal: document.getElementById("quizModal"),
    quizQuestion: document.getElementById("quizQuestion"),
    quizOptions: document.getElementById("quizOptions"),
    quizFeedback: document.getElementById("quizFeedback"),
    closeQuizBtn: document.getElementById("closeQuizBtn"),
    shopModal: document.getElementById("shopModal"),
    shopBadge: document.getElementById("shopBadge"),
    shopMoneyTag: document.getElementById("shopMoneyTag"),
    shopTitle: document.getElementById("shopTitle"),
    shopSubtitle: document.getElementById("shopSubtitle"),
    shopItems: document.getElementById("shopItems"),
    shopFeedback: document.getElementById("shopFeedback"),
    closeShopBtn: document.getElementById("closeShopBtn"),
    questClass: document.getElementById("quest-class"),
    questKahve: document.getElementById("quest-kahve"),
    questLavazza: document.getElementById("quest-lavazza"),
    questProgressTag: document.getElementById("questProgressTag"),
    victoryBanner: document.getElementById("victoryBanner"),
  };

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  function setDirectionKey(keyName, pressed) {
    if (keyName === "ArrowUp" || keyName === "w" || keyName === "W") keys.up = pressed;
    if (keyName === "ArrowDown" || keyName === "s" || keyName === "S") keys.down = pressed;
    if (keyName === "ArrowLeft" || keyName === "a" || keyName === "A") keys.left = pressed;
    if (keyName === "ArrowRight" || keyName === "d" || keyName === "D") keys.right = pressed;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!dom.shopModal.classList.contains("hidden")) {
        closeShopModal();
        return;
      }
      if (!dom.dialogueModal.classList.contains("hidden")) {
        closeDialogueModal();
        return;
      }
      if (!dom.friendsPanel.classList.contains("hidden")) {
        toggleFriendsPanel(false);
        return;
      }
      if (!dom.quizModal.classList.contains("hidden")) {
        closeQuizModal();
        return;
      }
      if (!dom.helpModal.classList.contains("hidden")) {
        state.pausedByModal = false;
        dom.helpModal.classList.add("hidden");
        return;
      }
    }

    if (e.key === "m" || e.key === "M") {
      if (!dom.shopModal.classList.contains("hidden")) {
        e.preventDefault();
        closeShopModal();
        return;
      }
      const nearMenu = findNearestShopCounter(player.x, player.y, 44);
      if (nearMenu && !state.pausedByModal) {
        e.preventDefault();
        openShopModal(nearMenu);
        return;
      }
    }

    if (!state.started || state.pausedByModal) return;

    if (e.key === "e" || e.key === "E" || e.key === " ") {
      e.preventDefault();
      handleContextInteract();
      return;
    }

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(e.key)) {
      e.preventDefault();
      player.targetPoint = null;
      player.pendingSeat = null;
      player.pendingNpc = null;
      player.pendingShop = null;
      setDirectionKey(e.key, true);
    }
  });

  window.addEventListener("keyup", (e) => {
    setDirectionKey(e.key, false);
  });

  // Mobil D-Pad kontrolleri
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const activate = (e) => {
      e.preventDefault();
      if (!state.started || state.pausedByModal) return;
      player.targetPoint = null;
      player.pendingSeat = null;
      player.pendingNpc = null;
      player.pendingShop = null;
      keys[dir] = true;
    };
    const release = () => {
      keys[dir] = false;
    };
    btn.addEventListener("pointerdown", activate);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  });

  // Tuvale tıklayarak / dokunarak yürüme veya doğrudan koltuğa oturma
  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started || state.pausedByModal) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const clickY = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;

    // Eğer oyuncu oturuyorsa önce kalksın
    if (player.sittingSeat) {
      standUp();
    }

    // Tezgah veya menü panosuna tıklandıysa tezgah önüne yürüyüp menüyü açsın
    const clickedShop = findNearestShopCounter(clickX, clickY, 26);
    if (clickedShop) {
      player.targetPoint = { x: clickedShop.approachX, y: clickedShop.approachY };
      player.pendingShop = clickedShop;
      player.pendingSeat = null;
      player.pendingNpc = null;
      return;
    }

    // Bir öğrenciye tıklandıysa yanına yürüyüp sohbeti açsın
    const clickedNpc = findNearestNpc(clickX, clickY, 26);
    if (clickedNpc) {
      player.targetPoint = { x: clickedNpc.x, y: clickedNpc.y };
      player.pendingSeat = null;
      player.pendingNpc = clickedNpc;
      player.pendingShop = null;
      return;
    }

    // Bir koltuğa yakın tıklandıysa yürüyüp otomatik otursun
    const clickedSeat = findNearestSeat(clickX, clickY, 34);
    if (clickedSeat) {
      player.targetPoint = { x: clickedSeat.x, y: clickedSeat.y };
      player.pendingSeat = clickedSeat;
      player.pendingNpc = null;
      player.pendingShop = null;
    } else {
      player.targetPoint = { x: clickX, y: clickY };
      player.pendingSeat = null;
      player.pendingNpc = null;
      player.pendingShop = null;
    }
  });

  dom.startGameBtn.addEventListener("click", () => {
    state.started = true;
    dom.introOverlay.classList.add("hidden");
    setMusicEnabled(true);
    animateHudEntrance();
  });

  dom.musicToggleBtn.addEventListener("click", () => {
    setMusicEnabled(!state.musicEnabled);
  });

  dom.soundToggleBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) {
      initAudio();
      playSound("sit");
    }
    dom.soundToggleBtn.setAttribute("aria-pressed", String(state.soundEnabled));
    dom.soundBtnLabel.textContent = state.soundEnabled ? "Ses: Açık" : "Ses: Kapalı";
  });

  dom.helpBtn.addEventListener("click", () => {
    state.pausedByModal = true;
    dom.helpModal.classList.remove("hidden");
  });

  dom.closeHelpBtn.addEventListener("click", () => {
    state.pausedByModal = false;
    dom.helpModal.classList.add("hidden");
  });

  dom.resetBtn.addEventListener("click", resetGame);
  dom.contextActionBtn.addEventListener("click", handleContextInteract);
  dom.talkActionBtn.addEventListener("click", () => {
    const npc = findNearestNpc(player.x, player.y, 52);
    if (npc) openDialogueModal(npc);
  });
  dom.shopActionBtn.addEventListener("click", () => {
    const nearMenu = findNearestShopCounter(player.x, player.y, 44);
    if (nearMenu) openShopModal(nearMenu);
  });
  dom.mobileInteractBtn.addEventListener("click", handleContextInteract);
  dom.quizActionBtn.addEventListener("click", openQuizModal);
  dom.closeQuizBtn.addEventListener("click", closeQuizModal);
  dom.closeShopBtn.addEventListener("click", closeShopModal);
  dom.closeDialogueBtn.addEventListener("click", closeDialogueModal);
  dom.friendsToggleBtn.addEventListener("click", () => toggleFriendsPanel());
  dom.closeFriendsBtn.addEventListener("click", () => toggleFriendsPanel(false));

  // =========================================================
  // 5. OYUN MANTIK YARDIMCILARI
  // =========================================================
  function animateHudEntrance() {
    if (prefersReducedMotion || typeof gsap === "undefined") return;
    gsap.from(".card", {
      y: 14,
      opacity: 0,
      duration: 0.45,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform,opacity",
    });
  }

  function pulseElement(el) {
    if (prefersReducedMotion || typeof gsap === "undefined" || !el) return;
    gsap.fromTo(
      el,
      { scale: 1 },
      { scale: 1.03, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.out" }
    );
  }

  function findNearestSeat(px, py, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const seat of getCurrentMap().seats) {
      if (isHiddenInsideClosedBuilding(seat.x, seat.y)) continue;
      const d = Math.hypot(seat.x - px, seat.y - py);
      if (d <= bestDist) {
        best = seat;
        bestDist = d;
      }
    }
    return best;
  }

  function findNearestNpc(px, py, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const npc of npcs) {
      if (npc.map !== state.currentMap) continue;
      if (isHiddenInsideClosedBuilding(npc.x, npc.y)) continue;
      const d = Math.hypot(npc.x - px, npc.y - py);
      if (d <= bestDist) {
        best = npc;
        bestDist = d;
      }
    }
    return best;
  }

  function getShopDistance(menu, px, py) {
    const distBoard = Math.hypot(menu.boardX - px, menu.boardY - py);
    const r = menu.counterRect;
    const cx = clamp(px, r.x, r.x + r.w);
    const cy = clamp(py, r.y, r.y + r.h);
    return Math.min(distBoard, Math.hypot(px - cx, py - cy) + 4);
  }

  function findNearestShopCounter(px, py, maxDist = 44) {
    let best = null;
    let bestDist = maxDist;
    for (const menu of shopCounters) {
      if (menu.map !== state.currentMap) continue;
      if (isHiddenInsideClosedBuilding(menu.boardX, menu.boardY)) continue;
      const d = getShopDistance(menu, px, py);
      if (d <= bestDist) {
        best = menu;
        bestDist = d;
      }
    }
    return best;
  }

  function sitAtSeat(seat) {
    player.x = seat.x;
    player.y = seat.y;
    player.facing = seat.facing;
    player.sittingSeat = seat;
    player.sitMode = seat.mode;
    player.targetPoint = null;
    player.pendingSeat = null;
    playSound("sit");

    if (seat.mode === "kahve") {
      state.visitedKahve = true;
      showBubble("Kahve Dünyası'nda sıcak bir mola!");
    } else if (seat.mode === "lavazza") {
      state.visitedLavazza = true;
      showBubble("Lavazza terasında arkadaşlarla sohbet!");
    } else if (seat.mode === "class") {
      state.visitedClass = true;
      showBubble("Derse odaklandım, not alıyorum!");
    } else if (seat.mode === "bado") {
      state.visitedBado = true;
      showBubble("Bado yemekhanesinde güzel bir öğün!");
    } else if (seat.mode === "yurt") {
      state.visitedYurt = true;
      showBubble("Bordo Yurt salonunda dinleniyorum!");
    } else if (seat.mode === "gym") {
      state.visitedGym = true;
      showBubble("Antrenman başladı! Fizik gelişimi zaman ve sabır ister.");
    }
  }

  function standUp() {
    player.sittingSeat = null;
    player.sitMode = null;
  }

  function handleContextInteract() {
    if (player.sittingSeat) {
      standUp();
      return;
    }

    const nearNpc = findNearestNpc(player.x, player.y, 50);
    const nearSeat = findNearestSeat(player.x, player.y, 44);
    const nearShop = findNearestShopCounter(player.x, player.y, 44);

    if (nearNpc && (!nearSeat || Math.hypot(nearNpc.x - player.x, nearNpc.y - player.y) <= Math.hypot(nearSeat.x - player.x, nearSeat.y - player.y) + 8)) {
      openDialogueModal(nearNpc);
      return;
    }

    if (nearShop && (!nearSeat || getShopDistance(nearShop, player.x, player.y) <= Math.hypot(nearSeat.x - player.x, nearSeat.y - player.y) + 8)) {
      openShopModal(nearShop);
      return;
    }

    if (nearSeat) {
      sitAtSeat(nearSeat);
      return;
    }

    if (nearShop) {
      openShopModal(nearShop);
      return;
    }

    // Yakında koltuk veya öğrenci yoksa ama derslik içindeysek soruyu aç
    if (state.currentZoneId === "lab" || state.currentZoneId === "amfi") {
      openQuizModal();
    }
  }

  function getCompanionSpotForCafe(cafeId) {
    const spots = cafeCompanionSpots[cafeId];
    for (const spot of spots) {
      const taken = npcs.some((n) => Math.hypot(n.x - spot.x, n.y - spot.y) < 16);
      if (!taken) return spot;
    }
    return spots[0];
  }

  function sendNpcToCafe(npc, cafeId) {
    const spot = getCompanionSpotForCafe(cafeId);
    const waypoints = [];

    if (cafeId === "bado") {
      if (npc.map !== "west") {
        npc.map = "west";
        npc.x = 796;
        npc.y = 271;
      }
      if (npc.y < 192 && npc.x < 380) {
        waypoints.push({ x: 200, y: 224 });
      }
      waypoints.push({ x: 584, y: 220 });
      waypoints.push({ x: spot.x, y: spot.y });
    } else {
      // Merkez harita kafeleri (Kahve Dünyası / Lavazza)
      if (npc.map !== "main") {
        npc.map = "main";
        npc.x = 46;
        npc.y = 271;
      }
      if (npc.y < 210) {
        const doorX = npc.x < 420 ? 188 : 652;
        waypoints.push({ x: doorX, y: 224 });
      }
      waypoints.push({ x: 420, y: 271 });
      waypoints.push({ x: cafeId === "kahve" ? 260 : 580, y: 318 });
      waypoints.push({ x: spot.x, y: spot.y });
    }

    npc.sitting = false;
    npc.patrol = null;
    npc.waypoints = waypoints;
    npc.targetCafe = cafeId;
    npc.currentCafe = null;
  }

  function getNpcLocationLabel(npc) {
    if (npc.currentCafe === "kahve") return "Kahve Dünyası";
    if (npc.currentCafe === "lavazza") return "Lavazza";
    if (npc.currentCafe === "bado") return "Bado Yemekhanesi";
    if (npc.map === "west") return "Batı · Bado/Yurt";
    if (npc.map === "east") return "Doğu · Gym Yolu";
    return "Merkez Kampüs";
  }

  function animateDialogueOpen() {
    if (prefersReducedMotion || typeof gsap === "undefined") return;
    gsap.fromTo(
      dom.dialogueModal,
      { y: 18, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
    );
    gsap.fromTo(
      dom.dialogueOptions.children,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.24, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" }
    );
  }

  function animateDialogueBubble() {
    if (prefersReducedMotion || typeof gsap === "undefined") return;
    gsap.fromTo(
      dom.dialogueText,
      { y: 6, opacity: 0.35 },
      { y: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "transform,opacity" }
    );
  }

  function drawNpcPixelPortrait(npc) {
    if (!dom.dialoguePortraitCanvas || !npc) return;
    const pCtx = dom.dialoguePortraitCanvas.getContext("2d");
    const w = dom.dialoguePortraitCanvas.width;
    const h = dom.dialoguePortraitCanvas.height;
    const isPartner = state.girlfriendId === npc.id;

    pCtx.imageSmoothingEnabled = false;
    pCtx.clearRect(0, 0, w, h);

    // Atari / 16-bit piksel gökyüzü katmanları (4px blok ızgarası)
    const skyBands = ["#1E3A5F", "#2563EB", "#60A5FA", "#93C5FD"];
    skyBands.forEach((col, i) => {
      pCtx.fillStyle = col;
      pCtx.fillRect(0, i * 18, w, 18);
    });

    // Piksel bulut ve güneş blokları
    pCtx.fillStyle = "#FDE68A";
    pCtx.fillRect(72, 10, 12, 12);
    pCtx.fillStyle = "#FFFDF9";
    pCtx.fillRect(10, 16, 20, 6);
    pCtx.fillRect(14, 12, 12, 4);
    pCtx.fillRect(54, 24, 16, 5);

    // Arka plan kampüs bina silueti (piksel bloklar)
    pCtx.fillStyle = "#0F2744";
    pCtx.fillRect(6, 48, 22, 24);
    pCtx.fillStyle = "#1E3A5F";
    pCtx.fillRect(70, 52, 20, 20);
    pCtx.fillStyle = "#FEF3C7";
    pCtx.fillRect(10, 54, 4, 4);
    pCtx.fillRect(18, 54, 4, 4);
    pCtx.fillRect(74, 58, 4, 4);

    // Kampüs çimi + yürüyüş yolu piksel zemini
    pCtx.fillStyle = "#2E7D5B";
    pCtx.fillRect(0, 72, w, 14);
    pCtx.fillStyle = "#378E68";
    for (let px = 0; px < w; px += 8) {
      pCtx.fillRect(px, 74, 4, 4);
    }
    pCtx.fillStyle = "#E6D8BE";
    pCtx.fillRect(0, 86, w, h - 86);
    pCtx.fillStyle = "#D1C0A1";
    for (let px = 2; px < w; px += 8) {
      pCtx.fillRect(px, 94, 4, 4);
    }

    // Öğrencinin büyütülmüş piksel portresi
    drawCharacterSprite(pCtx, 48, 77, npc.outfit, false, "down", 0, null, null, 3.5);

    // Sevgiliyse sağ üst köşede küçük piksel kalp ikonu
    if (isPartner) {
      const hx = 74;
      const hy = 12;
      pCtx.fillStyle = "#E11D48";
      pCtx.fillRect(hx + 2, hy, 4, 4);
      pCtx.fillRect(hx + 8, hy, 4, 4);
      pCtx.fillRect(hx, hy + 2, 14, 4);
      pCtx.fillRect(hx + 2, hy + 6, 10, 3);
      pCtx.fillRect(hx + 5, hy + 9, 4, 3);
    }

    // Atari iç çerçeve piksel köşeleri
    pCtx.fillStyle = "#D97706";
    pCtx.fillRect(0, 0, 6, 2);
    pCtx.fillRect(0, 0, 2, 6);
    pCtx.fillRect(w - 6, 0, 6, 2);
    pCtx.fillRect(w - 2, 0, 2, 6);
    pCtx.fillRect(0, h - 2, 6, 2);
    pCtx.fillRect(0, h - 6, 2, 6);
    pCtx.fillRect(w - 6, h - 2, 6, 2);
    pCtx.fillRect(w - 2, h - 6, 2, 6);

    if (dom.dialoguePortraitTag) {
      dom.dialoguePortraitTag.textContent = isPartner
        ? `${npc.name.toUpperCase()} · SEVGİLİ`
        : npc.name.toUpperCase();
    }
  }

  function renderDialogueHeader(npc) {
    const isGirlfriend = state.girlfriendId === npc.id;
    const fVal = Math.floor(clamp(npc.friendship || 20, 1, 100));
    dom.dialogueAvatar.textContent = npc.name.slice(0, 1).toUpperCase();
    dom.dialogueAvatar.style.background = npc.color || PALETTE.navy;
    dom.dialogueNpcName.textContent = npc.name.toUpperCase();
    dom.dialogueNpcRole.textContent = isGirlfriend ? "Kız Arkadaşın" : npc.role;
    dom.dialogueNpcRole.className = isGirlfriend ? "badge badge-blue" : "badge badge-amber";
    dom.dialogueFriendshipBar.style.width = `${fVal}%`;
    dom.dialogueFriendshipText.textContent = `${fVal} / 100`;
    drawNpcPixelPortrait(npc);
  }

  function addFriendship(npc, delta) {
    if (!npc) return;
    npc.friendship = clamp((npc.friendship || 20) + delta, 1, 100);
    if (activeDialogueNpc === npc) {
      renderDialogueHeader(npc);
    }
    if (!dom.friendsPanel.classList.contains("hidden")) {
      renderFriendsList();
    }
  }

  function renderFriendsList() {
    if (!dom.friendsList) return;
    const sorted = [...npcs].sort((a, b) => {
      if (state.girlfriendId === a.id) return -1;
      if (state.girlfriendId === b.id) return 1;
      return (b.friendship || 0) - (a.friendship || 0);
    });
    dom.friendsList.innerHTML = "";

    sorted.forEach((npc) => {
      const fVal = Math.floor(clamp(npc.friendship || 20, 1, 100));
      const isPartner = state.girlfriendId === npc.id;
      const li = document.createElement("li");
      li.className = "friend-row";

      const top = document.createElement("div");
      top.className = "friend-row-top";

      const ident = document.createElement("div");
      ident.className = "friend-ident";

      const dot = document.createElement("span");
      dot.className = "friend-dot";
      dot.style.background = npc.color || PALETTE.blue;

      const nameEl = document.createElement("span");
      nameEl.className = "friend-name";
      nameEl.textContent = isPartner ? `${npc.name} (Sevgili)` : npc.name;

      const locEl = document.createElement("span");
      locEl.className = "friend-loc";
      locEl.textContent = getNpcLocationLabel(npc);

      ident.appendChild(dot);
      ident.appendChild(nameEl);
      ident.appendChild(locEl);

      const scoreEl = document.createElement("span");
      scoreEl.className = "friend-score";
      scoreEl.textContent = `${fVal} / 100`;

      top.appendChild(ident);
      top.appendChild(scoreEl);

      const track = document.createElement("div");
      track.className = "mini-progress-track";
      const fill = document.createElement("div");
      fill.className = "mini-progress-fill";
      fill.style.width = `${fVal}%`;
      track.appendChild(fill);

      const actions = document.createElement("div");
      actions.className = "friend-row-actions";

      const greetBtn = document.createElement("button");
      greetBtn.type = "button";
      greetBtn.className = "friend-mini-btn";
      const cd = Math.ceil(npc.greetCooldown || 0);
      greetBtn.textContent = fVal >= 100 ? "Tam Uyum" : cd > 0 ? `Bekle (${cd}s)` : "Selam (+4)";
      greetBtn.disabled = fVal >= 100 || cd > 0;
      greetBtn.addEventListener("click", () => {
        npc.greetCooldown = 8;
        addFriendship(npc, 4);
        state.sosyallik = clamp(state.sosyallik + 2, 0, 100);
        addFloatingText(`${npc.name} +4 Arkadaşlık`, PALETTE.blue);
        playSound("stat");
        updateHud(detectZone());
        renderFriendsList();
      });

      const treatBtn = document.createElement("button");
      treatBtn.type = "button";
      treatBtn.className = "friend-mini-btn";
      treatBtn.textContent = fVal >= 100 ? "Seviye 100" : "Kahve İkram (+12 · 10 TL)";
      treatBtn.disabled = fVal >= 100 || state.para < 10;
      treatBtn.addEventListener("click", () => {
        if (state.para < 10 || fVal >= 100) return;
        state.para -= 10;
        addFriendship(npc, 12);
        state.sosyallik = clamp(state.sosyallik + 4, 0, 100);
        addFloatingText(`${npc.name} +12 Arkadaşlık`, PALETTE.amber);
        playSound("quest");
        updateHud(detectZone());
        renderFriendsList();
      });

      actions.appendChild(greetBtn);
      actions.appendChild(treatBtn);

      li.appendChild(top);
      li.appendChild(track);
      li.appendChild(actions);
      dom.friendsList.appendChild(li);
    });
  }

  function toggleFriendsPanel(forceOpen) {
    const currentlyHidden = dom.friendsPanel.classList.contains("hidden");
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : currentlyHidden;
    dom.friendsPanel.classList.toggle("hidden", !shouldOpen);
    dom.friendsToggleBtn.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) {
      renderFriendsList();
      if (!prefersReducedMotion && typeof gsap !== "undefined") {
        gsap.fromTo(
          dom.friendsPanel,
          { x: -12, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "transform,opacity" }
        );
      }
    }
  }

  function openDialogueModal(npc) {
    state.pausedByModal = true;
    activeDialogueNpc = npc;
    player.targetPoint = null;
    player.pendingNpc = null;

    const isGirlfriend = state.girlfriendId === npc.id;
    renderDialogueHeader(npc);
    dom.dialogueText.textContent = isGirlfriend
      ? `"Selam! Bugün seninle vakit geçirmek harika, nasılsın?"`
      : `"${npc.line}"`;
    dom.dialogueFeedback.textContent = "";
    dom.dialogueOptions.innerHTML = "";

    const options = [
      {
        label: "Ders hakkında sohbet et",
        tag: npc.talkedClass ? "Yeni Replik · +2 Dostluk" : "+3 Zeka · +6 Dostluk",
        onSelect: () => {
          const list = npc.classReplies && npc.classReplies.length ? npc.classReplies : [npc.classReply];
          const reply = list[npc.replyIndex % list.length];
          npc.replyIndex += 1;
          dom.dialogueText.textContent = `${npc.name}: "${reply}"`;
          animateDialogueBubble();
          if (!npc.talkedClass) {
            npc.talkedClass = true;
            state.zeka = clamp(state.zeka + 3, 0, 100);
            state.sosyallik = clamp(state.sosyallik + 2, 0, 100);
            addFriendship(npc, 6);
            addFloatingText("+3 Zeka, +6 Dostluk", PALETTE.blue);
            dom.dialogueFeedback.textContent = "Ders üzerine verimli bir sohbet yaptınız (+3 Zeka, +2 Sosyallik, +6 Arkadaşlık).";
            dom.dialogueFeedback.style.color = PALETTE.blue;
            playSound("stat");
          } else {
            addFriendship(npc, 2);
            dom.dialogueFeedback.textContent = "Ders notları üzerine sohbete devam ettiniz (+2 Arkadaşlık).";
            dom.dialogueFeedback.style.color = PALETTE.navy;
            playSound("sit");
          }
          updateHud(detectZone());
        },
      },
      {
        label:
          state.currentMap === "west"
            ? npc.currentCafe === "bado"
              ? "Bado'da masada birlikte oturalım"
              : "Bado Yemekhanesi'nde birlikte yiyip oturalım mı?"
            : npc.currentCafe === "kahve"
              ? "Kahve Dünyası'nda masada birlikte oturalım"
              : "Kahve Dünyası'na geçip birlikte oturalım mı?",
        tag:
          state.currentMap === "west"
            ? npc.invited && npc.targetCafe === "bado"
              ? "Yolda"
              : "Bado Daveti"
            : npc.invited && npc.targetCafe === "kahve"
              ? "Yolda"
              : "Kafe Daveti",
        onSelect: () => {
          const targetPlace = state.currentMap === "west" ? "bado" : "kahve";
          if (npc.currentCafe === targetPlace) {
            dom.dialogueText.textContent =
              targetPlace === "bado"
                ? `${npc.name}: "Ben zaten Bado'dayım, boş sandalyeye hemen otur!"`
                : `${npc.name}: "Ben zaten Kahve Dünyası'ndayım, yanındaki sandalyeye geçsene!"`;
          } else {
            sendNpcToCafe(npc, targetPlace);
            dom.dialogueText.textContent =
              targetPlace === "bado"
                ? `${npc.name}: "Harika fikir! Bado Yemekhanesi'ne geçiyorum."`
                : `${npc.name}: "Harika fikir! Kahve Dünyası'na geçiyorum, masada buluşalım."`;
          }
          animateDialogueBubble();
          if (!npc.invited) {
            npc.invited = true;
            state.sosyallik = clamp(state.sosyallik + 3, 0, 100);
            addFriendship(npc, 7);
            addFloatingText("+3 Sosyallik · +7 Dostluk", PALETTE.amber);
            playSound("sit");
          } else {
            addFriendship(npc, 3);
          }
          dom.dialogueFeedback.textContent =
            targetPlace === "bado"
              ? "Bado'da arkadaşınla oturduğunda Enerji ve Arkadaşlık hızla artar."
              : "Kahve Dünyası'nda birlikte oturduğunuzda Sosyallik ve Arkadaşlık daha hızlı artar.";
          dom.dialogueFeedback.style.color = PALETTE.amber;
          updateHud(detectZone());
        },
      },
      {
        label:
          npc.currentCafe === "lavazza"
            ? "Lavazza'da masada birlikte oturalım"
            : "Lavazza'da beraber kahve içip oturalım mı?",
        tag: npc.invited && npc.targetCafe === "lavazza" ? "Yolda" : "Kafe Daveti · +7 Dostluk",
        onSelect: () => {
          if (npc.currentCafe === "lavazza") {
            dom.dialogueText.textContent = `${npc.name}: "Lavazza'da masam hazır, gel hemen otur!"`;
          } else {
            sendNpcToCafe(npc, "lavazza");
            dom.dialogueText.textContent = `${npc.name}: "Süper olur! Lavazza tarafındaki masaya yürüyorum."`;
          }
          animateDialogueBubble();
          if (!npc.invited) {
            npc.invited = true;
            state.sosyallik = clamp(state.sosyallik + 3, 0, 100);
            addFriendship(npc, 7);
            addFloatingText("+3 Sosyallik · +7 Dostluk", PALETTE.amber);
            playSound("sit");
          } else {
            addFriendship(npc, 3);
          }
          dom.dialogueFeedback.textContent =
            "Lavazza'da arkadaşınla oturduğunda Sosyallik ve Arkadaşlık bonusu aktif olur.";
          dom.dialogueFeedback.style.color = PALETTE.lavazzaRed;
          updateHud(detectZone());
        },
      },
      {
        label: "Kampüs nasıl gidiyor?",
        tag: npc.talkedCampus ? "Yeni Replik · +2 Dostluk" : "+2 Sosyallik · +5 Dostluk",
        onSelect: () => {
          const list = npc.campusReplies && npc.campusReplies.length ? npc.campusReplies : [npc.campusReply];
          const reply = list[npc.campusIndex % list.length];
          npc.campusIndex += 1;
          dom.dialogueText.textContent = `${npc.name}: "${reply}"`;
          animateDialogueBubble();
          if (!npc.talkedCampus) {
            npc.talkedCampus = true;
            state.sosyallik = clamp(state.sosyallik + 2, 0, 100);
            addFriendship(npc, 5);
            addFloatingText("+2 Sosyallik · +5 Dostluk", PALETTE.amber);
            dom.dialogueFeedback.textContent = "Kısa kampüs sohbetiyle Sosyallik ve Arkadaşlık arttı (+2 / +5).";
            dom.dialogueFeedback.style.color = PALETTE.grass;
            playSound("stat");
          } else {
            addFriendship(npc, 2);
            dom.dialogueFeedback.textContent = "Keyifli kampüs sohbeti (+2 Arkadaşlık).";
            dom.dialogueFeedback.style.color = PALETTE.navy;
            playSound("sit");
          }
          updateHud(detectZone());
        },
      },
    ];

    // Kadın öğrenciler için İlişki / Kız Arkadaş seçenekleri (Zeka ve Fizik önem taşır)
    if (npc.outfit.gender === "female") {
      if (isGirlfriend) {
        options.push({
          label: "Buluşma teklif et (Kahve / Yemek ısmarla)",
          tag: "30 TL · +Uyum",
          onSelect: () => {
            const z = Math.floor(state.zeka);
            const f = Math.floor(state.fizik);
            if (state.para >= 30) {
              state.para -= 30;
              const extraBonus = z >= 65 && f >= 35 ? 18 : 12;
              state.relationshipAffection = clamp(state.relationshipAffection + extraBonus, 0, 100);
              state.sosyallik = clamp(state.sosyallik + 8, 0, 100);
              addFriendship(npc, 10);
              const datePlace = state.currentMap === "west" ? "bado" : "lavazza";
              sendNpcToCafe(npc, datePlace);
              dom.dialogueText.textContent =
                z >= 65 && f >= 35
                  ? `${npc.name}: "Hem Zekan hem Fiziğin mükemmel durumda! Bu buluşmayı çok sevdim."`
                  : `${npc.name}: "Çok naziksin! Hadi masaya geçip birlikte oturalım."`;
              animateDialogueBubble();
              dom.dialogueFeedback.textContent = `Harika bir buluşma! +8 Sosyallik, +10 Arkadaşlık, Uyum ${state.relationshipAffection}/100 (-30 TL).`;
              dom.dialogueFeedback.style.color = "#BE123C";
              addFloatingText("+Uyum · +10 Dostluk", "#BE123C");
              playSound("quest");
            } else {
              dom.dialogueText.textContent = `${npc.name}: "Bütçeni yorma, birlikte kampüste yürümek bile çok güzel!"`;
              animateDialogueBubble();
              dom.dialogueFeedback.textContent = "Buluşma ikramı için 30 TL gerekiyor (ders sorusu çözerek kazanabilirsin).";
              dom.dialogueFeedback.style.color = PALETTE.navy;
            }
            updateHud(detectZone());
          },
        });
        options.push({
          label: "Zeka ve Fizik durumum hakkında ne düşünüyorsun?",
          tag: "İlişki Sohbeti",
          onSelect: () => {
            const z = Math.floor(state.zeka);
            const f = Math.floor(state.fizik);
            if (z >= 65 && f >= 35) {
              state.relationshipAffection = clamp(state.relationshipAffection + 6, 0, 100);
              addFriendship(npc, 5);
              dom.dialogueText.textContent = `${npc.name}: "Zeka (${z}) ve Fizik (${f}) seviyen gerçekten etkileyici! Kendine çok iyi bakıyorsun."`;
              dom.dialogueFeedback.textContent = `Uyum arttı: ${state.relationshipAffection}/100 (+5 Arkadaşlık)`;
            } else if (z < 50) {
              dom.dialogueText.textContent = `${npc.name}: "Birlikte dersliklere girip Zeka (${z}) puanını biraz daha yükseltelim mi?"`;
              dom.dialogueFeedback.textContent = "İpucu: A Blok Lab veya Büyük Amfi'de Zeka artar.";
            } else if (f < 25) {
              dom.dialogueText.textContent = `${npc.name}: "Zekan çok iyi ama Gym Salonu'na gidip Fiziğini (${f}) daha da güçlendirmeni seviyorum."`;
              dom.dialogueFeedback.textContent = "İpucu: Lavazza üstü sağ yoldaki Gym Salonu'nda Fizik gelişir.";
            } else {
              dom.dialogueText.textContent = `${npc.name}: "Hem derslerde hem sporda çok dengeli gidiyorsun, böyle devam!"`;
              dom.dialogueFeedback.textContent = `Mevcut Uyum: ${state.relationshipAffection}/100`;
            }
            animateDialogueBubble();
            dom.dialogueFeedback.style.color = "#BE123C";
            updateHud(detectZone());
          },
        });
        options.push({
          label: "İlişkiyi dostça sonlandır",
          tag: "Ayrıl",
          onSelect: () => {
            state.girlfriendId = null;
            state.girlfriendName = null;
            state.relationshipAffection = 0;
            renderDialogueHeader(npc);
            dom.dialogueText.textContent = `${npc.name}: "Anlıyorum, yine iyi arkadaş kalalım!"`;
            animateDialogueBubble();
            dom.dialogueFeedback.textContent = "İlişki sonlandırıldı.";
            dom.dialogueFeedback.style.color = PALETTE.navy;
            updateHud(detectZone());
          },
        });
      } else if (!state.girlfriendId) {
        options.push({
          label: "Yakınlaş ve çıkma teklif et",
          tag: "İlişki Teklifi",
          onSelect: () => {
            const z = Math.floor(state.zeka);
            const f = Math.floor(state.fizik);
            if (z >= 45 && f >= 20) {
              state.girlfriendId = npc.id;
              state.girlfriendName = npc.name;
              state.relationshipAffection = 65;
              state.sosyallik = clamp(state.sosyallik + 10, 0, 100);
              addFriendship(npc, 15);
              renderDialogueHeader(npc);
              dom.dialogueText.textContent = `${npc.name}: "Hem zekan hem de spor disiplininle beni gerçekten etkiledin... Evet, seninle çıkmak isterim!"`;
              dom.dialogueFeedback.textContent = `${npc.name} artık kız arkadaşın! (+10 Sosyallik, +15 Arkadaşlık)`;
              dom.dialogueFeedback.style.color = "#BE123C";
              addFloatingText(`İlişki: ${npc.name}`, "#BE123C");
              playSound("quest");
            } else if (z < 45 && f < 20) {
              addFriendship(npc, 2);
              dom.dialogueText.textContent = `${npc.name}: "Tatlısın ama benim için hem zekâ hem de formda olmak önemli. Biraz daha derslere ve spora zaman ayırdığında çok daha etkileyici olacaksın!"`;
              dom.dialogueFeedback.textContent = "İpucu: Dersliklerde Zeka, Gym Salonu'nda Fizik statını geliştirebilirsin.";
              dom.dialogueFeedback.style.color = PALETTE.amber;
            } else if (z < 45) {
              addFriendship(npc, 2);
              dom.dialogueText.textContent = `${npc.name}: "Spor disiplinin çok hoşuma gitti, ama derslerdeki azmini de biraz daha görmek isterim!"`;
              dom.dialogueFeedback.textContent = "İpucu: A Blok Lab veya Büyük Amfi'de Zeka statını geliştirebilirsin.";
              dom.dialogueFeedback.style.color = PALETTE.blue;
            } else {
              addFriendship(npc, 2);
              dom.dialogueText.textContent = `${npc.name}: "Zekan ve sohbetin çok etkileyici, ama biraz da Gym Salonu'nda spor yapıp formuna özen gösterirsen kalbimi kazanırsın!"`;
              dom.dialogueFeedback.textContent = "İpucu: Lavazza üstü sağ yoldaki Gym Salonu'nda Fizik gelişir.";
              dom.dialogueFeedback.style.color = "#0F766E";
            }
            animateDialogueBubble();
            updateHud(detectZone());
          },
        });
      } else {
        options.push({
          label: "Yakınlaşmayı dene",
          tag: "İlişki Mevcut",
          onSelect: () => {
            dom.dialogueText.textContent = `${npc.name}: "${state.girlfriendName} ile çok güzel bir ilişkiniz var, biz arkadaş kalalım!"`;
            animateDialogueBubble();
            dom.dialogueFeedback.textContent = `Şu anki kız arkadaşın: ${state.girlfriendName}`;
            dom.dialogueFeedback.style.color = PALETTE.navy;
          },
        });
      }
    }

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn dialogue-option-btn";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = opt.label;
      const tagSpan = document.createElement("span");
      tagSpan.className = "dialogue-tag";
      tagSpan.textContent = opt.tag;

      btn.appendChild(labelSpan);
      btn.appendChild(tagSpan);
      btn.addEventListener("click", opt.onSelect);
      dom.dialogueOptions.appendChild(btn);
    });

    dom.dialogueModal.classList.remove("hidden");
    animateDialogueOpen();
  }

  function closeDialogueModal() {
    state.pausedByModal = false;
    activeDialogueNpc = null;
    dom.dialogueModal.classList.add("hidden");
  }

  function showBubble(text) {
    state.activeBubble = text;
    state.bubbleTimer = 3.2;
  }

  function addFloatingText(text, color) {
    state.floatingTexts.push({
      x: player.x,
      y: player.y - 26,
      text,
      color,
      life: 1.2,
    });
  }

  function openQuizModal() {
    if (state.quizCooldown > 0) {
      showBubble("Yeni soru için biraz bekle!");
      return;
    }
    state.pausedByModal = true;
    const item = quizBank[state.quizIndex % quizBank.length];
    dom.quizQuestion.textContent = item.q;
    dom.quizFeedback.textContent = "";
    dom.quizOptions.innerHTML = "";

    item.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (idx === item.answer) {
          state.zeka = Math.min(100, state.zeka + 8);
          state.enerji = Math.max(5, state.enerji - 4);
          state.para += 25;
          state.quizIndex += 1;
          state.quizCooldown = 6;
          dom.quizFeedback.textContent = "Doğru! +8 Zeka ve +25 TL ders ödülü kazandın.";
          dom.quizFeedback.style.color = PALETTE.grass;
          addFloatingText("+8 Zeka · +25 TL", PALETTE.blue);
          playSound("quest");
          setTimeout(closeQuizModal, 850);
        } else {
          dom.quizFeedback.textContent = "Tekrar dene — ipucu: Hafta 12 ders notları!";
          dom.quizFeedback.style.color = PALETTE.lavazzaRed;
        }
      });
      dom.quizOptions.appendChild(btn);
    });

    dom.quizModal.classList.remove("hidden");
  }

  function closeQuizModal() {
    state.pausedByModal = false;
    dom.quizModal.classList.add("hidden");
  }

  let activeShopMenu = null;

  function renderShopItems(menu) {
    if (!menu) return;
    dom.shopMoneyTag.textContent = `${Math.floor(state.para)} TL`;
    dom.shopItems.innerHTML = "";

    menu.items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-item-btn";
      btn.disabled = state.para < item.price;

      const main = document.createElement("div");
      main.className = "shop-item-main";

      const title = document.createElement("span");
      title.className = "shop-item-name";
      title.textContent = item.name;

      const effect = document.createElement("span");
      effect.className = "shop-item-effect";
      effect.textContent = item.effectText;

      main.appendChild(title);
      main.appendChild(effect);

      const price = document.createElement("span");
      price.className = "shop-price-pill";
      price.textContent = `${item.price} TL`;

      btn.appendChild(main);
      btn.appendChild(price);

      btn.addEventListener("click", () => buyShopItem(menu, item));
      dom.shopItems.appendChild(btn);
    });
  }

  function buyShopItem(menu, item) {
    if (state.para < item.price) {
      dom.shopFeedback.textContent = "Yetersiz bakiye! Derslerde soru çözerek burs kazanabilirsin.";
      dom.shopFeedback.style.color = PALETTE.lavazzaRed;
      return;
    }

    state.para -= item.price;
    if (item.enerji) {
      state.enerji = clamp(state.enerji + item.enerji, 0, 100);
    }
    if (item.aclik) {
      state.aclik = clamp(state.aclik + item.aclik, 0, 100);
      state.lastStatMilestone.aclik = Math.floor(state.aclik);
    }
    if (item.sosyallik) {
      state.sosyallik = clamp(state.sosyallik + item.sosyallik, 0, 100);
    }
    if (item.proteinSec > 0) {
      state.proteinBuffTimer = Math.min(180, Math.max(state.proteinBuffTimer, 0) + item.proteinSec);
    }

    if (menu.zoneId === "kahve") state.visitedKahve = true;
    else if (menu.zoneId === "lavazza") state.visitedLavazza = true;
    else if (menu.zoneId === "bado") state.visitedBado = true;
    else if (menu.zoneId === "gym") state.visitedGym = true;

    const tags = [];
    if (item.aclik) tags.push(`+${item.aclik} Tokluk`);
    if (item.enerji) tags.push(`+${item.enerji} Enerji`);
    if (item.sosyallik) tags.push(`+${item.sosyallik} Sosyallik`);
    if (item.proteinSec) tags.push(`+${item.proteinSec}s Protein 2x`);

    addFloatingText(`${item.name}: ${tags.join(" · ")}`, menu.accentColor || PALETTE.green);
    showBubble(item.bubble);
    playSound(item.proteinSec > 0 ? "quest" : "sit");

    dom.shopFeedback.textContent = `Sipariş alındı: ${item.name} (${tags.join(", ")})`;
    dom.shopFeedback.style.color = PALETTE.grass;
    pulseElement(dom.shopMoneyTag);

    renderShopItems(menu);
    updateHud(detectZone());
  }

  function openShopModal(menu) {
    if (!menu) return;
    activeShopMenu = menu;
    state.pausedByModal = true;
    player.targetPoint = null;
    player.pendingShop = null;
    player.pendingSeat = null;
    player.pendingNpc = null;

    dom.shopBadge.textContent = menu.badge;
    dom.shopBadge.className = menu.badgeClass;
    dom.shopTitle.textContent = menu.title;
    dom.shopSubtitle.textContent = menu.subtitle;
    dom.shopFeedback.textContent = "";

    renderShopItems(menu);
    dom.shopModal.classList.remove("hidden");

    if (!prefersReducedMotion && typeof gsap !== "undefined") {
      gsap.fromTo(
        dom.shopModal,
        { y: 16, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }

  function closeShopModal() {
    activeShopMenu = null;
    state.pausedByModal = false;
    dom.shopModal.classList.add("hidden");
  }

  function resetGame() {
    state.currentMap = "main";
    state.zeka = 10;
    state.sosyallik = 10;
    state.enerji = 100;
    state.aclik = 75;
    state.fizik = 5;
    state.para = 250;
    state.dayMinutes = 9 * 60;
    state.visitedKahve = false;
    state.visitedLavazza = false;
    state.visitedClass = false;
    state.visitedBado = false;
    state.visitedYurt = false;
    state.visitedGym = false;
    state.girlfriendId = null;
    state.girlfriendName = null;
    state.relationshipAffection = 0;
    state.lineCycleTimer = 0;
    state.quests = { classDone: false, kahveDone: false, lavazzaDone: false };
    state.lastStatMilestone = { zeka: 10, sosyallik: 10, enerji: 100, aclik: 75, fizik: 5 };
    state.floatingTexts = [];
    state.activeBubble = null;
    state.quizCooldown = 0;
    state.proteinBuffTimer = 0;
    cars.length = 0;
    carSpawnTimer = 1.2;

    player.x = 420;
    player.y = 280;
    player.sittingSeat = null;
    player.sitMode = null;
    player.targetPoint = null;
    player.pendingSeat = null;
    player.pendingNpc = null;
    player.pendingShop = null;
    resetNpcs();
    closeQuizModal();
    closeShopModal();
    closeDialogueModal();
    toggleFriendsPanel(false);
    updateHud(null);
  }

  // =========================================================
  // 6. FİZİK, ÇARPIŞMA, TRAFİK VE STAT GÜNCELLEME
  // =========================================================
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function circleIntersectsRect(cx, cy, r, rect) {
    const closestX = clamp(cx, rect.x, rect.x + rect.w);
    const closestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function canStandAt(nx, ny) {
    const inLeftPortal = (state.currentMap === "main" || state.currentMap === "east") && ny >= 232 && ny <= 310 && nx < 40;
    const inRightPortal = (state.currentMap === "west" || state.currentMap === "main") && ny >= 232 && ny <= 310 && nx > LOGICAL_WIDTH - 40;

    if (!inLeftPortal && nx - player.radius < 10) return false;
    if (!inRightPortal && nx + player.radius > LOGICAL_WIDTH - 10) return false;
    if (ny - player.radius < 12 || ny + player.radius > LOGICAL_HEIGHT - 12) return false;

    for (const c of getCurrentMap().colliders) {
      if (circleIntersectsRect(nx, ny, player.radius, c)) return false;
    }
    return true;
  }

  function detectZone() {
    const mapCfg = getCurrentMap();
    for (const z of mapCfg.zones) {
      if (player.x >= z.x && player.x <= z.x + z.w && player.y >= z.y && player.y <= z.y + z.h) {
        state.currentZoneId = z.id;
        state.currentZoneName = z.name;
        return z;
      }
    }
    state.currentZoneId = mapCfg.defaultZoneId;
    state.currentZoneName = mapCfg.defaultZoneName;
    return null;
  }

  function switchMap(targetMap, spawnX, spawnY, facing) {
    state.currentMap = targetMap;
    player.x = spawnX;
    player.y = spawnY;
    player.facing = facing;
    player.sittingSeat = null;
    player.sitMode = null;
    player.targetPoint = null;
    player.pendingSeat = null;
    player.pendingNpc = null;
    player.pendingShop = null;

    if (targetMap === "west") {
      if (cars.length === 0) {
        spawnCar(0);
        spawnCar(1);
      }
      showBubble("Batı Kampüs: Bado, Bordo Yurt ve Nizamiye!");
    } else if (targetMap === "east") {
      showBubble("Doğu Kampüs: Gym Salonu'na hoş geldin!");
    } else {
      showBubble("Merkez Kampüs Avlusu'na dönüldü!");
    }
  }

  function spawnCar(forcedRouteIdx = null) {
    if (cars.length >= 4) return;
    const routes = [
      // 0: Alt yatay yol soldan sağa
      { start: { x: -55, y: 370 }, waypoints: [{ x: 910, y: 370 }], dir: { x: 1, y: 0 }, speed: 122 },
      // 1: Alt yatay yol sağdan sola
      { start: { x: 895, y: 338 }, waypoints: [{ x: -70, y: 338 }], dir: { x: -1, y: 0 }, speed: 118 },
      // 2: Bordo Yurt önünden Nizamiye'ye ve aşağıya devam eden yol
      { start: { x: 182, y: 224 }, waypoints: [{ x: 182, y: 610 }], dir: { x: 0, y: 1 }, speed: 105 },
      // 3: Aşağıdan Nizamiye'den girip yatay yola bağlanan rota
      { start: { x: 218, y: 605 }, waypoints: [{ x: 218, y: 370 }, { x: 910, y: 370 }], dir: { x: 0, y: -1 }, speed: 110 },
    ];
    const idx = forcedRouteIdx !== null ? forcedRouteIdx : Math.floor(Math.random() * routes.length);
    const route = routes[idx];

    const blocked = cars.some((c) => Math.hypot(c.x - route.start.x, c.y - route.start.y) < 120);
    if (blocked) return;

    const style = carStyles[Math.floor(Math.random() * carStyles.length)];
    cars.push({
      x: route.start.x,
      y: route.start.y,
      dx: route.dir.x,
      dy: route.dir.y,
      waypoints: route.waypoints.map((w) => ({ ...w })),
      maxSpeed: route.speed,
      speed: route.speed,
      yielding: false,
      style,
    });
  }

  function isPedestrianNearCrosswalk(cw) {
    const pad = 34;
    if (
      state.currentMap === "west" &&
      player.x >= cw.x - pad &&
      player.x <= cw.x + cw.w + pad &&
      player.y >= cw.y - pad &&
      player.y <= cw.y + cw.h + pad
    ) {
      return true;
    }
    return npcs.some(
      (n) =>
        n.map === "west" &&
        n.x >= cw.x - pad &&
        n.x <= cw.x + cw.w + pad &&
        n.y >= cw.y - pad &&
        n.y <= cw.y + cw.h + pad
    );
  }

  function shouldCarYield(car) {
    // 1. Yaya geçidine yaklaşan yaya varsa öncelik ver
    for (const cw of westCrosswalks) {
      if (!isPedestrianNearCrosswalk(cw)) continue;
      let distAhead = Infinity;
      if (Math.abs(car.dx) > Math.abs(car.dy)) {
        if (car.y < cw.y - 6 || car.y > cw.y + cw.h + 6) continue;
        distAhead = car.dx > 0 ? cw.x - (car.x + 24) : car.x - 24 - (cw.x + cw.w);
      } else {
        if (car.x < cw.x - 6 || car.x > cw.x + cw.w + 6) continue;
        distAhead = car.dy > 0 ? cw.y - (car.y + 24) : car.y - 24 - (cw.y + cw.h);
      }
      if (distAhead >= -4 && distAhead <= 98) return true;
    }

    // 2. Öndeki araca mesafeyi koru
    for (const other of cars) {
      if (other === car) continue;
      const vx = other.x - car.x;
      const vy = other.y - car.y;
      const dist = Math.hypot(vx, vy);
      if (dist > 0 && dist < 74) {
        const forwardDot = (vx / dist) * car.dx + (vy / dist) * car.dy;
        const sideDist = Math.abs(-car.dy * vx + car.dx * vy);
        if (forwardDot > 0.7 && sideDist < 22) return true;
      }
    }

    // 3. Yolda beklenmedik yaya varsa güvenlik freni
    if (state.currentMap === "west") {
      const px = player.x - car.x;
      const py = player.y - car.y;
      const pDist = Math.hypot(px, py);
      if (pDist > 0 && pDist < 58) {
        const forwardDot = (px / pDist) * car.dx + (py / pDist) * car.dy;
        const sideDist = Math.abs(-car.dy * px + car.dx * py);
        if (forwardDot > 0.65 && sideDist < 24) return true;
      }
    }

    return false;
  }

  let nizamiyeGateOpen = 0;
  function updateCars(dt) {
    carSpawnTimer -= dt;
    if (carSpawnTimer <= 0) {
      spawnCar();
      carSpawnTimer = 2.4 + Math.random() * 2.2;
    }

    let carAtGate = false;
    for (let i = cars.length - 1; i >= 0; i -= 1) {
      const car = cars[i];
      if (car.waypoints.length === 0) {
        cars.splice(i, 1);
        continue;
      }

      const wp = car.waypoints[0];
      const vx = wp.x - car.x;
      const vy = wp.y - car.y;
      const dist = Math.hypot(vx, vy);
      if (dist <= 6) {
        car.x = wp.x;
        car.y = wp.y;
        car.waypoints.shift();
        if (car.waypoints.length > 0) {
          const next = car.waypoints[0];
          const nd = Math.hypot(next.x - car.x, next.y - car.y);
          car.dx = (next.x - car.x) / nd;
          car.dy = (next.y - car.y) / nd;
        }
        continue;
      }

      car.dx = vx / dist;
      car.dy = vy / dist;
      car.yielding = shouldCarYield(car);
      const targetSpeed = car.yielding ? 0 : car.maxSpeed;
      const accel = car.yielding ? 320 : 190;
      if (car.speed > targetSpeed) {
        car.speed = Math.max(targetSpeed, car.speed - accel * dt);
      } else {
        car.speed = Math.min(targetSpeed, car.speed + accel * dt);
      }

      car.x += car.dx * car.speed * dt;
      car.y += car.dy * car.speed * dt;

      if (car.x >= 150 && car.x <= 250 && car.y >= 400 && car.y <= 530) {
        carAtGate = true;
      }
    }

    const gateTarget = carAtGate ? 1 : 0;
    nizamiyeGateOpen += (gateTarget - nizamiyeGateOpen) * Math.min(1, dt * 6);
  }

  function update(dt) {
    if (!state.started || state.pausedByModal) return;

    if (state.quizCooldown > 0) state.quizCooldown = Math.max(0, state.quizCooldown - dt);
    if (state.proteinBuffTimer > 0) state.proteinBuffTimer = Math.max(0, state.proteinBuffTimer - dt);
    if (state.bubbleTimer > 0) {
      state.bubbleTimer -= dt;
      if (state.bubbleTimer <= 0) state.activeBubble = null;
    }

    // Kampüs saati yavaşça ilerlesin (gün döngüsü hissi)
    state.dayMinutes = (state.dayMinutes + dt * 2.5) % (24 * 60);

    // Öğrenci konuşma repliklerini belirli aralıklarla çeşitlendir
    state.lineCycleTimer += dt;
    if (state.lineCycleTimer >= 7.5) {
      state.lineCycleTimer = 0;
      npcs.forEach((npc) => {
        if (npc.lines && npc.lines.length > 1) {
          npc.lineIndex = (npc.lineIndex + 1) % npc.lines.length;
          npc.line = npc.lines[npc.lineIndex];
        }
      });
    }

    // Batı haritası trafik arabaları ve yaya geçidi kontrolü
    if (state.currentMap === "west") {
      updateCars(dt);
    }

    // NPC hareketleri (kafeye / Bado'ya davet edilenler + devriye gezen öğrenciler)
    let needsFriendsRefresh = false;
    npcs.forEach((npc) => {
      if (npc.greetCooldown > 0) {
        npc.greetCooldown = Math.max(0, npc.greetCooldown - dt);
        needsFriendsRefresh = true;
      }
      if (
        (player.sitMode === "kahve" || player.sitMode === "lavazza" || player.sitMode === "bado") &&
        npc.map === state.currentMap &&
        npc.sitting &&
        npc.currentCafe === player.sitMode
      ) {
        npc.friendship = clamp((npc.friendship || 20) + 0.55 * dt, 1, 100);
        needsFriendsRefresh = true;
      }
      if (npc.waypoints && npc.waypoints.length > 0) {
        const wp = npc.waypoints[0];
        const dx = wp.x - npc.x;
        const dy = wp.y - npc.y;
        const d = Math.hypot(dx, dy);
        if (d <= 4) {
          npc.x = wp.x;
          npc.y = wp.y;
          npc.waypoints.shift();
          if (npc.waypoints.length === 0 && npc.targetCafe) {
            npc.sitting = true;
            npc.currentCafe = npc.targetCafe;
            npc.facing = "down";
            if (npc.currentCafe === "kahve") {
              npc.line = "Kahve Dünyası'ndayım, sohbete beklerim!";
            } else if (npc.currentCafe === "lavazza") {
              npc.line = "Lavazza masasına oturdum, kahve hazır!";
            } else {
              npc.line = "Bado'da yerimizi aldık, afiyet olsun!";
            }
          }
        } else {
          const step = 88 * dt;
          npc.x += (dx / d) * step;
          npc.y += (dy / d) * step;
          npc.walkPhase += dt * 9;
          npc.facing = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
        }
      } else if (npc.patrol) {
        const p = npc.patrol;
        npc[p.axis] += p.dir * p.speed * dt;
        npc.walkPhase += dt * 8;
        if (p.axis === "x") {
          npc.facing = p.dir > 0 ? "right" : "left";
        } else {
          npc.facing = p.dir > 0 ? "down" : "up";
        }
        if (npc[p.axis] >= p.max) {
          npc[p.axis] = p.max;
          p.dir = -1;
        } else if (npc[p.axis] <= p.min) {
          npc[p.axis] = p.min;
          p.dir = 1;
        }
      }
    });

    // Oyuncu hareketi
    let moveX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let moveY = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

    if ((moveX !== 0 || moveY !== 0) && player.sittingSeat) {
      standUp();
    }

    if (!player.sittingSeat) {
      if (moveX === 0 && moveY === 0 && player.targetPoint) {
        const dx = player.targetPoint.x - player.x;
        const dy = player.targetPoint.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (
          dist <= 6 ||
          (player.pendingNpc && Math.hypot(player.pendingNpc.x - player.x, player.pendingNpc.y - player.y) <= 38) ||
          (player.pendingShop && dist <= 16)
        ) {
          if (player.pendingShop) {
            openShopModal(player.pendingShop);
          } else if (player.pendingNpc) {
            openDialogueModal(player.pendingNpc);
          } else if (player.pendingSeat) {
            sitAtSeat(player.pendingSeat);
          } else {
            player.targetPoint = null;
          }
        } else {
          moveX = dx / dist;
          moveY = dy / dist;
        }
      }

      const mag = Math.hypot(moveX, moveY);
      if (mag > 0) {
        const nx = (moveX / mag) * player.speed * dt;
        const ny = (moveY / mag) * player.speed * dt;

        if (Math.abs(moveX) >= Math.abs(moveY)) {
          player.facing = moveX > 0 ? "right" : "left";
        } else {
          player.facing = moveY > 0 ? "down" : "up";
        }

        if (canStandAt(player.x + nx, player.y)) {
          player.x += nx;
        }
        if (canStandAt(player.x, player.y + ny)) {
          player.y += ny;
        }
        player.walkPhase += dt * 11;
      }
    }

    // Haritalar arası yol geçişi (Sol <-> Batı Kampüs, Sağ <-> Doğu Kampüs / Gym)
    if (state.currentMap === "main" && player.x <= 18 && player.y >= 224 && player.y <= 318) {
      switchMap("west", 802, 271, "left");
    } else if (state.currentMap === "main" && player.x >= LOGICAL_WIDTH - 18 && player.y >= 224 && player.y <= 318) {
      switchMap("east", 36, 271, "right");
    } else if (state.currentMap === "west" && player.x >= LOGICAL_WIDTH - 18 && player.y >= 224 && player.y <= 318) {
      switchMap("main", 36, 271, "right");
    } else if (state.currentMap === "east" && player.x <= 18 && player.y >= 224 && player.y <= 318) {
      switchMap("main", 802, 271, "left");
    }

    // Bölge algılama ve Stat artışları
    const zone = detectZone();

    // Derslikteyken (sırada oturunca daha hızlı, ayakta da pasif öğrenme)
    if (zone && zone.type === "class") {
      state.visitedClass = true;
      if (state.enerji > 8) {
        const rate = player.sitMode === "class" ? 3.2 : 1.5;
        state.zeka = clamp(state.zeka + rate * dt, 0, 100);
        state.enerji = clamp(state.enerji - 1.3 * dt, 0, 100);
      } else if (Math.floor(state.dayMinutes) % 4 === 0 && !state.activeBubble) {
        showBubble("Enerjin azaldı! Kahve Dünyası, Lavazza veya Bado'da dinlen.");
      }
    }

    // Zamanla hafif açlık azalması (Bado'da yemek yerken azalmaz)
    if (player.sitMode !== "bado") {
      state.aclik = clamp(state.aclik - 0.38 * dt, 0, 100);
      if (state.aclik <= 15 && Math.floor(state.dayMinutes) % 5 === 0 && !state.activeBubble) {
        showBubble("Karnın acıktı! Sol yoldan Bado Yemekhanesi'ne git.");
      }
    }

    // Kahve Dünyası, Lavazza veya Bado'da oturulduğunda Sosyallik, Enerji & Açlık artışı
    const hasCafeBuddy =
      (player.sitMode === "kahve" || player.sitMode === "lavazza" || player.sitMode === "bado") &&
      npcs.some((n) => n.map === state.currentMap && n.sitting && n.currentCafe === player.sitMode);

    if (player.sitMode === "kahve" || player.sitMode === "lavazza") {
      const baseRate = player.sitMode === "lavazza" ? 3.6 : 3.3;
      const socialRate = hasCafeBuddy ? baseRate * 1.45 : baseRate;
      state.sosyallik = clamp(state.sosyallik + socialRate * dt, 0, 100);
      state.enerji = clamp(state.enerji + 5.2 * dt, 0, 100);
      state.para = Math.max(0, state.para - 0.6 * dt);
    } else if (player.sitMode === "bado") {
      const socialRate = hasCafeBuddy ? 3.4 : 2.3;
      state.aclik = clamp(state.aclik + 7.5 * dt, 0, 100);
      state.sosyallik = clamp(state.sosyallik + socialRate * dt, 0, 100);
      state.enerji = clamp(state.enerji + 5.6 * dt, 0, 100);
      state.para = Math.max(0, state.para - 0.8 * dt);
    } else if (player.sitMode === "yurt") {
      state.enerji = clamp(state.enerji + 7.2 * dt, 0, 100);
      state.zeka = clamp(state.zeka + 1.5 * dt, 0, 100);
    } else if (player.sitMode === "gym") {
      // Fizik statı diğer statlara göre daha yavaş artar ve daha çok Enerji/Açlık ister; protein takviyesi hızı artırır
      if (state.enerji > 12 && state.aclik > 12) {
        const fizikRate = state.proteinBuffTimer > 0 ? 1.55 : 0.82;
        state.fizik = clamp(state.fizik + fizikRate * dt, 0, 100);
        state.enerji = clamp(state.enerji - 3.2 * dt, 0, 100);
        state.aclik = clamp(state.aclik - 1.5 * dt, 0, 100);
      } else if (Math.floor(state.dayMinutes) % 4 === 0 && !state.activeBubble) {
        showBubble("Spor için enerjin veya tokluğun yetersiz! Bado veya kafeye uğra.");
      }
    }

    // Tam sayı artışlarında yüzen bildirim + ses
    const zInt = Math.floor(state.zeka);
    if (zInt > state.lastStatMilestone.zeka) {
      addFloatingText(`+${zInt - state.lastStatMilestone.zeka} Zeka`, PALETTE.blue);
      state.lastStatMilestone.zeka = zInt;
      playSound("stat");
    }

    const sInt = Math.floor(state.sosyallik);
    if (sInt > state.lastStatMilestone.sosyallik) {
      addFloatingText(`+${sInt - state.lastStatMilestone.sosyallik} Sosyallik`, PALETTE.amber);
      state.lastStatMilestone.sosyallik = sInt;
      playSound("stat");
    }

    const aInt = Math.floor(state.aclik);
    if (aInt > state.lastStatMilestone.aclik) {
      addFloatingText(`+${aInt - state.lastStatMilestone.aclik} Açlık`, "#C2410C");
      state.lastStatMilestone.aclik = aInt;
      playSound("stat");
    } else {
      state.lastStatMilestone.aclik = aInt;
    }

    const fInt = Math.floor(state.fizik);
    if (fInt > state.lastStatMilestone.fizik) {
      addFloatingText(`+${fInt - state.lastStatMilestone.fizik} Fizik`, "#0F766E");
      state.lastStatMilestone.fizik = fInt;
      playSound("stat");
    }

    // Yüzen yazıları güncelle
    for (let i = state.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = state.floatingTexts[i];
      ft.y -= (prefersReducedMotion ? 0 : 24) * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    checkQuests();
    updateHud(zone);
    if (needsFriendsRefresh && !dom.friendsPanel.classList.contains("hidden")) {
      friendsRefreshTimer += dt;
      if (friendsRefreshTimer >= 0.9) {
        friendsRefreshTimer = 0;
        renderFriendsList();
      }
    } else {
      friendsRefreshTimer = 0;
    }
  }

  function checkQuests() {
    if (!state.quests.classDone && state.visitedClass && state.zeka >= 35) {
      state.quests.classDone = true;
      state.para += 50;
      addFloatingText("+50 TL Burs", PALETTE.grass);
      dom.questClass.classList.add("done");
      pulseElement(dom.questClass);
      playSound("quest");
    }
    if (!state.quests.kahveDone && state.visitedKahve && state.sosyallik >= 30) {
      state.quests.kahveDone = true;
      state.para += 50;
      addFloatingText("+50 TL Burs", PALETTE.grass);
      dom.questKahve.classList.add("done");
      pulseElement(dom.questKahve);
      playSound("quest");
    }
    if (!state.quests.lavazzaDone && state.visitedLavazza && state.zeka >= 70 && state.sosyallik >= 70) {
      state.quests.lavazzaDone = true;
      state.para += 100;
      addFloatingText("+100 TL Ödül", PALETTE.grass);
      dom.questLavazza.classList.add("done");
      pulseElement(dom.questLavazza);
      playSound("quest");
    }

    if (!state.quests.classDone) dom.questClass.classList.remove("done");
    if (!state.quests.kahveDone) dom.questKahve.classList.remove("done");
    if (!state.quests.lavazzaDone) dom.questLavazza.classList.remove("done");

    const count =
      (state.quests.classDone ? 1 : 0) +
      (state.quests.kahveDone ? 1 : 0) +
      (state.quests.lavazzaDone ? 1 : 0);
    dom.questProgressTag.textContent = `${count} / 3`;
    dom.victoryBanner.classList.toggle("hidden", count < 3);
  }

  function updateHud(zone) {
    const zVal = Math.floor(state.zeka);
    const sVal = Math.floor(state.sosyallik);
    const eVal = Math.floor(state.enerji);
    const aVal = Math.floor(state.aclik);
    const fVal = Math.floor(state.fizik);

    dom.zekaValue.textContent = `${zVal} / 100`;
    dom.zekaBar.style.width = `${zVal}%`;

    dom.sosyallikValue.textContent = `${sVal} / 100`;
    dom.sosyallikBar.style.width = `${sVal}%`;

    dom.enerjiValue.textContent = `${eVal} / 100`;
    dom.enerjiBar.style.width = `${eVal}%`;

    dom.aclikValue.textContent = `${aVal} / 100`;
    dom.aclikBar.style.width = `${aVal}%`;

    dom.fizikValue.textContent = `${fVal} / 100`;
    dom.fizikBar.style.width = `${fVal}%`;

    if (dom.proteinBuffBadge) {
      const hasProtein = state.proteinBuffTimer > 0;
      dom.proteinBuffBadge.classList.toggle("hidden", !hasProtein);
      if (hasProtein) {
        dom.proteinBuffBadge.textContent = `Protein 2x: ${Math.ceil(state.proteinBuffTimer)}s`;
      }
    }

    if (state.girlfriendId) {
      dom.relationshipBox.classList.add("active");
      dom.relationshipValue.textContent = `${state.girlfriendName} (${state.relationshipAffection}/100)`;
      dom.relationshipHint.textContent =
        zVal >= 65 && fVal >= 35
          ? "Yüksek Zeka ve Fizik sayesinde ilişkiniz çok güçlü!"
          : "Kız arkadaşın Zeka ve Fizik gelişimine çok önem veriyor.";
    } else {
      dom.relationshipBox.classList.remove("active");
      dom.relationshipValue.textContent = "Yok";
      dom.relationshipHint.textContent =
        "Kampüsteki bir kız öğrenciyi etkilemek için Zeka ve Fizik gelişimin önemlidir.";
    }

    dom.currentZoneText.textContent = state.currentZoneName;

    // Saat ve gün dilimi
    const hrs = String(Math.floor(state.dayMinutes / 60)).padStart(2, "0");
    const mins = String(Math.floor(state.dayMinutes % 60)).padStart(2, "0");
    let period = "Sabah";
    if (Number(hrs) >= 12 && Number(hrs) < 17) period = "Öğle";
    else if (Number(hrs) >= 17 && Number(hrs) < 21) period = "Akşam";
    else if (Number(hrs) >= 21 || Number(hrs) < 6) period = "Gece";
    dom.dayTimeText.textContent = `${hrs}:${mins} · ${period}`;

    // Rütbe hesapla
    const avg = (zVal + sVal) / 2;
    let rank = "Çaylak Öğrenci";
    if (avg >= 75) rank = "Onur Listesi";
    else if (avg >= 50) rank = "Dengeli Işıklı";
    else if (avg >= 25) rank = "Kampüs Müdavimi";
    dom.rankBadge.textContent = rank;

    // Üst durum kapsülü
    const sittingWithBuddy =
      (player.sitMode === "kahve" || player.sitMode === "lavazza" || player.sitMode === "bado") &&
      npcs.some((n) => n.map === state.currentMap && n.sitting && n.currentCafe === player.sitMode);

    const yieldingNow = state.currentMap === "west" && cars.some((c) => c.yielding);

    if (player.sitMode === "class") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-blue";
      dom.activityPillText.textContent = "Derste odaklanılıyor · Zeka yükseliyor";
    } else if (player.sitMode === "kahve") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-amber";
      dom.activityPillText.textContent = sittingWithBuddy
        ? "Kahve Dünyası'nda arkadaşlarla oturuluyor · Bonus Sosyallik!"
        : "Kahve Dünyası'nda oturuluyor · Sosyallik & Enerji artıyor";
    } else if (player.sitMode === "lavazza") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-amber";
      dom.activityPillText.textContent = sittingWithBuddy
        ? "Lavazza'da arkadaşlarla oturuluyor · Bonus Sosyallik!"
        : "Lavazza'da oturuluyor · Sosyallik & Enerji artıyor";
    } else if (player.sitMode === "bado") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-green";
      dom.activityPillText.textContent = sittingWithBuddy
        ? "Bado'da arkadaşlarla yemek molası · Açlık & Bonus Sosyallik!"
        : "Bado Yemekhanesi'nde yemek yeniyor · Açlık & Enerji artıyor";
    } else if (player.sitMode === "yurt") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-green";
      dom.activityPillText.textContent = "Bordo Yurt'ta dinleniliyor · Enerji & Zeka yenileniyor";
    } else if (player.sitMode === "gym") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-green";
      dom.activityPillText.textContent =
        state.enerji > 12 && state.aclik > 12
          ? state.proteinBuffTimer > 0
            ? "Gym Salonu'nda spor yapılıyor · Protein takviyesiyle Fizik hızlı artıyor!"
            : "Gym Salonu'nda spor yapılıyor · Fizik yavaşça artıyor"
          : "Dinlenme gerekiyor · Gym Bar'dan enerji içeceği alabilirsin";
    } else if (yieldingNow) {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-green";
      dom.activityPillText.textContent = "Yaya geçidi: Araçlar durup yol veriyor";
    } else if (zone && zone.type === "class") {
      dom.activityPill.classList.remove("hidden");
      dom.activityPillDot.className = "dot dot-blue";
      dom.activityPillText.textContent =
        state.enerji > 8 ? "Derstesin · Zeka yükseliyor" : "Enerji düşük · Kahve molası ver";
    } else {
      dom.activityPill.classList.add("hidden");
    }

    // Alt bağlam düğmeleri
    const nearSeat = findNearestSeat(player.x, player.y, 44);
    const nearNpc = findNearestNpc(player.x, player.y, 50);
    const nearShop = findNearestShopCounter(player.x, player.y, 44);
    const inClass = zone && zone.type === "class";

    if (player.sittingSeat || nearSeat || nearNpc || nearShop || inClass) {
      dom.actionBar.classList.remove("hidden");
      if (player.sittingSeat) {
        dom.contextActionBtn.classList.remove("hidden");
        dom.contextActionBtn.textContent = "Ayağa Kalk (E)";
        dom.talkActionBtn.classList.add("hidden");
        dom.shopActionBtn.classList.add("hidden");
        dom.mobileInteractBtn.textContent = "Ayağa Kalk";
      } else {
        const npcCloser =
          nearNpc &&
          (!nearSeat ||
            Math.hypot(nearNpc.x - player.x, nearNpc.y - player.y) <=
            Math.hypot(nearSeat.x - player.x, nearSeat.y - player.y) + 8);
        const shopCloser =
          nearShop &&
          !npcCloser &&
          (!nearSeat ||
            getShopDistance(nearShop, player.x, player.y) <=
            Math.hypot(nearSeat.x - player.x, nearSeat.y - player.y) + 8);

        if (nearSeat) {
          dom.contextActionBtn.classList.remove("hidden");
          const seatVerb =
            nearSeat.mode === "class"
              ? "Sıraya Otur"
              : nearSeat.mode === "gym"
                ? "Spor Yap"
                : "Masaya Otur";
          dom.contextActionBtn.textContent = npcCloser || shopCloser ? seatVerb : `${seatVerb} (E)`;
        } else {
          dom.contextActionBtn.classList.add("hidden");
        }

        if (nearShop) {
          dom.shopActionBtn.classList.remove("hidden");
          dom.shopActionBtn.textContent = shopCloser ? "Menüyü Aç (E / M)" : "Tezgah Menüsü (M)";
        } else {
          dom.shopActionBtn.classList.add("hidden");
        }

        if (nearNpc) {
          dom.talkActionBtn.classList.remove("hidden");
          dom.talkActionBtn.textContent = npcCloser
            ? `${nearNpc.name} ile Konuş (E)`
            : `${nearNpc.name} ile Konuş`;
          dom.mobileInteractBtn.textContent = npcCloser
            ? `${nearNpc.name} ile Konuş`
            : shopCloser
              ? "Menüyü Aç"
              : nearSeat && nearSeat.mode === "class"
                ? "Sıraya Otur"
                : nearSeat && nearSeat.mode === "gym"
                  ? "Spor Yap"
                  : "Masaya Otur";
        } else {
          dom.talkActionBtn.classList.add("hidden");
          dom.mobileInteractBtn.textContent = shopCloser
            ? "Menüyü Aç"
            : nearSeat
              ? nearSeat.mode === "class"
                ? "Sıraya Otur"
                : nearSeat.mode === "gym"
                  ? "Spor Yap"
                  : "Masaya Otur"
              : nearShop
                ? "Menüyü Aç"
                : "Soru Çöz";
        }
      }
      dom.quizActionBtn.classList.toggle("hidden", !inClass);
    } else {
      dom.actionBar.classList.add("hidden");
      dom.mobileInteractBtn.textContent = "Etkileş / Otur";
    }
  }

  // =========================================================
  // 7. 2.5D STARDEW TARZI KAMPÜS VE GERÇEKÇİ KARAKTER ÇİZİMİ
  // =========================================================
  function tileHash(gx, gy) {
    const n = Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function drawRoundedRect(x, y, w, h, r, fill, stroke, lineWidth = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function drawPineTree(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Güneydoğu gölgesi
    ctx.fillStyle = "rgba(15, 39, 68, 0.2)";
    ctx.beginPath();
    ctx.ellipse(5, 19, 19, 7, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Dokulu gövde (3/4 derinlik)
    drawRoundedRect(-4, 2, 8, 16, 2, "#6E4326", "#3E2414", 1.5);
    ctx.fillStyle = "#8C5835";
    ctx.fillRect(-2, 4, 2, 12);

    // Katmanlı çam yaprakları
    const tiers = [
      { y: -2, w: 20, h: 16, dark: "#1B553B", light: "#277351" },
      { y: -12, w: 16, h: 15, dark: "#1F6244", light: "#2E855F" },
      { y: -22, w: 11, h: 13, dark: "#267451", light: "#3C9B71" },
    ];
    tiers.forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h);
      ctx.lineTo(t.w, t.y + 4);
      ctx.quadraticCurveTo(0, t.y + 9, -t.w, t.y + 4);
      ctx.closePath();
      ctx.fillStyle = t.dark;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#123C29";
      ctx.stroke();

      // Üst güneş ışığı vurgusu
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h + 2);
      ctx.lineTo(t.w * 0.45, t.y + 1);
      ctx.quadraticCurveTo(-2, t.y + 3, -t.w * 0.65, t.y + 2);
      ctx.closePath();
      ctx.fillStyle = t.light;
      ctx.fill();
    });

    ctx.restore();
  }

  function drawFlowerBed(x, y, w, h) {
    // 3/4 ahşap saksı çerçevesi + gölge
    ctx.fillStyle = "rgba(15, 39, 68, 0.16)";
    ctx.fillRect(x + 3, y + 4, w, h);
    drawRoundedRect(x, y, w, h, 5, "#4E342E", "#2C1B12", 1.8);
    drawRoundedRect(x + 3, y + 3, w - 6, h - 8, 3, "#276B4B", null);

    // Çiçekler
    const flowerColors = ["#FBBF24", "#F8FAFC", "#FB923C", "#60A5FA"];
    for (let fx = x + 9; fx < x + w - 7; fx += 13) {
      const c = flowerColors[Math.floor(tileHash(fx, y) * flowerColors.length)];
      ctx.fillStyle = "#1E563B";
      ctx.beginPath();
      ctx.arc(fx, y + h / 2 - 1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(fx - 1, y + h / 2 - 2, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLampPost(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(15, 39, 68, 0.18)";
    ctx.beginPath();
    ctx.ellipse(3, 14, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Döküm direk
    ctx.fillStyle = PALETTE.navy;
    ctx.fillRect(-2, -16, 4, 30);
    ctx.fillRect(-4, 10, 8, 4);

    // Fener başlığı ve sıcak ışık
    ctx.fillStyle = "rgba(254, 243, 199, 0.45)";
    ctx.beginPath();
    ctx.arc(0, -21, 10, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(-5, -26, 10, 10, 3, "#FDE68A", PALETTE.navy, 1.6);
    drawRoundedRect(-6, -28, 12, 3, 1.5, PALETTE.navy, null);
    ctx.restore();
  }

  function drawCampusGround() {
    // Sıcak Stardew tarzı çim zemini
    ctx.fillStyle = "#3A8D62";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Çim karosu dokusu (çim tutamları ve minik kır çiçekleri)
    for (let gx = 0; gx < LOGICAL_WIDTH; gx += 28) {
      for (let gy = 0; gy < LOGICAL_HEIGHT; gy += 28) {
        const h = tileHash(gx, gy);
        if (h > 0.62) {
          ctx.fillStyle = "#337D56";
          ctx.fillRect(gx + 2, gy + 2, 24, 24);
        }
        if (h < 0.24) {
          // Minik çim tutamı
          ctx.strokeStyle = "#4CA374";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx + 10, gy + 18);
          ctx.lineTo(gx + 8, gy + 12);
          ctx.moveTo(gx + 13, gy + 18);
          ctx.lineTo(gx + 15, gy + 11);
          ctx.stroke();
        } else if (h > 0.89) {
          ctx.fillStyle = h > 0.94 ? "#FEF3C7" : "#FDE68A";
          ctx.beginPath();
          ctx.arc(gx + 14, gy + 14, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Arnavut kaldırımlı taş yürüyüş yolları (sol kenardan Batı haritasına, sağ kenardan Gym'e devam eder)
    ctx.fillStyle = "#C7B89E";
    ctx.fillRect(0, 228, LOGICAL_WIDTH, 86);
    ctx.fillRect(364, 32, 112, 496);

    ctx.fillStyle = "#EAE0CE";
    ctx.fillRect(0, 232, LOGICAL_WIDTH, 78);
    ctx.fillRect(368, 36, 104, 488);

    // Taş döşeme desenleri (staggered pavers)
    const drawPaverBand = (rx, ry, rw, rh) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      const tileW = 26;
      const tileH = 18;
      for (let py = ry; py < ry + rh; py += tileH) {
        const rowIdx = Math.floor(py / tileH);
        const offset = (rowIdx % 2) * (tileW / 2);
        for (let px = rx - tileW; px < rx + rw; px += tileW) {
          const shade = tileHash(px + offset, py);
          ctx.fillStyle = shade > 0.65 ? "#E4D8C3" : shade < 0.3 ? "#F0E8D8" : "#EAE0CE";
          ctx.fillRect(px + offset + 1, py + 1, tileW - 2, tileH - 2);
          ctx.strokeStyle = "#D4C7B0";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + offset + 0.5, py + 0.5, tileW - 1, tileH - 1);
        }
      }
      ctx.restore();
    };
    drawPaverBand(0, 232, LOGICAL_WIDTH, 78);
    drawPaverBand(368, 36, 104, 488);

    // Kafe giriş bağlantı yolları (Kahve Dünyası x:224..292, Lavazza x:552..620)
    ctx.fillStyle = "#EAE0CE";
    ctx.fillRect(226, 308, 64, 30);
    ctx.fillRect(554, 308, 64, 30);
    drawPaverBand(226, 308, 64, 30);
    drawPaverBand(554, 308, 64, 30);

    // Merkez Avlu dairesel taş meydan
    ctx.beginPath();
    ctx.arc(420, 271, 68, 0, Math.PI * 2);
    ctx.fillStyle = "#C7B89E";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(420, 271, 64, 0, Math.PI * 2);
    ctx.fillStyle = "#EFE6D6";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#C7B89E";
    ctx.stroke();

    // Merkez pusula mozaiği
    ctx.beginPath();
    ctx.arc(420, 271, 35, 0, Math.PI * 2);
    ctx.fillStyle = "#DFD3BC";
    ctx.fill();
    ctx.strokeStyle = PALETTE.navy;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.navy;
    ctx.font = "700 9.5px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("IŞIK KAMPÜS", 420, 274);

    // Çiçeklikler ve sokak lambaları
    drawFlowerBed(342, 212, 34, 16);
    drawFlowerBed(464, 212, 34, 16);
    drawFlowerBed(342, 314, 34, 16);
    drawFlowerBed(464, 314, 34, 16);

    drawLampPost(358, 224);
    drawLampPost(482, 224);
    drawLampPost(358, 318);
    drawLampPost(482, 318);

    // Şile çam ağaçları
    const trees = [
      [350, 58, 0.9],
      [490, 58, 0.9],
      [350, 502, 0.9],
      [490, 502, 0.9],
    ];
    trees.forEach(([tx, ty, ts]) => drawPineTree(tx, ty, ts));

    // Sol ve sağ yol yön tabelaları
    drawSignpost(14, 214, "← Bado · Yurt · Nizamiye", "left");
    drawSignpost(826, 214, "Gym Salonu →", "right");
  }

  function drawSignpost(x, y, text, alignSide = "left") {
    ctx.save();
    ctx.font = "700 10px 'Space Grotesk', sans-serif";
    const tw = ctx.measureText(text).width + 14;
    const bx = alignSide === "left" ? x : x - tw;
    ctx.fillStyle = "#6E4326";
    ctx.fillRect(alignSide === "left" ? x + 8 : x - 12, y + 6, 4, 16);
    drawRoundedRect(bx, y - 8, tw, 20, 6, PALETTE.navy, PALETTE.white, 1.5);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + tw / 2, y + 2);
    ctx.restore();
  }

  function drawClosedBuildingExterior(cfg) {
    const { x, y, w, h, roofColor, roofShade, wallColor, doorSide, doorX, doorW, title, badgeBg, stripedAwning } = cfg;

    // 2.5D Dış Gölge
    drawRoundedRect(x + 5, y + 7, w, h, 12, "rgba(15, 39, 68, 0.24)", null);

    // Dış Bina Gövdesi & Duvar Çerçevesi
    drawRoundedRect(x, y, w, h, 10, wallColor, PALETTE.navy, 3);

    if (doorSide === "bottom") {
      // Ön cephe duvarı (alt 48px)
      const frontY = y + h - 48;
      ctx.fillStyle = wallColor;
      ctx.fillRect(x + 2, frontY, w - 4, 46);
      // Tuğla/sıva alt süpürgelik
      ctx.fillStyle = "rgba(15, 39, 68, 0.08)";
      ctx.fillRect(x + 2, y + h - 14, w - 4, 12);

      // Pencereler (kapının solunda ve sağında)
      const leftWinX = x + 28;
      const rightWinX = doorX + doorW + 26;
      [leftWinX, rightWinX].forEach((wx) => {
        if (wx + 46 < x + w - 12 && (wx + 46 < doorX - 8 || wx > doorX + doorW + 8)) {
          drawRoundedRect(wx, frontY + 12, 46, 22, 4, "#93C5FD", PALETTE.navy, 2);
          ctx.fillStyle = "#FEF3C7";
          ctx.fillRect(wx + 4, frontY + 15, 16, 8);
          ctx.strokeStyle = PALETTE.navy;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(wx + 23, frontY + 12);
          ctx.lineTo(wx + 23, frontY + 34);
          ctx.stroke();
        }
      });

      // Giriş Kapısı
      drawRoundedRect(doorX, frontY + 6, doorW, 42, 5, "#1E3A5F", PALETTE.navy, 2.2);
      drawRoundedRect(doorX + 6, frontY + 12, doorW / 2 - 8, 22, 3, "#BAE6FD", PALETTE.navy, 1.4);
      drawRoundedRect(doorX + doorW / 2 + 2, frontY + 12, doorW / 2 - 8, 22, 3, "#BAE6FD", PALETTE.navy, 1.4);
      drawRoundedRect(doorX - 4, y + h - 2, doorW + 8, 8, 3, "#D6CBB8", PALETTE.navy, 1.5);

      // Tam Kapalı Çatı (üstten ön duvara kadar)
      const roofH = h - 44;
      drawRoundedRect(x - 4, y - 8, w + 8, roofH, 10, roofColor, PALETTE.navy, 2.8);
      ctx.strokeStyle = roofShade;
      ctx.lineWidth = 2;
      for (let rx = x + 14; rx < x + w - 10; rx += 18) {
        ctx.beginPath();
        ctx.moveTo(rx, y - 4);
        ctx.lineTo(rx, y + roofH - 12);
        ctx.stroke();
      }
      // Çatı sırt çizgisi
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + roofH * 0.45);
      ctx.lineTo(x + w - 14, y + roofH * 0.45);
      ctx.stroke();

      drawZoneLabel(x + w / 2, y - 12, title, badgeBg);
    } else {
      // Üstten girişli kafeler (Kahve Dünyası & Lavazza)
      const topWallH = 38;
      ctx.fillStyle = wallColor;
      ctx.fillRect(x + 2, y + 2, w - 4, topWallH);

      // Üst cephe cam vitrin pencereleri
      [x + 28, x + w - 82].forEach((wx) => {
        if (wx + 50 < doorX - 8 || wx > doorX + doorW + 8) {
          drawRoundedRect(wx, y + 10, 50, 20, 4, "#BAE6FD", PALETTE.navy, 2);
          ctx.fillStyle = "#FEF3C7";
          ctx.fillRect(wx + 5, y + 13, 18, 8);
        }
      });

      // Giriş Kapısı (üst duvar ortasında)
      drawRoundedRect(doorX, y - 2, doorW, topWallH + 2, 5, "#1E3A5F", PALETTE.navy, 2.2);
      drawRoundedRect(doorX + 6, y + 6, doorW - 12, 24, 3, "#FEF3C7", PALETTE.navy, 1.5);

      // Ana Çatı (kapı duvarının altından binanın dibine kadar)
      const roofY = y + topWallH - 4;
      const roofH = h - topWallH + 10;
      drawRoundedRect(x - 4, roofY, w + 8, roofH, 10, roofColor, PALETTE.navy, 2.8);
      if (stripedAwning) {
        for (let sx = x + 12; sx < x + w - 16; sx += 28) {
          ctx.fillStyle = "rgba(255, 253, 249, 0.85)";
          ctx.fillRect(sx, roofY + 4, 13, 22);
        }
      }
      ctx.strokeStyle = roofShade;
      ctx.lineWidth = 2;
      for (let rx = x + 16; rx < x + w - 12; rx += 20) {
        ctx.beginPath();
        ctx.moveTo(rx, roofY + 28);
        ctx.lineTo(rx, roofY + roofH - 8);
        ctx.stroke();
      }

      drawZoneLabel(x + w / 2, y + h + 16, title, badgeBg);
    }
  }

  function drawAcademicBuilding(zoneId, bx, by, bw, bh, titleText, doorX) {
    const isInside = state.currentZoneId === zoneId;

    if (!isInside) {
      drawClosedBuildingExterior({
        id: zoneId,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        roofColor: PALETTE.navy,
        roofShade: "#1E3A5F",
        wallColor: "#FFFDF9",
        doorSide: "bottom",
        doorX,
        doorW: 64,
        title: titleText,
        badgeBg: PALETTE.navy,
      });
      return;
    }

    // Binanın içindeyken duvarlar ve çatı gizlenir — yalnızca zemin ve iç eşyalar görünür
    drawRoundedRect(bx, by, bw, bh, 10, "#E6D2B5", "rgba(15, 39, 68, 0.14)", 1.5);
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx + 6, by + 6, bw - 12, bh - 12);
    ctx.clip();
    ctx.strokeStyle = "rgba(139, 90, 43, 0.18)";
    ctx.lineWidth = 1;
    for (let py = by + 10; py < by + bh - 8; py += 14) {
      ctx.beginPath();
      ctx.moveTo(bx + 6, py);
      ctx.lineTo(bx + bw - 6, py);
      ctx.stroke();
    }
    ctx.restore();

    // Giriş eşiği halısı
    drawRoundedRect(doorX, by + bh - 14, 64, 16, 4, PALETTE.blueSoft, "rgba(15, 39, 68, 0.25)", 1.2);

    // Çerçeveli akıllı tahta (duvarsız iç sahne)
    drawRoundedRect(bx + 84, by + 18, 120, 24, 4, "#1E3A5F", "#7C4A2D", 2.2);
    ctx.strokeStyle = "#93C5FD";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bx + 96, by + 26);
    ctx.lineTo(bx + 150, by + 26);
    ctx.moveTo(bx + 96, by + 33);
    ctx.lineTo(bx + 186, by + 33);
    ctx.stroke();

    // Öğretmen kürsüsü ve dizüstü bilgisayar
    drawRoundedRect(bx + 102, by + 38, 84, 22, 5, "#9C6644", PALETTE.navy, 2);
    drawRoundedRect(bx + 134, by + 42, 20, 12, 2, "#334155", "#0F172A", 1.2);
    ctx.fillStyle = "#93C5FD";
    ctx.fillRect(bx + 137, by + 44, 14, 7);

    // 3/4 Derslik sıraları ve sandalyeler
    maps.main.seats
      .filter((s) => s.zoneId === zoneId)
      .forEach((s) => {
        ctx.fillStyle = "rgba(15, 39, 68, 0.14)";
        ctx.fillRect(s.x - 20, s.y - 11, 44, 8);
        drawRoundedRect(s.x - 22, s.y - 28, 44, 16, 4, "#D7B48A", PALETTE.navy, 1.8);
        ctx.fillStyle = "#B0895A";
        ctx.fillRect(s.x - 20, s.y - 15, 40, 3);
        drawRoundedRect(s.x - 9, s.y - 25, 16, 9, 2, "#FFFFFF", PALETTE.navy, 1);
        ctx.fillStyle = PALETTE.blue;
        ctx.fillRect(s.x - 6, s.y - 23, 10, 2);
        drawRoundedRect(s.x - 12, s.y - 6, 24, 15, 5, PALETTE.blue, PALETTE.navy, 1.8);
        drawRoundedRect(s.x - 10, s.y + 4, 20, 6, 3, "#1D4ED8", PALETTE.navy, 1.5);
      });

    drawZoneLabel(bx + bw / 2, by - 12, titleText, PALETTE.navy);
  }

  function drawClassrooms() {
    drawAcademicBuilding("lab", 44, 36, 288, 174, "A BLOK · YÖBİ2213 LAB (+ZEKA)", 156);
    drawAcademicBuilding("amfi", 508, 36, 288, 174, "BÜYÜK AMFİ (+ZEKA)", 620);
  }

  function drawCafes() {
    // 1) Kahve Dünyası Bölgesi
    if (state.currentZoneId !== "kahve") {
      drawClosedBuildingExterior({
        id: "kahve",
        x: 44,
        y: 334,
        w: 304,
        h: 190,
        roofColor: "#8B5A2B",
        roofShade: "#6E4326",
        wallColor: "#F5E6D3",
        doorSide: "top",
        doorX: 224,
        doorW: 68,
        title: "KAHVE DÜNYASI (+SOSYALLİK)",
        badgeBg: "#7C2D12",
      });
    } else {
      // İçerideyken duvarlar ve çatı gizlenir
      drawRoundedRect(44, 334, 304, 190, 12, "#E9D6BE", "rgba(110, 67, 38, 0.18)", 1.5);
      ctx.strokeStyle = "rgba(110, 67, 38, 0.22)";
      ctx.lineWidth = 1.4;
      for (let y = 348; y < 516; y += 14) {
        ctx.beginPath();
        ctx.moveTo(50, y);
        ctx.lineTo(342, y);
        ctx.stroke();
      }
      drawRoundedRect(224, 332, 68, 14, 4, PALETTE.amberSoft, "rgba(110, 67, 38, 0.25)", 1.2);

      // Kahve Dünyası Bar Tezgahı
      drawRoundedRect(56, 348, 54, 148, 8, "#7C4A2D", PALETTE.navy, 2.5);
      drawRoundedRect(60, 352, 46, 134, 6, "#B07D56", null);
      drawRoundedRect(64, 366, 38, 30, 5, "#334155", "#0F172A", 1.8);
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(68, 372, 30, 6);
      drawRoundedRect(64, 424, 38, 48, 5, "#E0F2FE", PALETTE.navy, 1.6);
      ctx.fillStyle = "#D97706";
      ctx.fillRect(70, 434, 26, 8);
      ctx.fillStyle = "#92400E";
      ctx.fillRect(70, 450, 26, 8);

      drawCafeTable(205, 392, PALETTE.amber);
      drawCafeTable(287, 460, PALETTE.amber);
      drawCafeChairsForZone("kahve", PALETTE.amber);
      drawCounterMenuStand(112, 428, "#D97706", "MENÜ");
      drawZoneLabel(196, 540, "KAHVE DÜNYASI (+SOSYALLİK)", "#7C2D12");
    }

    // 2) Lavazza Bölgesi
    if (state.currentZoneId !== "lavazza") {
      drawClosedBuildingExterior({
        id: "lavazza",
        x: 492,
        y: 334,
        w: 304,
        h: 190,
        roofColor: "#B91C1C",
        roofShade: "#7F1D1D",
        wallColor: "#FFFDF9",
        doorSide: "top",
        doorX: 552,
        doorW: 68,
        title: "LAVAZZA BÖLGESİ (+SOSYALLİK)",
        badgeBg: PALETTE.lavazzaRed,
        stripedAwning: true,
      });
    } else {
      // İçerideyken duvarlar ve çatı gizlenir
      drawRoundedRect(492, 334, 304, 190, 12, "#F2E6D8", "rgba(185, 28, 28, 0.18)", 1.5);
      drawRoundedRect(552, 332, 68, 14, 4, "#FEE2E2", "rgba(185, 28, 28, 0.25)", 1.2);

      // Lavazza Bar Tezgahı
      drawRoundedRect(730, 348, 54, 148, 8, PALETTE.navy, "#081729", 2.5);
      drawRoundedRect(734, 352, 46, 134, 6, "#1E3A5F", null);
      drawRoundedRect(738, 366, 38, 30, 5, PALETTE.lavazzaRed, PALETTE.cream, 1.6);
      drawRoundedRect(738, 424, 38, 40, 5, "#475569", PALETTE.cream, 1.5);

      drawCafeTable(567, 392, PALETTE.lavazzaRed);
      drawCafeTable(647, 460, PALETTE.lavazzaRed);
      drawCafeChairsForZone("lavazza", PALETTE.lavazzaRed);
      drawCounterMenuStand(726, 428, PALETTE.lavazzaRed, "MENÜ");
      drawZoneLabel(644, 540, "LAVAZZA BÖLGESİ (+SOSYALLİK)", PALETTE.lavazzaRed);
    }
  }

  function drawCafeChairsForZone(zoneId, chairColor) {
    maps.main.seats
      .filter((s) => s.zoneId === zoneId)
      .forEach((s) => {
        ctx.fillStyle = "rgba(15, 39, 68, 0.18)";
        ctx.beginPath();
        ctx.ellipse(s.x + 2, s.y + 6, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(s.x, s.y, 11.5, 0, Math.PI * 2);
        ctx.fillStyle = chairColor;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = PALETTE.navy;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y - 1, 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.fill();
      });
  }

  function drawCafeTable(cx, cy, accentColor) {
    // Masa gölgesi
    ctx.fillStyle = "rgba(15, 39, 68, 0.18)";
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 8, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Masa ayağı + ahşap tabla
    drawRoundedRect(cx - 21, cy - 12, 42, 26, 10, "#C68B59", PALETTE.navy, 2);
    drawRoundedRect(cx - 19, cy - 14, 38, 23, 9, PALETTE.white, PALETTE.navy, 2);

    // Porselen tabak ve fincanlar
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 3, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#E2E8F0";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 3, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + 8, cy + 1, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#E2E8F0";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 1, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#6E4326";
    ctx.fill();
  }

  function drawCafeParasols(px, py, color, rim) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 26, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = rim;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.navy;
    ctx.fill();
    ctx.restore();
  }

  function drawZoneLabel(cx, cy, text, bgColor) {
    ctx.font = "700 11px 'Space Grotesk', sans-serif";
    const textW = ctx.measureText(text).width;
    drawRoundedRect(cx - textW / 2 - 10, cy - 11, textW + 20, 22, 999, bgColor, PALETTE.white, 1.5);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy + 0.5);
  }

  function shadeHex(hex, amount) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const r = clamp(((num >> 16) & 255) + amount, 0, 255);
    const g = clamp(((num >> 8) & 255) + amount, 0, 255);
    const b = clamp((num & 255) + amount, 0, 255);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function drawCharacter(x, y, outfit, isSitting, facing, walkPhase, labelText, sitMode = null) {
    drawCharacterSprite(ctx, x, y, outfit, isSitting, facing, walkPhase, labelText, sitMode, 1.85);
  }

  function drawCharacterSprite(targetCtx, x, y, outfit, isSitting, facing, walkPhase, labelText, sitMode = null, pixelScale = 1.85) {
    targetCtx.save();
    targetCtx.translate(x, y);

    const P = pixelScale; // Stardew / Piksel ölçeği
    const OL = "#1F1715";
    const isFemale = outfit.gender === "female";
    const isSide = facing === "left" || facing === "right";
    const isBack = facing === "up";

    const skin = outfit.skin;
    const skinShadow = shadeHex(skin, -24);
    const skinLight = shadeHex(skin, 14);
    const hair = outfit.hairColor;
    const hairDark = shadeHex(hair, -26);
    const hairLight = shadeHex(hair, 26);
    const top = outfit.topColor;
    const topDark = shadeHex(top, -28);
    const topLight = shadeHex(top, 20);
    const bottom = outfit.bottomColor;
    const bottomDark = shadeHex(bottom, -24);
    const shoe = outfit.shoeColor;
    const shoeSole = shadeHex(shoe, 34);

    const stride = isSitting || prefersReducedMotion ? 0 : Math.sin(walkPhase);
    const stepFrame = Math.abs(stride) > 0.35 ? (stride > 0 ? 1 : -1) : 0;
    const bob = isSitting || prefersReducedMotion ? 0 : stepFrame !== 0 ? -0.65 : 0;

    const pix = (gx, gy, gw, gh, col) => {
      targetCtx.fillStyle = col;
      targetCtx.fillRect(Math.round(gx * P), Math.round(gy * P), Math.ceil(gw * P), Math.ceil(gh * P));
    };

    // 1. Zemin Gölgesi
    targetCtx.fillStyle = "rgba(15, 39, 68, 0.25)";
    targetCtx.beginPath();
    targetCtx.ellipse(0, (isSitting ? 5.4 : 7.8) * P, 6.2 * P, 2.4 * P, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Yan görünüm için sağa doğru çizip sola bakışta yatay aynala
    targetCtx.save();
    if (facing === "left") {
      targetCtx.scale(-1, 1);
    }

    if (isSide) {
      // =====================================================
      // YAN PROFİL STARDEW SPRİTE (SAĞ / SOL)
      // =====================================================
      const sitY = isSitting ? 2.2 : 0;

      // Arka saç kuyruğu / uzun saç
      if (isFemale) {
        if (outfit.hairStyle === "long") {
          pix(-5.2, -16 + bob + sitY, 4.2, 13, OL);
          pix(-4.6, -15.4 + bob + sitY, 3.2, 11.5, hairDark);
        } else if (outfit.hairStyle === "bob") {
          pix(-5, -16 + bob + sitY, 3.8, 8.5, OL);
          pix(-4.4, -15.4 + bob + sitY, 2.8, 7, hairDark);
        } else if (outfit.hairStyle === "ponytail") {
          pix(-6.2, -14.5 + bob + sitY, 3.2, 7.5, OL);
          pix(-5.6, -13.8 + bob + sitY, 2.2, 6.2, hair);
        } else if (outfit.hairStyle === "bun") {
          pix(-5.8, -18.5 + bob + sitY, 3.2, 3.4, OL);
          pix(-5.2, -17.9 + bob + sitY, 2.2, 2.4, hair);
        }
      }

      // Bacaklar ve ayakkabılar
      if (isSitting) {
        if (outfit.bottomType === "skirt") {
          pix(-3.2, -0.5, 6.8, 4.5, OL);
          pix(-2.6, 0, 5.6, 3.5, bottom);
          pix(1.5, 2.8, 4.2, 2.5, skinShadow);
          pix(2.5, 4.5, 4, 2.2, OL);
          pix(3, 5, 3, 1.3, shoe);
        } else {
          pix(-3, 0, 7.2, 4.2, OL);
          pix(-2.4, 0.5, 6, 3.2, bottom);
          pix(2.2, 3.6, 4.2, 2.4, OL);
          pix(2.7, 4.1, 3.2, 1.4, shoe);
        }
      } else {
        const backX = -1.6 - stride * 2.2;
        const frontX = -1.2 + stride * 2.4;
        // Arka bacak
        pix(backX - 0.5, 1, 3.4, 5.5, OL);
        pix(backX, 1.3, 2.4, 4.2, outfit.bottomType === "skirt" ? skinShadow : bottomDark);
        pix(backX - 0.3, 5.4, 3.8, 2.2, OL);
        pix(backX + 0.2, 5.8, 2.8, 1.3, shoe);
        // Ön bacak
        pix(frontX - 0.5, 1, 3.6, 5.5, OL);
        pix(frontX, 1.3, 2.6, 4.2, outfit.bottomType === "skirt" ? skin : bottom);
        if (outfit.bottomType === "skirt") {
          pix(-3.4, -0.8 + bob, 6.8, 3.6, OL);
          pix(-2.8, -0.3 + bob, 5.6, 2.7, bottom);
        }
        pix(frontX - 0.2, 5.4, 4, 2.3, OL);
        pix(frontX + 0.3, 5.8, 3, 1.2, shoe);
        pix(frontX + 0.3, 6.8, 3, 0.5, shoeSole);
      }

      // Gövde (yan)
      const tW = isFemale ? 5.8 : 6.6;
      const tX = -tW / 2;
      const tY = -6.8 + bob + sitY;
      pix(tX - 0.5, tY - 0.5, tW + 1, 7.8, OL);
      pix(tX, tY, tW, 6.8, top);
      pix(tX, tY, tW * 0.45, 6.8, topDark);
      pix(tX + tW - 1.6, tY + 0.6, 1.4, 5, topLight);
      if (outfit.topType === "cardigan" || outfit.topType === "blazer" || outfit.topType === "jacket" || outfit.topType === "coat") {
        pix(tX + tW - 1.2, tY + 0.5, 1.2, 5.4, outfit.innerColor);
      } else if (outfit.topType === "shirt" || outfit.topType === "hoodie" || outfit.topType === "sweater") {
        pix(tX + tW - 1.8, tY, 1.8, 1.3, outfit.innerColor);
      }

      // Ön kol (yürürken salınır)
      const armShift = isSitting ? 1.4 : stride * 2;
      pix(-1.1 + armShift - 0.4, tY + 0.8, 2.8, 6.2, OL);
      pix(-1.1 + armShift, tY + 1.2, 2, 4.4, topLight);
      pix(-1 + armShift, tY + 5.5, 1.8, 1.4, skin);

      // Boyun + Kafa (yan profil)
      const hY = -16.8 + bob + sitY;
      pix(-1.2, tY - 1.4, 2.4, 1.6, skinShadow);
      pix(-4.2, hY - 0.4, 8.6, 9.6, OL);
      pix(-3.6, hY + 0.2, 7.5, 8.4, skin);
      // Burun çıkıntısı
      pix(3.6, hY + 4.2, 1.3, 1.6, OL);
      pix(3.2, hY + 4.4, 1.2, 1.2, skin);
      // Alt çene gölgesi
      pix(-3.4, hY + 7.4, 6.6, 1.1, skinShadow);
      // Kulak
      pix(-2.4, hY + 3.8, 1.4, 2.2, skinShadow);

      // Tek yan göz (Stardew 2x3 beyaz + iris)
      pix(1.1, hY + 3.6, 1.7, 2.2, "#FFFFFF");
      pix(1.8, hY + 3.8, 1.1, 1.9, "#1E293B");
      pix(0.9, hY + 2.8, 2.1, 0.8, isFemale ? OL : hairDark);
      if (isFemale) {
        pix(0.6, hY + 5.7, 1.6, 0.9, "rgba(244, 114, 182, 0.45)");
      }
      pix(2.3, hY + 6.8, 1.3, 0.7, "#9F5144");

      // Üst saç (yan profil)
      pix(-4.5, hY - 1.4, 8.8, 4.2, OL);
      pix(-4, hY - 0.9, 7.8, 3.2, hair);
      pix(-3.2, hY - 0.4, 5.4, 1.1, hairLight);
      pix(-4.2, hY + 1.8, 2.4, 4.4, hair);
      if (outfit.hairStyle === "quiff") {
        pix(0.8, hY - 2.4, 3.6, 2.2, OL);
        pix(1.2, hY - 1.9, 2.8, 1.6, hairLight);
      }
    } else {
      // =====================================================
      // ÖN (DOWN) VE ARKA (UP) STARDEW SPRİTE
      // =====================================================
      const sitY = isSitting ? 2.2 : 0;

      // Arka saç katmanı (kadınlarda omuz arkasına sarkan saç)
      if (isFemale && !isBack) {
        if (outfit.hairStyle === "long") {
          pix(-5.6, -16 + bob + sitY, 11.2, 13.5, OL);
          pix(-5, -15.4 + bob + sitY, 10, 12.2, hairDark);
          pix(-4.4, -14 + bob + sitY, 8.8, 10, hair);
        } else if (outfit.hairStyle === "bob") {
          pix(-5.6, -16 + bob + sitY, 11.2, 8.8, OL);
          pix(-5, -15.4 + bob + sitY, 10, 7.6, hairDark);
        } else if (outfit.hairStyle === "ponytail") {
          pix(2.2, -14.5 + bob + sitY, 3, 6.8, OL);
          pix(2.7, -14 + bob + sitY, 2, 5.8, hair);
        } else if (outfit.hairStyle === "bun") {
          pix(-2.6, -20.6 + bob + sitY, 5.2, 3.2, OL);
          pix(-2, -20 + bob + sitY, 4, 2.2, hair);
          pix(-1.2, -19.7 + bob + sitY, 2.4, 0.9, hairLight);
        }
      }

      // Bacaklar, Etek/Pantolon ve Ayakkabılar
      if (isSitting) {
        if (outfit.bottomType === "skirt") {
          pix(-4.4, -0.2, 8.8, 4.2, OL);
          pix(-3.8, 0.2, 7.6, 3.2, bottom);
          pix(-3.6, 3.3, 2.6, 2.2, skinShadow);
          pix(1, 3.3, 2.6, 2.2, skinShadow);
        } else {
          pix(-4, 0.4, 8, 4, OL);
          pix(-3.4, 0.8, 6.8, 3, bottom);
          pix(-0.4, 1.4, 0.8, 2.4, bottomDark);
        }
        pix(-4, 4.2, 3.4, 2.3, OL);
        pix(-3.5, 4.6, 2.4, 1.3, shoe);
        pix(0.6, 4.2, 3.4, 2.3, OL);
        pix(1.1, 4.6, 2.4, 1.3, shoe);
      } else {
        const lOff = stepFrame === 1 ? -1.2 : stepFrame === -1 ? 0.5 : 0;
        const rOff = stepFrame === -1 ? -1.2 : stepFrame === 1 ? 0.5 : 0;

        if (outfit.bottomType === "skirt") {
          pix(-3.4, 2.5 + lOff, 2.6, 3.5, OL);
          pix(-2.9, 2.7 + lOff, 1.6, 2.8, skin);
          pix(0.8, 2.5 + rOff, 2.6, 3.5, OL);
          pix(1.3, 2.7 + rOff, 1.6, 2.8, skin);
          // Pilili etek katmanları
          pix(-4.6, -0.6 + bob, 9.2, 3.8, OL);
          pix(-4, -0.2 + bob, 8, 2.9, bottom);
          pix(-2.4, 0.2 + bob, 1, 2.4, bottomDark);
          pix(1.4, 0.2 + bob, 1, 2.4, bottomDark);
        } else {
          const legW = isFemale ? 2.4 : 2.8;
          pix(-3.8, 0.8 + lOff, legW + 1, 5.2, OL);
          pix(-3.3, 1.1 + lOff, legW, 4.3, bottom);
          pix(3.8 - legW - 1, 0.8 + rOff, legW + 1, 5.2, OL);
          pix(3.3 - legW, 1.1 + rOff, legW, 4.3, bottom);
        }
        // Çizmeler / spor ayakkabılar
        pix(-4, 5.4 + lOff, 3.4, 2.3, OL);
        pix(-3.5, 5.8 + lOff, 2.4, 1.1, shoe);
        pix(-3.5, 6.8 + lOff, 2.4, 0.5, shoeSole);

        pix(0.6, 5.4 + rOff, 3.4, 2.3, OL);
        pix(1.1, 5.8 + rOff, 2.4, 1.1, shoe);
        pix(1.1, 6.8 + rOff, 2.4, 0.5, shoeSole);
      }

      // Kollar
      const tW = isFemale ? 7.6 : 9.2;
      const tY = -6.8 + bob + sitY;
      const armL = isSitting ? 0.6 : -stride * 1.4;
      const armR = isSitting ? 0.6 : stride * 1.4;

      // Sol kol
      pix(-tW / 2 - 2.3, tY + 0.3 + armL, 2.6, 6.2, OL);
      pix(-tW / 2 - 1.9, tY + 0.7 + armL, 1.8, 4.4, topDark);
      pix(-tW / 2 - 1.8, tY + 5 + armL, 1.6, 1.2, skin);
      // Sağ kol
      pix(tW / 2 - 0.3, tY + 0.3 + armR, 2.6, 6.2, OL);
      pix(tW / 2 + 0.1, tY + 0.7 + armR, 1.8, 4.4, top);
      pix(tW / 2 + 0.2, tY + 5 + armR, 1.6, 1.2, skin);

      // Gövde & Kıyafet Katmanları
      pix(-tW / 2 - 0.5, tY - 0.5, tW + 1, 7.8, OL);
      pix(-tW / 2, tY, tW, 6.8, top);
      pix(-tW / 2, tY + 5.6, tW, 1.2, topDark); // Alt gölge
      pix(-tW / 2 + 0.8, tY + 0.8, tW - 1.6, 2.2, topLight);

      if (!isBack) {
        if (outfit.topType === "cardigan" || outfit.topType === "blazer" || outfit.topType === "jacket" || outfit.topType === "coat") {
          pix(-1.4, tY + 0.2, 2.8, 6.2, outfit.innerColor);
          pix(-1.9, tY + 0.4, 0.6, 3.2, topDark);
          pix(1.3, tY + 0.4, 0.6, 3.2, topDark);
        } else if (outfit.topType === "shirt") {
          pix(-1.8, tY + 0.1, 3.6, 1.6, outfit.innerColor);
          pix(-0.4, tY + 1.8, 0.8, 4.2, topDark);
        } else if (outfit.topType === "hoodie" || outfit.topType === "sweater") {
          pix(-1.8, tY + 0.1, 3.6, 1.1, outfit.innerColor);
          if (outfit.topType === "hoodie") {
            pix(-1.2, tY + 1.3, 0.6, 2.2, outfit.innerColor);
            pix(0.6, tY + 1.3, 0.6, 2.2, outfit.innerColor);
          }
        }
      } else if (outfit.topType === "hoodie") {
        pix(-2.8, tY, 5.6, 2.2, topDark);
      }

      // Boyun ve Kafa
      const hW = isFemale ? 9.2 : 9.8;
      const hY = -16.8 + bob + sitY;
      pix(-1.2, tY - 1.3, 2.4, 1.5, skinShadow);

      // Kulaklar
      pix(-hW / 2 - 1.1, hY + 3.6, 1.4, 2.4, OL);
      pix(-hW / 2 - 0.6, hY + 4, 1, 1.6, skinShadow);
      pix(hW / 2 - 0.3, hY + 3.6, 1.4, 2.4, OL);
      pix(hW / 2 - 0.4, hY + 4, 1, 1.6, skinShadow);

      // Kafa kutusu + ten gölgelendirme
      pix(-hW / 2 - 0.5, hY - 0.5, hW + 1, 9.8, OL);
      pix(-hW / 2, hY, hW, 8.8, skin);
      pix(-hW / 2 + 1, hY + 0.8, hW - 2, 2.2, skinLight);
      pix(-hW / 2 + 0.6, hY + 7.5, hW - 1.2, 1.2, skinShadow);

      if (isBack) {
        // Arka görünüm saçı
        pix(-hW / 2 - 0.7, hY - 1.5, hW + 1.4, 10.6, OL);
        pix(-hW / 2 - 0.2, hY - 1, hW + 0.4, 9.6, hair);
        pix(-hW / 2 + 1.2, hY + 0.6, hW - 2.4, 1.5, hairLight);
        if (isFemale && (outfit.hairStyle === "long" || outfit.hairStyle === "bob")) {
          const backLen = outfit.hairStyle === "long" ? 8.2 : 4.2;
          pix(-hW / 2 - 0.4, hY + 8, hW + 0.8, backLen, OL);
          pix(-hW / 2 + 0.1, hY + 8, hW - 0.2, backLen - 0.6, hair);
        } else if (isFemale && outfit.hairStyle === "ponytail") {
          pix(-1.8, hY + 3, 3.6, 8.5, OL);
          pix(-1.2, hY + 3.4, 2.4, 7.6, hairLight);
        } else if (isFemale && outfit.hairStyle === "bun") {
          pix(-2.6, hY - 4, 5.2, 3.2, OL);
          pix(-2, hY - 3.4, 4, 2.2, hairLight);
        }
      } else {
        // Ön Yüz: Stardew 2x3 Gözler + Kaş/Kirpik + Yanak + Ağız
        if (isFemale) {
          pix(-3.7, hY + 5.6, 1.7, 1, "rgba(244, 114, 182, 0.48)");
          pix(2, hY + 5.6, 1.7, 1, "rgba(244, 114, 182, 0.48)");
        }
        // Sol göz (beyaz sklera + koyu iris)
        pix(-3.2, hY + 3.6, 1.8, 2.2, "#FFFFFF");
        pix(-2.4, hY + 3.8, 1.1, 1.9, "#1E293B");
        // Sağ göz
        pix(1.4, hY + 3.6, 1.8, 2.2, "#FFFFFF");
        pix(1.3, hY + 3.8, 1.1, 1.9, "#1E293B");

        // Kaş / kirpik çizgisi
        pix(-3.5, hY + 2.8, 2.2, 0.8, isFemale ? OL : hairDark);
        pix(1.3, hY + 2.8, 2.2, 0.8, isFemale ? OL : hairDark);

        // Burun ve gülümseme
        pix(-0.4, hY + 5.4, 0.8, 0.8, skinShadow);
        pix(-1.1, hY + 6.9, 2.2, 0.7, "#9F5144");

        // Ön Saç Modeli (Kadın ve Erkek net ayrımı)
        pix(-hW / 2 - 0.7, hY - 1.6, hW + 1.4, 4.2, OL);
        pix(-hW / 2 - 0.2, hY - 1.1, hW + 0.4, 3.2, hair);
        pix(-hW / 2 + 1.4, hY - 0.2, hW - 2.8, 1.1, hairLight);

        if (isFemale) {
          // Şakaklardan sarkan kâkül tutamları
          pix(-hW / 2 - 0.3, hY + 1.8, 1.7, 4.5, hair);
          pix(hW / 2 - 1.4, hY + 1.8, 1.7, 4.5, hair);
          pix(-3.2, hY + 1.4, 2.2, 1.3, hair);
          pix(1, hY + 1.4, 2.2, 1.3, hair);
        } else {
          // Erkek saç stilleri
          pix(-hW / 2, hY + 1.6, 1.2, 2.2, hair);
          pix(hW / 2 - 1.2, hY + 1.6, 1.2, 2.2, hair);
          if (outfit.hairStyle === "quiff") {
            pix(-2.2, hY - 2.6, 4.8, 2, OL);
            pix(-1.6, hY - 2.1, 3.8, 1.4, hairLight);
          } else if (outfit.hairStyle === "curls") {
            pix(-3.6, hY - 2.3, 2.4, 1.6, hair);
            pix(-0.8, hY - 2.6, 2.6, 1.8, hairLight);
            pix(2, hY - 2.2, 2.2, 1.5, hair);
          } else if (outfit.hairStyle === "sidepart") {
            pix(-3.4, hY + 1.2, 4.2, 1.1, hair);
          }
        }
      }
    }

    // 8. Otururken / spor yaparken elinde defter, dambıl veya fincan
    if (isSitting) {
      const mode = sitMode || (labelText === "Sen" ? player.sitMode : "cafe");
      if (mode === "class") {
        pix(4.4, -1.5, 4.2, 5, OL);
        pix(4.8, -1, 3.4, 4, PALETTE.blueSoft);
      } else if (mode === "gym") {
        pix(3.8, -0.8, 5.4, 1.8, "#CBD5E1");
        pix(3.2, -1.8, 1.8, 3.8, "#0F766E");
        pix(8, -1.8, 1.8, 3.8, "#0F766E");
      } else {
        pix(4.4, -1.2, 3.8, 4, OL);
        pix(4.8, -0.8, 3, 3.2, "#FFFDF9");
        pix(5.2, -0.5, 2.2, 1, PALETTE.amber);
      }
    }

    targetCtx.restore(); // Aynalamayı kapat (isim etiketi düz okunsun)

    // 9. İsim etiketi (okunaklı yaka kartı)
    if (labelText && targetCtx === ctx) {
      targetCtx.font = "700 10px 'Plus Jakarta Sans', sans-serif";
      const lw = targetCtx.measureText(labelText).width + 10;
      drawRoundedRect(-lw / 2, 17, lw, 14, 5, "rgba(255, 253, 249, 0.9)", "rgba(15, 39, 68, 0.25)", 1);
      targetCtx.fillStyle = PALETTE.navy;
      targetCtx.textAlign = "center";
      targetCtx.textBaseline = "middle";
      targetCtx.fillText(labelText, 0, 24.5);
    }

    targetCtx.restore();
  }

  function drawHeartBadge(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-6, -2, -7, -8, -3, -8);
    ctx.bezierCurveTo(-1, -8, 0, -6, 0, -4.5);
    ctx.bezierCurveTo(0, -6, 1, -8, 3, -8);
    ctx.bezierCurveTo(7, -8, 6, -2, 0, 4);
    ctx.closePath();
    ctx.fillStyle = "#E11D48";
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#FFFDF9";
    ctx.stroke();
    ctx.restore();
  }

  function drawSpeechBubble(cx, cy, text) {
    ctx.save();
    ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
    const padX = 10;
    const width = Math.min(240, ctx.measureText(text).width + padX * 2);
    const bx = clamp(cx - width / 2, 12, LOGICAL_WIDTH - width - 12);
    const by = Math.max(12, cy - 26);

    drawRoundedRect(bx, by, width, 26, 9, PALETTE.white, PALETTE.navy, 1.8);
    ctx.fillStyle = PALETTE.navy;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + width / 2, by + 13, width - 12);
    ctx.restore();
  }

  function drawTargetIndicator() {
    if (!player.targetPoint) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(player.targetPoint.x, player.targetPoint.y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.blue;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();
  }

  function drawCounterMenuStand(mx, my, accentColor, labelText) {
    ctx.save();
    drawRoundedRect(mx - 12, my - 13, 24, 24, 5, "#1E293B", PALETTE.white, 1.8);
    drawRoundedRect(mx - 9, my - 10, 18, 9, 2, accentColor, null);
    ctx.fillStyle = "#FFFDF9";
    ctx.fillRect(mx - 6, my + 2, 12, 2);
    ctx.fillRect(mx - 6, my + 6, 9, 2);

    drawRoundedRect(mx - 18, my - 26, 36, 12, 4, PALETTE.navy, PALETTE.white, 1.2);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 8px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labelText, mx, my - 19.5);
    ctx.restore();
  }

  function drawSeatHighlights() {
    if (player.sittingSeat) return;
    const near = findNearestSeat(player.x, player.y, 44);
    if (!near) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(near.x, near.y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.navy;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawShopHighlights() {
    if (player.sittingSeat) return;
    const nearShop = findNearestShopCounter(player.x, player.y, 44);
    if (!nearShop) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(nearShop.boardX, nearShop.boardY, 19, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.grass;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    drawRoundedRect(nearShop.boardX - 24, nearShop.boardY - 40, 48, 14, 4, PALETTE.grass, PALETTE.white, 1.3);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("E · MENÜ", nearShop.boardX, nearShop.boardY - 33);
    ctx.restore();
  }

  function drawFloatingTexts() {
    ctx.save();
    ctx.font = "700 13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    state.floatingTexts.forEach((ft) => {
      ctx.globalAlpha = clamp(ft.life, 0, 1);
      ctx.fillStyle = PALETTE.white;
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.restore();
  }

  // =========================================================
  // 7B. BATI KAMPÜS HARİTASI ÇİZİMİ (BADO, BORDO YURT, NİZAMİYE, TRAFİK)
  // =========================================================
  function drawWestGround() {
    // Çim zemin + kır dokusu
    ctx.fillStyle = "#3A8D62";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    for (let gx = 0; gx < LOGICAL_WIDTH; gx += 28) {
      for (let gy = 0; gy < LOGICAL_HEIGHT; gy += 28) {
        const h = tileHash(gx + 400, gy + 200);
        if (h > 0.62) {
          ctx.fillStyle = "#337D56";
          ctx.fillRect(gx + 2, gy + 2, 24, 24);
        }
        if (h < 0.22) {
          ctx.strokeStyle = "#4CA374";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx + 10, gy + 18);
          ctx.lineTo(gx + 8, gy + 12);
          ctx.moveTo(gx + 13, gy + 18);
          ctx.lineTo(gx + 15, gy + 11);
          ctx.stroke();
        }
      }
    }

    // Yaya yürüyüş yolları (Merkez haritadan geliş + Bado + Bordo Yurt + Nizamiye kaldırımları)
    ctx.fillStyle = "#C7B89E";
    ctx.fillRect(108, 228, 732, 84);
    ctx.fillRect(550, 184, 68, 56);
    ctx.fillRect(164, 184, 72, 46);
    ctx.fillRect(244, 386, 128, 134);

    ctx.fillStyle = "#EAE0CE";
    ctx.fillRect(112, 232, 728, 76);
    ctx.fillRect(554, 186, 60, 52);
    ctx.fillRect(168, 186, 64, 42);
    ctx.fillRect(248, 388, 120, 128);

    // Trafik Asfalt Yolları (Bordo Yurt <-> Nizamiye dikey yolu + aşağıdan devam eden yatay yol)
    // Yatay alt trafik yolu (x: 0..840, y: 320..388)
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 316, LOGICAL_WIDTH, 76);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 320, LOGICAL_WIDTH, 68);

    // Dikey bağlantı yolu (Bordo Yurt -> Nizamiye -> aşağı devam, x: 164..236, y: 224..560)
    ctx.fillStyle = "#475569";
    ctx.fillRect(160, 224, 80, 336);
    ctx.fillStyle = "#334155";
    ctx.fillRect(164, 224, 72, 336);

    // Asfalt şerit kesik çizgileri
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(0, 354);
    ctx.lineTo(LOGICAL_WIDTH, 354);
    ctx.moveTo(200, 228);
    ctx.lineTo(200, 560);
    ctx.stroke();
    ctx.setLineDash([]);

    // Yaya Geçitleri (Zebra çizgileri)
    westCrosswalks.forEach((cw) => {
      const pedestrian = isPedestrianNearCrosswalk(cw);
      ctx.fillStyle = pedestrian ? "rgba(254, 243, 199, 0.22)" : "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(cw.x, cw.y, cw.w, cw.h);

      ctx.fillStyle = "#F8FAFC";
      if (cw.orientation === "verticalRoad") {
        for (let sx = cw.x + 6; sx < cw.x + cw.w - 8; sx += 12) {
          ctx.fillRect(sx, cw.y + 4, 7, cw.h - 8);
        }
      } else {
        for (let sy = cw.y + 6; sy < cw.y + cw.h - 8; sy += 12) {
          ctx.fillRect(cw.x + 4, sy, cw.w - 8, 7);
        }
      }
    });

    // Dekoratif ağaçlar, çiçeklikler ve lambalar
    drawFlowerBed(362, 212, 38, 16);
    drawFlowerBed(650, 212, 38, 16);
    drawLampPost(354, 224);
    drawLampPost(642, 224);

    [
      [382, 108, 0.92],
      [786, 112, 0.95],
      [430, 466, 0.95],
      [680, 468, 0.9],
      [110, 290, 0.85],
    ].forEach(([tx, ty, ts]) => drawPineTree(tx, ty, ts));

    // Sağ çıkış tabelası
    drawSignpost(826, 214, "Merkez Avlu →", "right");
  }

  function drawWestBuildings() {
    // 1) BORDO YURT (Sol Üst)
    if (state.currentZoneId !== "yurt") {
      drawClosedBuildingExterior({
        id: "yurt",
        x: 42,
        y: 34,
        w: 300,
        h: 158,
        roofColor: "#7F1D1D",
        roofShade: "#450A0A",
        wallColor: "#FDF6EE",
        doorSide: "bottom",
        doorX: 168,
        doorW: 64,
        title: "BORDO YURT (+ENERJİ)",
        badgeBg: "#7F1D1D",
      });
    } else {
      // İçerideyken duvarlar ve çatı gizlenir
      drawRoundedRect(42, 34, 300, 158, 10, "#EAD8C8", "rgba(88, 28, 44, 0.2)", 1.5);
      drawRoundedRect(86, 82, 62, 24, 5, "#9C6644", PALETTE.navy, 2);
      drawRoundedRect(238, 82, 62, 24, 5, "#9C6644", PALETTE.navy, 2);
      drawRoundedRect(168, 178, 64, 14, 4, "#FECACA", "rgba(88, 28, 44, 0.25)", 1.2);
      maps.west.seats
        .filter((s) => s.zoneId === "yurt")
        .forEach((s) => {
          ctx.beginPath();
          ctx.arc(s.x, s.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = "#9F1239";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = PALETTE.navy;
          ctx.stroke();
        });
      drawZoneLabel(192, 22, "BORDO YURT (+ENERJİ)", "#7F1D1D");
    }

    // 2) BADO YEMEKHANESİ (Üst Sağ)
    if (state.currentZoneId !== "bado") {
      drawClosedBuildingExterior({
        id: "bado",
        x: 428,
        y: 34,
        w: 310,
        h: 158,
        roofColor: "#B45309",
        roofShade: "#78350F",
        wallColor: "#FFFDF9",
        doorSide: "bottom",
        doorX: 552,
        doorW: 64,
        title: "BADO YEMEKHANE (+AÇLIK · +ENERJİ)",
        badgeBg: "#92400E",
      });
    } else {
      // İçerideyken duvarlar ve çatı gizlenir
      drawRoundedRect(428, 34, 310, 158, 10, "#F4EFE6", "rgba(146, 64, 14, 0.2)", 1.5);
      drawRoundedRect(486, 58, 194, 22, 6, "#CBD5E1", PALETTE.navy, 2);
      [504, 546, 588, 630].forEach((tx, idx) => {
        const trayColors = ["#F59E0B", "#EF4444", "#10B981", "#FBBF24"];
        drawRoundedRect(tx, 62, 30, 14, 3, trayColors[idx], PALETTE.navy, 1.2);
      });
      drawCounterMenuStand(686, 69, "#B45309", "MENÜ");
      drawRoundedRect(492, 118, 50, 28, 6, "#D7B48A", PALETTE.navy, 2);
      drawRoundedRect(624, 118, 50, 28, 6, "#D7B48A", PALETTE.navy, 2);
      drawRoundedRect(500, 124, 16, 12, 2, "#FFFFFF", PALETTE.navy, 1);
      drawRoundedRect(634, 124, 16, 12, 2, "#FFFFFF", PALETTE.navy, 1);
      drawRoundedRect(552, 178, 64, 14, 4, PALETTE.amberSoft, "rgba(146, 64, 14, 0.25)", 1.2);
      maps.west.seats
        .filter((s) => s.zoneId === "bado")
        .forEach((s) => {
          ctx.beginPath();
          ctx.arc(s.x, s.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = PALETTE.amber;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = PALETTE.navy;
          ctx.stroke();
        });
      drawZoneLabel(583, 22, "BADO YEMEKHANE (+AÇLIK · +ENERJİ)", "#92400E");
    }

    // 3) NİZAMİYE (Alt Kısım - Güvenlik Kulübesi & Bariyer)
    drawRoundedRect(52, 428, 102, 92, 10, "rgba(15, 39, 68, 0.2)", null);
    drawRoundedRect(48, 424, 102, 92, 9, "#F8FAFC", PALETTE.navy, 2.8);
    drawRoundedRect(46, 416, 106, 20, 6, PALETTE.navy, "#081729", 2);
    // Güvenlik camı
    drawRoundedRect(64, 446, 70, 26, 4, "#93C5FD", PALETTE.navy, 2);
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(70, 450, 26, 6);
    // Bariyer direği ve açılır/kapanır bariyer kolu
    drawRoundedRect(148, 464, 14, 14, 3, "#DC2626", PALETTE.navy, 1.8);
    ctx.save();
    ctx.translate(158, 471);
    ctx.rotate(-nizamiyeGateOpen * 1.15);
    drawRoundedRect(0, -3.5, 76, 7, 3, "#FFFFFF", PALETTE.navy, 1.6);
    for (let bx = 8; bx < 70; bx += 16) {
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(bx, -2.5, 8, 5);
    }
    ctx.restore();

    // Nizamiye yaya karşılama kemeri / tabelası
    drawRoundedRect(256, 488, 104, 24, 7, PALETTE.navy, PALETTE.white, 1.6);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 10px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("IŞIK NİZAMİYE", 308, 500);
    drawZoneLabel(200, 536, "NİZAMİYE · KAMPÜS GİRİŞİ", PALETTE.navy);
  }

  function drawCar(car) {
    ctx.save();
    ctx.translate(car.x, car.y);
    const angle = Math.atan2(car.dy, car.dx);
    ctx.rotate(angle);

    // Gölge
    ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
    drawRoundedRect(-22, -11, 44, 24, 6, "rgba(15, 23, 42, 0.3)", null);

    // Tekerlekler
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-16, -14, 10, 4);
    ctx.fillRect(6, -14, 10, 4);
    ctx.fillRect(-16, 10, 10, 4);
    ctx.fillRect(6, 10, 10, 4);

    // Araç gövdesi
    drawRoundedRect(-22, -12, 44, 24, 7, car.style.body, "#0F172A", 2);
    // Tavan ve ön/arka cam
    drawRoundedRect(-11, -9, 20, 18, 4, car.style.roof, "#0F172A", 1.4);
    ctx.fillStyle = "#DBEAFE";
    ctx.fillRect(8, -8, 6, 16);
    ctx.fillRect(-15, -8, 4, 16);

    // Farlar
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(19, -9, 3, 5);
    ctx.fillRect(19, 4, 3, 5);

    // Fren lambaları (yaya geçidinde dururken parlar)
    ctx.fillStyle = car.yielding ? "#EF4444" : "#991B1B";
    ctx.fillRect(-22, -9, 3, 5);
    ctx.fillRect(-22, 4, 3, 5);

    ctx.restore();

    if (car.yielding) {
      ctx.save();
      ctx.font = "700 9.5px 'Space Grotesk', sans-serif";
      const msg = "Yaya Önceliği";
      const w = ctx.measureText(msg).width + 10;
      drawRoundedRect(car.x - w / 2, car.y - 30, w, 15, 5, "#FEF3C7", "#92400E", 1.2);
      ctx.fillStyle = "#92400E";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(msg, car.x, car.y - 22.5);
      ctx.restore();
    }
  }

  function isHiddenInsideClosedBuilding(px, py) {
    for (const z of getCurrentMap().zones) {
      if (z.id === "nizamiye") continue;
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        return state.currentZoneId !== z.id;
      }
    }
    return false;
  }

  // =========================================================
  // 7C. DOĞU KAMPÜS HARİTASI ÇİZİMİ (GYM SALONU)
  // =========================================================
  function drawEastGround() {
    ctx.fillStyle = "#3A8D62";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    for (let gx = 0; gx < LOGICAL_WIDTH; gx += 28) {
      for (let gy = 0; gy < LOGICAL_HEIGHT; gy += 28) {
        const h = tileHash(gx + 900, gy + 300);
        if (h > 0.62) {
          ctx.fillStyle = "#337D56";
          ctx.fillRect(gx + 2, gy + 2, 24, 24);
        }
        if (h < 0.22) {
          ctx.strokeStyle = "#4CA374";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx + 10, gy + 18);
          ctx.lineTo(gx + 8, gy + 12);
          ctx.moveTo(gx + 13, gy + 18);
          ctx.lineTo(gx + 15, gy + 11);
          ctx.stroke();
        }
      }
    }

    // Merkez haritadan Gym girişine uzanan taş yürüyüş yolu
    ctx.fillStyle = "#C7B89E";
    ctx.fillRect(0, 228, 240, 84);
    ctx.fillStyle = "#EAE0CE";
    ctx.fillRect(0, 232, 236, 76);

    // Sağ bahçe koşu parkuru şeridi (dekoratif dış saha)
    drawRoundedRect(710, 120, 96, 320, 16, "#B45309", "#FDE68A", 2.5);
    drawRoundedRect(728, 140, 60, 280, 10, "#2E7D5B", "#FDE68A", 2);

    // Çiçeklikler, lambalar ve çam ağaçları
    drawFlowerBed(140, 210, 44, 16);
    drawFlowerBed(140, 314, 44, 16);
    drawLampPost(130, 224);
    drawLampPost(130, 318);

    [
      [96, 104, 0.95],
      [110, 440, 0.95],
      [420, 504, 0.9],
      [620, 504, 0.9],
      [758, 498, 0.9],
    ].forEach(([tx, ty, ts]) => drawPineTree(tx, ty, ts));

    drawSignpost(14, 214, "← Merkez Avlu", "left");
  }

  function drawEastBuildings() {
    const gx = 220;
    const gy = 80;
    const gw = 460;
    const gh = 370;

    if (state.currentZoneId !== "gym") {
      // Dışarıdayken Gym Salonu'nun dış duvarları ve çatısı görünür
      drawRoundedRect(gx + 6, gy + 8, gw, gh, 14, "rgba(15, 39, 68, 0.24)", null);
      drawRoundedRect(gx, gy, gw, gh, 12, "#F1F5F9", PALETTE.navy, 3);

      // Çatı (koyu lacivert-çelik spor salonu çatısı + cam tavan panelleri)
      drawRoundedRect(gx - 4, gy - 8, gw + 8, gh - 58, 12, "#0F2744", "#081729", 2.8);
      for (let rx = gx + 28; rx < gx + gw - 24; rx += 54) {
        drawRoundedRect(rx, gy + 18, 36, gh - 120, 6, "#1E3A5F", "#60A5FA", 1.5);
      }

      // Ön cephe alt duvar ve büyük cam pencereler
      const frontY = gy + gh - 58;
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(gx + 2, frontY, gw - 4, 56);
      [gx + 44, gx + 180, gx + 316].forEach((wx) => {
        drawRoundedRect(wx, frontY + 14, 96, 28, 4, "#93C5FD", PALETTE.navy, 2);
        ctx.fillStyle = "#E0F2FE";
        ctx.fillRect(wx + 6, frontY + 18, 32, 8);
      });

      // Sol cephede taş yola açılan cam çift kapı girişi
      drawRoundedRect(gx - 2, 236, 18, 68, 4, "#0F766E", PALETTE.navy, 2);
      drawRoundedRect(gx + 4, 244, 10, 52, 2, "#BAE6FD", null);

      drawZoneLabel(gx + gw / 2, gy - 12, "IŞIK GYM SALONU (+FİZİK)", "#0F766E");
      return;
    }

    // İçerideyken duvarlar ve çatı gizlenir — yalnızca spor salonu zemini ve aletler görünür
    drawRoundedRect(gx, gy, gw, gh, 12, "#1E293B", "rgba(15, 118, 110, 0.28)", 1.5);

    // Kauçuk zemin karoları ve esneme alanı
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    for (let tx = gx + 24; tx < gx + gw; tx += 36) {
      ctx.beginPath();
      ctx.moveTo(tx, gy + 6);
      ctx.lineTo(tx, gy + gh - 6);
      ctx.stroke();
    }
    for (let ty = gy + 24; ty < gy + gh; ty += 36) {
      ctx.beginPath();
      ctx.moveTo(gx + 6, ty);
      ctx.lineTo(gx + gw - 6, ty);
      ctx.stroke();
    }
    ctx.restore();

    // Giriş paspası (soldan)
    drawRoundedRect(gx, 236, 18, 68, 4, "#99F6E4", "rgba(15, 118, 110, 0.35)", 1.2);
    // Antrenman alanı halısı
    drawRoundedRect(380, 292, 224, 92, 10, "#0F766E", "#5EEAD4", 1.5);

    // 1) Koşu Bantları (gym-1 & gym-2)
    [306, 386].forEach((tx) => {
      drawRoundedRect(tx, 128, 48, 28, 5, "#334155", "#0F172A", 2);
      drawRoundedRect(tx + 6, 134, 36, 18, 3, "#0F172A", null);
      drawRoundedRect(tx + 4, 122, 40, 10, 3, "#0F766E", "#0F172A", 1.5);
    });

    // 2) Ağırlık / Bench Press İstasyonu (gym-3)
    drawRoundedRect(506, 132, 68, 28, 5, "#334155", "#0F172A", 2);
    // Halter barı ve plakalar
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(512, 139, 56, 4);
    drawRoundedRect(508, 133, 8, 16, 2, "#DC2626", "#0F172A", 1.4);
    drawRoundedRect(564, 133, 8, 16, 2, "#DC2626", "#0F172A", 1.4);

    // 3) Dambıl Sehpası (gym-4)
    drawRoundedRect(396, 302, 68, 24, 5, "#475569", "#0F172A", 2);
    [408, 424, 440].forEach((dx) => {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(dx, 309, 10, 8);
    });

    // 4) Kondisyon Bisikleti (gym-5)
    drawRoundedRect(536, 302, 48, 26, 6, "#334155", "#0F172A", 2);
    drawRoundedRect(546, 305, 28, 12, 4, "#0F766E", "#0F172A", 1.5);

    // 5) Protein & Enerji İçeceği Barı Tezgahı
    drawRoundedRect(244, 342, 48, 78, 7, "#0F172A", "#38BDF8", 2);
    drawRoundedRect(248, 346, 40, 70, 5, "#1E293B", null);
    drawRoundedRect(252, 352, 14, 18, 3, "#14B8A6", "#F8FAFC", 1.3);
    drawRoundedRect(270, 352, 14, 18, 3, "#F59E0B", "#F8FAFC", 1.3);
    drawRoundedRect(252, 380, 32, 26, 4, "#0F766E", "#99F6E4", 1.4);
    drawCounterMenuStand(298, 380, "#0F766E", "MENÜ");

    // İstasyon minderleri / konum noktaları
    maps.east.seats.forEach((s) => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = "#14B8A6";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#F8FAFC";
      ctx.stroke();
    });

    drawZoneLabel(gx + gw / 2, gy - 12, "IŞIK GYM SALONU (+FİZİK)", "#0F766E");
  }

  function render() {
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (state.currentMap === "main") {
      drawCampusGround();
      drawClassrooms();
      drawCafes();
    } else if (state.currentMap === "west") {
      drawWestGround();
      drawWestBuildings();
      cars.forEach(drawCar);
    } else {
      drawEastGround();
      drawEastBuildings();
    }

    drawSeatHighlights();
    drawShopHighlights();
    drawTargetIndicator();

    const visibleNpcs = npcs.filter(
      (n) => n.map === state.currentMap && !isHiddenInsideClosedBuilding(n.x, n.y)
    );
    const nearNpc = !player.sittingSeat ? findNearestNpc(player.x, player.y, 50) : null;

    // 2.5D Derinlik Sıralaması (Y koordinatına göre öndeki karakter arkadakini kapatır)
    const actors = [
      ...visibleNpcs.map((npc) => ({ kind: "npc", y: npc.y, ref: npc })),
      { kind: "player", y: player.y, ref: player },
    ];
    actors.sort((a, b) => a.y - b.y);

    actors.forEach((actor) => {
      if (actor.kind === "npc") {
        const npc = actor.ref;
        if (nearNpc && nearNpc.id === npc.id) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(npc.x, npc.y + 2, 20, 0, Math.PI * 2);
          ctx.strokeStyle = PALETTE.amber;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          drawRoundedRect(npc.x + 13, npc.y - 42, 16, 16, 4, PALETTE.navy, PALETTE.white, 1.5);
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "700 10px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("E", npc.x + 21, npc.y - 33.5);
          ctx.restore();
        }
        drawCharacter(
          npc.x,
          npc.y,
          npc.outfit,
          npc.sitting,
          npc.facing || "down",
          npc.walkPhase || 0,
          npc.name,
          npc.currentCafe ? "cafe" : null
        );
        if (state.girlfriendId === npc.id) {
          drawHeartBadge(npc.x, npc.y - 42);
        }
      } else {
        drawCharacter(
          player.x,
          player.y,
          player.outfit,
          Boolean(player.sittingSeat),
          player.facing,
          player.walkPhase,
          "Sen",
          player.sitMode
        );
      }
    });

    // Kafe şemsiyeleri (yalnızca o kafenin içindeyken) ve konuşma balonları
    if (state.currentMap === "main") {
      if (state.currentZoneId === "kahve") {
        drawCafeParasols(205, 372, "rgba(217, 119, 6, 0.24)", "#B45309");
      } else if (state.currentZoneId === "lavazza") {
        drawCafeParasols(567, 372, "rgba(185, 28, 28, 0.22)", "#991B1B");
      }
    }

    visibleNpcs.forEach((npc) => {
      const dist = Math.hypot(npc.x - player.x, npc.y - player.y);
      if (dist < 76 && !state.activeBubble) {
        drawSpeechBubble(npc.x, npc.y - 50, npc.line);
      }
    });

    if (state.activeBubble) {
      drawSpeechBubble(player.x, player.y - 50, state.activeBubble);
    }

    drawCompassMinimap();
    drawFloatingTexts();
  }

  function drawCompassMinimap() {
    const cx = 782;
    const cy = 56;
    const r = 38;

    ctx.save();
    // Pusula dış gölgesi ve metal çerçeve
    ctx.fillStyle = "rgba(15, 39, 68, 0.28)";
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, r + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.navy;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.amber;
    ctx.stroke();

    // Dairesel mini harita içi
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#2E7D5B";
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const mapToMini = (wx, wy) => ({
      mx: cx - r + (wx / LOGICAL_WIDTH) * (r * 2),
      my: cy - r + (wy / LOGICAL_HEIGHT) * (r * 2),
    });

    if (state.currentMap === "main") {
      // Taş yollar (sağa Gym'e ve sola Batı Kampüs'e uzanır)
      ctx.fillStyle = "#EAE0CE";
      ctx.fillRect(cx - r, cy - 4, r * 2, 8);
      ctx.fillRect(cx - 5, cy - r, 10, r * 2);

      // Derslikler ve kafeler
      const drawMiniBox = (wx, wy, ww, wh, col) => {
        const tl = mapToMini(wx, wy);
        ctx.fillStyle = col;
        ctx.fillRect(tl.mx, tl.my, (ww / LOGICAL_WIDTH) * (r * 2), (wh / LOGICAL_HEIGHT) * (r * 2));
      };
      drawMiniBox(44, 36, 288, 174, "#2563EB");
      drawMiniBox(508, 36, 288, 174, "#2563EB");
      drawMiniBox(44, 334, 304, 190, "#D97706");
      drawMiniBox(492, 334, 304, 190, "#B91C1C");
    } else if (state.currentMap === "west") {
      // Batı haritası yolları & asfalt
      ctx.fillStyle = "#EAE0CE";
      ctx.fillRect(cx - r * 0.72, cy - 5, r * 1.72, 9);
      ctx.fillStyle = "#334155";
      ctx.fillRect(cx - r, cy + 5, r * 2, 8);
      ctx.fillRect(cx - r * 0.62, cy - 6, 8, r * 1.62);

      const drawMiniBox = (wx, wy, ww, wh, col) => {
        const tl = mapToMini(wx, wy);
        ctx.fillStyle = col;
        ctx.fillRect(tl.mx, tl.my, (ww / LOGICAL_WIDTH) * (r * 2), (wh / LOGICAL_HEIGHT) * (r * 2));
      };
      drawMiniBox(42, 34, 300, 158, "#7F1D1D"); // Bordo Yurt
      drawMiniBox(428, 34, 310, 158, "#D97706"); // Bado
      drawMiniBox(48, 424, 102, 92, "#0F2744"); // Nizamiye

      // Hareket eden araç noktaları
      cars.forEach((car) => {
        const cm = mapToMini(car.x, car.y);
        ctx.fillStyle = "#FDE68A";
        ctx.fillRect(cm.mx - 1.5, cm.my - 1.5, 3, 3);
      });
    } else {
      // Doğu haritası (Gym Salonu)
      ctx.fillStyle = "#EAE0CE";
      ctx.fillRect(cx - r, cy - 4, r * 0.7, 8);
      const tl = mapToMini(220, 80);
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(tl.mx, tl.my, (460 / LOGICAL_WIDTH) * (r * 2), (370 / LOGICAL_HEIGHT) * (r * 2));
    }

    // Mini haritada NPC noktaları
    npcs
      .filter((n) => n.map === state.currentMap)
      .forEach((npc) => {
        const nm = mapToMini(npc.x, npc.y);
        ctx.beginPath();
        ctx.arc(nm.mx, nm.my, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#FDE68A";
        ctx.fill();
      });

    // Mini haritada Oyuncu noktası
    const pm = mapToMini(player.x, player.y);
    ctx.beginPath();
    ctx.arc(pm.mx, pm.my, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pm.mx, pm.my, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = "#2563EB";
    ctx.fill();

    ctx.restore();

    // Pusula Yön Harfleri (K, G, D, B)
    ctx.font = "700 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cardinals = [
      { label: "K", x: cx, y: cy - r - 1, color: "#FCA5A5" },
      { label: "G", x: cx, y: cy + r + 1, color: "#E2E8F0" },
      { label: "D", x: cx + r + 1, y: cy, color: "#E2E8F0" },
      { label: "B", x: cx - r - 1, y: cy, color: "#E2E8F0" },
    ];
    cardinals.forEach((c) => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.navy;
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.fillText(c.label, c.x, c.y + 0.5);
    });

    // Pusula altındaki Para Miktarı Kutusu
    const moneyText = `${Math.floor(state.para)} TL`;
    const boxW = 92;
    const boxH = 24;
    const boxX = cx - boxW / 2;
    const boxY = cy + r + 10;

    drawRoundedRect(boxX + 1, boxY + 2, boxW, boxH, 999, "rgba(15, 39, 68, 0.24)", null);
    drawRoundedRect(boxX, boxY, boxW, boxH, 999, PALETTE.white, PALETTE.navy, 2);

    // Altın madeni para ikonu (TL simgeli)
    ctx.beginPath();
    ctx.arc(boxX + 14, boxY + boxH / 2, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#F59E0B";
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#92400E";
    ctx.stroke();

    ctx.fillStyle = "#FFFDF9";
    ctx.font = "700 9px 'JetBrains Mono', monospace";
    ctx.fillText("₺", boxX + 14, boxY + boxH / 2 + 0.5);

    ctx.fillStyle = PALETTE.navy;
    ctx.font = "700 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText(moneyText, boxX + 27, boxY + boxH / 2 + 0.5);

    ctx.restore();
  }

  // =========================================================
  // 8. ANA OYUN DÖNGÜSÜ
  // =========================================================
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  updateHud(null);
  requestAnimationFrame(gameLoop);
})();
