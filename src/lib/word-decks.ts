import type { Word, State } from './types';
import { COURSE_RESOURCE_ID } from './yds-course';
export const CONTENT_VERSION=5;
export const decks=[
 {id:'foundation',name:'Temel kelime köprüsü',sourceId:'oxford-foundation',description:'Oxford 3000 yaklaşımıyla temel eksikleri kapatan küçük bir seçki. Kelime bazında CEFR etiketi atanmadı.',order:1},
 {id:'essential',name:'YDS temel kelimeleri · Akın Dil',sourceId:'akin-essential',description:'Akın Dil listesinden sınırlı başlık seçkisi. Anlam notları ve örnek cümleler Pusula için yeniden yazıldı.',order:2},
 {id:'nouns',name:'YDS isimlerle anlam kurma',sourceId:'ydsmatik-200',description:'YDS Matik tablosundan küçük isim seçkisi. Kaynaktaki örnek cümleler kopyalanmadı.',order:3},
 {id:'analysis',name:'Akademik metin fiilleri',sourceId:'efedil-analysis',description:'Efedil sayfasında yer alan başlıklardan seçki. Sıklık sırası veya sınav çıkma olasılığı olarak sunulmaz.',order:4},
 {id:'phrases',name:'Kalıplar ve phrasal verbs',sourceId:'zafer-phrasal',description:'Rehberdeki kalıp çalışma önerisine göre Pusula için hazırlanmış özgün seçki; dış PDF’nin bire bir aktarımı değildir.',order:5},
 {id:'connectors',name:'Bağlaçlar ve anlam ilişkileri',sourceId:'ydsmatik-extra',description:'Zıtlık, neden ve sonuç için Pusula seçkisi. Her kartın cümlesi ve açıklaması özgündür.',order:6},
 {id:'starter',name:'Önceki başlangıç kartların',sourceId:'uefap',description:'Eski kartların ve tekrar geçmişin korunur.',order:7}
];
// These are small headword selections, not reproductions of commercial PDFs.
// All sentences, Turkish sentence translations and contextual notes are original.
const rows:Record<string,string>= {
 foundation:`important|önemli|sıfat|significant|It is important to check the source.|Kaynağı kontrol etmek önemlidir.
problem|sorun|isim|difficulty|The report describes a local problem.|Rapor yerel bir sorunu anlatıyor.
reason|neden; gerekçe|isim|cause|The reason for the change is clear.|Değişikliğin nedeni açık.
result|sonuç|isim|outcome|Each result needs careful analysis.|Her sonuç dikkatli analiz gerektirir.
change|değişim; değiştirmek|isim / fiil|alter|A small change can improve the plan.|Küçük bir değişiklik planı iyileştirebilir.
improve|iyileştirmek; gelişmek|fiil|enhance|Reading every day can improve comprehension.|Her gün okumak anlamayı geliştirebilir.
develop|geliştirmek; gelişmek|fiil|grow|Children develop new skills through practice.|Çocuklar pratikle yeni beceriler geliştirir.
provide|sağlamak|fiil|supply|The library provides quiet study rooms.|Kütüphane sessiz çalışma odaları sağlar.
include|içermek; dahil etmek|fiil|contain|The course will include short reading tasks.|Kurs kısa okuma görevleri içerecek.
compare|karşılaştırmak|fiil|contrast|We compare the two methods fairly.|İki yöntemi adil biçimde karşılaştırırız.
explain|açıklamak|fiil|clarify|The chart can explain the difference.|Grafik farkı açıklayabilir.
decide|karar vermek|fiil|choose|They will decide after reviewing the data.|Verileri inceledikten sonra karar verecekler.
enough|yeterli|belirleyici / zarf|sufficient|There is enough time for a short review.|Kısa bir tekrar için yeterli zaman var.
possible|mümkün; olası|sıfat|feasible|A second explanation is possible.|İkinci bir açıklama mümkün.
necessary|gerekli|sıfat|essential|Regular practice is necessary for progress.|İlerleme için düzenli pratik gerekli.
environment|çevre; ortam|isim|surroundings|A quiet environment supports concentration.|Sessiz bir ortam odaklanmayı destekler.
increase|artmak; artırmak|fiil / isim|rise|Daily reading may increase your vocabulary.|Günlük okuma kelime bilginizi artırabilir.
decrease|azalmak; azaltmak|fiil / isim|decline|Errors decrease with careful review.|Dikkatli tekrarla hatalar azalır.
during|sırasında; boyunca|edat|throughout|Take brief notes during the lesson.|Ders sırasında kısa notlar al.
before|önce|edat / bağlaç|earlier than|Check your answers before you finish.|Bitirmeden önce cevaplarını kontrol et.`,
 essential:`inquiry|araştırma; soruşturma|isim|investigation|The inquiry focused on water quality.|Araştırma su kalitesine odaklandı.
relation|ilişki|isim|connection|The relation between sleep and memory is complex.|Uyku ile bellek arasındaki ilişki karmaşıktır.
conflict|çatışma; uyuşmazlık|isim|disagreement|The conflict delayed the project.|Uyuşmazlık projeyi geciktirdi.
challenge|güçlük; zorlu görev|isim|difficulty|Limited time is a common challenge.|Sınırlı zaman sık karşılaşılan bir güçlüktür.
implication|dolaylı sonuç; çıkarım|isim|consequence|One implication of the finding needs discussion.|Bulgunun bir sonucu tartışılmayı gerektiriyor.
drawback|olumsuz yön; dezavantaj|isim|disadvantage|The main drawback is the high cost.|Başlıca olumsuz yön yüksek maliyettir.
requirement|gereklilik; koşul|isim|need|Accuracy is a basic requirement of the task.|Doğruluk görevin temel bir koşuludur.
enhance|güçlendirmek; iyileştirmek|fiil|improve|Clear examples enhance understanding.|Açık örnekler anlamayı güçlendirir.
detect|saptamak; fark etmek|fiil|identify|The sensor can detect small changes.|Sensör küçük değişiklikleri saptayabilir.
transmit|iletmek; aktarmak|fiil|transfer|These cables transmit information quickly.|Bu kablolar bilgiyi hızla iletir.
protect|korumak|fiil|safeguard|The rules protect personal information.|Kurallar kişisel bilgileri korur.
delicate|hassas; özen isteyen|sıfat|fragile|The team used a delicate instrument.|Ekip hassas bir alet kullandı.
excessive|gereğinden fazla; aşırı|sıfat|too much|Excessive noise makes reading difficult.|Aşırı gürültü okumayı zorlaştırır.
mutual|karşılıklı; ortak|sıfat|shared|The discussion created mutual trust.|Görüşme karşılıklı güven oluşturdu.
convincing|inandırıcı; ikna edici|sıfat|persuasive|The author offers a convincing explanation.|Yazar inandırıcı bir açıklama sunar.
hinder|zorlaştırmak; engel olmak|fiil|impede|Unclear instructions can hinder progress.|Belirsiz yönergeler ilerlemeyi zorlaştırabilir.`,
 nouns:`precaution|önleyici tedbir|isim|safeguard|Checking the equipment is a useful precaution.|Ekipmanı kontrol etmek yararlı bir tedbirdir.
dependence|bağımlılık; bağlı olma|isim|reliance|The town reduced its dependence on coal.|Kasaba kömüre bağımlılığını azalttı.
approval|onay|isim|consent|The proposal needs formal approval.|Öneri resmî onay gerektirir.
confusion|anlam karmaşası; karışıklık|isim|uncertainty|The unclear chart caused confusion.|Belirsiz grafik karışıklığa yol açtı.
expression|ifade; anlatım|isim|phrase|This expression has several meanings.|Bu ifadenin birkaç anlamı var.
contribution|katkı|isim|input|Her contribution improved the study.|Onun katkısı araştırmayı geliştirdi.
involvement|katılım; dahil olma|isim|participation|Student involvement increased this year.|Öğrenci katılımı bu yıl arttı.
reference|atıf; başvuru kaynağı|isim|citation|Add a reference for each major claim.|Her önemli iddia için bir kaynak atfı ekle.
management|yönetim|isim|administration|Effective management saves time.|Etkili yönetim zaman kazandırır.
arrangement|düzenleme; hazırlık|isim|organisation|The new arrangement allows more study time.|Yeni düzenleme daha fazla çalışma zamanı sağlar.
competition|rekabet; yarışma|isim|rivalry|Competition can encourage better services.|Rekabet daha iyi hizmetleri teşvik edebilir.
purchase|satın alma; satın alınan şey|isim|acquisition|Keep a record of the purchase.|Satın alma işleminin kaydını tut.
custom|gelenek; yerleşmiş alışkanlık|isim|tradition|The custom varies across regions.|Gelenek bölgelere göre değişir.
accommodation|konaklama; barınma yeri|isim|housing|Affordable accommodation helps students.|Uygun fiyatlı barınma öğrencilere yardımcı olur.
opposition|karşı çıkma; muhalefet|isim|resistance|The plan faced opposition from residents.|Plan sakinlerin karşı çıkışıyla karşılaştı.
suggestion|öneri|isim|proposal|One suggestion was to shorten the test.|Bir öneri testi kısaltmaktı.`,
 analysis:`occur|gerçekleşmek; ortaya çıkmak|fiil|happen|Most errors occur when readers rush.|Çoğu hata okuyucular acele ettiğinde oluşur.
trigger|tetiklemek|fiil|set off|A sudden sound can trigger a reaction.|Ani bir ses bir tepkiyi tetikleyebilir.
common|yaygın; ortak|sıfat|widespread|This is a common pattern in reports.|Bu raporlarda yaygın bir örüntüdür.
reveal|ortaya koymak; açığa çıkarmak|fiil|disclose|The comparison may reveal hidden differences.|Karşılaştırma gizli farkları ortaya koyabilir.
impact|etki|isim|effect|The impact of the policy remains uncertain.|Politikanın etkisi belirsizliğini koruyor.
avoid|kaçınmak|fiil|evade|Careful readers avoid premature conclusions.|Dikkatli okuyucular erken sonuçlardan kaçınır.
benefit|yarar; fayda sağlamak|isim / fiil|advantage|Regular revision offers a clear benefit.|Düzenli tekrar açık bir yarar sağlar.
measure|ölçmek; ölçü|fiil / isim|assess|We measure progress with short tests.|İlerlemeyi kısa testlerle ölçeriz.
prevent|önlemek|fiil|stop|Clear labels prevent many mistakes.|Açık etiketler birçok hatayı önler.
spread|yayılmak; yaymak|fiil|disseminate|New ideas spread through discussion.|Yeni fikirler tartışmayla yayılır.
require|gerektirmek|fiil|need|Complex questions require careful reading.|Karmaşık sorular dikkatli okuma gerektirir.
decline|azalmak; gerileme|fiil / isim|decrease|The error rate began to decline.|Hata oranı azalmaya başladı.`,
 phrases:`lead to|bir sonuca yol açmak|fiil kalıbı|cause|Lack of sleep can lead to poor concentration.|Uyku eksikliği zayıf odaklanmaya yol açabilir.
contribute to|katkıda bulunmak|fiil + edat|help bring about|Daily practice can contribute to progress.|Günlük pratik ilerlemeye katkıda bulunabilir.
result in|sonucunu doğurmak|fiil + edat|cause|Careful planning can result in less stress.|Dikkatli planlama daha az stresle sonuçlanabilir.
rely on|güvenmek; dayanmak|fiil + edat|depend on|The analysis should rely on clear evidence.|Analiz açık kanıtlara dayanmalı.
account for|açıklamak; pay oluşturmak|fiil kalıbı|explain|Several factors account for the difference.|Farkı birkaç etken açıklar.
consist of|oluşmak|fiil + edat|be composed of|The session will consist of three short tasks.|Oturum üç kısa görevden oluşacak.
carry out|yürütmek; gerçekleştirmek|phrasal verb|conduct|The team will carry out a small study.|Ekip küçük bir araştırma yürütecek.
bring about|meydana getirmek|phrasal verb|cause|Education can bring about lasting change.|Eğitim kalıcı değişim meydana getirebilir.
deal with|ele almak; başa çıkmak|fiil kalıbı|handle|This chapter will deal with reading strategies.|Bu bölüm okuma stratejilerini ele alacak.
stem from|kaynaklanmak|fiil + edat|originate from|Some errors stem from missing context.|Bazı hatalar eksik bağlamdan kaynaklanır.
make up for|telafi etmek|phrasal verb|compensate for|A short review can make up for a missed session.|Kısa bir tekrar kaçırılan oturumu telafi edebilir.
come up with|fikir veya çözüm üretmek|phrasal verb|devise|The group must come up with a practical solution.|Grup uygulanabilir bir çözüm üretmeli.`,
 connectors:`although|-e rağmen; oysa|bağlaç|even though|Although the text was long, its main idea was clear.|Metin uzun olmasına rağmen ana fikri açıktı.
whereas|oysa; karşılaştırmada iken|bağlaç|while|One method is fast, whereas the other is more precise.|Bir yöntem hızlıdır, oysa diğeri daha hassastır.
however|ancak; bununla birlikte|geçiş ifadesi|nevertheless|The method is simple; however, it needs practice.|Yöntem basittir; ancak pratik gerektirir.
therefore|bu nedenle|geçiş ifadesi|thus|Time was limited; therefore, we chose a shorter text.|Zaman sınırlıydı; bu nedenle daha kısa bir metin seçtik.
despite|-e rağmen; ardından isim veya -ing gelir|edat|in spite of|Despite the noise, the students stayed focused.|Gürültüye rağmen öğrenciler odaklarını korudu.
unless|-medikçe; eğer değilse|bağlaç|if not|The answer is uncertain unless more evidence is found.|Daha fazla kanıt bulunmadıkça cevap belirsizdir.
because|çünkü; -dığı için|bağlaç|since|We repeated the task because the result was unclear.|Sonuç belirsiz olduğu için görevi tekrarladık.
since|-den beri; neden bağlamında çünkü|bağlaç / edat|as|Since the sample was small, we avoided broad claims.|Örneklem küçük olduğundan geniş iddialardan kaçındık.
moreover|üstelik; ayrıca|geçiş ifadesi|furthermore|The plan is flexible; moreover, it is easy to follow.|Plan esnektir; üstelik takip etmesi kolaydır.
nevertheless|yine de; buna rağmen|geçiş ifadesi|nonetheless|The first attempt failed; nevertheless, the team continued.|İlk girişim başarısız oldu; yine de ekip devam etti.
as a result|sonuç olarak|geçiş ifadesi|consequently|We reviewed daily; as a result, recall improved.|Her gün tekrar yaptık; sonuç olarak hatırlama gelişti.
in contrast|buna karşılık; tersine|geçiş ifadesi|by contrast|The first text is descriptive; in contrast, the second argues a case.|İlk metin betimleyicidir; buna karşılık ikincisi bir görüş savunur.`
};
export const curatedWords:Word[]=Object.entries(rows).flatMap(([deckId,text])=>text.split('\n').map(row=>{const [word,meaning,partOfSpeech,synonym,example,exampleTranslation]=row.split('|');return {id:word,word,meaning,partOfSpeech,synonym,example,exampleTranslation,deckId,sourceIds:[decks.find(d=>d.id===deckId)!.sourceId],stage:0,due:'2000-01-01',reviews:0};}));
export const wordKey=(word:string)=>word.trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
export function mergeWordCatalog(existing:Word[],additions=curatedWords):Word[]{
 const map=new Map<string,Word>();
 // Existing custom text and spaced repetition progress are authoritative.
 for(const w of existing){const key=wordKey(w.word);const prior=map.get(key);if(!prior||(w.reviews>prior.reviews))map.set(key,{...w,deckId:w.deckId??(['assess','evidence','significant','maintain','approach','contribute','although','whereas'].includes(w.id)?'starter':'personal')});}
 for(const w of additions){const key=wordKey(w.word),old=map.get(key);if(old){const legacy=old.deckId==='starter'&&['assess','evidence','significant','maintain','approach','contribute','although','whereas'].includes(old.id);map.set(key,{...w,...old,deckId:legacy?w.deckId:old.deckId,exampleTranslation:old.example===w.example?(old.exampleTranslation??w.exampleTranslation):(old.exampleTranslation??''),sourceIds:[...new Set([...(old.sourceIds??[]),...(w.sourceIds??[])])]});}else map.set(key,{...w});}
 return [...map.values()];
}
export function upgradeContent(s:State):State{
 const preferredResources={...s.preferredResources};delete preferredResources.vocabulary;if(s.courseVersion!==1)preferredResources.grammar=COURSE_RESOURCE_ID;
 const words=s.words.map(w=>{if(w.origin)return w;const personal=w.deckId==='personal'||!!w.notebookNote||!!w.personalExample||(!w.sourceIds?.length&&!['assess','evidence','significant','maintain','approach','contribute','although','whereas'].includes(w.id));return {...w,origin:personal?'personal' as const:'catalog' as const};});
 return {...s,contentVersion:CONTENT_VERSION,courseVersion:1,studyNotes:s.studyNotes??[],preferredResources,words};
}
export function suggestedDeck(_s:State){return 'essential';}
export function wordQueue(words:Word[],date:string,deckId='all',limit=12):Word[]{const selected=words.filter(w=>deckId==='all'||(w.deckId??'starter')===deckId);const due=selected.filter(w=>w.reviews>0&&w.due<=date).sort((a,b)=>a.due.localeCompare(b.due));const fresh=selected.filter(w=>w.reviews===0&&w.due<=date);const introduced=words.filter(w=>w.introducedAt===date).length;return [...due,...fresh.slice(0,Math.max(0,limit-introduced))];}
