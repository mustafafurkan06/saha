// ===== 38-0 TAKIM & DÖNEM VERİTABANI =====
// Her takım: { id, name, eras: { dönem: [playerNames] } }
// Dönemler: '1990lar','2000ler','2010lar','2020ler'

const TEAMS_ERA = [
  {
    id: 'gs',
    name: 'Galatasaray',
    eras: {
      '1990lar': ['Hakan Şükür','Gheorghe Hagi','Cláudio Taffarel','Gheorghe Popescu','Ergün Penbe','Okan Buruk','Ümit Davala','Arif Erdem','Emre Belözoğlu','Suat Kaya','Fatih Akyel'],
      '2000ler': ['Hakan Şükür','Gheorghe Hagi','Cláudio Taffarel','Ümit Davala','Emre Belözoğlu','Okan Buruk','Arif Erdem','Ergün Penbe','Suat Kaya','Bülent Korkmaz','Fatih Akyel'],
      '2010lar': ['Fernando Muslera','Wesley Sneijder','Didier Drogba','Felipe Melo','Selçuk İnan','Burak Yılmaz','Hamit Altıntop','Sabri Sarıoğlu','Semih Kaya','Emmanuel Eboué','Fernando'],
      '2020ler': ['Victor Osimhen','Mauro Icardi','Barış Alper Yılmaz','Lucas Torreira','Davinson Sánchez','Gabriel Sara','Abdülkerim Bardakcı','Roland Sallai','Kaan Ayhan','Elias Jelert','Yunus Akgün']
    }
  },
  {
    id: 'fb',
    name: 'Fenerbahçe',
    eras: {
      '1990lar': ['Rüştü Reçber','Uche Okechukwu','Oğuz Çetin','Aykut Kocaman','Elvir Bolić','Hakan Tecimer','Abdullah Ercan','Murat Yakın','Høg','Kemalettin Şentürk','İlker Yağcıoğlu'],
      '2000ler': ['Rüştü Reçber','Roberto Carlos','Alex de Souza','Pierre van Hooijdonk','Fernandão','Nicolas Anelka','Tuncay Şanlı','Tümer Metin','Stephen Appiah','Luciano','Yozgatlanoğlu'],
      '2010lar': ['Volkan Demirel','Alex de Souza','Diego','Caner Erkin','Dirk Kuyt','Raul Meireles','Emenike','Webó','Cristian Baroni','Gökhan Gönül','Bruno Alves'],
      '2020ler': ['Edin Džeko','Dušan Tadić','Fred','Youssef En-Nesyri','Sebastian Szymański','İrfan Can Kahveci','Alexander Djiku','Dominik Livaković','Mert Müldür','Çağlar Söyüncü','Bright Osayi-Samuel']
    }
  },
  {
    id: 'bjk',
    name: 'Beşiktaş',
    eras: {
      '1990lar': ['Nevri','Recep Çetin','Mehmet Özdilek','Fani Madida','Ertuğrul Sağlam','Sergen Yalçın','Ali Günçar','MHK','Osvaldo Nartallo','Kaan Dobra','Yalçın Başol'],
      '2000ler': ['Muhammet Kurtuluş','Sergen Yalçın','İbrahim Üzülmez','Daniel Pancu','Talin','Ahmet Yıldırım','Tümer Metin','Robertholm','Ronaldo','Mustafa Doğan','Ijpodjo'],
      '2010lar': ['Ricardo Quaresma','Mario Gómez','Mircea Lucescu','Anderson Talisca','Oğuzhan Özyakup','Cenk Tosun','Pepe','Adriano Correia','Atiba Hutchinson','Ryan Babel','Domagoj Vida'],
      '2020ler': ['Ciro Immobile','Rafa Silva','Milot Rashica','Semih Kılıçsoy','Gedson Fernandes','Gabriel Paulista','Arthur Masuaku','Mert Günok','João Mário','Cher Ndour','Emirhan Topçu']
    }
  },
  {
    id: 'ts',
    name: 'Trabzonspor',
    eras: {
      '1990lar': ['Şenol Güneş','Hami Mandıralı','Şota Arveladze','Ogün Temizkanoğlu','Lemi Çelik','Erhan Bora','Cem Özcan','Orhan Kaynak','İskender Eroğlu','Abdullah Aslan','V Zahori'],
      '2000ler': ['Fatih Tekke','Gökdeniz Karadeniz','Roland','Kily','Marcelinho','Hakan Ateş','Ceyhun Eriş','Serdar Balcı','Erman Özgür','Eren Şen','Giray Kaçar'],
      '2010lar': ['Burak Yılmaz','Oğuzhan Özyakup','Oscar Cardozo','Calej Wang','Emre Güngör','Didier Zokora','Olcan Adın','Stéphane Mbia','José Bosingwa','Mondragon','Henrique'],
      '2020ler': ['Paul Onuachu','Trezeguet','Batista Mendy','Ugurcan Çakır','Edin Višća','Eren Elmalı','John Lundstram','Anthony Nwakaeme','Stefan Savić','Cihan Çanak','Okay Yokuşlu']
    }
  },
  {
    id: 'mke',
    name: 'MKE Ankaragücü',
    eras: {
      '1990lar': ['Adnan Aslan','Hakan Keleş','Rıdvan Dilan','Sinan Öz','Tuna Güney','İmdat Aslan','Murat Bölükbaşı','Muhammet Yılmaz','Cemal Aydın','Gökhan Baran','Şenol Öztürk'],
      '2000ler': ['Todorov','Seymen','Vágner Love','Eduard Cebotaryan','D.,İbrahim','Okan Kaya','Mustafa Sarp','Petrisor','İlyas Aslan','Lídio','Jan Nowak'],
      '2010lar': ['Johansen','Dani Güiza','Emre Güner','Turgut Doğan','Sezgin Yıldırım','Aydın Karabulut','Özgür Çelik','Kaan Akyüz','Uğur Demirok','Hakan Aslantaş','Şenol Akın'],
      '2020ler': ['Gelson Dala','Olimpiu Moruțan','Emre Kılınç','Uroš Radaković','Ali Kaan Güner','Federico Macheda','Marcio','Anthony Karić','Stelios Kitsiou','Atakan Çankaya','Yılmaz Çiftçi']
    }
  },
  {
    id: 'gra',
    name: 'Göztepe',
    eras: {
      '1990lar': ['Zafer Özkan','Ümit Karan','Serhat Akın','Feti Okuroğlu','Mehmet Yılmaz','Süleyman Öz','Aslan Yüksekkaya','Ali Özel','Ahmet Arslan','İbrahim Eren','Celal Aydemir'],
      '2000ler': ['Ümit Karan','Zafer Özkan','Ali Sakal','Serkan Aykut','Bahaddin','Shandor','Burak Yılmaz','Erol Bulut','Nazım','Sezgin Yıldırım','Rıdvan Aslan'],
      '2010lar': ['Adis Jahović','Hugo Rodallega','Castro','Napoleoni','Halil Akbunar','Tarkan Serbest','Marko','Gassama','Berkan Emir','Poko','Palmer'],
      '2020ler': ['Rômulo','Kenan Özer','Makana','Taha Altıkardeş','Mame Diouf','İsmail Köybaşı','Oğuzhan Yılmaz','Kubilay Sönmez','Yalçın Kayan','Michele','Dino Arslan']
    }
  },
  {
    id: 'bursa',
    name: 'Bursaspor',
    eras: {
      '1990lar': ['Ziyaettin Aydın','Bülent Ersoy','Erkan Özbey','Mesut Şen','Ali Nail Durmuş','Ramazan Salman','İsmail Güler','Okan Yılmaz','Sinan Kılıç','Murat Sözkesen','Yunus Şimşek'],
      '2000ler': ['Serdar Aysan','Fatih Duman','Burak Kocabey','Okan Yılmaz','Mert Korkmaz','Erkan Taşkıran','Caner Aydın','Sercan Yıldırım','Ali Tandoğan','Tuncay Şanlı','Veli K.'],
      '2010lar': ['Pablo Batalla','Fernandão','Sercan Yıldırım','Ozan İpek','Milan Škriniar','Volkan Şen','Okan Kodou','Stanley','Bellver','Ceyhun Gülselam','Turgay Bahadır'],
      '2020ler': ['Batuhan Ünver','Emirhan İlk','Oğuzhan Yokuşlu','İsmail Akgün','Oktay Kaya','Eren Güler','Enes Önder','Yavuz Özkan','Alican Özfesli','Berke Can','Muhammet Demir']
    }
  },
  {
    id: 'konya',
    name: 'Konyaspor',
    eras: {
      '2010lar': ['Aykut Kocaman','Dimata','Bourabia','Hadžiahmetović','Miloš','Jadson','Krkleš','Nejc Skubic','Aleksandrov','Gökhan Töre','Rodallega'],
      '2020ler': ['Sokol Cikalleshi','Soner Dikmen','Uğur Can','Amir Hadžiahmetović','Domagoj Pavičić','Zemerart','Robert Murić','Bruno Paz','Francisco Calvo','Adil Demirbağ','İbrahim Sehic']
    }
  },
  {
    id: 'sivas',
    name: 'Sivasspor',
    eras: {
      '2010lar': ['Aatif Chahechouhe','Michael Eneramo','Milan Borjan','Ziya Erdal','Ricardo Pedriel','Pasa','Ümit Kurt','Kadir Bekmezci','Hakan Balta','Jakub Navrátil','Ceyhun Eris'],
      '2020ler': ['Max Gradel','Olarenwaju Kayode','Mustapha Yatabaré','Hakan Arslan','Uğur Çiftçi','Ziya Erdal','Abdoulaye','Kader Keita','Enes Durmuş','Samu Sáiz','F.Torun']
    }
  },
  {
    id: 'alanya',
    name: 'Alanyaspor',
    eras: {
      '2010lar': ['Papiss Cissé','Emre Akbaba','Haydar Yılmaz','Welinton','Munjron','Giannis','Sacko','Fabrice','Taha Yalçıner','Douglas','Akın Aydın'],
      '2020ler': ['Efkan Bekiroğlu','João Novais','Wilson','Neco','Sör','Cavaleiro','Florent Hadergjonaj','Fatih Aksoy','Oğuz Aydın','Javi Montero','Rony']
    }
  },
  {
    id: 'kayseri',
    name: 'Kayserispor',
    eras: {
      '2010lar': ['Bobo','Pablo Mouche','Savaş Yıldırım','Diego Barreto','Nordin Amrabat','Umut Bulut','Okan Yıldız','Eneramo','Gökhan Dinç','Cristian','Donk'],
      '2020ler': ['Mame Thiam','Miguel Cardoso','Ramazan Civelek','Z. Kemen','M. Nazon','B. Yıldırım','A. Bağcı','O. Hosseini','Ali Karimi','J. Lorik','Carlos Mané']
    }
  },
  {
    id: 'ist_bsk',
    name: 'İstanbul Başakşehir',
    eras: {
      '2010lar': ['Edin Višća','Mossoró','Emre Belözoğlu','Arda Turan','Cláudio Winck','Alexandru Epureanu','Mahmut Tekdemir','Demba Ba','Robinho','Mamuka Kobakhidze','Visca'],
      '2020ler': ['Danijel Aleksić','Mahmut Tekdemir','Berkay Özcan','Visca','Ömer Ali Şahiner','Lucas Biglia','Ahmed Kutucu','Serdar Gürler','Almadén','Hasan Ali Kaldırım','Volkan Babacan']
    }
  },
  {
    id: 'gazi',
    name: 'Gaziantep FK',
    eras: {
      '2010lar': ['Alexandr Pesic','Ahmed Oğuz','İbrahim Kaya','Barış Yardımcı','Umut Deniz','Marmol','Muhammed Demir','Cezmi','Okan Yılmaz','Tosic','Gnegneri'],
      '2020ler': ['Maxim','Furkan Söylemez','Babuş','João Figueiredo','Alexandru Maxim','Ogün Özçiçek','Erdal Sönmez','Marko Jevtović','Nikos','Àngel','Ochiro']
    }
  },
  {
    id: 'antep',
    name: 'Gaziantepspor (Eski)',
    eras: {
      '1990lar': ['Hakan Öztürk','İsmail Güner','Ergun Özkan','Selim Yıldız','Erol Tufan','Turgay Tüfekçi','Yılmaz Karan','Fahrettin Çelik','Mehmet Ali','Cemal Coşkun','Hasan Yıldırım'],
      '2000ler': ['Tabatze','Marius','Bekir Gök','Kerim Alıcı','Ramazan Kılıç','Kaya Kaya','İlhan Şen','Serdar Kılıç','İlhan Eren','Bülent Öztürk','Olcan']
    }
  },
  {
    id: 'bolu',
    name: 'Boluspor',
    eras: {
      '1990lar': ['Ertan Ay','Yasin Köse','Mehmet Nas','Ali Pektaş','İbrahim Yılmaz','Rıza İşler','Hakan Bayram','Muhammet Uğur','Serkan Bakan','Özgür Şahin','Murat Ateş'],
      '2000ler': ['Caner Gümüş','Öner Kılıç','Fatih Şen','Burak Eren','Uğur Işıklar','Kaan Akgün','Ozan Kaya','Mert Yıldırım','Volkan Aslan','Emre Durmuş','Serdar Özmen']
    }
  },
  {
    id: 'denizli',
    name: 'Denizlispor',
    eras: {
      '1990lar': ['Raşit Çetiner','Mustafa Yalçın','Güray Öztürk','Hüseyin Yılmaz','Serhat Güler','Niyazi Kaya','Ali İlk','İbrahim Aslan','Yüksel Kılıç','Murat Öztürk','Mehmet Öz'],
      '2000ler': ['Roman Kratochvíl','Mustafa Özkan','Uğur Kılıç','Savaş Demir','Özcan Yıldız','Ertuğrul Kaya','Fatih Eren','Yaşar Yılmaz','Coşkun Birdal','Hakan Duman'],
      '2010lar': ['Hugo Rodallega','Cenk Gönen','Z Binya','Víctor Vitolo','İsmail Aydın','Lima','Biseswar','Sapunaru','Özkan Subaşı','Taha Can','Kudsi']
    }
  },
  {
    id: 'adana',
    name: 'Adanaspor',
    eras: {
      '1990lar': ['Recep Aslan','Yasin Öz','Kemal Yıldız','Cemal Kaya','Uğur Yılmaz','Mustafa Durmuş','İbrahim Tuna','Okan Güler','Seyit Aydın','Ali Sönmez','Murat Özdemir'],
      '2000ler': ['Fevzi Aslan','Gökhan Şen','Tarık Daş','Okan Öztürk','İlhan Aydın','Cihan Kaya','Mert Kılıç','Ufuk Gür','Emre Yılmaz','Burak Özkan','Hakan Aslan'],
      '2010lar': ['Magaye Gueye','Renan Foguinho','Vinicius','Oğuzhan Yıldırım','Didier Zokora','Mbilla','Ethem Pülgir','Roni','Gani','Uğur Çetinkaya','Canpolat']
    }
  },
  {
    id: 'adiyaman',
    name: 'Adıyamanspor',
    eras: {
      '1990lar': ['Cemal Aslan','Halil İbrahim Yıldız','Muharrem Güler','Yasin Öztürk','Fatih Kaya','Murat Durmaz','Ali Yılmaz','Mehmet Tuna','Gökhan Şimşek','Serkan Demir','Okan Bulut']
    }
  },
  {
    id: 'malatya',
    name: 'Malatyaspor / Yeni Malatyaspor',
    eras: {
      '2010lar': ['Adem Büyük','Gökhan Töre','Issiar Dia','Khalid Boutaïb','Moryké Fofana','Fabien Farnolle','Güray Vural','Eren Tozlu','Murat Yıldırım','Bülent Cevahir','Pereira'],
      '2020ler': ['Mounir Chouiar','Noussair','Jhon','B Gamba','Emre Kılınç','Özer Özdemir','Semih Kaya','Wallace','Kenan Özer','Barış Başdaş','Sadık Çiftpınar']
    }
  },
  {
    id: 'rus',
    name: 'Rizespor',
    eras: {
      '2010lar': ['Kıvanç Karakaş','Ludy Obraniak','Oğuzhan Kılıç','Ali Karakaya','Jry','Sercan Kaya','Turgut Doğan','Robin Yalçın','Engin Songün','Dimitar Makriev','Florin Cernat'],
      '2020ler': ['Joel Pohjanpalo','Adolfo Gaich','Mithat Pala','Bennasser','Emir Han','Aziz Eraltay','Eren Albayrak','Gökhan Gönül','Yannick Bolasie','Zeki Yıldırım','Murat Sağlam']
    }
  },
  {
    id: 'fatih',
    name: 'Fatih Karagümrük',
    eras: {
      '2020ler': ['Fabio Borini','Mbaye Diagne','Maggio','Ahmed Musa','Samed Onur','Niklas','Lucas','Vincenzo','Florent Hadergjonaj','Emre Mor','Lawrence']
    }
  },
  {
    id: 'pendik',
    name: 'Pendikspor',
    eras: {
      '2020ler': ['Halil Akbunar','Thuram','Wdow','Murat Akşit','Erencan Yardımcı','Erdem Can','Gökhan Kardeş','Serkan Asan','Nurullah Kaya','Ali Özgür','Mert Miraç']
    }
  },
  {
    id: 'adademir',
    name: 'Adana Demirspor',
    eras: {
      '2020ler': ['Mario Balotelli','Younès Belhanda','Nani','Jonjo Shelvey','David Akintola','Yusuf Sarı','Kévin Rodrigues','İsmail Çokçalış','Andrew Gravillon','Badou Ndiaye','Benjamin Stambouli']
    }
  },
  {
    id: 'antalyaspor',
    name: 'Antalyaspor',
    eras: {
      '2010lar': ['Samuel Eto\'o','Moussa Sow','Diego Angelo','Luis Pedro Cavanda','Sandro','Chico','Jean Makoun','Can Arslan','Zeki Yıldırım','Deniz Kadah','Sakıb Aytaç'],
      '2020ler': ['Safouri','Bünyamin Balcı','Erdal Rakip','Sam Larsson','Admir Mehmedi','Alperen Uysal','Naldo','Haji Wright','Fernando','Britt Assombalonga','Luiz Adriano']
    }
  },
  {
    id: 'hatay',
    name: 'Hatayspor',
    eras: {
      '2020ler': ['Carlos Strandberg','Ayoub El Kaabi','Aaron Boupendza','Abdullah Yiğiter','Saba Lobjanidze','Kamil Ahmet Çörekçi','Falaye Sacko','İbrahim Özbay','Dylan Saint-Louis','Mehdi Boudjemaa','Milan Ristovski']
    }
  },
  {
    id: 'kasımpaşa',
    name: 'Kasımpaşa',
    eras: {
      '2010lar': ['Ryan Donk','Eren Derdiyok','André Castro','Tunay Torun','Adem Büyük','Haris Medunjanin','Veysel Sarı','Kenan Şahin','Barış Başdaş','Kévin Boateng','Mamadou Niang'],
      '2020ler': ['Michał Trąbka','Feyzi Yıldırım','Mamadou Fall','Florent Hadergjonaj','Haris Hajradinović','Tunay Torun','Mortadha Ben Ouanes','Selim Dilli','Blessing Eleke','Raoul Petretta','Yasin Özcan']
    }
  },
  {
    id: 'samsun',
    name: 'Samsunspor',
    eras: {
      '2020ler': ['Mickaël Tırpan','Rick van Drongelen','Soner Gönül','Zeki Yavru','Cihan Kahraman','Ali Öztürk','Muhammed Gümüşkaya','Lubomir Satka','Moussa Guel','Carlo Holse','Erhan Kartal']
    }
  },
  {
    id: 'eyup',
    name: 'Eyüpspor',
    eras: {
      '2020ler': ['Fredrik Midtsjø','Mame Thiam','Ahmed Kutucu','Robin Yalçın','Tayfur Bingöl','Caner Erkin','Emre Mor','Ömer Bayram','Mete Kaan Demir','Berke Özcan','Sinan Kurt']
    }
  },
{
    id: 'bodrum',
    name: 'Bodrumspor',
    eras: {
      '2020ler': ['Gökçen Akgün','Hakan Özmert','Erkan Değişmez','Berkay Samancı','Oğuzcan Kesgin','Samet Yalçın','Ali Aytemur','Celal Dumanlı','Musa Şahindere','Eren Albayrak','Ege Bilsel']
    }
  }
];

// Hem 38-0.html hem de admin statik panel (admin/public/static.html) tarafından
// kullanılabilmesi için TEAMS_ERA'yı window'a da atıyoruz.
if (typeof window !== 'undefined') {
  window.TEAMS_ERA = TEAMS_ERA;
}
