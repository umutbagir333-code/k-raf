# Kıraf: Blok Dünyası

Kıraf, özgün görsellerle hazırlanmış, Türkçe arayüzlü ve çevrimdışı oynanabilen bir blok kurma oyunudur. Masaüstünde klavye/fare, telefonda dokunmatik kontroller kullanılır. Oyun dünyası cihazda saklanır; hesap, reklam, sohbet ve analiz sistemi içermez.

## Geliştirme

- Node.js 22 veya üzeri gerekir.
- `npm install` bağımlılıkları kurar.
- `npm run dev` yerel geliştirme sunucusunu başlatır.
- `npm run build` Android uygulamasının kullanacağı `dist/` dosyalarını üretir.
- `npm run android:sync` web uygulamasını Android projesine aktarır.

Android projesi Capacitor ile paketlenir. Android Studio'da açılan proje üzerinden imzalı bir Android App Bundle (AAB) üretilebilir. Yayınlama anahtarı uygulama sahibinin kontrolünde tutulmalıdır; bu depoya veya uygulama paketine eklenmemelidir.

GitHub Actions, `main` veya `play-store-ready` dalına gönderimden sonra tarayıcı oyunu ZIP'i ve Android deneme APK'sı oluşturur. ZIP itch.io'nun HTML5 oyun biçimi içindir; APK test amaçlı Android hata ayıklama imzası kullanır, mağaza yayını için gereken özel yayın imzası değildir. Derlemeler Actions çalışma sonuçlarında 14 gün tutulur.

## Gizlilik

Uygulama verileri cihazda yerel olarak saklanır; oyun verisi sunucuya gönderilmez. [Gizlilik politikası](public/privacy-policy.html).

## Mağaza öncesi yayın bilgileri

Uygulama kimliği `com.umutbagir333.kiraf` olarak belirlenmiştir. Google Play'de herkese açık yayın için mağaza sahibi ayrıca uygulama imzalama ve yayın bilgilerini, içerik derecelendirmesini, hedef kitle beyanını, ekran görüntülerini ve gizlilik politikası URL'sini tamamlamalıdır. Uygulama kimliği ilk yayın sonrasında değiştirilemez.

## Alternatif dağıtım

- **Ücretsiz web oyunu:** GitHub Pages iş akışı, web oyununu halka açık bir bağlantı olarak yayınlamayı dener. GitHub deposunda Pages yayını etkin değilse bu adım depo yöneticisi onayı gerektirir.
- **itch.io web oyunu:** Actions tarafından oluşturulan `kiraf-itch-html5.zip`, tarayıcıda çalışan sürümdür; mağazaya özgü Android imzası gerekmez.
- **Android APK:** Actions ayrıca deneme amaçlı bir APK üretir. Bu APK hata ayıklama anahtarıyla imzalanır; herkese açık mağaza yayını için kullanılacak özel imza anahtarı değildir.
- **Başka Android mağazaları:** Samsung Galaxy Store gibi mağazalar ayrı yayıncı hesabı, mağaza incelemesi ve yayın için özel imza gerektirir. Aynı Android projesi temel alınabilir; ancak burada herhangi bir mağazaya yükleme yapılmadı.

Yayıncı hesabı ve özel uygulama imza anahtarı uygulama sahibinin kontrolünde kalmalıdır. On yaşındaki geliştirici için hesap ve yayın sürecini bir veli veya yasal vasi yönetmelidir.
