# Pusula — Adaptif YDS çalışma koçu

Türkçe Next.js / TypeScript uygulaması. Günlük plan ana ekrandır. Planlama ve tekrar motoru ücretli API veya LLM kullanmaz.

## Hazır yerel sürümü açma

Bu teslimde `out/` üretim çıktısı da hazırdır. Windows'ta `BASLAT.cmd` dosyasını çift tıklayın. Tarayıcıda `http://localhost:3000` açılır. Sunucunun çalışması için açılan terminali açık bırakın; Ctrl+C ile durdurabilirsiniz. Node.js sisteminizde yoksa başlatıcı bu bilgisayardaki Codex Node.js konumunu kullanır. Başka bilgisayara taşırken Node.js 22+ kurun. İlk açılışta kendi profilinizi oluşturun veya açıkça işaretlenmiş örnek alanı keşfedin. Yeni bağımlılık indirmeden bu hazır sürüm çalıştırılabilir.

Uygulama yerelde veya GitHub Pages üzerinde statik olarak çalışır. GitHub Pages kurulumu `GITHUB-PAGES.md` dosyasında açıklanır. Bağlantılı kaynaklar açılırken internet gerekir. Ana çalışma verileri kullandığın tarayıcıda kalır; kod deposunda kişisel profil bulunmaz.

## Mimari ve geliştirme sırası

1. Müfredat, kaynak kökeni ve ön koşullar: `src/lib/catalog.ts`.
2. Saf ve deterministik planlama / değerlendirme servisleri: `src/lib/services.ts`.
3. Başlangıç profili → günlük görev → harici kaynak → sonuç girişi → hâkimiyet → yeniden planlama.
4. Aynı veriyle takvim, kısa test, kelime, yanlış defteri, haftalık rapor ve grafikler.
5. Supabase Auth, atomik sürüm kontrollü kayıt ve RLS; testler ve statik üretim çıktısı.

Arayüz Next.js App Router, Tailwind CSS, shadcn/ui yaklaşımındaki yerel Button/CVA bileşeni, Lucide ve Recharts kullanır. Sunucuya bağlı Next.js özelliği gerekmediğinden `output: export` ile Sites ve Vercel'e uygundur. Bağlantı kurulduğunda bulut kalıcılığı Supabase PostgreSQL'dedir; sunucu sırrı istemciye gönderilmez. `NEXT_PUBLIC_SUPABASE_ANON_KEY` RLS ile kullanılan herkese açık proje anahtarıdır. Service role anahtarı kullanmayın.

## Yerelde başlatma

Node.js 22+ ve pnpm 11.25+ gerekir.

```sh
pnpm install
pnpm dev
```

Tarayıcıda http://127.0.0.1:3000 adresini açın. Supabase değişkenleri yoksa yerel modda profilinizi oluşturabilirsiniz. Bu mod gerçek hesap kaydı veya cihazlar arası senkronizasyon yapmaz. Parola toplamaz. Profil ve ilerleme tarayıcı localStorage alanında tutulur; tarayıcı verilerini temizlemek bunları siler. Profil sayfasından JSON yedeği indirilebilir.

“Örnek çalışma alanını keşfet” ayrı `demo` alanını açar; sonuçlar ve başlangıç ölçümleri açıkça örnektir. Gerçek yerel alan ve her Supabase kullanıcısı ayrı tutulur. Demo hiçbir zaman buluta yazılmaz. Kelime başlangıç seti ve özgün alıştırmalar eğitim içeriğidir; bunlar geçmiş çalışma kaydı olarak sayılmaz.

## Supabase kurulumu

1. Bir Supabase projesi oluşturun. `.env.example` dosyasını `.env.local` olarak kopyalayın ve proje URL'si ile anon/publishable anahtarı girin.
2. Supabase CLI ile projenizi bağlayıp `supabase db push` çalıştırın veya `supabase/migrations/202612050001_coach.sql` dosyasını SQL Editor'da çalıştırın.
3. `supabase/seed.sql` dosyasını SQL Editor'da çalıştırın. Demo kişisel sonuçları içermez. Kaynak değişince `pnpm exec tsx scripts/seed.ts` ile yeniden üretin.
4. Authentication → URL Configuration altında Site URL ve izinli redirect URL'lerini yerel adresiniz ve üretim alan adınızla ayarlayın. E-posta doğrulamasını açık tutun; üretim için SMTP yapılandırın.
5. Uygulamayı yeniden derleyin. “Hesabım” üzerinden kayıt olun, e-postanızı doğrulayın, giriş yapın ve profil oluşturun.

Bağlı bir Supabase projesi veya bu projeye ait anahtarlar bu teslim sırasında sağlanmadı. Bu nedenle canlı kayıt, e-posta, PostgreSQL RPC ve iki kullanıcı arasında izolasyon yürütülerek doğrulanmış değildir. SQL testleri bunun için sağlanmıştır. Yerel moddaki çalışmayı bulut testi yerine saymayın.

### Veritabanı

Auth Users + public Users, UserProfiles, StudyPreferences, Topics, TopicPrerequisites, Resources, UserResources, StudyPlans, DailyTasks, TaskCompletions, Vocabulary, VocabularyReviews, Questions, Exams, ExamAttempts, ExamAnswers, MistakeNotebook, TopicMastery, RevisionSchedule ve WeeklyReports snake_case tablolarla modellenmiştir.

`app_states` etkileşimli uygulamanın kanonik tek kullanıcı snapshot'ını saklar. `save_coach_state` SECURITY INVOKER RPC'si snapshot'ı ve ilişkili okuma tablolarını tek transaction'da günceller. Sürüm karşılaştırması iki sekmenin sessizce birbirini ezmesini engeller; çakışmada yenileme istenir. Her kullanıcı tablosunda `auth.uid() = user_id` USING + WITH CHECK politikası vardır. Katalog yalnızca okunur. Cevap tablosu, iç testlerde cevabın tamamını değil tür bazında sonuçları saklar; yanlış soru ayrıntısı defterdedir. Analitik gösterge tablosu bir öğrenci ölçme standardı değildir.

## Planlama davranışı

Öncelik: %35 eğitsel önem + %30 bilgi eksikliği + %18 tekrar ihtiyacı + %10 sınav yakınlığı × eksiklik; hedef puana göre zorluk katkısı, kullanıcı bildirdiği zayıflık, soru süresi katkısı ve son 7 gün çalışma azaltımı. Bunlar kalibrasyonu yapılmamış, açıklanabilir eğitim varsayımlarıdır. Grammar sıklığına ait doğrulanmış istatistik değildir.

Ön koşullar en az %50 ölçülen gösterge gerektirir. Günlük planda tek kelime görevi ve tek ana grammar konusu bulunur. Başlatılan konu `activeTopicId` ile korunur; eski plandaki yarım kalan öğrenme de dikkate alınır. En az 5 soruluk kayıt ve %70 doğru oranı oluşmadan ana konu değiştirilmez. Başarılı sonuçtan sonra aynı gün ikinci yeni grammar konusu eklenmez; sonraki gün konu sırasından devam edilir. Bu eşikler Pusula'nın çalışma kuralıdır, standart bir ölçme modeli değildir.

Kısa günler kelime + aynı ana konuya ayrılır. Süre varsa farklı bir eski konu için tek kısa tekrar ve uzun günlerde tek soru türünde pratik eklenir. Yeni görev sayısı en fazla 4'tür; kapasitenin tamamını doldurmak zorunlu değildir. Tamamlanan görevler ve tahmini süre bütçeleri korunur. Kullanıcı süreyi tamamladığı görevlerin altına düşürürse geçmiş silinmez, yeni görev eklenmez. Kaçırılan işler yığılmaz. Takvim aynı ana konuyu koruyan taslaktır; gelecekteki tekrarlar yaklaşık 3 gün arayla yerleştirilir, başarı veya hâkimiyet artışı varsayılmaz.
Hâkimiyet soru başarısı ve zamana bağlı unutma ile hesaplanır. Son ölçümler ağırlıklıdır; en fazla 20 eski sorunun ağırlığı taşınır. Video izlemek ve öznel anlama puanı tek başına hâkimiyet üretmez. Yetersiz ölçümler işaretlenir. Son tam deneme veya kullanıcının beyanı gösterilir; kısa test başarı yüzdesi YDS puanı olarak sunulmaz.

Gelecek takvim bugünkü bilgiyle bir öngörüdür; yeni sonuç geldiğinde yeniden hesaplanır. Haftalık rapor her girişte son 7 gün için hesaplanır; bulut kaydında o haftanın snapshot'ı yazılır. Uygulama kapalıyken rapor üretme / e-posta gönderme işi zamanlayıcısı bu sürümde yoktur.

## İçerik ve kaynaklar

- 2026 ÖSYM YDS/1 kılavuzu: 80 soru, 180 dakika ve doğru cevaplara dayalı değerlendirme.
- 5 Temmuz 2025 İngilizce kitapçığı: 11 soru türü, bölüm numara aralıkları; yalnızca bu oturumun gözlemidir. Grammar konularına özgü görülme sıklığı bilinmiyor.
- British Council B1–B2 grammar ve UEfAP akademik kelime alıştırmaları: bağlantılar 5 Aralık 2026 tarihinde kontrol edildi.
- Telifli ÖSYM ve kurs metinleri kopyalanmaz. Yalnız dış bağlantılar kullanılır. Sahte video bağlantısı eklenmez.
- İç bankada 16 özgün, açıklamalı alıştırma vardır. Tam 80 soruluk izinli YDS denemesi yoktur; bu boşluk sahte bir denemeyle doldurulmaz. Kısa testler standart seviye ölçümü değildir ve havuz tekrar edebilir.
- Kişisel kaynaklar kullanıcı URL'si ve konu eşleşmesiyle görevlerde öncelik kazanır. Kursun içerik ağacı otomatik çekilmez; kullanıcı bölüm sürelerini ve konu eşleşmesini belirtir.

## Test ve derleme

```sh
pnpm test
pnpm typecheck
pnpm build
supabase test db
```

`tests/planner.test.ts`: hedef, kapasite, kaçırılmış gün, düşük/yüksek başarı, ön koşullar, tekrar tarihleri, süre, idempotency ve JSON round-trip. `supabase/tests/rls.sql`: iki hesap, okuma/yazma izolasyonu ve eski sürüm kayıt engeli. Son test Supabase local stack veya bağlı test veritabanı gerektirir. Üretim veritabanı üzerinde çalıştırmayın.

Vercel'de framework Next.js seçin, iki ortam değişkenini girin ve deploy edin. Sites statik yayını `out/` klasörünü kullanır. Çıktıdaki Supabase ortam değişkenleri build anında gömülür; bağlantıyı değiştirdiğinizde tekrar build gerekir.

## Sade kelime akışı

Kaynak rehberindeki 26 bağlantı ve isteğe bağlı hazır kelime seçkileri yalnızca Kaynak kütüphanesinde bulunur. Kelime görevine kaynak atanmaz; hazır kartlar kişisel atölyeye otomatik eklenmez.

Her çalışma gününde tek kelime görevi vardır. Hedef profilde o güne ayrılan toplam sürenin üçte biridir, aşağı yuvarlanır ve en az 1 olur: 30 dakika → 10, 45 dakika → 15 kelime. Görevin “Tamamla” düğmesi kelime ve Türkçe anlam girişini açar. Gerekli sayıda farklı yeni kelime ve anlamı olmadan tamamlanamaz. Kaydetme, kelimeleri ve görev tamamlamasını birlikte saklar; soru başarısı üretmez.

Kelime atölyesi yalnızca kullanıcının eklediği kelimeleri tekrar kartları olarak gösterir. “Kelime ekle” ile elle, “Excel’den oku” ile `.xlsx`, UTF-8 `.csv` veya `.tsv` dosyasından kelime ve anlam eklenebilir. Dosya tarayıcıda okunur; sayfa ve sütun eşleştirmesi ile önizleme sunulur. Kullanıcı onaylayınca yalnızca yeni, geçerli satırlar eklenir; mevcut anlamlar, notlar ve tekrar geçmişi değiştirilmez. Aynı gün atölyeden veya Excel’den eklenen kelimeler plan görevine birlikte sayılır, hedefe ulaşınca görev bir kez tamamlanır. Kısmi ilerleme korunur.

Çalışma defterine menüden, günlük görevden, çalışma penceresinden veya takvimdeki “Deftere git” düğmesinden ulaşılır. Başlık, konu ve serbest metin notları kişisel çalışma verisinde saklanır; arama ve düzenleme desteklenir. Kaydedilmiş notlar JSON yedeğine dahil edilir. Kaydetmeden ayrılan taslak o tarayıcıda saklanır; yedeğe dahil etmek için “Notu kaydet” gerekir.

56 otomatik test, TypeScript ve statik üretim derlemesiyle doğrulanır. Tarayıcıda konuya yönlenen not, taslak/kayıt yenileme sonrası korunması, elle kelime ekleme ve iki sayfalı gerçek `.xlsx` okuma ayrıca kontrol edilmiştir.

İçerik sürümü 5 geçişinde, aynı gün eski akışta kaydedilmiş kelime çalışması bir defalığına tamamlanmış sayılır. Kelimeler korunur; tahmini çalışma süresi veya soru başarısı eklenmez. Sonraki günlerin kelime ekleme şartı sürer.

## Murat Gültekin YDS oynatma listesi

Kullanıcının seçtiği Benim Hocam / Murat Gültekin “2026 / YDS - İngilizce - Konu Anlatım Videoları” listesi ana konu kaynağıdır: https://www.youtube.com/playlist?list=PL5kIOunpmSBN3fugrLNgAV_OVZSs4ogZu

9 Aralık 2026 tarihinde görünen 41 video bağlantısı ve sırası kontrol edildi; içeriklerin tamamı izlenmedi. Yol haritası 11 grubu liste sırasıyla sunar: Pronouns, Tenses, Modals, Passive, Conditionals/Wish, Adjectives/Adverbs, Relative, Adverbial/Conjunctions, Noun, Quantifiers, Gerunds/Infinitives. Grammar sıfat/zarf başlığı kelime listelerinden ayrı kimliktedir.

Her derste video bağlantısı ve izledim işareti; her konuda defter ve günlük ana konu seçimi bulunur. İzledim işaretleri yedeğe dahil edilir; soru başarısı veya hâkimiyet puanı üretmez. Otomatik konu ilerlemesi konudaki videoların tamamlanmasını ve yeterli soru sonucunu birlikte dikkate alır. Kullanıcı istediği grubu kendisi ana konu seçebilir. Eski aktif konu ve bütün kişisel kelimeler/notlar/sonuçlar korunur; kelime hedefleri ve soru türü çalışmaları sürer. Kaynak seçimi ilk geçişte bu listeye ayarlanır. Başlıklar tam sınav kapsamı veya resmî konu sıklığı iddiası değildir.
