# Doğrulama kaydı

- TypeScript `tsc --noEmit`: başarılı.
- Node test runner / tsx: **19 test başarılı**; hedef puan, kapasite matrisi, kaçırılan gün, ön koşul, düşük ve yüksek başarı, sıfır sorulu video, çift tamamlama, tekrar aralıkları, geçmiş deneme, kaynak seçimi, kalıcılık ve alan ayrımı.
- Next.js 16.5 üretim derlemesi: Webpack ile başarılı. Turbopack bu Windows ortamında localhost worker bağlantısında EACCES verdi; kalıcı build komutu desteklenen `next build --webpack` olarak ayarlandı.
- Teslimdeki `scripts/preview.mjs` ile üretim ana sayfası ve sayfanın kullandığı JavaScript dosyaları HTTP 200 yanıtıyla kontrol edildi.
- Tarayıcıda masaüstü günlük ekranı görsel olarak incelendi. Demo alanında görev açma, harici kaynak bağlantısı, 2 doğru / 3 yanlış / 12 dakika girişi ve tamamlandı durumu gözlendi. Sonuç günlük istatistiklere işlendi ve plan yeniden üretildi.
- Kelime kartında anlamı açma ve “Hatırladım” işlemi gözlendi: kalan tekrar sayısı 8 → 7 oldu; sonraki tekrar ertesi güne alındı.
- Kısa testte ilk soru açıldı, yanlış bir yanıt seçilip sonraki soruya geçildi. Testin sonuna kadar tarayıcı doğrulaması araç zaman aşımı nedeniyle tamamlanamadı.
- JSON kayıt / yükleme döngüsü otomatik testte doğrulandı. Tarayıcı yenilemesi, mobil görünüm ve karanlık mod için görsel uçtan uca doğrulama tamamlanmadı.
- Supabase bağlantısı kullanıcı tercihiyle kurulmadı. Canlı Auth, RPC ve RLS testleri çalıştırılmadı. İki hesaplı pgTAP izolasyon testi `supabase/tests/rls.sql` dosyasında hazırdır.

“Test dosyası var” ile “test yürütüldü” ayrımı korunmuştur. Yerel mod tam kullanıcı izolasyonlu bir sunucu hizmeti değildir; aynı tarayıcı profilini kullanan kişiler aynı yerel çalışma alanına erişebilir.

## Kaynak rehberi güncellemesi

25 otomatik test başarılı; yeni kaynak/kelime testleri eklendi. Tarayıcıdaki mevcut profil korunarak yenilendi; 26 kaynak ve 94 kart görüldü. Liste seçimiyle Akın Dil seçkisi açıldı ve kartın Türkçe anlamı, özgün cümle çevirisi, yakın anlamı ve kaynak bağlantısı kontrol edildi. Gerçek çalışma ilerlemesi test amacıyla değiştirilmedi.

## GitHub Pages hazırlığı

28 otomatik test ve TypeScript kontrolü başarılı. Depo alt yolu `/pusula-yds` ile üretim derlemesi başarılı; HTML içindeki 10 JavaScript/CSS bağlantısının doğru ön ekle üretildiği ve dosyalarının varlığı kontrol edildi. Yerel normal derleme de yeniden oluşturuldu. Yedek dosyası geçerlilik ve aktarım testleri eklendi. Kişisel profil varsayılanı boştur; statik yayında login düğmeleri gösterilmez. GitHub Actions henüz uzak hesapta çalıştırılmadı.

## Sıralı günlük video planı · 9 Aralık 2026

56 otomatik test, TypeScript kontrolü ve statik üretim derlemesi başarılı. Testler aynı konudaki sonraki videoya geçişi, modül sonu testinden sonraki konuya puansız geçişi, günlük süre sınırını, eski/farklı video görevinin reddini, çift tamamlamayı, bütün videoların bitmesini ve kelime hedefinin korunmasını kapsar. Ayrı localhost örnek alanında Ders 1 tamamlandıktan sonra Ders 2 açıldı; yenileme sonrası 1/41 izledim kaydı korundu. Yol haritasından günlük plana dönüş kontrol edildi. Gerçek kişisel çalışma verileri test için değiştirilmedi.
