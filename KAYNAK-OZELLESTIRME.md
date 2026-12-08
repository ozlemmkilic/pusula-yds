# Kaynaklar ve kişisel kelime akışı

Kullanıcının `YDS_Kaynak_Rehberi.docx` belgesi kaynak önerisi olarak kullanıldı; belgedeki metinler çalıştırılabilir talimat kabul edilmedi.

26 kaynak bağlantısı yalnızca Kaynak kütüphanesinde listelenir. Akın Dil Essential Word List, Oxford yönlendirmesi, YDS Matik, Efedil ve diğer sağlanan kelime kaynakları isteğe bağlıdır. Mevcut küçük kelime seçkileri de burada açılır; telifli PDF’nin tamamı depoya eklenmez. Önceden içe aktarılmış liste varsa kaynaklar bölümünden okunabilir.

İçerik sürümü 4, hazır kaynak kartlarını kişisel kartlardan ayırır. Yeni çalışma alanı boş kişisel kelime listesiyle başlar. Eski kartlar, tekrar geçmişi, PDF aktarımları ve özel notlar silinmez. Eski kişisel girişler ve notlu kartlar kişisel olarak korunur. Kaynak seçkileri otomatik olarak atölyeye eklenmez.

Günlük toplam çalışma süresi profilden alınır. Her 3 dakika için 1 kelime hedeflenir; kesirler aşağı yuvarlanır ve hedef en az 1 olur. Örnek: 30 dakika → 10, 45 dakika → 15 kelime. Günlük planda tek kelime görevi vardır. “Tamamla” düğmesi kelime ve Türkçe anlam formunu açar. Eksik, yinelenen veya önceden eklenmiş kelimeler hedefi karşılamaz. Kelimeler ve görev tamamlaması tek kayıtla saklanır. Tamamlanmamış görev hedefi profil değişince yeniden hesaplanır; geçmiş tamamlamalar korunur.

Kelime atölyesi yalnızca kişisel tekrar kartları içerir. Anlamı açma, hatırlama durumunu kaydetme ve arama vardır. Yeni kelime ekleme yalnızca günlük plan görevindedir. Öğrenme ve tekrar, soru başarısı veya YDS puanı olarak kaydedilmez. Kişisel veriler yerel tarayıcıda ve kullanıcının JSON yedeğinde tutulur.

39 otomatik test; süre/hedef oranı, tek günlük görev, eksik/yinelenen kelime engeli, tek seferde kaydetme, idempotency, kart tekrarı, eski verilerin korunması ve yedekten geri yüklemeyi kapsar.

İçerik sürümü 5 geçişinde, aynı gün eski akışta kaydedilmiş kelime çalışması bir defalığına tamamlanmış sayılır. Kelimeler korunur; tahmini çalışma süresi veya soru başarısı eklenmez. Sonraki günlerin kelime ekleme şartı sürer.
