# Kıraf — Blok Dünyası

Kıraf, blokları keşfedip kırabildiğin ve kendi yapını kurabildiğin küçük bir 3D oyun denemesidir. Proje telefona kurulabilir bir Android uygulaması olarak paketlenebilir. Bu ilk sürümde çok oyunculu mod veya Minecraft'ın tüm özellikleri yoktur.

## Oyunu dene

Bilgisayarda Node.js 22 veya daha yenisini kurup proje klasöründe:

```sh
npm install
npm run dev
```

Tarayıcının gösterdiği yerel adresi aç. Üretim dosyalarını kontrol etmek için `npm run build` çalıştır.

## Android uygulaması oluştur

Android Studio'yu ve Android SDK'yı ücretsiz olarak kur. Android Studio'dan bir emülatör açabilir veya Android telefonunu USB ile bağlayabilirsin. Ardından:

```sh
npm install
npx cap sync android
npx cap open android
```

Android Studio'da **Build → Build Bundle(s) / APK(s) → Build APK(s)** seç. Deneme APK'sı `android/app/build/outputs/apk/debug/app-debug.apk` konumuna çıkar. Bu ücretsiz deneme APK'sıdır; Google Play'e yüklemeye hazır, imzalanmış mağaza sürümü değildir.

GitHub Actions her `main` güncellemesinde bir deneme APK'sı oluşturur. Depodaki **Actions** sekmesinden `kiraf-android-debug` çıktısı indirilebilir.

## Ücretsiz yayımlama

Google Play geliştirici hesabı ücretlidir. Ücretsiz bir başlangıç yolu, Android APK'sını itch.io gibi bağımsız oyun sayfasında ücretsiz indirme olarak paylaşmaktır. Burada otomatik olarak Google Play'de görünmez; oyuncu APK'yı indirip Android ayarlarından bu kaynağa izin vererek kurar. Sürüm güncellemeleri ve imzalama anahtarını güvenle saklama gerekir.

Geliştirici 10 yaşındaysa hesap açma, şartları kabul etme ve yayınlama işlemlerini ebeveyn veya yasal vasi yapmalıdır. Kişisel bilgileri veya imzalama anahtarlarını herkese açık depoya koymayın.

## Kontroller

- Bilgisayar: `W A S D` hareket, fareyle bak, sol tıkla blok kır, sağ tıkla blok koy, `1–6` ile blok seç, `Boşluk` ile zıpla.
- Telefon: ekrandaki yön tuşlarıyla yürü, oyun alanında sürükleyerek bak, `KIR`, `KOY` ve `ZIPLA` düğmelerini kullan.
- Kayıt bu cihazda otomatik tutulur. 💾 düğmesiyle elle de kaydedebilirsin.

## Teknoloji

Oyun [Three.js](https://threejs.org/) ve [Capacitor](https://capacitorjs.com/) kullanır. İkisi de ücretsiz ve açık kaynaklıdır. Dünya ve oyun durumu cihazda kalır; hesap veya oyun sunucusu gerekmez.
