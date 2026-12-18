# AGENTS.md — Proje Kuralları

## Proje
Işık Üniversitesi kampüsünde geçen, öğrencinin derslere girerek Zeka seviyesini ve Kahve Dünyası ile Lavazza bölgelerinde oturarak Sosyallik seviyesini yükselttiği 2D bir tarayıcı oyunudur. GitHub Pages üzerinde sunucu gerektirmeden saf HTML, CSS ve JavaScript ile çalışır.

## Tarz
- Temiz, ferah ve sıcak kampüs atmosferi; yüksek kontrastlı okunabilir arayüz.
- Kartlar, stat çubukları ve oyun tuvali tek bir renk ve çizgi dilini paylaşır.
- Sade HUD düzeni: sol/üstte oyun alanı, yanında veya altında anlaşılır Zeka, Sosyallik, Enerji göstergeleri ve görev listesi.

## Renkler
- `#0F2744` — Işık Laciverti (ana metinler, başlıklar, akademik bina çatıları)
- `#2563EB` — Kampüs Mavisi (etkileşim düğmeleri, Zeka vurgusu)
- `#F6F1E7` — Taş Krem (sayfa zemini ve yürüyüş yolları)
- `#2E7D5B` — Çam Yeşili (kampüs çimleri ve başarı göstergeleri)
- `#D97706` — Kahve Kehribar (Kahve Dünyası / Lavazza bölgesi ve Sosyallik vurgusu)

## Yazı Tipleri
- Başlıklar: `Space Grotesk` (Google Fonts, Türkçe karakter destekli)
- Gövde metni: `Plus Jakarta Sans` (Google Fonts, Türkçe karakter destekli)
- Sayısal veriler ve stat değerleri: `JetBrains Mono` (Google Fonts, Türkçe karakter destekli)

## Teknolojiler
- **HTML5 Canvas (2D):** Kampüs haritası, öğrenci karakteri, derslikler, Kahve Dünyası ve Lavazza oturma alanları ile çarpışma/bölge algılamasını çizer.
- **GSAP:** Arayüz panellerinin girişini, stat kartı vurgularını ve görev tamamlama bildirimlerini akıcı biçimde canlandırır.
- **Howler.js:** Kullanıcı ses düğmesine bastığında kampüs etkileşim seslerini (adım, ders zili, kahve yudumu, seviye artışı) çalar ve ses düzeyini yönetir.

## Yasaklar
- Emoji karakteri (`🎓`, `☕` vb.) kullanılmaz; tüm ikonlar özel SVG veya Canvas çizimidir.
- İnternetten indirilmiş hazır stok fotoğraf, gerçek insan yüzü veya üçüncü parti marka logosu kullanılmaz.
- Görsel dosya olarak yalnızca `resimler/` klasöründeki özel üretilmiş dosyalar ve göreli yollar (`resimler/...`) kullanılır.
- Dosya ve klasör adlarında boşluk, büyük harf karmaşası veya Türkçe karakter (`ç, ğ, ı, ö, ş, ü`) kullanılmaz.

## Her Değişiklikte
- İstenmeyen hiçbir dosyayı veya çalışan bölümü bozma.
- Masaüstü (klavye + fare) ve mobil (dokunmatik yön tuşları / dokunarak yürüme) görünümlerinin düzgün çalıştığından emin ol.
- `prefers-reduced-motion: reduce` tercihini seçen kullanıcılarda GSAP ve arayüz animasyonlarını devre dışı bırak.
