# Kampüs Dengesi — Işık Üniversitesi 2D

Link: [GitHub Pages](https://ege123.github.io/oyun1/)

Hazırlayan: EGE SARIKAYA

## Fikir
Işık Üniversitesi kampüsünde bir öğrencinin günlük akademik, sosyal ve fiziksel dengesini konu alan üstten görünümlü (top-down, 2.5D) bir tarayıcı oyunudur. Merkez haritada dersliklere (`A Blok · YÖBİ2213 Lab`, `Büyük Amfi`) girip **Zeka** seviyesini yükseltir, `Kahve Dünyası` ve `Lavazza` masalarında oturup **Sosyallik** ile **Enerji** kazanırsınız. Sol yoldan gidildiğinde **Bado Yemekhanesi** (**Açlık** & **Enerji**), **Bordo Yurt**, **Nizamiye** ve yaya geçitlerinde yol veren araçların bulunduğu Batı Kampüs'e; Lavazza üstündeki sağ yoldan devam edildiğinde ise **Fizik** statını daha zor ve sabırlı antrenmanlarla yükselten **Gym Salonu**'na ulaşılır. Hem masaüstünde klavye/fare hem de mobilde dokunmatik kontrollerle oynanabilir.

## İmza etkileşimi
Kampüs içinde dersliklerde sıraya oturup odaklanma (ve tek tıkla Hafta 12 mini ders sorularını çözerek ek Zeka kazanma), Kahve Dünyası / Lavazza bölgelerindeki koltuklara oturunca kahve fincanlı dinlenme pozuna geçme ve kampüsteki 8 öğrencinin yanına yaklaşıp `E` tuşuyla sohbet başlatarak ders hakkında konuşma veya onları bir kafede birlikte oturmaya davet etme (davet edilen arkadaş kafeye yürüyüp oturduğunda bonus Sosyallik kazandırır).

## Görsel dil
- **Tarz ve neden bu tarz:** Işık Üniversitesi Şile Kampüsü atmosferini yansıtan sıcak, 3/4 tepeden bakış (Stardew Valley benzeri 2.5D derinlikli) piksel/vektör esintili kampüs çizimi. Binalar çatı ve ön cephe derinliğine, yürüme yolları taş döşeme dokusuna, kadın ve erkek öğrenciler ise ayırt edilebilir saç modelleri ve gerçekçi günlük kıyafetlere sahiptir.
- **Renkler:**
  - `#0F2744` — Işık Laciverti (ana metinler, başlıklar, akademik çerçeveler)
  - `#2563EB` — Kampüs Mavisi (etkileşim düğmeleri ve Zeka göstergesi)
  - `#F6F1E7` — Taş Krem (sayfa zemini ve yürüyüş yolları)
  - `#2E7D5B` — Çam Yeşili (kampüs çim alanı ve Enerji göstergesi)
  - `#D97706` — Kahve Kehribar (Kahve Dünyası ve Sosyallik vurgusu)
  - `#B91C1C` — Lavazza Kırmızısı (Lavazza bölgesi vurgusu)
- **Yazı tipleri:** `Space Grotesk` (başlıklar), `Plus Jakarta Sans` (gövde metinleri), `JetBrains Mono` (istatistik sayaçları ve saat). Üçü de Google Fonts üzerinden Türkçe karakter desteğiyle yüklenir.
- **Görsellerimi nasıl ürettim:** `resimler/kampus-kapak.svg` ve `resimler/ogrenci-kart.svg` görselleri, markasız ve stok fotoğrafsız olacak şekilde projenin renk paletine uygun özel vektör (SVG) illüstrasyon olarak oluşturuldu; 2D kampüs haritası ve karakterler ise `game.js` içinde HTML5 Canvas ile çizildi. [İsterseniz eklediğiniz kendi görsellerinizi ve promptlarınızı BURAYI SİZ YAZIN]

## Teknolojiler ve kütüphaneler
- **HTML5 Canvas (`game.js`):** 2D kampüs haritasını, derslikleri, Kahve Dünyası ve Lavazza oturma alanlarını, çarpışma algılamasını ve karakter animasyonlarını çizer.
- **GSAP (`gsap@3.12.5`):** Giriş sonrası arayüz kartlarının açılışını ve görev tamamlandığında oluşan vurgu animasyonlarını yönetir (`prefers-reduced-motion` aktifse animasyon çalıştırmaz).
- **Howler.js (`howler@2.2.4`):** Kullanıcı üst menüdeki ses düğmesine bastığında JavaScript ile üretilen (harici ses dosyasına ihtiyaç duymayan) oturma, puan artışı ve görev tamamlama seslerini çalar.

## Yapay zekâ ile nasıl çalıştım
- Kullandığım araçlar: [BURAYI SİZ YAZIN]
- En çok işe yarayan üç prompt: [BURAYI SİZ YAZIN]
- Ajanın yanlış yaptığı ve benim düzelttiğim bir şey: [BURAYI SİZ YAZIN]
- İlk hâlden son hâle yaptığım en önemli tasarım değişikliği ve nedeni: [BURAYI SİZ YAZIN]
- Yapay zekânın önerdiği ama kabul etmediğim bir şey ve nedeni: [BURAYI SİZ YAZIN]

## Zorluklar ve öğrendiklerim
[BURAYI SİZ YAZIN]

## Kaynaklar ve lisanslar
- Yazı tipleri: `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` — Google Fonts (SIL Open Font License 1.1).
- Kütüphaneler: `GSAP` (Standard No Charge License, jsDelivr CDN), `Howler.js` (MIT License, jsDelivr CDN).
- Görseller ve ikonlar: `resimler/kampus-kapak.svg`, `resimler/ogrenci-kart.svg` ve `index.html` içindeki SVG ikonlar proje için sıfırdan oluşturulmuştur.
