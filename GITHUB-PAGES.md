# GitHub Pages yayını

Kod deposu için seçilen ad: `pusula-yds`. Kullanıcının tercihi herkese açık GitHub deposu ve GitHub Pages'tir. Kişisel profil, puan, çalışma geçmişi ve indirilen yedek dosyaları depoya eklenmez. Kodun herkese açık olması tarayıcıdaki verileri kendiliğinden yayınlamaz.

Login gerekmeyen bu yayında her ziyaretçi kendi tarayıcısındaki profilini kullanır. Yeni bir ziyaretçiye örnek dışındaki kişisel puan veya isim gösterilmez. Başlangıç puanı kodun varsayılanında boştur. Profil ve JSON yedeği yalnızca kullanıcının cihazındadır; cihazlar arası aktarım kullanıcı tarafından yapılır.

## Otomatik yayın

`.github/workflows/pages.yml` main dalına gönderilen değişikliklerde kilit dosyasından kurar, testleri ve TypeScript kontrolünü çalıştırır, statik Next.js çıktısını oluşturur ve GitHub Pages'e yükler. Pull request'lerde yalnızca doğrulama yapılır. Depoda Settings → Pages → Source alanı **GitHub Actions** olmalıdır. İlk yayın için bu ayarın açılması gerekir.

Next.js `basePath`, Pages'in bildirdiği depo yolunu build anında kullanır. Yerel build'de boş kalır. Bu sayede proje adresi `https://HESAP.github.io/pusula-yds/` altında JavaScript ve CSS dosyaları doğru yüklenir. Bu örnek adres henüz doğrulanmış bir yayın adresi değildir; gerçek adres hesabınız ve başarılı yayın sonucuyla belirlenir.

## Eski ilerlemeni taşıma

1. Eski yerel uygulamayı aç: `BASLAT.cmd`.
2. Profil ve ayarlar → **Verilerimi indir** ile JSON yedeğini al.
3. Yeni GitHub Pages adresini aç. Başlangıç ekranındaki **Önceki cihazından veya adresinden devam et** bölümünde yedeği seç.
4. Görünen profil / görev sayılarını kontrol edip **Onayla ve yedekten devam et** düğmesine bas.

Yeni adresin tarayıcı depolaması localhost'tan ayrıdır. Supabase bağlanmadıkça veriler yine kullandığın tarayıcıda kalır; bilgisayar ve telefon arasında otomatik eşitleme yoktur. Hosting yalnızca bilgisayarını sunucu olarak açık tutma ihtiyacını kaldırır. JSON yedeğini GitHub deposuna yükleme.

## Kapsam

Bu sürüm statik olarak yayınlanır ve bir sunucu sırrına ihtiyaç duymaz. `.env*`, node_modules, build çıktısı, yedek klasörü ve Sites kimliği Git tarafından dışlanır. `.env.example` boş bir şablon olarak tutulur. İleride Supabase açılırsa yalnızca herkese açık proje URL/anon anahtarını build ortamına ekle; service_role anahtarı kullanma.

## Yerel doğrulama

```sh
pnpm test
pnpm typecheck
NEXT_PUBLIC_BASE_PATH=/pusula-yds pnpm build
```

Windows PowerShell'de son komut için önce `$env:NEXT_PUBLIC_BASE_PATH='/pusula-yds'` ayarla; yerel normal build'e dönmeden önce bu değişkeni kaldır.
