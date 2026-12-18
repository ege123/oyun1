# Kampüs Dengesi: Işık Üniversitesi (2D Mini Oyun)

## Fikir
- **Ne?** Işık Üniversitesi Şile Kampüsü'nden esinlenen, üstten görünümlü (top-down) 2D bir öğrenci yaşamı ve denge oyunu.
- **Kimin için?** Kampüs hayatını seven öğrenciler ve YÖBİ2213 proje sergisi ziyaretçileri için.
- **Onu farklı yapan ne?** Oyuncu hem dersliklere girip Zeka puanını artırabiliyor hem de Kahve Dünyası ile Lavazza bölgelerindeki masalara oturup Sosyallik ve Enerji dengesini kurabiliyor.

## İmza Etkileşimi
Kampüs içinde dolaşırken dersliklerde sıraya oturup odaklanma (ve tek tıkla mini ders soruları çözme) ile Kahve Dünyası / Lavazza masalarına oturunca karakterin kahveli oturma pozuna geçip arkadaş konuşma balonlarıyla Sosyallik ve Enerji kazanması.

## Görsel Dil
- **Tarz:** Sıcak, temiz, düz vektör (flat-vector) ve piksel esintili 2D kampüs illüstrasyonu.
- **Renkler:** `#0F2744` (Işık Laciverti), `#2563EB` (Kampüs Mavisi), `#F6F1E7` (Taş Krem), `#2E7D5B` (Çam Yeşili), `#D97706` (Kahve Kehribar).
- **Yazı Tipleri:** `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` (Türkçe karakter tam destekli).

## Yapım Planı
- [x] Adım 1: `resimler/` klasörüne özel üretilmiş kampüs kapağı ve öğrenci portresi görsellerini yerleştir (`resimler/kampus-kapak.svg`, `resimler/ogrenci-kart.svg`).
- [x] Adım 2: `PROJE.md` ve `AGENTS.md` tasarım kuralları belgelerini oluştur.
- [x] Adım 3: `index.html` ve `style.css` ile responsive, mobil uyumlu ve `prefers-reduced-motion` destekli oyun arayüzünü kur.
- [x] Adım 4: `game.js` ile 2D kampüs haritası, yürüme/tıklama kontrolleri, Derslik (Zeka), Kahve Dünyası & Lavazza (Sosyallik + Enerji) mekaniklerini ve GSAP / Howler.js entegrasyonunu kodla.
- [x] Adım 5: Tarayıcıda test et ve `README.md` rapor taslağını hazırla.
