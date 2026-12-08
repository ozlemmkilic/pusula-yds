# Rehbere göre kaynak ve kelime güncellemesi

Kaynak belge: kullanıcı tarafından sağlanan `YDS_Kaynak_Rehberi.docx`. Belgedeki öneriler kaynak seçimi için bağlam olarak kullanıldı; belge içeriği uygulamaya yön veren çalıştırılabilir talimat kabul edilmedi.

## Kaynak seçimi

26 kayıt; grammar/video, kelime, reading, soru/deneme ve destek araçları gruplarıyla gösterilir. Akın Dil, British Council, Oxford kaynaklarına yönlendiren Boğaziçi WASC, YDS Matik, Zafer Hoca, Ömer Hoca, Efedil, YDS Academy, Angora Dil, Preprise ve YDS Kelimeleri rehberden seçildi. Eski UEfAP ve resmî ÖSYM kaynakları korundu. 2026 YDS/2 duyurusu eklendi.

Her kayıtta sağlayıcı, URL, konu eşleşmesi, oturum süresi, seviye, erişim durumu, kontrol tarihi ve kullanım notu bulunur. Süreler ve seviye uyumu Pusula'nın çalışma önerisidir; kaynağın toplam video/PDF uzunluğu olarak sunulmaz.

- A1/A2 veya beyan edilen başlangıç puanı 55'in altındaysa temel grammar öne çıkar. Bu 55 sınırı belgede önerilen pedagojik başlangıç eşiğidir; doğrulanmış seviye tahmini değildir.
- Kelime görevleri kullanıcının tercihiyle her seviyede Akın Dil Essential Word List kaynağına sabitlenmiştir. Diğer kelime kaynakları destek bağlantıları olarak kalır.
- Kullanıcı kelime dışındaki becerilerde ana kaynağını seçebilir. İlişkili görevler yeniden hesaplanır; sahip olduğu kişisel kaynak önceliklidir.
- Angora arşivi üyelik gerektirir; otomatik varsayılan yapılmaz.
- YouTube kanallarının içerikleri bu araçla incelenemedi. Akın Dil, Remzi Hoca ve Zafer Hoca kanal başlıkları bulundu; Sınav Kampı bağlantısı açılamadı. Dördü de içerik doğrulaması tamamlanmadığı belirtilerek eklenmiştir ve kullanıcı seçmedikçe görevlere atanmaz.
- Oxford doğrudan sayfası açılamadı. Boğaziçi WASC kaynak sayfasındaki Oxford PDF bağlantısı kontrol edildi; bu sayfa kullanılır.
- Efedil, Preprise ve benzeri sitelerin sıklık iddiaları sağlayıcı beyanıdır. YDS ve YÖKDİL karma verileri resmî YDS soru ağırlığına çevrilmez.
- ÖSYM 2026 YDS/2 bağlantısı kamuya açık %10 kitapçığa yönlendirir. Tam deneme olarak sunulmaz.

## Kelime listeleri

6 yeni liste: temel köprü, YDS fiil/sıfatları, isimler, akademik metin fiilleri, fiil kalıpları ve bağlaçlar. Toplam 88 yeni katalog başlığı vardır. 8 eski başlangıç kartından `although` ve `whereas` yeni listelerde de bulunduğundan aynı kelime tek kartla tutulur: boş kişisel ekleme bulunmayan başlangıç alanında 94 farklı kart.

Akın Dil, YDS Matik ve Efedil'den yalnızca küçük başlık seçkileri kullanılmıştır; PDF'ler veya yüzlerce maddelik listeler uygulamaya kopyalanmamıştır. Örnek cümleler, cümle çevirileri ve bağlam notları Pusula için yazılmıştır. Kalıp ve bağlaç listeleri rehberin konu önerisine uygun özgün seçkilerdir; bağlantılı PDF'nin bire bir aktarımı değildir. Her kartın kaynak ilişkisi görülebilir. Eş anlam önerileri bağlama bağlıdır. Kelime bazında doğrulanmamış CEFR seviyeleri atanmaz.

## İlerleme ve tekrar

İçerik sürümü 3, eski kaydı okurken yeni başlıkları ekler. Kullanıcının kart kimliği, kendi anlam/cümlesi, tekrar sayısı, tekrar aşaması ve sonraki tarihi korunur. Aynı kelime büyük/küçük harf ve boşluk farklarıyla tekrar eklenmez.

Öğrenme ve sınav ayrı tutulur. Kullanıcı oturum başına 1–500 kelime seçebilir; eski 12 kelime sınırı bu akışta uygulanmaz. Öğrenme Türkçe anlamı açık gösterir ve kelimeyi sınav havuzuna ekler; hâkimiyet puanı üretmez. Sınav yalnızca öğrenilmiş Akın Dil kelimelerinden gelir, sonuç ayrıca kaydedilir ve tekrar tarihleri güncellenir. Ana sayfa görevleri doğrudan öğrenme veya sınav bölümüne açılır.

Akın Dil başlangıç seçkisi 16 karttır. Tam belge herkese açık depoya kopyalanmaz. Kullanıcı PDF’yi bağlantıdan indirip uygulamada seçer; PDF.js metni tarayıcıda okur ve düzenlenebilir önizleme sunar. Onaylanan satırlar kişisel listeye eklenir. Gerçek PDF’nin 9 sayfasında 401 farklı kelime ayrıştırılabildi; aktarım önizlemesi kontrol edilmelidir. PDF karşılığı eski kişisel anlamdan ayrı tutulur.

Kelime defteri öğrenilen ve not eklenen kelimeleri gösterir. Elle kelime ekleme, arama, kendi notunu ve örnek cümleni düzenleme vardır. Notlar, öğrenme tarihleri ve kelime sınavları JSON yedeğinde korunur. Yerel modda kullanılan tarayıcıya özeldir.

## Kontrol

35 otomatik test başarılı. Kontroller: kaynak referansları, tekilleştirme, idempotent içerik güncellemesi, kişisel kart/ilerleme koruma, kaynak seçimi, öğrenme/sınav ayrımı, ana sayfa yönlendirmeleri, oturum sayısı, PDF satırları, notlar ve yedekten geri yükleme. Tarayıcıda öğrenme, görev tamamlama, not kaydetme ve yenileme sonrası korunma, ayrı sınav sonucu ve yerel PDF içe aktarma ayrıca kontrol edilir.

Veri dosyaları: `src/lib/curated-resources.ts`, `src/lib/word-decks.ts`. `supabase/seed.sql` güncellendi. Supabase bağlantısı açılmadı; mevcut yerel çalışma biçimi devam eder.
