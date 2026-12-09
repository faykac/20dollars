window.GAME_DATA = {
  themes: [
    {
      id: 'breakfast',
      title: 'Efsane Kahvaltı Sofrası',
      icon: '🍳',
      subtitle: 'Sıcak, doyurucu ve mükemmel uyumlu sabah ziyafeti kur!',
      idealSlots: ['Ana Yemek', 'Hamur İşi', 'Şarküteri/Peynir', 'İçecek', 'Tatlı/Ekstra'],
      combos: [
        { name: 'Altın Üçlü (Menemen + Simit + Çay)', tags: ['menemen', 'simit', 'cay'], bonus: 16, desc: 'Klasik Türk kahvaltısının kutsal üçlüsü bir arada!' },
        { name: 'Serpme Krallığı', tags: ['sucuk', 'kaymak', 'peynir'], bonus: 14, desc: 'Zengin serpme kahvaltı harmonisi!' },
        { name: 'Modern Brunch', tags: ['avokado', 'pancake', 'kahve'], bonus: 13, desc: 'Kafe kalitesinde estetik ve lezzetli brunch.' }
      ],
      items: [
        { name: 'Tereyağlı Soğanlı Menemen', icon: '🍲', slot: 'Ana Yemek', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['menemen', 'sicak', 'klasik'], desc: 'Bakır sahanda, ekmek banmalık tam kıvamında menemen.' },
        { name: 'Kasap Sucuklu Yumurta', icon: '🍳', slot: 'Ana Yemek', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['sucuk', 'sicak', 'protein'], desc: 'Cızırdayan sahanda bol baharatlı kasap sucuğu.' },
        { name: 'Çıtır Fırından Taze Simit', icon: '🥨', slot: 'Hamur İşi', rarity: 'Nadir', baseValue: 3, power: 84, tags: ['simit', 'citir', 'klasik'], desc: 'Susamı bol, dışı çıtır içi pamuk gibi sıcak simit.' },
        { name: 'Tavşan Kanı Demleme Çay (Sınırsız)', icon: '🫖', slot: 'İçecek', rarity: 'Efsanevi', baseValue: 3, power: 91, tags: ['cay', 'sicak', 'klasik'], desc: 'İnce belli bardakta bitmeyen sohbet garantili çay.' },
        { name: 'Bal & Afyon Kaymağı', icon: '🍯', slot: 'Tatlı/Ekstra', rarity: 'Efsanevi', baseValue: 5, power: 89, tags: ['kaymak', 'tatli', 'serpme'], desc: 'Çiçek balı ile buluşan yoğun manda kaymağı.' },
        { name: 'Ezine & Eski Kaşar Tabağı', icon: '🧀', slot: 'Şarküteri/Peynir', rarity: 'Nadir', baseValue: 4, power: 82, tags: ['peynir', 'serpme'], desc: 'Tam yağlı olgunlaşmış yöresel peynir seçkisi.' },
        { name: 'Su Böreği (El Açması)', icon: '🥧', slot: 'Hamur İşi', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['borek', 'sicak'], desc: 'Bol peynirli, kat kat tereyağlı gerçek su böreği.' },
        { name: 'Avokado & Poşe Yumurta Toast', icon: '🥑', slot: 'Ana Yemek', rarity: 'Nadir', baseValue: 4, power: 81, tags: ['avokado', 'modern'], desc: 'Ekşi maya ekmek üstü şef dokunuşlu brunch tabağı.' },
        { name: 'Akçaağaç Şuruplu Pancake Kulesi', icon: '🥞', slot: 'Tatlı/Ekstra', rarity: 'Nadir', baseValue: 4, power: 83, tags: ['pancake', 'tatli', 'modern'], desc: 'Orman meyveli, yumuşacık üç katlı pancake.' },
        { name: 'Taze Sıkılmış Portakal Suyu', icon: '🍊', slot: 'İçecek', rarity: 'Klasik', baseValue: 3, power: 76, tags: ['vitamin', 'soguk'], desc: 'Buz gibi, posalı, güneş enerjili C vitamini.' },
        { name: 'Iced Caramel Latte', icon: '🧋', slot: 'İçecek', rarity: 'Klasik', baseValue: 3, power: 78, tags: ['kahve', 'modern'], desc: 'Üçüncü dalga kahveciden özel soğuk kahve.' },
        { name: 'Zeytin, Domates & Salatalık Söğüş', icon: '🫒', slot: 'Şarküteri/Peynir', rarity: 'Klasik', baseValue: 2, power: 74, tags: ['serpme', 'ferah'], desc: 'Kekikli zeytinyağı gezdirilmiş taptaze başlangıç.' },
        { name: 'Çikolatalı Kruvasan', icon: '🥐', slot: 'Hamur İşi', rarity: 'Nadir', baseValue: 3, power: 80, tags: ['tatli', 'modern'], desc: 'Kat kat Fransız tereyağlı, içi akışkan çikolatalı.' },
        { name: 'Pişi & Çemen İkilisi', icon: '🫓', slot: 'Hamur İşi', rarity: 'Klasik', baseValue: 3, power: 79, tags: ['sicak', 'klasik'], desc: 'Anne eli değmiş puf puf kızarmış hamur.' },
        { name: 'Kuru Ekmek & Musluk Suyu', icon: '🍞', slot: 'Ana Yemek', rarity: 'Riskli', baseValue: 1, power: 25, tags: ['troll'], desc: 'Bütçeyi korur ama mide ve jüri ağlayabilir.' },
        { name: 'Sadece Ketçap Paketi', icon: '🍅', slot: 'Tatlı/Ekstra', rarity: 'Riskli', baseValue: 1, power: 18, tags: ['troll'], desc: 'Tek başına hiçbir işe yaramayan hızlı tüketim sosu.' }
      ],
      marketExtras: [
        { name: 'Ekstra Taze Ekmek Sepeti', icon: '🥖', price: 1, slot: 'Hamur İşi', power: 55, tags: ['klasik'], desc: 'Eksik kalan karbonhidratı ucuz yoldan tamamla.' },
        { name: 'Sıcak Türk Kahvesi', icon: '☕', price: 2, slot: 'İçecek', power: 72, tags: ['kahve'], desc: 'Kahvaltı sonu keyif ve fal bonusu.' },
        { name: 'Tahin Pekmez Kasesi', icon: '🥣', price: 2, slot: 'Tatlı/Ekstra', power: 70, tags: ['tatli'], desc: 'Enerji patlaması sağlayan klasik dokunuş.' },
        { name: 'Pastırma Dilimleri', icon: '🥩', price: 4, slot: 'Şarküteri/Peynir', power: 86, tags: ['serpme', 'sucuk'], desc: 'Lüks Kayseri dokunuşu ile sofrayı taçlandır.' }
      ]
    },
    {
      id: 'zombie',
      title: 'Zombi Kıyametinde Hayatta Kalma',
      icon: '🧟',
      subtitle: 'En dayanıklı, akıllı ve stratejik hayatta kalma çantasını topla!',
      idealSlots: ['Silah', 'Barınak/Araç', 'Erzak/Sağlık', 'Teknoloji', 'Yol Arkadaşı'],
      combos: [
        { name: 'Sessiz Avcı', tags: ['sessiz', 'ok', 'gece'], bonus: 15, desc: 'Zombileri çekmeden avlanabilen gizlilik uzmanı!' },
        { name: 'Mobil Kale', tags: ['arac', 'yakit', 'jenerator'], bonus: 16, desc: 'Hem hareket edebilen hem enerjisi bitmeyen üs!' },
        { name: 'Mükemmel Ekip', tags: ['kopek', 'doktor', 'ilkyardim'], bonus: 14, desc: 'Hem moral hem tıbbi güvenlik maksimum seviyede.' }
      ],
      items: [
        { name: 'Susturuculu Karbon Arbalet', icon: '🏹', slot: 'Silah', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['sessiz', 'ok'], desc: 'Sıfır ses, geri toplanabilir oklar. Zombi çekmez.' },
        { name: 'Zırhlı 4x4 Karavan', icon: '🚐', slot: 'Barınak/Araç', rarity: 'Efsanevi', baseValue: 6, power: 94, tags: ['arac', 'barinak'], desc: 'Demir parmaklıklı pencereler ve uyuma alanı.' },
        { name: 'Samuray Katanası', icon: '⚔️', slot: 'Silah', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['sessiz', 'yakin'], desc: 'Mermisi bitmez, yakın mesafede ölümcül.' },
        { name: 'Eğitimli Alman Kurdu', icon: '🐕', slot: 'Yol Arkadaşı', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['kopek', 'kesif'], desc: 'Tehlikeyi kilometrelerce öteden sezer, sadık dost.' },
        { name: 'Askeri İlk Yardım & Antibiyotik Çantası', icon: '🧰', slot: 'Erzak/Sağlık', rarity: 'Efsanevi', baseValue: 4, power: 91, tags: ['ilkyardim', 'saglik'], desc: 'Enfeksiyon ve yaralanmalarda hayat kurtarır.' },
        { name: 'Güneş Enerjili Taşınabilir Jeneratör', icon: '🔋', slot: 'Teknoloji', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['jenerator', 'enerji'], desc: 'Benzin derdi olmadan sınırsız elektrik.' },
        { name: 'Eski Ordu Doktoru Müttefik', icon: '🩺', slot: 'Yol Arkadaşı', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['doktor', 'ilkyardim'], desc: 'Cerrahi bilgisi ve soğukkanlılığı ile paha biçilemez.' },
        { name: 'Gece Görüş Dürbünü', icon: '🥽', slot: 'Teknoloji', rarity: 'Nadir', baseValue: 3, power: 80, tags: ['gece', 'kesif'], desc: 'Karanlık baskınlarda tam görüş üstünlüğü.' },
        { name: '1 Aylık Konserve & Su Filtresi', icon: '🥫', slot: 'Erzak/Sağlık', rarity: 'Nadir', baseValue: 4, power: 87, tags: ['erzak'], desc: 'Temiz su ve protein garantisi.' },
        { name: 'Yüksek Güçlü Pompalı Tüfek', icon: '🔫', slot: 'Silah', rarity: 'Nadir', baseValue: 4, power: 82, tags: ['gurultulu'], desc: 'Çok güçlü ama sesi tüm mahalleyi toplayabilir!' },
        { name: 'Sığınaklı Orman Kulübesi', icon: '🏚️', slot: 'Barınak/Araç', rarity: 'Nadir', baseValue: 4, power: 83, tags: ['barinak'], desc: 'Şehirden uzak, yüksek çitli güvenli bölge.' },
        { name: 'Güneş Şarjlı Telsiz Seti', icon: '📻', slot: 'Teknoloji', rarity: 'Klasik', baseValue: 2, power: 75, tags: ['iletisim'], desc: 'Diğer hayatta kalanlarla koordinasyon sağlar.' },
        { name: '30 Litre Yedek Dizel Bidonu', icon: '⛽', slot: 'Erzak/Sağlık', rarity: 'Klasik', baseValue: 2, power: 74, tags: ['yakit'], desc: 'Araçsız işe yaramaz ama araç varsa altın değerinde.' },
        { name: 'Kuru Kurabiye & Kırık El Feneri', icon: '🔦', slot: 'Teknoloji', rarity: 'Riskli', baseValue: 1, power: 30, tags: ['troll'], desc: 'Pili %5 kalmış, moral bozucu paket.' },
        { name: 'Panikleyen Gürültücü Komşu', icon: '😱', slot: 'Yol Arkadaşı', rarity: 'Riskli', baseValue: 1, power: 20, tags: ['troll'], desc: 'Her zombi gördüğünde çığlık atıp yerini belli eder.' }
      ],
      marketExtras: [
        { name: 'Koli Bandı & Çakmak', icon: '🩹', price: 1, slot: 'Teknoloji', power: 62, tags: ['tamir'], desc: 'Her kıyametin gerçek MVP ikilisi.' },
        { name: 'Taktik Sırt Çantası', icon: '🎒', price: 2, slot: 'Erzak/Sağlık', power: 72, tags: ['erzak'], desc: 'Daha fazla yağma ve düzenli taşıma.' },
        { name: 'Çelik Levye (Crowbar)', icon: '🔧', price: 3, slot: 'Silah', power: 77, tags: ['sessiz'], desc: 'Hem kapı açar hem sessizce savunur.' }
      ]
    },
    {
      id: 'superhero',
      title: 'Süper Kahraman Kadrosu',
      icon: '🦸',
      subtitle: 'Evreni kurtaracak en dengeli ve yıkıcı 5 kişilik ekibi kur!',
      idealSlots: ['Lider', 'Güç/Tank', 'Hız/Suikastçı', 'Büyü/Teknoloji', 'Gizli Silah'],
      combos: [
        { name: 'Kozmik Yenilmezler', tags: ['kozmik', 'teknoloji', 'lider'], bonus: 15, desc: 'Hem beyin hem kozmik yıkım gücü kusursuz!' },
        { name: 'Gölge Operasyonu', tags: ['gizlilik', 'hiz', 'strateji'], bonus: 14, desc: 'Düşman daha ne olduğunu anlamadan savaş biter.' },
        { name: 'Yenilmez Savunma', tags: ['tank', 'iyilestirme', 'kalkan'], bonus: 13, desc: 'Bu ekibin düşmesi neredeyse imkansız!' }
      ],
      items: [
        { name: 'Zaman Büken Kozmik Büyücü', icon: '🔮', slot: 'Büyü/Teknoloji', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['kozmik', 'buyu'], desc: 'Paralel evrenleri ve zamanı kontrol eder.' },
        { name: 'Milyarder Dahi Zırh Mühendisi', icon: '🤖', slot: 'Lider', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['teknoloji', 'lider', 'strateji'], desc: 'Ekibi finanse eder, uçan nano zırhla savaşır.' },
        { name: 'Galaktik Titan (Yok Edilemez Tank)', icon: '🛡️', slot: 'Güç/Tank', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['tank', 'kalkan'], desc: 'Gezegen darbesine bile dayanan ön cephe devi.' },
        { name: 'Işık Hızında Yıldırım Koşucusu', icon: '⚡', slot: 'Hız/Suikastçı', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['hiz'], desc: 'Zamanda yolculuk yapacak kadar hızlı.' },
        { name: 'Gölge Ustası Ninja Suikastçı', icon: '🥷', slot: 'Hız/Suikastçı', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['gizlilik', 'strateji'], desc: 'Karanlıkta görünmez, kritik hedefleri tekler.' },
        { name: 'Sonsuzluk Eldiveni (Yarım Güç)', icon: '🧤', slot: 'Gizli Silah', rarity: 'Efsanevi', baseValue: 6, power: 94, tags: ['kozmik'], desc: 'Tek parmak şıklatmasıyla dengeleri değiştirir.' },
        { name: 'Telepatik Zihin Okuyucu Stratejist', icon: '🧠', slot: 'Lider', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['strateji', 'lider'], desc: 'Düşmanın hamlesini 5 dakika önceden görür.' },
        { name: 'Anka Kuşu Şifacısı', icon: '🔥', slot: 'Büyü/Teknoloji', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['iyilestirme', 'buyu'], desc: 'Düşen takım arkadaşlarını küllerinden diriltir.' },
        { name: 'Vibranyum Kalkan & Çekiç Seti', icon: '🔨', slot: 'Gizli Silah', rarity: 'Nadir', baseValue: 4, power: 87, tags: ['kalkan'], desc: 'Hem mutlak savunma hem şimşek saldırısı.' },
        { name: 'Hava Kontrolcüsü Fırtına Kraliçesi', icon: '🌩️', slot: 'Büyü/Teknoloji', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['kozmik'], desc: 'Kasırga ve yıldırımlarla alanı domine eder.' },
        { name: 'Devleşen Kaya Golemi', icon: '🪨', slot: 'Güç/Tank', rarity: 'Klasik', baseValue: 3, power: 78, tags: ['tank'], desc: 'Yavaş ama durdurulması zor kas gücü.' },
        { name: 'Yapay Zeka Taktik Uydusu', icon: '🛰️', slot: 'Gizli Silah', rarity: 'Klasik', baseValue: 3, power: 79, tags: ['teknoloji'], desc: 'Dünya genelinde anlık istihbarat ve lazer desteği.' },
        { name: 'Sadece Yüksek Sesle Bağıran Adam', icon: '📢', slot: 'Güç/Tank', rarity: 'Riskli', baseValue: 1, power: 24, tags: ['troll'], desc: 'Süper gücü yok ama morali yüksek tutmaya çalışıyor.' },
        { name: 'Karton Kılıçlı Mahalle Kahramanı', icon: '📦', slot: 'Gizli Silah', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'İlk rüzgarda dağılan düşük bütçeli ekipman.' }
      ],
      marketExtras: [
        { name: 'Nano İyileştirme Kapsülü', icon: '💊', price: 2, slot: 'Gizli Silah', power: 72, tags: ['iyilestirme'], desc: 'Savaş ortasında anlık can yenileme.' },
        { name: 'Görünmezlik Pelerini', icon: '🧥', price: 3, slot: 'Gizli Silah', power: 79, tags: ['gizlilik'], desc: 'Baskın ve kaçış için ideal gizlilik aracı.' },
        { name: 'Enerji İçeceği Takviyesi', icon: '🥤', price: 1, slot: 'Gizli Silah', power: 58, tags: ['hiz'], desc: 'Ekibe kısa süreli refleks artışı.' }
      ]
    },
    {
      id: 'gaming',
      title: 'Rüya Gaming & Yayın Setup\'ı',
      icon: '🎮',
      subtitle: 'En yüksek FPS, sıfır gecikme ve estetik oda tasarımını kur!',
      idealSlots: ['Kasa/GPU', 'Monitör', 'Ekipman', 'Koltuk/Oda', 'Ekstra'],
      combos: [
        { name: '4K Ultra Canavarı', tags: ['gpu', 'oled', 'pro'], bonus: 15, desc: 'Darboğaz yok, saf 4K yüksek Hz şöleni!' },
        { name: 'Pro Yayıncı Stüdyosu', tags: ['mikrofon', 'kamera', 'rgb'], bonus: 14, desc: 'Twitch & YouTube için stüdyo kalitesinde yayın!' },
        { name: 'E-Spor Refleks Makinesi', tags: ['360hz', 'mekanik', 'mouse'], bonus: 13, desc: '0.1ms tepki süresi ile rekabetçi oyunlarda hile gibi!' }
      ],
      items: [
        { name: 'RTX 5090 Sıvı Soğutmalı Canavar PC', icon: '🖥️', slot: 'Kasa/GPU', rarity: 'Efsanevi', baseValue: 6, power: 96, tags: ['gpu', 'pro'], desc: 'Her oyunu 4K ultra ayarlarda su gibi akıtır.' },
        { name: '32" 4K 240Hz OLED Curved Monitör', icon: '📺', slot: 'Monitör', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['oled', 'pro'], desc: 'Sonsuz siyahlar ve cam gibi akıcılık.' },
        { name: '360Hz E-Spor Turnuva Monitörü', icon: '⚡', slot: 'Monitör', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['360hz'], desc: 'Valorant ve CS2 oyuncuları için saf hız.' },
        { name: 'Custom Manyetik Switch Klavye + Pro Mouse', icon: '⌨️', slot: 'Ekipman', rarity: 'Efsanevi', baseValue: 4, power: 89, tags: ['mekanik', 'mouse'], desc: 'Rapid trigger ve 45g tüy gibi kablosuz fare.' },
        { name: 'Ergonomik Herman Miller Tarzı Koltuk', icon: '💺', slot: 'Koltuk/Oda', rarity: 'Efsanevi', baseValue: 4, power: 88, tags: ['konfor'], desc: '12 saat otursan bile sıfır bel ağrısı.' },
        { name: 'Shure SM7B Yayıncı Mikrofon + Ses Kartı', icon: '🎙️', slot: 'Ekipman', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['mikrofon'], desc: 'Kadife gibi radyo kalitesinde ses.' },
        { name: '10 Gbps Fiber İnternet + CAT8 Kablo', icon: '🌐', slot: 'Ekstra', rarity: 'Efsanevi', baseValue: 4, power: 90, tags: ['ping'], desc: '3ms ping ve saniyede 1GB indirme hızı.' },
        { name: '4K Sony A7 Yayıncı Kamerası & Key Light', icon: '📷', slot: 'Ekipman', rarity: 'Nadir', baseValue: 3, power: 81, tags: ['kamera'], desc: 'Sinematik arka plan bulanıklığı ve kusursuz ışık.' },
        { name: 'Akustik Panelli & RGB Akıllı Masa', icon: '🌈', slot: 'Koltuk/Oda', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['rgb'], desc: 'Motorlu yükseklik ayarlı, kablo gizlemeli tasarım.' },
        { name: 'Orta Segment RTX 4060 Hazır Sistem', icon: '💻', slot: 'Kasa/GPU', rarity: 'Klasik', baseValue: 3, power: 77, tags: ['gpu'], desc: 'Fiyat/performans kralı, işini görür.' },
        { name: 'Mini Buzdolabı (İçecek Dolu)', icon: '🧊', slot: 'Ekstra', rarity: 'Klasik', baseValue: 2, power: 75, tags: ['atistirmalik'], desc: 'Oyun ortasında mutfağa gitmeye son.' },
        { name: 'Ofis Taburesi & Eski Tüplü Monitör', icon: '🪑', slot: 'Koltuk/Oda', rarity: 'Riskli', baseValue: 1, power: 24, tags: ['troll'], desc: 'Bel fıtığı ve göz bozukluğu garantili.' },
        { name: 'Komşudan Çekilen 1 Bar Wi-Fi', icon: '📶', slot: 'Ekstra', rarity: 'Riskli', baseValue: 1, power: 19, tags: ['troll'], desc: '999ms ping ile maç ortasında bağlantı kopar.' }
      ],
      marketExtras: [
        { name: 'XXL Cam Mousepad', icon: '🖱️', price: 1, slot: 'Ekipman', power: 64, tags: ['mouse'], desc: 'Sürtünmesiz kayış hissi.' },
        { name: 'Akıllı RGB Led Şerit', icon: '💡', price: 2, slot: 'Koltuk/Oda', power: 70, tags: ['rgb'], desc: 'Odaya +20 FPS psikolojik destek.' },
        { name: 'Oyuncu Kulaklığı (7.1)', icon: '🎧', price: 3, slot: 'Ekipman', power: 79, tags: ['mikrofon'], desc: 'Ayak seslerini nokta atışı duy.' }
      ]
    },
    {
      id: 'vacation',
      title: 'Hayalindeki Tatil Planı',
      icon: '🏝️',
      subtitle: 'Unutulmaz bir rota, lüks konaklama ve efsane aktiviteler planla!',
      idealSlots: ['Lokasyon', 'Konaklama', 'Ulaşım', 'Aktivite', 'Lüks Ekstra'],
      combos: [
        { name: 'Cennet Adası Masalı', tags: ['ada', 'villa', 'yat'], bonus: 16, desc: 'Maldivler seviyesinde kusursuz deniz tatili!' },
        { name: 'Kültür & Macera Turu', tags: ['avrupa', 'tren', 'gurme'], bonus: 14, desc: 'Her şehri keşfeden dolu dolu bir rüya rota!' },
        { name: 'Kış Masalı', tags: ['dag', 'spa', 'kayak'], bonus: 14, desc: 'Şömine başında sıcak şarap ve kar keyfi.' }
      ],
      items: [
        { name: 'Maldivler Su Üstü Özel Havuzlu Villa', icon: '🏖️', slot: 'Konaklama', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['ada', 'villa'], desc: 'Balkonundan doğrudan turkuaz okyanusa atla.' },
        { name: 'İtalya Amalfi Kıyıları Rotası', icon: '🍋', slot: 'Lokasyon', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['avrupa', 'gurme'], desc: 'Limon kokulu sokaklar, tarih ve gün batımı.' },
        { name: 'Japonya (Tokyo & Kyoto) Turu', icon: '🗼', slot: 'Lokasyon', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['kultur', 'gurme'], desc: 'Neon şehirler, tapınaklar ve hızlı trenler.' },
        { name: 'Business Class Uçuş & VIP Lounge', icon: '✈️', slot: 'Ulaşım', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['konfor'], desc: 'Yatar koltuk, şef menüsü ve sıfır yorgunluk.' },
        { name: 'Özel Kaptanlı Gulet / Yat Kiralama', icon: '🛥️', slot: 'Aktivite', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['yat', 'ada'], desc: 'Koy koy gezen tamamen size özel tekne.' },
        { name: 'İsviçre Alpleri Şömineli Dağ Evi', icon: '🏔️', slot: 'Konaklama', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['dag', 'kayak'], desc: 'Kar manzaralı jakuzi ve sıcacık ahşap tasarım.' },
        { name: 'Helikopter Turu & Balon Deneyimi', icon: '🚁', slot: 'Aktivite', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['macera'], desc: 'Gökyüzünden nefes kesen manzaralar.' },
        { name: 'Michelin Yıldızlı Restoran Tadım Turu', icon: '🍷', slot: 'Lüks Ekstra', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['gurme'], desc: 'Her akşam unutulmaz bir gastronomi şöleni.' },
        { name: 'Termal Spa & Masaj Paketi', icon: '💆', slot: 'Lüks Ekstra', rarity: 'Nadir', baseValue: 3, power: 80, tags: ['spa', 'konfor'], desc: 'Tüm yılın stresini sıfırlar.' },
        { name: 'Cabrio Spor Araba Kiralama', icon: '🏎️', slot: 'Ulaşım', rarity: 'Nadir', baseValue: 4, power: 83, tags: ['avrupa'], desc: 'Sahil yollarında rüzgarı hissederek sür.' },
        { name: 'Ege Koylarında Butik Taş Otel', icon: '🏡', slot: 'Konaklama', rarity: 'Klasik', baseValue: 3, power: 79, tags: ['ada'], desc: 'Samimi, huzurlu ve doğal kahvaltılı konaklama.' },
        { name: '24 Saat Rötarlı Orta Koltuk Ekonomi Uçuş', icon: '💺', slot: 'Ulaşım', rarity: 'Riskli', baseValue: 1, power: 25, tags: ['troll'], desc: 'Diz mesafesi sıfır, valiz de kaybolmuş olabilir.' },
        { name: 'Sivrisinek Dolu Yağmurlu Çadır', icon: '⛺', slot: 'Konaklama', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'Tatil değil hayatta kalma kampına döner.' }
      ],
      marketExtras: [
        { name: 'Sınırsız Roaming & Fotoğrafçı', icon: '📸', price: 2, slot: 'Lüks Ekstra', power: 72, tags: ['konfor'], desc: 'Anılarını profesyonelce ölümsüzleştir.' },
        { name: 'Hızlı Tren (Eurail) Bileti', icon: '🚄', price: 3, slot: 'Ulaşım', power: 78, tags: ['tren', 'avrupa'], desc: 'Şehirler arası manzaralı hızlı geçiş.' },
        { name: 'Güneş Kremi & Plaj Seti', icon: '🕶️', price: 1, slot: 'Lüks Ekstra', power: 60, tags: ['ada'], desc: 'Yanmadan bronzlaşmanın sırrı.' }
      ]
    },
    {
      id: 'startup',
      title: 'Milyar Dolarlık Startup Kur',
      icon: '🚀',
      subtitle: 'Yatırımcıları büyüleyecek Unicorn şirketi en akıllı bütçeyle inşa et!',
      idealSlots: ['Ürün Fikri', 'Ekip/CTO', 'Pazarlama', 'Altyapı', 'Gizli Koz'],
      combos: [
        { name: 'Silikon Vadisi Unicornu', tags: ['ai', 'cto', 'yatirim'], bonus: 16, desc: 'Yatırımcıların kapısında sıraya gireceği teknoloji devi!' },
        { name: 'Viral Büyüme Makinesi', tags: ['viral', 'mobil', 'topluluk'], bonus: 14, desc: 'Sıfır reklam bütçesiyle milyonlarca kullanıcıya ulaşır.' }
      ],
      items: [
        { name: 'Kişisel Yapay Zeka Sağlık Asistanı', icon: '🧬', slot: 'Ürün Fikri', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['ai', 'saglik'], desc: 'Hastalıkları önceden tahmin eden devrimsel SaaS.' },
        { name: 'Eski Google/OpenAI Baş Mühendisi CTO', icon: '👩‍💻', slot: 'Ekip/CTO', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['cto', 'ai'], desc: 'Ürünü 10 kat hızlı ve hatasız ölçekler.' },
        { name: 'Y Combinator & Melek Yatırımcı Ağı', icon: '💼', slot: 'Gizli Koz', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['yatirim'], desc: 'Tek telefonla 10 milyon dolar seed yatırım kapısı.' },
        { name: 'Global Viral TikTok/YouTube Kampanyası', icon: '📣', slot: 'Pazarlama', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['viral'], desc: 'İlk haftada 1 milyon organik indirme.' },
        { name: 'Sınırsız GPU Bulut Kredisi', icon: '☁️', slot: 'Altyapı', rarity: 'Efsanevi', baseValue: 4, power: 89, tags: ['ai', 'olcek'], desc: 'Sunucu maliyetini 2 yıl boyunca sıfırlar.' },
        { name: 'Bağımlılık Yapan Mobil Oyun / Sosyal Ağ', icon: '📱', slot: 'Ürün Fikri', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['mobil', 'viral'], desc: 'Genç kuşağın elinden düşüremeyeceği konsept.' },
        { name: 'Büyüme Hackerı & Ürün Tasarımcısı', icon: '🎨', slot: 'Ekip/CTO', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['tasarim'], desc: 'Kullanıcı deneyimini Apple seviyesine taşır.' },
        { name: 'Özel Patent & Hukuk Koruma Kalkanı', icon: '⚖️', slot: 'Gizli Koz', rarity: 'Nadir', baseValue: 3, power: 81, tags: ['hukuk'], desc: 'Rakiplerin kopyalamasını imkansız kılar.' },
        { name: 'Sadık Beta Topluluğu (100K Kişi)', icon: '🤝', slot: 'Pazarlama', rarity: 'Nadir', baseValue: 3, power: 80, tags: ['topluluk'], desc: 'Ürünü ücretsiz test edip yayan fanatik kitle.' },
        { name: 'Garaj Ofisi & Sınırsız Kahve', icon: '☕', slot: 'Altyapı', rarity: 'Klasik', baseValue: 2, power: 75, tags: ['kultur'], desc: 'Gerçek efsane şirketlerin doğduğu yer.' },
        { name: 'Sadece WordPress Şablonuyla Kripto Sitesi', icon: '📉', slot: 'Ürün Fikri', rarity: 'Riskli', baseValue: 1, power: 20, tags: ['troll'], desc: 'Yatırımcı sunumunda 30 saniyede elenir.' },
        { name: 'Hiç Kod Bilmeyen "Fikir Sahibi" Ortak', icon: '🗣️', slot: 'Ekip/CTO', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: '"Fikrim var, %80 hisse isterim" diyen arkadaş.' }
      ],
      marketExtras: [
        { name: 'Otomatik CRM & Analitik', icon: '📊', price: 2, slot: 'Altyapı', power: 72, tags: ['olcek'], desc: 'Veriye dayalı hızlı kararlar.' },
        { name: 'Kuşak Z Influencer Desteği', icon: '🌟', price: 3, slot: 'Pazarlama', power: 78, tags: ['viral'], desc: 'Ünlülerden ücretsiz paylaşım dalgası.' },
        { name: 'Şık Pitch Deck Sunumu', icon: '📑', price: 1, slot: 'Gizli Koz', power: 65, tags: ['yatirim'], desc: 'Yatırımcıyı ilk 3 slaytta ikna eder.' }
      ]
    },
    {
      id: 'football',
      title: 'Rüya Futbol Takımı',
      icon: '⚽',
      subtitle: 'Şampiyonlar Ligi finalini kazanacak efsane omurgayı kur!',
      idealSlots: ['Forvet', 'Orta Saha', 'Defans', 'Kaleci', 'Teknik Direktör'],
      combos: [
        { name: 'Tiki-Taka Makinesi', tags: ['pas', 'vizyon', 'taktik'], bonus: 15, desc: 'Topu rakibe göstermeyen mükemmel pas oyunu!' },
        { name: 'Kontra Atak Fırtınası', tags: ['hiz', 'bitirici', 'duvar'], bonus: 14, desc: 'Sağlam savunma üstüne ölümcül hızlı hücum!' }
      ],
      items: [
        { name: 'Prime Dönemi Gol Makinesi #10', icon: '🐐', slot: 'Forvet', rarity: 'Efsanevi', baseValue: 6, power: 96, tags: ['bitirici', 'vizyon'], desc: 'Tek başına maç çeviren tarihin en iyisi.' },
        { name: 'Maestro Oyun Kurucu Orta Saha', icon: '🎯', slot: 'Orta Saha', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['pas', 'vizyon'], desc: 'İğne deliğinden ara pası çıkaran beyin.' },
        { name: 'Panter Refleksli Duvar Kaleci', icon: '🧤', slot: 'Kaleci', rarity: 'Efsanevi', baseValue: 4, power: 91, tags: ['duvar'], desc: '90+5 te penaltı kurtaran şampiyon kaleci.' },
        { name: 'Geçit Vermeyen Kaptan Stoper', icon: '🧱', slot: 'Defans', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['duvar'], desc: 'Hava topu, kademe ve liderlik tek bedende.' },
        { name: 'Taktik Dehası Şampiyon Hoca', icon: '📋', slot: 'Teknik Direktör', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['taktik', 'pas'], desc: 'Devre arasında maçı okuyan büyük stratejist.' },
        { name: 'Turbo Kanat Forvet', icon: '💨', slot: 'Forvet', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['hiz', 'bitirici'], desc: 'Çizgiden rüzgar gibi inip tabela yapan yıldız.' },
        { name: 'Ciğersiz Box-to-Box Dinamo', icon: '🔋', slot: 'Orta Saha', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['hiz', 'pas'], desc: '90 dakika boyunca her yerde basan motor.' },
        { name: 'Hücumcu Süper Bek', icon: '⚡', slot: 'Defans', rarity: 'Nadir', baseValue: 3, power: 81, tags: ['hiz'], desc: 'Hem savunur hem asist kralı olur.' },
        { name: 'Ateşli 50.000 Taraftar Desteği', icon: '🏟️', slot: 'Teknik Direktör', rarity: 'Nadir', baseValue: 3, power: 83, tags: ['moral'], desc: 'Rakibin ayaklarını titreten iç saha atmosferi.' },
        { name: 'Kendi Kalesine Atmaya Meyilli Stoper', icon: '🤦', slot: 'Defans', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'Her kornerde taraftara kalp krizi geçirtir.' },
        { name: 'Kondisyonu 15. Dakikada Biten Golcü', icon: '🥵', slot: 'Forvet', rarity: 'Riskli', baseValue: 1, power: 25, tags: ['troll'], desc: 'İlk deparında kenara değişiklik işareti yapar.' }
      ],
      marketExtras: [
        { name: 'Duran Top Uzmanı Antrenörü', icon: '📐', price: 2, slot: 'Teknik Direktör', power: 73, tags: ['taktik'], desc: 'Her korner yarım penaltı.' },
        { name: 'Süper Yedek Joker', icon: '🔄', price: 3, slot: 'Forvet', power: 79, tags: ['bitirici'], desc: '70. dakikada girip maçı çözer.' },
        { name: 'Modern VAR & Analiz Ekibi', icon: '🖥️', price: 1, slot: 'Teknik Direktör', power: 64, tags: ['taktik'], desc: 'Rakip zayıflıklarını anında yakalar.' }
      ]
    },
    {
      id: 'festival',
      title: 'Yılın Partisi & Festivali',
      icon: '🎉',
      subtitle: 'Biletleri saniyeler içinde tükenecek efsane organizasyonu kur!',
      idealSlots: ['Mekan', 'Müzik/DJ', 'İkram/Bar', 'Şov/Aktivite', 'Sürpriz'],
      combos: [
        { name: 'Unutulmaz Yaz Festivali', tags: ['sahil', 'dj', 'lazer'], bonus: 15, desc: 'Sabaha kadar süren büyülü atmosfer!' },
        { name: 'VIP Şehir Kulübü', tags: ['rooftop', 'kokteyl', 'vip'], bonus: 14, desc: 'Lüks, stil ve prestij zirvede!' }
      ],
      items: [
        { name: 'Boğaz Manzaralı Özel Ada / Yalı', icon: '🏰', slot: 'Mekan', rarity: 'Efsanevi', baseValue: 6, power: 94, tags: ['sahil', 'vip'], desc: 'Tekneyle ulaşılabilen büyüleyici lokasyon.' },
        { name: 'Dünya Çapında Headliner DJ & Orkestra', icon: '🎧', slot: 'Müzik/DJ', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['dj'], desc: 'Kalabalığı tek ritimde coşturan dev isim.' },
        { name: 'Sınırsız Gurme Sokak Lezzetleri & Mocktail Bar', icon: '🍹', slot: 'İkram/Bar', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['kokteyl'], desc: 'Kimsenin aç veya susuz kalmadığı dev ikram alanı.' },
        { name: 'Gökyüzü Drone & Lazer Şovu', icon: '🎆', slot: 'Şov/Aktivite', rarity: 'Nadir', baseValue: 4, power: 87, tags: ['lazer'], desc: 'Gece yarısı herkesin telefonunu çıkartacağı görsel şölen.' },
        { name: 'Teras Havuzlu Şehir Rooftop Mekanı', icon: '🌃', slot: 'Mekan', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['rooftop'], desc: 'Şehir ışıkları altında havalı parti alanı.' },
        { name: 'Canlı Rock / Pop Sürpriz Konser', icon: '🎸', slot: 'Müzik/DJ', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['dj'], desc: 'Enerjiyi tavana çıkaran canlı performans.' },
        { name: '360° Fotoğraf Kabini & Festival Makyaj Standı', icon: '✨', slot: 'Şov/Aktivite', rarity: 'Klasik', baseValue: 3, power: 78, tags: ['vip'], desc: 'Sosyal medyada viral paylaşım garantisi.' },
        { name: 'VIP Ulaşım & Sıfır Sıra Bileklik', icon: '🎟️', slot: 'Sürpriz', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['vip'], desc: 'Misafir kendini kral/kraliçe gibi hisseder.' },
        { name: 'Bozuk Bluetooth Hoparlör & Ilık Kola', icon: '🔊', slot: 'Müzik/DJ', rarity: 'Riskli', baseValue: 1, power: 20, tags: ['troll'], desc: 'Misafirler 20. dakikada eve dönmeye başlar.' },
        { name: 'Sadece Havuç Çubuğu & Su İkramı', icon: '🥕', slot: 'İkram/Bar', rarity: 'Riskli', baseValue: 1, power: 24, tags: ['troll'], desc: 'Parti değil diyet kliniği gibi hissettirir.' }
      ],
      marketExtras: [
        { name: 'Konfeti & Köpük Topu', icon: '🎊', price: 2, slot: 'Şov/Aktivite', power: 72, tags: ['lazer'], desc: 'Zirve anında ortalığı şenlendir.' },
        { name: 'Gece Sonu Sıcak Çorba / Taco Arabası', icon: '🌮', price: 3, slot: 'İkram/Bar', power: 80, tags: ['kokteyl'], desc: 'Sabaha karşı efsane kapanış.' },
        { name: 'Neon Bileklik Paketi', icon: '🪩', price: 1, slot: 'Sürpriz', power: 62, tags: ['lazer'], desc: 'Ucuz ama atmosferi parlatır.' }
      ]
    },
    {
      id: 'cinema',
      title: 'Gişe Rekortmeni Film Çek',
      icon: '🎬',
      subtitle: 'Hem Oscar alacak hem gişeyi kırıp geçecek başyapıtı üret!',
      idealSlots: ['Yönetmen', 'Başrol', 'Senaryo', 'Müzik/VFX', 'Pazarlama'],
      combos: [
        { name: 'Oscar & Gişe Canavarı', tags: ['nolan', 'zimmer', 'imax'], bonus: 16, desc: 'Sinema tarihine kazınacak görkemli bir başyapıt!' },
        { name: 'Kült Komedi Klasiği', tags: ['komedi', 'ikili', 'viral'], bonus: 14, desc: 'Yıllarca replikleri ezberlenecek halk efsanesi!' }
      ],
      items: [
        { name: 'Zaman ve Uzay Ustası Vizyoner Yönetmen', icon: '🎥', slot: 'Yönetmen', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['nolan', 'imax'], desc: 'Her karesi tablo gibi, zihin yakan kurgu.' },
        { name: 'Oscar Ödüllü Epik Film Bestecisi', icon: '🎻', slot: 'Müzik/VFX', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['zimmer'], desc: 'Tüyleri diken diken eden unutulmaz tema müziği.' },
        { name: 'Bukalemun Metod Oyuncu Başrol', icon: '🎭', slot: 'Başrol', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['dram'], desc: 'Tek bakışıyla salonu ağlatır veya gerer.' },
        { name: 'Efsane Aksiyon & Komedi İkilisi', icon: '🕶️', slot: 'Başrol', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['komedi', 'ikili'], desc: 'Kimyası tavan yapmış seyirci mıknatısı.' },
        { name: 'Sürpriz Sonlu Ters Köşe Senaryo', icon: '📜', slot: 'Senaryo', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['nolan'], desc: 'Final sahnesiyle tüm salonu şoka sokar.' },
        { name: 'Gerçek Mekanda IMAX Çekim & Pratik Efekt', icon: '💥', slot: 'Müzik/VFX', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['imax'], desc: 'Sıfır yapay CGI, tamamen gerçek patlama ve aksiyon.' },
        { name: 'Küresel Galalar & Gizemli Fragman Kampanyası', icon: '🍿', slot: 'Pazarlama', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['viral'], desc: 'Vizyona girmeden biletleri tükettirir.' },
        { name: 'Sıkıcı 3 Saatlik Tek Oda Sanat Filmi Senaryosu', icon: '💤', slot: 'Senaryo', rarity: 'Riskli', baseValue: 1, power: 26, tags: ['troll'], desc: 'İlk 40 dakikada salonun yarısı uyuyakalır.' },
        { name: 'Bozuk Mikrofonlu Amatör Dublaj', icon: '🎙️', slot: 'Müzik/VFX', rarity: 'Riskli', baseValue: 1, power: 18, tags: ['troll'], desc: 'Diyaloglar anlaşılmıyor, seyirci iade istiyor.' }
      ],
      marketExtras: [
        { name: 'Post-Credit Sürpriz Sahne', icon: '🎞️', price: 2, slot: 'Senaryo', power: 74, tags: ['viral'], desc: 'Devam filmi heyecanıyla herkesi salonda tut.' },
        { name: 'Ünlü Cameo Görünümü', icon: '🌟', price: 3, slot: 'Başrol', power: 78, tags: ['ikili'], desc: '30 saniyelik sahneyle sosyal medyayı salla.' },
        { name: 'Altın Patlamış Mısır Kovası Promosyonu', icon: '🍿', price: 1, slot: 'Pazarlama', power: 63, tags: ['viral'], desc: 'Koleksiyoncuları sinemaya çeker.' }
      ]
    },
    {
      id: 'dinner',
      title: 'Şeflerin Akşam Yemeği',
      icon: '🍽️',
      subtitle: 'Fine-dining veya sokak lezzetleri şöleni: en uyumlu menüyü kur!',
      idealSlots: ['Başlangıç', 'Ana Yemek', 'Yan Lezzet', 'İçecek', 'Tatlı'],
      combos: [
        { name: 'Anadolu Ziyafeti', tags: ['kebap', 'meze', 'baklava'], bonus: 16, desc: 'Misafirleri mest eden efsane Türk mutfağı uyumu!' },
        { name: 'İtalyan Şef Masası', tags: ['italyan', 'truf', 'tiramisu'], bonus: 14, desc: 'Michelin seviyesinde kusursuz İtalyan akşamı!' }
      ],
      items: [
        { name: 'Fıstıklı Adana Kebap & Lavaş', icon: '🍢', slot: 'Ana Yemek', rarity: 'Efsanevi', baseValue: 5, power: 94, tags: ['kebap', 'et'], desc: 'Zırh kıyması, köz biber ve sıcacık lavaş.' },
        { name: 'Trüf Mantarlı Wagyu Steak', icon: '🥩', slot: 'Ana Yemek', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['truf', 'et'], desc: 'Ağızda eriyen mühürlenmiş şef tabağı.' },
        { name: 'El Yapımı Taze Lazanya / Ravioli', icon: '🍝', slot: 'Ana Yemek', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['italyan'], desc: 'Saatlerce pişmiş ragu soslu İtalyan klasiği.' },
        { name: '10 Çeşit Ege Meze Tabağı', icon: '🥗', slot: 'Başlangıç', rarity: 'Efsanevi', baseValue: 4, power: 88, tags: ['meze'], desc: 'Haydari, atom, fava, humus ve sıcak pide.' },
        { name: 'Gaziantep Fıstıklı Havuç Dilimi Baklava', icon: '🍯', slot: 'Tatlı', rarity: 'Efsanevi', baseValue: 4, power: 92, tags: ['baklava', 'tatli'], desc: 'Çıtır yufka ve sade yağ şöleni, yanında dondurma.' },
        { name: 'Orijinal Mascarpone Tiramisu', icon: '🍰', slot: 'Tatlı', rarity: 'Nadir', baseValue: 3, power: 84, tags: ['tiramisu', 'italyan'], desc: 'Espresso kokulu kadifemsi kapanış.' },
        { name: 'Trüflü Parmesanlı Patates Kızartması', icon: '🍟', slot: 'Yan Lezzet', rarity: 'Nadir', baseValue: 3, power: 81, tags: ['truf'], desc: 'Her ana yemeğin yanına yakışan çıtır eşlikçi.' },
        { name: 'Osmanlı Şerbeti / Ev Yapımı Reyhan', icon: '🍷', slot: 'İçecek', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['kebap'], desc: 'Baharatlı yemekleri dengeleyen serinletici iksir.' },
        { name: 'Sadece Haşlanmış Tuzsuz Brokoli', icon: '🥦', slot: 'Ana Yemek', rarity: 'Riskli', baseValue: 1, power: 23, tags: ['troll'], desc: 'Sağlıklı ama akşam yemeği düellosunda moralleri bozar.' },
        { name: 'Yanmış Mikrodalga Pizza', icon: '🍕', slot: 'Ana Yemek', rarity: 'Riskli', baseValue: 1, power: 21, tags: ['troll'], desc: 'Altı taş gibi, üstü yanık acele atıştırmalık.' }
      ],
      marketExtras: [
        { name: 'Sıcak Sarımsaklı Ekmek', icon: '🧄', price: 1, slot: 'Yan Lezzet', power: 64, tags: ['italyan'], desc: 'Ucuz ama her sofrayı tamamlar.' },
        { name: 'Közlenmiş Şalgam & Turşu', icon: '🥤', price: 2, slot: 'İçecek', power: 72, tags: ['kebap'], desc: 'Kebap varsa olmazsa olmaz.' },
        { name: 'Sufle (Akışkan Çikolatalı)', icon: '🍮', price: 3, slot: 'Tatlı', power: 80, tags: ['tatli'], desc: 'Son anda tatlı açığını kapatır.' }
      ]
    },
    {
      id: 'house',
      title: 'Hayalindeki Ev & Oda Tasarımı',
      icon: '🏠',
      subtitle: 'En konforlu, estetik ve yaşanabilir rüya yaşam alanını dizayn et!',
      idealSlots: ['Manzara/Konum', 'Ana Mobilya', 'Teknoloji', 'Hobi Köşesi', 'Lüks Ekstra'],
      combos: [
        { name: 'Akıllı Penthouse Rüyası', tags: ['manzara', 'akilli', 'sinema'], bonus: 15, desc: 'Modern mimari ve konfor teknolojisinin zirvesi!' },
        { name: 'Sıcak İskandinav Huzuru', tags: ['somine', 'koltuk', 'bahce'], bonus: 14, desc: 'İçine girince tüm dünyayı unutturan dingin ev!' }
      ],
      items: [
        { name: 'Boğaz veya Okyanus Manzaralı Çatı Terası', icon: '🌅', slot: 'Manzara/Konum', rarity: 'Efsanevi', baseValue: 6, power: 94, tags: ['manzara'], desc: 'Sabah kahveni eşsiz panoramaya karşı iç.' },
        { name: 'Dev Bulut Köşe Koltuk (L-Sofa)', icon: '🛋️', slot: 'Ana Mobilya', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['koltuk'], desc: 'İçine gömülüp saatlerce film izlemelik konfor.' },
        { name: '4K Lazer Projeksiyon & Dolby Atmos Sinema', icon: '📽️', slot: 'Teknoloji', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['sinema', 'akilli'], desc: 'Odayı tek tuşla IMAX sinemaya dönüştürür.' },
        { name: 'Gerçek Odunlu Modern Şömine & Kitaplık', icon: '🔥', slot: 'Hobi Köşesi', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['somine'], desc: 'Çıtırdayan ateş sesi ve tavana uzanan kütüphane.' },
        { name: 'Ses Kontrollü Tam Akıllı Ev Sistemi', icon: '🤖', slot: 'Teknoloji', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['akilli'], desc: 'Perdeler, ışıklar ve kahve makinesi tek komutla hazır.' },
        { name: 'Kış Bahçesi & Özel Jakuzi', icon: '🛁', slot: 'Lüks Ekstra', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['bahce'], desc: 'Cam tavan altında yıldızları izleyerek dinlen.' },
        { name: 'Barista Köşesi (Espresso Makinesi)', icon: '☕', slot: 'Hobi Köşesi', rarity: 'Nadir', baseValue: 3, power: 82, tags: ['konfor'], desc: 'Her sabah İtalyan kafesi kokusuyla uyan.' },
        { name: 'Ses Yalıtımlı Müzik & Oyun Stüdyosu', icon: '🎹', slot: 'Hobi Köşesi', rarity: 'Nadir', baseValue: 4, power: 83, tags: ['sinema'], desc: 'Gürültü derdi olmadan gece gündüz eğlence.' },
        { name: 'Sadece Şişme Yatak ve Çıplak Ampul', icon: '💡', slot: 'Ana Mobilya', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'Öğrenci evi starter pack, sıfır estetik.' },
        { name: 'Sürekli Çalışan İnşaat Manzaralı Pencere', icon: '🚧', slot: 'Manzara/Konum', rarity: 'Riskli', baseValue: 1, power: 19, tags: ['troll'], desc: 'Sabah 07:00 de matkap sesiyle alarm kurmaya gerek yok.' }
      ],
      marketExtras: [
        { name: 'Dev Salon Bitkisi (Monstera)', icon: '🪴', price: 1, slot: 'Lüks Ekstra', power: 64, tags: ['bahce'], desc: 'Odaya anında canlılık ve ferahlık katar.' },
        { name: 'Robot Süpürge', icon: '🧹', price: 2, slot: 'Teknoloji', power: 73, tags: ['akilli'], desc: 'Temizlik derdini tamamen ortadan kaldırır.' },
        { name: 'Yumuşacık El Dokuma Halı', icon: '🧶', price: 2, slot: 'Ana Mobilya', power: 70, tags: ['koltuk'], desc: 'Mekana sıcaklık ve stil ekler.' }
      ]
    },
    {
      id: 'chaos',
      title: 'Çılgın Evrenler Çarpışması (Kaos)',
      icon: '🌀',
      subtitle: 'Hiçbir kural yok! En absürt, güçlü ve komik kombinasyonu kuran kazanır!',
      idealSlots: ['Kahraman/Müttefik', 'Silah/Araç', 'Yiyecek/İksir', 'Mekan', 'Absürt Koz'],
      combos: [
        { name: 'İnternet Efsanesi', tags: ['kedi', 'meme', 'lazer'], bonus: 16, desc: 'İnterneti ve jürinin kalbini aynı anda fetheder!' },
        { name: 'Zaman Yolcusu Paketi', tags: ['zaman', 'uzay', 'kahve'], bonus: 15, desc: 'Hem geçmişi hem geleceği kontrol eden çılgın combo!' }
      ],
      items: [
        { name: 'Lazer Gözlü Uçan Tekir Kedi', icon: '🐱', slot: 'Kahraman/Müttefik', rarity: 'Efsanevi', baseValue: 5, power: 94, tags: ['kedi', 'lazer'], desc: 'Hem aşırı tatlı hem uzaylıları lazerle yok eder.' },
        { name: 'Işın Kılıcı + Ücretsiz Baklava Kutusu', icon: '⚔️', slot: 'Silah/Araç', rarity: 'Efsanevi', baseValue: 5, power: 92, tags: ['uzay'], desc: 'Savaştan sonra ağzın tatlansın diye düşünülmüş paket.' },
        { name: 'Zaman Makinesi (Sadece 1990\'a ve 3000\'e Gider)', icon: '⏳', slot: 'Silah/Araç', rarity: 'Efsanevi', baseValue: 6, power: 95, tags: ['zaman'], desc: 'Bitcoin alıp geleceğe dönme garantili.' },
        { name: 'Sonsuz Gençlik & Enerji Kahvesi', icon: '☕', slot: 'Yiyecek/İksir', rarity: 'Nadir', baseValue: 4, power: 86, tags: ['kahve'], desc: 'Bir yudumda 100 yıl dinçlik ve odaklanma.' },
        { name: 'Ay Üssü Gaming Kalesi', icon: '🌕', slot: 'Mekan', rarity: 'Efsanevi', baseValue: 5, power: 91, tags: ['uzay'], desc: 'Yerçekimsiz ortamda sıfır vergi ve sınırsız manzara.' },
        { name: 'Her Soruyu Bilen Konuşan Papağan', icon: '🦜', slot: 'Kahraman/Müttefik', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['meme'], desc: 'Sınavlarda, borsada ve açık arttırmada kopya verir.' },
        { name: 'Görünmezlik Veren Kebap Dürüm', icon: '🌯', slot: 'Yiyecek/İksir', rarity: 'Nadir', baseValue: 4, power: 87, tags: ['meme'], desc: 'Hem karnını doyurur hem 1 saat görünmez yapar.' },
        { name: 'Dünya Çapında Tüm Trafik Işıklarını Yeşil Yapan Kumanda', icon: '🚦', slot: 'Absürt Koz', rarity: 'Nadir', baseValue: 3, power: 83, tags: ['pratik'], desc: 'Hayattaki en büyük lükslerden biri.' },
        { name: 'Sadece Sağ Ayağa Uyan Islak Çorap', icon: '🧦', slot: 'Absürt Koz', rarity: 'Riskli', baseValue: 1, power: 15, tags: ['troll'], desc: 'Düşmanına atarsan moralini -50 düşürür.' },
        { name: 'Sürekli Şarjı %1\'de Duran Telefon', icon: '🪫', slot: 'Silah/Araç', rarity: 'Riskli', baseValue: 1, power: 20, tags: ['troll'], desc: 'Kapanmıyor ama her an kapanacakmış gibi stres veriyor.' }
      ],
      marketExtras: [
        { name: 'Altın Uno Ters Çevirme Kartı', icon: '🃏', price: 2, slot: 'Absürt Koz', power: 78, tags: ['meme'], desc: 'Her tartışmada "Hayır sen" deme hakkı.' },
        { name: 'Mini Jet-Pack', icon: '🚀', price: 3, slot: 'Silah/Araç', power: 81, tags: ['uzay'], desc: 'Trafiği üstten aş.' },
        { name: 'Şans Kurabiyesi', icon: '🥠', price: 1, slot: 'Yiyecek/İksir', power: 62, tags: ['meme'], desc: 'İçinden jüriye övgü çıkar.' }
      ]
    }
  ],

  mysteryBoxes: [
    {
      title: 'Altın Gizemli Kutu',
      icon: '🎁',
      desc: 'İçinden ne çıkacağı tamamen şans! Efsanevi bir süper eşya mı, yoksa komik bir çöp mü?',
      outcomes: [
        { name: 'Altın Joker Eşya (Süper Güç)', icon: '👑', slot: 'Gizli Bonus', rarity: 'Efsanevi', power: 97, tags: ['joker', 'sans'], desc: 'Kutudan piyango çıktı! Her temaya uyan altın değerinde parça.' },
        { name: 'Bütçe İadesi Hazinesi (+$5 Değerinde)', icon: '💎', slot: 'Gizli Bonus', rarity: 'Efsanevi', power: 88, tags: ['luks'], desc: 'Değerli koleksiyon parçası + jüri hayranlığı!' },
        { name: 'Garip Ama İşe Yarar İsviçre Çakısı', icon: '🛠️', slot: 'Gizli Bonus', rarity: 'Nadir', power: 76, tags: ['pratik'], desc: 'Beklenmedik durumlarda hayat kurtaran çok amaçlı destek.' },
        { name: 'Boş Kargo Kutusu ve İçinde Tek Çorap', icon: '🧦', slot: 'Gizli Bonus', rarity: 'Riskli', power: 15, tags: ['troll'], desc: 'Maalesef bu tur şans senden yana değildi!' }
      ]
    },
    {
      title: 'Karanlık Sandık',
      icon: '🧰',
      desc: 'Risk almayı sevenlere! İçeride ya efsane bir koz ya da büyük bir hayal kırıklığı var.',
      outcomes: [
        { name: 'Masterchef / Uzman Dokunuşu', icon: '🌟', slot: 'Gizli Bonus', rarity: 'Efsanevi', power: 94, tags: ['uzman'], desc: 'Tüm kombinasyonunun kalitesini ikiye katlayan dokunuş.' },
        { name: 'Antika Şans Tılsımı', icon: '🧿', slot: 'Gizli Bonus', rarity: 'Nadir', power: 80, tags: ['sans'], desc: 'Jüriye sempatik gelen güçlü bonus.' },
        { name: 'Sadece 1 Adet Kullanılmış Peçete', icon: '🧻', slot: 'Gizli Bonus', rarity: 'Riskli', power: 12, tags: ['troll'], desc: 'Acı bir tecrübe... En azından güldürdü!' }
      ]
    }
  ],

  wildcards: [
    {
      id: 'discount50',
      name: '%50 İndirim Kuponu',
      icon: '🏷️',
      desc: 'Aktif ettiğinde o tur eşyayı kazanırsan ödeyeceğin tutarın yarısı iade edilir (yukarı yuvarlanır)!',
      short: '%50 İndirim'
    },
    {
      id: 'grant4',
      name: '+$4 Ekstra Bütçe',
      icon: '💵',
      desc: 'Kullanıldığında bütçene anında +$4 ekler!',
      short: '+$4 Hibe'
    },
    {
      id: 'freeze',
      name: 'Rakibi Sustur (1 Tur)',
      icon: '🧊',
      desc: 'Kullanıldığında rakip bu tur boyunca teklif veremez (Sadece Klasik/Karışık turda)!',
      short: 'Rakibi Kilitle'
    }
  ]
};
