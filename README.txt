ÇENGEL+ v6.2 — iPhone Safari / GitHub Pages

DOSYALAR
- index.html: oyun
- manifest.webmanifest: ana ekran/PWA tanımı
- sw.js: çevrimdışı önbellek
- apple-touch-icon.png / icon-*.png: uygulama simgeleri

GITHUB PAGES KURULUMU
1. Bu klasörün İÇİNDEKİ dosyaların tamamını repository ana dizinine yükleyin.
2. Settings > Pages > Deploy from a branch seçin.
3. Branch: main, Folder: /(root), Save.
4. https://bariskaratekin99-del.github.io/kelimece--engel/ adresini açın.
5. iPhone Safari > Paylaş > Ana Ekrana Ekle.

NOTLAR
- PWA/Service Worker yalnızca HTTPS üzerinden (GitHub Pages gibi) etkinleşir.
- Titreşim API'si iOS Safari'de desteklenmeyebilir.
- Bu paket yerel ilerleme kaydı kullanır; düello aynı cihazda sırayla oynanır.
- Yayın öncesi gerçek iPhone cihaz testi önerilir.
