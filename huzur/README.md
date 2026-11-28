# Huzur — Meditasyon ve Ruhani Dinlenme Uygulaması

iOS ve Android için tek kod tabanıyla yazılmış (Expo / React Native) bir meditasyon uygulaması. Uygulama içi satın alma (premium abonelik) içerir.

| Ana sayfa | Meditasyon | Uyku sesleri | Premium (Paywall) |
|---|---|---|---|
| ![](docs/screenshots/04-home.jpg) | ![](docs/screenshots/06-meditation-playing.jpg) | ![](docs/screenshots/08-sleep.jpg) | ![](docs/screenshots/03-paywall.jpg) |

## Özellikler

- **Karşılama (onboarding):** isim ve hedef seçimi; ardından bir kez premium teklifi gösterilir (kapatılabilir).
- **Bugün:** günün sözü, hedeflerine göre "günün meditasyonu", haftalık seri takibi, hızlı başlangıç.
- **10 rehberli meditasyon** (Nefese Dönüş, Beden Taraması, Şükran, Sevgi ve Şefkat, İç Işık, Bağışlama…) — ekranda zamanlanmış rehber cümleler, arka planda ambiyans sesi, başta ve sonda çan.
- **4 nefes egzersizi** (Sakinleştirici, Kutu, 4-7-8, Kalp Uyumu) — büyüyüp küçülen animasyonlu küre + titreşim.
- **6 doğa sesi** (yağmur, okyanus, orman, yaz gecesi, şömine, Tibet çanağı) — uyku zamanlayıcısı ve ses seviyesi. Ekran kilitliyken de çalar.
- **Sessiz Zaman:** rehbersiz meditasyon zamanlayıcısı.
- **Profil:** seri, toplam dakika, seans sayısı; satın alımları geri yükleme; abonelik yönetimi.
- **Favoriler**, kategoriler, karanlık ve sakin bir tasarım.

**Ücretsiz:** 3 meditasyon, 2 nefes egzersizi, 2 ses. **Premium:** hepsi.

Tüm sesler `scripts/generate_sounds.py` ile sıfırdan üretildi; telif sorunu yoktur.

## Hızlıca denemek (5 dakika)

Bilgisayarında [Node.js](https://nodejs.org) (LTS) kurulu olmalı.

```bash
cd huzur
```

```bash
npm install
```

```bash
npx expo start
```

- Tarayıcıda görmek için terminalde **w** tuşuna bas.
- Telefonda görmek için: terminaldeki QR kodu okut (iPhone'da kamera, Android'de **Expo Go** uygulaması).

> Bu modda uygulama **demo satın alma** modundadır: "Satın al"a basınca gerçek ödeme alınmaz, premium açılır. Profil ekranındaki "Demo satın almayı sıfırla" ile geri alabilirsin.

## Gerçek uygulama içi satın almayı açmak

Gerçek ödeme için **RevenueCat** kullanılıyor (ücretsiz başlar; App Store ve Google Play satın alımlarını tek yerden yönetir, makbuz doğrulamayı ve abonelik yenilemelerini senin yerine yapar).

### 1. Mağaza hesapları
- **Apple Developer Program** (yıllık 99 $) → [developer.apple.com](https://developer.apple.com/programs/)
- **Google Play Console** (tek seferlik 25 $) → [play.google.com/console](https://play.google.com/console)
- App Store Connect'te **Paid Apps Agreement** (ücretli uygulama sözleşmesi) ve banka/vergi bilgilerini doldur; yoksa satın alma çalışmaz.

### 2. Paket kimliğini değiştir
`app.json` içinde `com.example.huzur` yazan iki yeri kendi kimliğinle değiştir (ör. `com.adin.huzur`).

### 3. Ürünleri oluştur
App Store Connect ve Google Play Console'da aynı üç ürünü oluştur:

| Ürün kimliği | Tür | Önerilen fiyat |
|---|---|---|
| `huzur_premium_monthly` | Otomatik yenilenen abonelik (1 ay) | ₺119,99 |
| `huzur_premium_annual` | Otomatik yenilenen abonelik (1 yıl), **7 gün ücretsiz deneme** | ₺599,99 |
| `huzur_premium_lifetime` | Tek seferlik (non-consumable) | ₺1.499,99 |

### 4. RevenueCat'i ayarla
1. [app.revenuecat.com](https://app.revenuecat.com) → yeni proje → iOS ve Android uygulamalarını ekle.
2. **Products:** yukarıdaki üç ürünü içe aktar.
3. **Entitlements:** `premium` adında bir yetki oluştur ve üç ürünü buna bağla. (Kod bu ismi bekliyor: `src/lib/purchases/types.ts`.)
4. **Offerings:** "default" teklifini *current* yap; içine **Monthly**, **Annual** ve **Lifetime** paket tiplerini ekleyip ürünleri eşle.
5. **API keys:** iOS ve Android için *Public SDK key*'leri kopyala.

### 5. Anahtarları ekle
```bash
cp .env.example .env
```
`.env` dosyasını açıp anahtarları yapıştır. Anahtar varsa uygulama otomatik olarak gerçek mağaza moduna geçer; demo bölümü kaybolur.

### 6. Telefonda test et
Gerçek satın alma Expo Go'da çalışmaz; bir *development build* gerekir (Mac veya Xcode gerekmez, bulutta derlenir):

```bash
npx eas-cli@latest login
```

```bash
npx eas-cli@latest build --profile development --platform ios
```

Test için iPhone'da **Sandbox** hesabı (App Store Connect → Users and Access → Sandbox) ya da Android'de **lisans test kullanıcısı** kullan; para çekilmez.

### 7. Mağazaya gönder
```bash
npx eas-cli@latest build --profile production --platform all
```

```bash
npx eas-cli@latest submit --platform ios
```

## Yayından önce yapılacaklar
- [ ] `src/app/paywall.tsx` ve `src/app/(tabs)/profile.tsx` içindeki `PRIVACY_URL`'i kendi gizlilik politikanla değiştir (repo kökündeki `index.html` örnek alınabilir).
- [ ] Uygulama ikonu ve açılış ekranı: `assets/` altındaki görselleri değiştir.
- [ ] App Store'da abonelik ekran görüntüsü ve inceleme notu ekle.
- [ ] İstersen bildirim hatırlatıcıları (expo-notifications) ve sesli rehberlik (kayıtlı ses dosyaları) eklenebilir.

## Proje yapısı

```
src/
  app/                 Ekranlar (Expo Router: her dosya bir ekran)
    (tabs)/            Alt sekmeler: Bugün, Meditasyon, Uyku, Profil
    meditation/[id]    Rehberli meditasyon oynatıcı
    breathe/[id]       Nefes egzersizi
    sound/[id]         Doğa sesi + uyku zamanlayıcısı
    timer.tsx          Sessiz meditasyon zamanlayıcısı
    paywall.tsx        Premium satın alma ekranı
    onboarding.tsx     İlk açılış
  data/content.ts      Tüm meditasyon metinleri, nefes kalıpları, sesler (içerik eklemek için burayı düzenle)
  lib/purchases/       Satın alma katmanı (RevenueCat + demo mod)
  lib/streak.ts        Seri ve istatistik hesapları
  state/AppState.tsx   Profil, ilerleme ve premium durumu
assets/sounds/         Üretilmiş ses döngüleri
scripts/               Ses üretim betiği
tests/                 Birim testleri
```

## Komutlar

```bash
npm run typecheck
```

```bash
npm test
```

> Bu uygulama tıbbi veya psikolojik tedavi yerine geçmez.
