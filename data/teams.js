// ===== 38-0 TAKIM & DÖNEM VERİTABANI =====
// Her takım: { id, name, eras: { dönem: [ {name,pos,ovr} ] } }
// Dönemler: '1990-2000','2000-2010','2010-2020','2020-2026'
// Kadro: 22 kişi — her mevkinin ana oyuncusu + yedeği (gerçek dönem kadrolarından derlendi).

const TEAMS_ERA = [
  {
    id: 'gs', name: 'Galatasaray',
    eras: {
      '1990-2000': [
        {name:'Hakan Demirbaş',pos:'Kaleci',ovr:74},{name:'Cláudio Taffarel',pos:'Kaleci',ovr:79},
        {name:'Gheorghe Popescu',pos:'Stoper',ovr:80},{name:'Bülent Korkmaz',pos:'Stoper',ovr:78},{name:'Mert Korkmaz',pos:'Stoper',ovr:74},{name:'Gheorghe Filipescu',pos:'Stoper',ovr:74},{name:'Alper Tevfik İnceefe',pos:'Stoper',ovr:73},{name:'Kılımcı',pos:'Stoper',ovr:71},
        {name:'Ergün Penbe',pos:'Sol Bek',ovr:76},{name:'Hakan Ünsal',pos:'Sol Bek',ovr:75},
        {name:'Ümit Davala',pos:'Sağ Bek',ovr:75},{name:'Edgar van Gobbel',pos:'Sağ Bek',ovr:74},
        {name:'Tugay Kerimoğlu',pos:'Ön Libero',ovr:79},{name:'Suat Kaya',pos:'Ön Libero',ovr:75},
        {name:'Emre Belözoğlu',pos:'Orta Saha',ovr:77},{name:'Evren Turhan',pos:'Orta Saha',ovr:74},
        {name:'Gheorghe Hagi',pos:'On Numara',ovr:86},{name:'Hasan Şaş',pos:'On Numara',ovr:76},
        {name:'Okan Buruk',pos:'Sol Kanat',ovr:77},
        {name:'Ilie',pos:'Sağ Kanat',ovr:75},
        {name:'Hakan Şükür',pos:'Forvet',ovr:86},{name:'Arif Erdem',pos:'Forvet',ovr:79}
      ],
      '2000-2010': [
        {name:'Faryd Mondragón',pos:'Kaleci',ovr:77},{name:'Aykut Erçetin',pos:'Kaleci',ovr:73},
        {name:'Tomas',pos:'Stoper',ovr:75},{name:'Abdoulaye Song',pos:'Stoper',ovr:77},{name:'Emre Aşık',pos:'Stoper',ovr:77},{name:'Servet Çetin',pos:'Stoper',ovr:76},{name:'Gökhan Zan',pos:'Stoper',ovr:75},
        {name:'Hakan Balta',pos:'Sol Bek',ovr:75},{name:'Ergün Penbe',pos:'Sol Bek',ovr:74},
        {name:'Sabri Sarıoğlu',pos:'Sağ Bek',ovr:75},{name:'Ümit Davala',pos:'Sağ Bek',ovr:73},
        {name:'Mehmet Topal',pos:'Ön Libero',ovr:78},{name:'Ayhan Akman',pos:'Ön Libero',ovr:77},
        {name:'Lincoln',pos:'On Numara',ovr:82},{name:'Arda Turan',pos:'On Numara',ovr:80},
        {name:'Hasan Şaş',pos:'Sol Kanat',ovr:76},{name:'Barış Özbek',pos:'Sol Kanat',ovr:74},
        {name:'Tuncay Şanlı',pos:'Sağ Kanat',ovr:79},{name:'Harry Kewell',pos:'Sol Kanat',ovr:79},
        {name:'Hakan Şükür',pos:'Forvet',ovr:83},
        {name:'Necati Ateş',pos:'Forvet',ovr:78},{name:'Milan Baroš',pos:'Forvet',ovr:81}
      ],
      '2010-2020': [
        {name:'Fernando Muslera',pos:'Kaleci',ovr:85},{name:'Eray İşcan',pos:'Kaleci',ovr:72},
        {name:'Chedjou',pos:'Stoper',ovr:79},{name:'Semih Kaya',pos:'Stoper',ovr:76},{name:'Gökhan Zan',pos:'Stoper',ovr:75},{name:'Denayer',pos:'Stoper',ovr:77},
        {name:'Alex Telles',pos:'Sol Bek',ovr:82},{name:'Hakan Balta',pos:'Sol Bek',ovr:74},
        {name:'Eboué',pos:'Sağ Bek',ovr:76},{name:'Sabri Sarıoğlu',pos:'Sağ Bek',ovr:74},
        {name:'Felipe Melo',pos:'Ön Libero',ovr:82},{name:'Selçuk İnan',pos:'Ön Libero',ovr:80},
        {name:'Hamit Altıntop',pos:'Orta Saha',ovr:78},{name:'Ceyhun Gülselam',pos:'Orta Saha',ovr:74},
        {name:'Wesley Sneijder',pos:'On Numara',ovr:86},{name:'Emre Çolak',pos:'On Numara',ovr:76},
        {name:'Bruma',pos:'Sol Kanat',ovr:80},{name:'Yasin Öztekin',pos:'Sol Kanat',ovr:76},
        {name:'Nordin Amrabat',pos:'Sağ Kanat',ovr:78},{name:'Veysel Sarı',pos:'Sağ Kanat',ovr:75},
        {name:'Burak Yılmaz',pos:'Forvet',ovr:82},{name:'Didier Drogba',pos:'Forvet',ovr:85}
      ],
      '2020-2026': [
        {name:'Fernando Muslera',pos:'Kaleci',ovr:84},{name:'Fatih Öztürk',pos:'Kaleci',ovr:73},
        {name:'Davinson Sánchez',pos:'Stoper',ovr:82},{name:'Abdülkerim Bardakçı',pos:'Stoper',ovr:79},{name:'Kaan Ayhan',pos:'Stoper',ovr:77},{name:'Victor Nelsson',pos:'Stoper',ovr:78},
        {name:'Kazımcan Karataş',pos:'Sol Bek',ovr:76},{name:'Ömer Bayram',pos:'Sol Bek',ovr:73},
        {name:'Sacha Boey',pos:'Sağ Bek',ovr:81},{name:'Derrick Köhn',pos:'Sağ Bek',ovr:77},
        {name:'Lucas Torreira',pos:'Ön Libero',ovr:82},{name:'Berkan Kutlu',pos:'Ön Libero',ovr:77},
        {name:'Gabriel Sara',pos:'Orta Saha',ovr:85},{name:'Taylan Bulut',pos:'Orta Saha',ovr:74},
        {name:'Dries Mertens',pos:'On Numara',ovr:82},{name:'Wilfried Zaha',pos:'On Numara',ovr:83},
        {name:'Kerem Aktürkoğlu',pos:'Sol Kanat',ovr:81},{name:'Yunus Akgün',pos:'Sol Kanat',ovr:78},
        {name:'Barış Alper Yılmaz',pos:'Sağ Kanat',ovr:79},{name:'Hakim Ziyech',pos:'Sağ Kanat',ovr:82},
        {name:'Mauro Icardi',pos:'Forvet',ovr:84},{name:'Victor Osimhen',pos:'Forvet',ovr:87}
      ]
    }
  },
  {
    id: 'fb', name: 'Fenerbahçe',
    eras: {
      '1990-2000': [
        {name:'Rüştü Reçber',pos:'Kaleci',ovr:82},{name:'Murat Şahin',pos:'Kaleci',ovr:72},
        {name:'Ikechukwu Okechukwu',pos:'Stoper',ovr:74},{name:'Mikkjal Hoegh',pos:'Stoper',ovr:75},{name:'Murat Yakın',pos:'Stoper',ovr:76},{name:'Mustafa Doğan',pos:'Stoper',ovr:74},
        {name:'Erhan Akbaş',pos:'Sol Bek',ovr:73},{name:'Rıdvan',pos:'Sol Bek',ovr:75},
        {name:'Dimas',pos:'Sağ Bek',ovr:75},{name:'Aytaç Aksoy',pos:'Sağ Bek',ovr:72},
        {name:'Moshoeu',pos:'Ön Libero',ovr:76},{name:'Uğur Tütüneker',pos:'Ön Libero',ovr:77},
        {name:'Tanju Çolak',pos:'Forvet',ovr:81},{name:'Diyadin',pos:'Orta Saha',ovr:73},
        {name:'Erol Bulut',pos:'Orta Saha',ovr:74},{name:'Oğuz Çetin',pos:'On Numara',ovr:79},
        {name:'Tolga Sağlam',pos:'Sol Kanat',ovr:73},{name:'Ercan',pos:'Sol Kanat',ovr:72},
        {name:'Elvir Baljić',pos:'Sağ Kanat',ovr:77},{name:'Sergen Yalçın',pos:'Sağ Kanat',ovr:80},
        {name:'Elvir Bolić',pos:'Forvet',ovr:79},{name:'Moldovan',pos:'Forvet',ovr:77}
      ],
      '2000-2010': [
        {name:'Volkan Demirel',pos:'Kaleci',ovr:82},{name:'Rüştü Reçber',pos:'Kaleci',ovr:82},
        {name:'Diego Lugano',pos:'Stoper',ovr:82},{name:'Servet',pos:'Stoper',ovr:76},{name:'Ömer Akyel',pos:'Stoper',ovr:74},
        {name:'Ümit Özat',pos:'Sol Bek',ovr:75},{name:'Caner Erkin',pos:'Sol Bek',ovr:78},
        {name:'Gökhan Gönül',pos:'Sağ Bek',ovr:79},{name:'Önder',pos:'Sağ Bek',ovr:73},
        {name:'Mehmet Aurélio',pos:'Ön Libero',ovr:79},{name:'Selçuk Şahin',pos:'Ön Libero',ovr:75},
        {name:'Alex de Souza',pos:'Orta Saha',ovr:87},{name:'Cristian Baroni',pos:'Orta Saha',ovr:79},
        {name:'Diego',pos:'On Numara',ovr:84},{name:'Roberto Carlos',pos:'Sol Bek',ovr:82},
        {name:'Miroslav Stoch',pos:'Sol Kanat',ovr:80},{name:'Uğur Boral',pos:'Sol Kanat',ovr:74},
        {name:'Nani',pos:'Sağ Kanat',ovr:84},{name:'Deivid',pos:'Sağ Kanat',ovr:78},
        {name:'Semih Şentürk',pos:'Forvet',ovr:78},{name:'Daniel Güiza',pos:'Forvet',ovr:79},{name:'Mamadou Niang',pos:'Forvet',ovr:78}
      ],
      '2010-2020': [
        {name:'Volkan Demirel',pos:'Kaleci',ovr:82},{name:'Mert Günok',pos:'Kaleci',ovr:77},
        {name:'Bruno Alves',pos:'Stoper',ovr:79},{name:'Simon Kjær',pos:'Stoper',ovr:81},{name:'Egemen Korkmaz',pos:'Stoper',ovr:75},{name:'Michal Kadlec',pos:'Stoper',ovr:76},
        {name:'Caner Erkin',pos:'Sol Bek',ovr:80},{name:'Hasan Ali Kaldırım',pos:'Sol Bek',ovr:77},
        {name:'Gökhan Gönül',pos:'Sağ Bek',ovr:79},{name:'Şener Özbayraklı',pos:'Sağ Bek',ovr:76},
        {name:'Mehmet Topal',pos:'Ön Libero',ovr:79},{name:'Josef de Souza',pos:'Ön Libero',ovr:79},
        {name:'Emre Belözoğlu',pos:'Orta Saha',ovr:78},
        {name:'Diego Ribas',pos:'On Numara',ovr:83},{name:'Giuliano',pos:'On Numara',ovr:81},
        {name:'Nani',pos:'Sol Kanat',ovr:83},{name:'Alper Potuk',pos:'Sol Kanat',ovr:77},
        {name:'Miroslav Stoch',pos:'Sağ Kanat',ovr:80},{name:'Jeremain Lens',pos:'Sağ Kanat',ovr:79},
        {name:'Robin van Persie',pos:'Forvet',ovr:85},{name:'Roberto Soldado',pos:'Forvet',ovr:81},{name:'Fernandão',pos:'Forvet',ovr:78}
      ],
      '2020-2026': [
        {name:'Dominik Livaković',pos:'Kaleci',ovr:84},{name:'İrfan Can Eğribayat',pos:'Kaleci',ovr:75},
        {name:'Alexander Djiku',pos:'Stoper',ovr:80},{name:'Çağlar Söyüncü',pos:'Stoper',ovr:79},{name:'Milan Škriniar',pos:'Stoper',ovr:82},{name:'Attila Szalai',pos:'Stoper',ovr:77},
        {name:'Filip Oosterwolde',pos:'Sol Bek',ovr:77},{name:'Ferdi Kadıoğlu',pos:'Sol Bek',ovr:80},
        {name:'Nazım Sangaré',pos:'Sağ Bek',ovr:76},{name:'Osayi-Samuel',pos:'Sağ Bek',ovr:78},
        {name:'Fred',pos:'Ön Libero',ovr:82},{name:'Amrabat',pos:'Ön Libero',ovr:79},
        {name:'İsmail Yüksek',pos:'Orta Saha',ovr:78},{name:'Talisca',pos:'Orta Saha',ovr:83},
        {name:'Dušan Tadić',pos:'On Numara',ovr:83},{name:'Sebastian Szymański',pos:'On Numara',ovr:82},
        {name:'Anthony Saint-Maximin',pos:'Sol Kanat',ovr:82},{name:'Arda Güler',pos:'Sol Kanat',ovr:84},
        {name:'Cengiz Ünder',pos:'Sağ Kanat',ovr:79},{name:'İrfan Can Kahveci',pos:'Sağ Kanat',ovr:78},
        {name:'Edin Džeko',pos:'Forvet',ovr:82},{name:'Youssef En-Nesyri',pos:'Forvet',ovr:81}
      ]
    }
  }
  ,
  {
    id: 'bjk', name: 'Beşiktaş',
    eras: {
      '1990-2000': [
        {name:'Rüştü Reçber',pos:'Kaleci',ovr:80},{name:'Mrmić',pos:'Kaleci',ovr:74},
        {name:'Recep Çetin',pos:'Stoper',ovr:78},{name:'Alpay Özalan',pos:'Stoper',ovr:76},{name:'Fikret Topçu',pos:'Stoper',ovr:74},{name:'Bekir Ataman',pos:'Stoper',ovr:72},
        {name:'Zafer',pos:'Sol Bek',ovr:73},{name:'A. Günçar',pos:'Sol Bek',ovr:72},
        {name:'Metin Topraktepe',pos:'Sağ Bek',ovr:74},{name:'Fazlı Tuncay',pos:'Sağ Bek',ovr:72},
        {name:'Tayfur Havutçu',pos:'Ön Libero',ovr:76},{name:'Ertuğrul Sağlam',pos:'Ön Libero',ovr:76},
        {name:'Mehmet Tekin',pos:'Orta Saha',ovr:76},{name:'Iliya Yankov',pos:'Orta Saha',ovr:75},
        {name:'Sergen Yalçın',pos:'On Numara',ovr:82},{name:'Feyyaz Uçar',pos:'On Numara',ovr:77},
        {name:'Metin Tekin',pos:'Sol Kanat',ovr:77},{name:'Ahmet Dursun',pos:'Sol Kanat',ovr:75},
        {name:'Tümer Metin',pos:'Sağ Kanat',ovr:77},{name:'Mehmet Özdilek',pos:'Sağ Kanat',ovr:79},
        {name:'Oktay Derelioğlu',pos:'Forvet',ovr:79},{name:'Daniel Amokachi',pos:'Forvet',ovr:78}
      ],
      '2000-2010': [
        {name:'Rüştü Reçber',pos:'Kaleci',ovr:81},{name:'Hakan Arıkan',pos:'Kaleci',ovr:73},{name:'Cenk Gönen',pos:'Kaleci',ovr:76},
        {name:'Zago',pos:'Stoper',ovr:77},{name:'Ahmet Yıldırım',pos:'Stoper',ovr:75},{name:'Ronaldo Guiaro',pos:'Stoper',ovr:76},
        {name:'Ali Üzülmez',pos:'Sol Bek',ovr:76},{name:'İbrahim Doğantez',pos:'Defans',ovr:75},
        {name:'İbrahim Toraman',pos:'Sağ Bek',ovr:77},{name:'Ahmet Günçar',pos:'Sağ Bek',ovr:72},
        {name:'Tayfur Havutçu',pos:'Ön Libero',ovr:76},{name:'Amaral',pos:'Ön Libero',ovr:76},
        {name:'Matías Delgado',pos:'Orta Saha',ovr:79},{name:'Tümer Metin',pos:'Orta Saha',ovr:78},
        {name:'Sergen Yalçın',pos:'On Numara',ovr:81},{name:'Nihat Kahveci',pos:'On Numara',ovr:80},
        {name:'Ahmet Dursun',pos:'Sol Kanat',ovr:76},{name:'İlhan Mansız',pos:'Kanat',ovr:77},
        {name:'Ricardo Quaresma',pos:'Sağ Kanat',ovr:84},{name:'Daniel Pancu',pos:'Kanat',ovr:76},
        {name:'Bobô',pos:'Forvet',ovr:82},{name:'Mert Nobre',pos:'Forvet',ovr:79}
      ],
      '2010-2020': [
        {name:'Tolga Zengin',pos:'Kaleci',ovr:79},{name:'Fabricio Agosto',pos:'Kaleci',ovr:76},
        {name:'Pepe',pos:'Stoper',ovr:85},{name:'Duško Tošić',pos:'Stoper',ovr:78},{name:'Aleksandar Mitrović',pos:'Stoper',ovr:76},{name:'Loris Guedes',pos:'Stoper',ovr:74},
        {name:'Caner Erkin',pos:'Sol Bek',ovr:79},{name:'Adriano Correia',pos:'Sol Bek',ovr:77},
        {name:'Gökhan Gönül',pos:'Sağ Bek',ovr:80},{name:'Christian Beck',pos:'Sağ Bek',ovr:75},
        {name:'Atiba Hutchinson',pos:'Ön Libero',ovr:81},{name:'Gary Medel',pos:'Ön Libero',ovr:80},
        {name:'Veli Kavlak',pos:'Orta Saha',ovr:78},{name:'Tolgay Arslan',pos:'Orta Saha',ovr:77},
        {name:'Anderson Talisca',pos:'On Numara',ovr:83},{name:'Oğuzhan Özyakup',pos:'On Numara',ovr:78},
        {name:'Gökhan Töre',pos:'Sol Kanat',ovr:80},{name:'Ryan Babel',pos:'Sol Kanat',ovr:80},
        {name:'Ricardo Quaresma',pos:'Sağ Kanat',ovr:83},{name:'Olcay Şahan',pos:'Sağ Kanat',ovr:78},
        {name:'Cenk Tosun',pos:'Forvet',ovr:81},{name:'Mario Gómez',pos:'Forvet',ovr:83}
      ],
      '2020-2026': [
        {name:'Ersin Destanoğlu',pos:'Kaleci',ovr:79},{name:'Mert Günok',pos:'Kaleci',ovr:78},
        {name:'Welinton Toprak',pos:'Stoper',ovr:78},{name:'Eric Bailly',pos:'Stoper',ovr:79},{name:'Wesley Paulista',pos:'Stoper',ovr:76},{name:'Talha Sanuç',pos:'Stoper',ovr:74},
        {name:'Arthur Masuaku',pos:'Sol Bek',ovr:78},{name:'Rıdvan Yılmaz',pos:'Sol Bek',ovr:76},
        {name:'Valentin Rosier',pos:'Sağ Bek',ovr:78},{name:'Onur Bulut',pos:'Sağ Bek',ovr:75},
        {name:'Gedson Fernandes',pos:'Ön Libero',ovr:81},{name:'Amir Hadžiahmetović',pos:'Ön Libero',ovr:77},
        {name:'Salih Uçan',pos:'Orta Saha',ovr:76},{name:'Bakhtiyor Zaynutdinov',pos:'Orta Saha',ovr:75},
        {name:'João Mário',pos:'On Numara',ovr:80},{name:'Ndour',pos:'On Numara',ovr:76},{name:'Ernest Muçi',pos:'On Numara',ovr:79},
        {name:'Rafa Silva',pos:'Sol Kanat',ovr:83},{name:'Semih Kılıçsoy',pos:'Sol Kanat',ovr:78},
        {name:'Milot Rashica',pos:'Sağ Kanat',ovr:78},{name:'Ciro Immobile',pos:'Forvet',ovr:82},
        {name:'Cenk Tosun',pos:'Forvet',ovr:78}
      ]
    }
  },
  {
    id: 'ts', name: 'Trabzonspor',
    eras: {
      '1990-2000': [
        {name:'M. Aktaş',pos:'Kaleci',ovr:74},{name:'Tolga Zengin',pos:'Kaleci',ovr:74},
        {name:'Temizkanoğlu',pos:'Stoper',ovr:76},{name:'Özköylü',pos:'Stoper',ovr:75},{name:'Rada',pos:'Stoper',ovr:75},{name:'Çimşir',pos:'Stoper',ovr:74},
        {name:'Ercan',pos:'Sol Bek',ovr:73},{name:'Lemi',pos:'Sol Bek',ovr:72},
        {name:'Kınalı',pos:'Sağ Bek',ovr:72},{name:'Ünal Karaman',pos:'Sağ Bek',ovr:77},
        {name:'Kafkas',pos:'Ön Libero',ovr:76},{name:'Seyhan',pos:'Ön Libero',ovr:73},
        {name:'Gökdeniz Karadeniz',pos:'Orta Saha',ovr:76},{name:'M. Yılmaz',pos:'Orta Saha',ovr:74},
        {name:'Romaschenko',pos:'On Numara',ovr:77},{name:'M. Cora',pos:'On Numara',ovr:73},
        {name:'Şota Arveladze',pos:'Sol Kanat',ovr:82},{name:'Mandıralı',pos:'Sol Kanat',ovr:79},
        {name:'İbrahim Yattara',pos:'Sağ Kanat',ovr:78},{name:'Vugrinec',pos:'Sağ Kanat',ovr:77},
        {name:'Fatih Tekke',pos:'Forvet',ovr:78},{name:'Ogün',pos:'Forvet',ovr:75}
      ],
      '2000-2010': [
        {name:'Petkovic',pos:'Kaleci',ovr:75},{name:'Onur Kıvrak',pos:'Kaleci',ovr:78},
        {name:'Temizkanoğlu',pos:'Stoper',ovr:74},{name:'Özköylü',pos:'Stoper',ovr:74},{name:'Dieng',pos:'Stoper',ovr:75},{name:'Cora',pos:'Stoper',ovr:74},
        {name:'D\'Haene',pos:'Sol Bek',ovr:73},{name:'Aurélio',pos:'Sol Bek',ovr:77},
        {name:'Somers',pos:'Sağ Bek',ovr:73},{name:'Çimşir',pos:'Sağ Bek',ovr:74},
        {name:'Ünal Karaman',pos:'Ön Libero',ovr:75},{name:'Kafkas',pos:'Ön Libero',ovr:74},
        {name:'Seyhan',pos:'Orta Saha',ovr:73},{name:'Gökdeniz Karadeniz',pos:'Orta Saha',ovr:78},
        {name:'Andrés Colman',pos:'On Numara',ovr:79},{name:'M. Yılmaz',pos:'On Numara',ovr:74},
        {name:'İbrahim Yattara',pos:'Sol Kanat',ovr:78},{name:'Lemi',pos:'Sol Kanat',ovr:72},
        {name:'Rada',pos:'Sağ Kanat',ovr:74},
        {name:'Fatih Tekke',pos:'Forvet',ovr:79},{name:'Hüseyin Türkmen',pos:'Forvet',ovr:73},{name:'Mandıralı',pos:'Forvet',ovr:74}
      ],
      '2010-2020': [
        {name:'Onur Kıvrak',pos:'Kaleci',ovr:82},{name:'Arda Akbulut',pos:'Kaleci',ovr:73},
        {name:'Mustafa Yumlu',pos:'Stoper',ovr:76},{name:'Emre Güngör',pos:'Stoper',ovr:76},{name:'Uğur Demirok',pos:'Stoper',ovr:77},
        {name:'Emanuel Mas',pos:'Sol Bek',ovr:77},{name:'Ibáñez',pos:'Sol Bek',ovr:75},
        {name:'Bosingwa',pos:'Sağ Bek',ovr:76},{name:'João Pereira',pos:'Sağ Bek',ovr:77},
        {name:'Okay Yokuşlu',pos:'Ön Libero',ovr:78},{name:'Onazi',pos:'Ön Libero',ovr:77},
        {name:'Bero',pos:'Orta Saha',ovr:76},{name:'Abdulkadir Parmak',pos:'Orta Saha',ovr:75},
        {name:'Sosa',pos:'On Numara',ovr:83},{name:'Abdülkadir Parmak',pos:'On Numara',ovr:77},
        {name:'Víctor Castillo',pos:'Sol Kanat',ovr:78},{name:'Olcay Şahan',pos:'Sol Kanat',ovr:77},
        {name:'Anthony Nwakaeme',pos:'Sağ Kanat',ovr:81},{name:'Volkan Şen',pos:'Sağ Kanat',ovr:78},
        {name:'Burak Yılmaz',pos:'Forvet',ovr:82},{name:'Cardozo',pos:'Forvet',ovr:79},{name:'Rodallega',pos:'Forvet',ovr:78}
      ],
      '2020-2026': [
        {name:'Uğurcan Çakır',pos:'Kaleci',ovr:84},{name:'Arda Akbulut',pos:'Kaleci',ovr:73},
        {name:'Stefan Savić',pos:'Stoper',ovr:81},{name:'Vitor Hugo',pos:'Stoper',ovr:78},{name:'Hüseyin Türkmen',pos:'Stoper',ovr:74},{name:'Batagov',pos:'Stoper',ovr:74},
        {name:'Eren Elmalı',pos:'Sol Bek',ovr:77},{name:'Marlon',pos:'Sol Bek',ovr:76},
        {name:'Stryger Larsen',pos:'Sağ Bek',ovr:76},{name:'Danilo',pos:'Sağ Bek',ovr:75},
        {name:'Mendy',pos:'Ön Libero',ovr:77},{name:'Okay Yokuşlu',pos:'Ön Libero',ovr:78},
        {name:'John Lundstram',pos:'Orta Saha',ovr:77},{name:'Siopis',pos:'Orta Saha',ovr:76},
        {name:'Hamsik',pos:'On Numara',ovr:81},{name:'Enis Bardhi',pos:'On Numara',ovr:78},
        {name:'Edin Višća',pos:'Sol Kanat',ovr:82},{name:'Anthony Nwakaeme',pos:'Sol Kanat',ovr:79},
        {name:'Trezeguet',pos:'Sağ Kanat',ovr:78},{name:'Gervinho',pos:'Sağ Kanat',ovr:77},
        {name:'Paul Onuachu',pos:'Forvet',ovr:82},{name:'Cornelius',pos:'Forvet',ovr:79}
      ]
    }
  }
  ,
  {
    id: 'mke', name: 'MKE Ankaragücü',
    eras: {
      '1990-2000': [
        {name:'Peçenek',pos:'Kaleci',ovr:73},{name:'Rade Zalad',pos:'Kaleci',ovr:74},
        {name:'Güneş',pos:'Stoper',ovr:73},{name:'Kalemci',pos:'Stoper',ovr:72},{name:'Tarık Daşgün',pos:'Stoper',ovr:74},
        {name:'Erhan Çağlayan',pos:'Sol Bek',ovr:73},{name:'İsa Turan',pos:'Sol Bek',ovr:72},
        {name:'Soydaş',pos:'Sağ Bek',ovr:73},{name:'Tarık Üstün',pos:'Sağ Bek',ovr:72},
        {name:'Hakan Kutlu',pos:'Ön Libero',ovr:75},{name:'Ergün Yücel',pos:'Ön Libero',ovr:73},
        {name:'Önder Engin',pos:'Orta Saha',ovr:73},{name:'Zekeriya Özcan',pos:'Orta Saha',ovr:72},
        {name:'Hayrettin Kılıç',pos:'On Numara',ovr:74},{name:'Fikret Demirer',pos:'On Numara',ovr:73},
        {name:'Cengiz Alp',pos:'Sol Kanat',ovr:74},{name:'Sinan Engin',pos:'Sol Kanat',ovr:73},
        {name:'Vedat Taşdemir',pos:'Sağ Kanat',ovr:73},{name:'Çariýar Muhadow',pos:'Sağ Kanat',ovr:74},
        {name:'Hakan Çobanoğlu',pos:'Forvet',ovr:75},{name:'Sead Sabotic',pos:'Forvet',ovr:74},{name:'Cafer Aydın',pos:'Forvet',ovr:77}
      ],
      '2000-2010': [
        {name:'Serkan Kırıntılı',pos:'Kaleci',ovr:76},{name:'Zafer Özgültekin',pos:'Kaleci',ovr:75},
        {name:'Emre Güngör',pos:'Stoper',ovr:76},{name:'Adem Dursun',pos:'Stoper',ovr:74},{name:'Elyasa Süme',pos:'Stoper',ovr:75},
        {name:'Zengue',pos:'Sol Bek',ovr:73},{name:'Cihan Haspolatlı',pos:'Sol Bek',ovr:75},
        {name:'Tevfik Altındağ',pos:'Sağ Bek',ovr:73},{name:'Şevki Koç',pos:'Sağ Bek',ovr:73},
        {name:'İsmet Taşdemir',pos:'Ön Libero',ovr:74},{name:'Onur Acar',pos:'Ön Libero',ovr:74},
        {name:'Ceyhun Eriş',pos:'Orta Saha',ovr:75},{name:'Evren Turhan',pos:'Orta Saha',ovr:74},
        {name:'Smeets',pos:'On Numara',ovr:75},{name:'Gouda',pos:'On Numara',ovr:74},
        {name:'Umut Bulut',pos:'Sol Kanat',ovr:78},{name:'Hakan Keleş',pos:'Sol Kanat',ovr:73},
        {name:'Kaba Diawara',pos:'Sağ Kanat',ovr:76},{name:'Gökhan Emreciksin',pos:'Sağ Kanat',ovr:75},
        {name:'Cenk İşler',pos:'Forvet',ovr:77},{name:'Jabá',pos:'Forvet',ovr:77},{name:'Ahinful',pos:'Forvet',ovr:76}
      ],
      '2010-2020': [
        {name:'Štefan Senecký',pos:'Kaleci',ovr:76},{name:'Özden Öngün',pos:'Kaleci',ovr:72},
        {name:'Michael Klukowski',pos:'Stoper',ovr:76},{name:'Michał Żewłakow',pos:'Stoper',ovr:77},{name:'Aydın Toscalı',pos:'Stoper',ovr:74},
        {name:'Uğur Uçar',pos:'Sol Bek',ovr:75},{name:'Hakan Aslantaş',pos:'Sol Bek',ovr:73},
        {name:'Aydın Karabulut',pos:'Sağ Bek',ovr:72},{name:'Muhammet Hanifi Yoldaş',pos:'Sağ Bek',ovr:71},
        {name:'Adem Koçak',pos:'Ön Libero',ovr:76},{name:'Hürriyet Güçer',pos:'Ön Libero',ovr:75},
        {name:'Marek Sapara',pos:'Orta Saha',ovr:77},{name:'Jan Rajnoch',pos:'Orta Saha',ovr:77},
        {name:'Drago Gabrić',pos:'On Numara',ovr:76},{name:'Özgür Çek',pos:'On Numara',ovr:75},
        {name:'Metin Akan',pos:'Sol Kanat',ovr:75},{name:'Serdar Özkan',pos:'Sol Kanat',ovr:74},
        {name:'Güven Varol',pos:'Sağ Kanat',ovr:73},{name:'Murat Duruer',pos:'Sağ Kanat',ovr:74},
        {name:'Stanislav Šesták',pos:'Forvet',ovr:78},{name:'Róbert Vittek',pos:'Forvet',ovr:77},{name:'Fatih Tekke',pos:'Forvet',ovr:79}
      ],
      '2020-2026': [
        {name:'Ertaç Özbir',pos:'Kaleci',ovr:75},{name:'Gikiewicz',pos:'Kaleci',ovr:74},
        {name:'Radaković',pos:'Stoper',ovr:76},{name:'Mujakić',pos:'Stoper',ovr:75},{name:'Atakan Çankaya',pos:'Stoper',ovr:74},{name:'Özgür Aktaş',pos:'Stoper',ovr:73},
        {name:'Pehlivan',pos:'Sol Bek',ovr:73},{name:'Nico Schulz',pos:'Sol Bek',ovr:74},
        {name:'Kitsiou',pos:'Sağ Bek',ovr:75},{name:'Çokçalış',pos:'Sağ Bek',ovr:72},
        {name:'Tekdemir',pos:'Ön Libero',ovr:75},{name:'Moke',pos:'Ön Libero',ovr:74},
        {name:'Ciğerci',pos:'Orta Saha',ovr:75},{name:'Yusuf Emre Gültekin',pos:'Orta Saha',ovr:73},
        {name:'Efkan Bekiroğlu',pos:'On Numara',ovr:76},{name:'Moruțan',pos:'On Numara',ovr:77},
        {name:'Garry Rodrigues',pos:'Sol Kanat',ovr:79},{name:'Emre Kılınç',pos:'Sol Kanat',ovr:77},
        {name:'Cephas',pos:'Sağ Kanat',ovr:76},{name:'Pedrinho',pos:'Sağ Kanat',ovr:77},
        {name:'Sowe',pos:'Forvet',ovr:78},{name:'Macheda',pos:'Forvet',ovr:77}
      ]
    }
  },
  {
    id: 'bursa', name: 'Bursaspor',
    eras: {
      '1990-2000': [
        {name:'Serdar Kulbilge',pos:'Kaleci',ovr:76},{name:'Adnan İlgin',pos:'Kaleci',ovr:71},
        {name:'Mirza Varesanović',pos:'Stoper',ovr:74},{name:'Senad Repuh',pos:'Stoper',ovr:73},{name:'Erkan Özbey',pos:'Stoper',ovr:73},{name:'Kamil Durmuş',pos:'Stoper',ovr:72},
        {name:'Fatih Koyugölge',pos:'Sol Bek',ovr:71},{name:'Fevzi Layiç',pos:'Sol Bek',ovr:71},
        {name:'Ünal Sarı',pos:'Sağ Bek',ovr:71},{name:'Turan Şen',pos:'Sağ Bek',ovr:70},
        {name:'Tolunay Kafkas',pos:'Ön Libero',ovr:78},{name:'Mesut Ünal',pos:'Ön Libero',ovr:72},
        {name:'Ender Alkan',pos:'Orta Saha',ovr:74},{name:'Ufuk Talay',pos:'Orta Saha',ovr:72},
        {name:'Fani Madida',pos:'On Numara',ovr:76},{name:'Noureddine Ziyati',pos:'On Numara',ovr:73},
        {name:'Elvir Baljić',pos:'Sol Kanat',ovr:76},{name:'Emmanuel Tetteh',pos:'Sol Kanat',ovr:73},
        {name:'Murat Sözkesen',pos:'Sağ Kanat',ovr:74},{name:'Tunahan Akdoğan',pos:'Sağ Kanat',ovr:74},
        {name:'Okan Yılmaz',pos:'Forvet',ovr:80},{name:'Mohamed El Badraoui',pos:'Forvet',ovr:74}
      ],
      '2000-2010': [
        {name:'Serdar Kulbilge',pos:'Kaleci',ovr:76},{name:'Yavuz Özkan',pos:'Kaleci',ovr:76},
        {name:'Ömer Erdoğan',pos:'Stoper',ovr:78},{name:'Serdar Aziz',pos:'Stoper',ovr:75},{name:'İbrahim Öztürk',pos:'Stoper',ovr:75},
        {name:'Ali Tandoğan',pos:'Sol Bek',ovr:76},{name:'Ünal Sarı',pos:'Sol Bek',ovr:71},
        {name:'Mustafa Keçeli',pos:'Sağ Bek',ovr:73},{name:'Yenal Tuncer',pos:'Sağ Bek',ovr:73},
        {name:'Hüseyin Çimşir',pos:'Ön Libero',ovr:75},{name:'Veli Acar',pos:'Ön Libero',ovr:72},
        {name:'Ender Alkan',pos:'Orta Saha',ovr:74},{name:'Bekir Ozan Has',pos:'Orta Saha',ovr:73},
        {name:'Pablo Batalla',pos:'On Numara',ovr:82},{name:'Ivan Ergić',pos:'On Numara',ovr:76},
        {name:'Tuncay Şanlı',pos:'Sol Kanat',ovr:78},{name:'Ozan İpek',pos:'Sol Kanat',ovr:77},
        {name:'Volkan Şen',pos:'Sağ Kanat',ovr:79},{name:'Eren Albayrak',pos:'Sağ Kanat',ovr:74},
        {name:'Okan Yılmaz',pos:'Forvet',ovr:80},{name:'Sercan Yıldırım',pos:'Forvet',ovr:78},{name:'Turgay Bahadır',pos:'Forvet',ovr:76}
      ],
      '2010-2020': [
        {name:'Yavuz Özkan',pos:'Kaleci',ovr:77},{name:'Harun Tekin',pos:'Kaleci',ovr:76},
        {name:'Serdar Aziz',pos:'Stoper',ovr:78},{name:'Ömer Erdoğan',pos:'Stoper',ovr:77},{name:'İbrahim Öztürk',pos:'Stoper',ovr:75},
        {name:'Gökçek Vederson',pos:'Sol Bek',ovr:77},{name:'Onur Atasayar',pos:'Sol Bek',ovr:74},
        {name:'Ali Tandoğan',pos:'Sağ Bek',ovr:75},{name:'Rıdvan Şimşek',pos:'Sağ Bek',ovr:72},
        {name:'Hüseyin Çimşir',pos:'Ön Libero',ovr:75},{name:'Ivan Ergić',pos:'Ön Libero',ovr:76},
        {name:'Josué',pos:'Orta Saha',ovr:78},{name:'Pablo Batalla',pos:'Orta Saha',ovr:82},
        {name:'Federico Insúa',pos:'On Numara',ovr:78},{name:'Eren Albayrak',pos:'On Numara',ovr:74},
        {name:'Ozan İpek',pos:'Sol Kanat',ovr:77},{name:'Muhammet Demir',pos:'Sol Kanat',ovr:75},
        {name:'Volkan Şen',pos:'Sağ Kanat',ovr:79},{name:'Deniz Türüç',pos:'Sağ Kanat',ovr:74},
        {name:'Fernandão',pos:'Forvet',ovr:81},{name:'Sercan Yıldırım',pos:'Forvet',ovr:78},{name:'Enes Ünal',pos:'Forvet',ovr:77}
      ],
      '2020-2026': [
        {name:'Ataberk Dadakdeniz',pos:'Kaleci',ovr:72}, {name:'Canberk Yurdakul',pos:'Kaleci',ovr:69},
        {name:'Taha Altıkardeş',pos:'Stoper',ovr:68}, {name:'Furkan Ünver',pos:'Stoper',ovr:67},
        {name:'Cüneyt Köz',pos:'Stoper',ovr:68}, {name:'Batuhan Kör',pos:'Stoper',ovr:68},
        {name:'Mert Yılmaz',pos:'Sol Bek',ovr:70}, {name:'Bilal Güney',pos:'Sol Bek',ovr:66},
        {name:'Burak Kapacak',pos:'Sağ Bek',ovr:73}, {name:'İsmail Çokçalış',pos:'Sağ Bek',ovr:71},
        {name:'Kubilay Sönmez',pos:'Ön Libero',ovr:72}, {name:'Aykut Akgün',pos:'Ön Libero',ovr:71},
        {name:'Emirhan Aydoğan',pos:'Orta Saha',ovr:72}, {name:'Kerem Şen',pos:'Orta Saha',ovr:70},
        {name:'Tuğbey Akgün',pos:'On Numara',ovr:69}, {name:'Vefa Temel',pos:'On Numara',ovr:67},
        {name:'Elton Acolatse',pos:'Sol Kanat',ovr:72}, {name:'Nicolas Zalazar',pos:'Sol Kanat',ovr:71},
        {name:'Massimo Bruno',pos:'Sağ Kanat',ovr:73}, {name:'Çağatay Yılmaz',pos:'Sağ Kanat',ovr:68},
        {name:'Tim Matavz',pos:'Forvet',ovr:74}, {name:'Ali Akman',pos:'Forvet',ovr:71}
      ]
    }
  }
  ,
  {
    id: 'antep', name: 'Gaziantepspor',
    eras: {
      '1990-2000': [
        {name:'Metin Akçevre',pos:'Kaleci',ovr:73},{name:'Melih Can',pos:'Kaleci',ovr:71},
        {name:'Mehmet Ali Honca',pos:'Stoper',ovr:74},{name:'Hayati Köse',pos:'Stoper',ovr:73},{name:'Hüseyin Sarı',pos:'Stoper',ovr:72},{name:'Mertol Karatay',pos:'Stoper',ovr:71},
        {name:'İsa Dündar',pos:'Sol Bek',ovr:71},{name:'Kadri Sanjak',pos:'Sol Bek',ovr:71},
        {name:'Hasan Yiğit',pos:'Sağ Bek',ovr:71},{name:'Cavit Öğrüce',pos:'Sağ Bek',ovr:71},
        {name:'Francisco Lima',pos:'Ön Libero',ovr:75},{name:'João Batista',pos:'Ön Libero',ovr:74},
        {name:'Ayhan Akman',pos:'Orta Saha',ovr:77},{name:'Serkan Özen',pos:'Orta Saha',ovr:73},
        {name:'Komphela',pos:'On Numara',ovr:73},{name:'Erhan Albayrak',pos:'On Numara',ovr:73},
        {name:'Hacı İkizer',pos:'Sol Kanat',ovr:72},{name:'Almir de Souza Fraga',pos:'Sol Kanat',ovr:71},
        {name:'Şenol Çetin',pos:'Sağ Kanat',ovr:71},{name:'Marcello Monteiro',pos:'Sağ Kanat',ovr:73},
        {name:'Oktay Derelioğlu',pos:'Forvet',ovr:80},{name:'Fernand Coulibaly',pos:'Forvet',ovr:76}
      ],
      '2000-2010': [
        {name:'Nicolas Peric',pos:'Kaleci',ovr:75},{name:'Murat Şahin',pos:'Kaleci',ovr:72},
        {name:'Armand Deumi',pos:'Stoper',ovr:76},{name:'Cristian Zurita',pos:'Stoper',ovr:75},{name:'Ferit Cömert',pos:'Stoper',ovr:73},
        {name:'Ergün Teber',pos:'Sol Bek',ovr:73},{name:'Ali Sakal',pos:'Sol Bek',ovr:73},
        {name:'Ivan de Souza',pos:'Sağ Bek',ovr:74},{name:'Erman Özkurt',pos:'Sağ Bek',ovr:71},
        {name:'Kerem Şeras',pos:'Ön Libero',ovr:74},{name:'Onur Kalafat',pos:'Ön Libero',ovr:74},
        {name:'Eren Özen',pos:'Orta Saha',ovr:73},{name:'Ivelin Popov',pos:'Orta Saha',ovr:76},
        {name:'Ömer Yalçın',pos:'On Numara',ovr:74},{name:'İlhan Özbay',pos:'On Numara',ovr:73},
        {name:'Ahmet Arı',pos:'Sol Kanat',ovr:72},{name:'Hakan Bayraktar',pos:'Sol Kanat',ovr:73},
        {name:'Erkan Sekman',pos:'Sağ Kanat',ovr:73},{name:'Murat Ceylan',pos:'Sağ Kanat',ovr:72},
        {name:'Fatih Tekke',pos:'Forvet',ovr:80},{name:'Zdravko Lazarov',pos:'Forvet',ovr:78},{name:'Mustafa Şahintürk',pos:'Forvet',ovr:76}
      ]
    }
  },
  {
    id: 'denizli', name: 'Denizlispor',
    eras: {
      '1990-2000': [
        {name:'İlker Daşbulak',pos:'Kaleci',ovr:70},{name:'Hasan Şermet',pos:'Kaleci',ovr:69},
        {name:'Zoran Djuric',pos:'Stoper',ovr:73},{name:'Srboljub Nikolic',pos:'Stoper',ovr:72},{name:'Ramazan Torunoğlu',pos:'Stoper',ovr:72},{name:'Kemal Sönmez',pos:'Stoper',ovr:71},
        {name:'Cüneyt Aksu',pos:'Sol Bek',ovr:70},{name:'Abdullah Boz',pos:'Sol Bek',ovr:70},
        {name:'Ali Müslim Oğraş',pos:'Sağ Bek',ovr:70},{name:'Özkan Ceylan',pos:'Sağ Bek',ovr:70},
        {name:'Tamer Tuna',pos:'Ön Libero',ovr:74},{name:'Ivica Milivojev',pos:'Ön Libero',ovr:72},
        {name:'Ali Yalçın',pos:'Orta Saha',ovr:70},{name:'Mutlu Sezer',pos:'Orta Saha',ovr:71},
        {name:'Yusuf Şimşek',pos:'On Numara',ovr:75},{name:'Veysel Cihan',pos:'On Numara',ovr:73},
        {name:'Mohamed Ali Kurtuluş',pos:'Sol Kanat',ovr:71},{name:'Mama Adama Gueye',pos:'Sol Kanat',ovr:72},
        {name:'Ali Tandoğan',pos:'Sağ Kanat',ovr:72},{name:'Ali Işık',pos:'Sağ Kanat',ovr:71},
        {name:'Engin Şentürk',pos:'Forvet',ovr:71},{name:'Mehmet Emin Kaydı',pos:'Forvet',ovr:70}
      ],
      '2000-2010': [
        {name:'Süleyman Küçük',pos:'Kaleci',ovr:74},{name:'Abdoulaye Soulama',pos:'Kaleci',ovr:73},
        {name:'Ersen Martin',pos:'Stoper',ovr:76},{name:'Miikka Multaharju',pos:'Stoper',ovr:74},{name:'İbrahim Çelik',pos:'Stoper',ovr:71},{name:'Kemal Sönmez',pos:'Stoper',ovr:71},
        {name:'Ogün Özcan',pos:'Sol Bek',ovr:71},{name:'Levent Kartop',pos:'Sol Bek',ovr:71},
        {name:'Özkan Ceylan',pos:'Sağ Bek',ovr:71},{name:'Mehmet Emin Kaydı',pos:'Sağ Bek',ovr:70},
        {name:'Roman Kratochvil',pos:'Ön Libero',ovr:76},{name:'Serhat Gülpınar',pos:'Ön Libero',ovr:73},
        {name:'Göksel Akıncı',pos:'Orta Saha',ovr:72},{name:'Ali Akdeniz',pos:'Orta Saha',ovr:72},
        {name:'Ahmed Hassan',pos:'On Numara',ovr:81},{name:'Yusuf Şimşek',pos:'On Numara',ovr:75},
        {name:'Mama Adama Gueye',pos:'Sol Kanat',ovr:72},{name:'Timuçin Bayazıt',pos:'Sol Kanat',ovr:71},
        {name:'Abdullah Boz',pos:'Sağ Kanat',ovr:70},{name:'Damien Chrysostome',pos:'Sağ Kanat',ovr:71},
        {name:'Coşkun Birdal',pos:'Forvet',ovr:75},{name:'Fernand Coulibaly',pos:'Forvet',ovr:74}
      ],
      '2010-2020': [
        {name:'Adam Stachowiak',pos:'Kaleci',ovr:73}, {name:'Tolgahan Acar',pos:'Kaleci',ovr:72},
        {name:'Tiago Lopes',pos:'Stoper',ovr:73}, {name:'Mustafa Yumlu',pos:'Stoper',ovr:73},
        {name:'Cristian Săpunaru',pos:'Stoper',ovr:74}, {name:'Muhammet Özkal',pos:'Stoper',ovr:70},
        {name:'Murathan Sütçü',pos:'Sol Bek',ovr:68}, {name:'Kerem Can Akyüz',pos:'Sol Bek',ovr:71},
        {name:'Emre Sağlık',pos:'Sağ Bek',ovr:70}, {name:'Kadir Kurt',pos:'Sağ Bek',ovr:69},
        {name:'Radosław Murawski',pos:'Ön Libero',ovr:74}, {name:'Marc Kibong Mbamba',pos:'Ön Libero',ovr:72},
        {name:'Recep Nıyaz',pos:'Orta Saha',ovr:72}, {name:'Burak Altıparmak',pos:'Orta Saha',ovr:72},
        {name:'Himmet Ertürk',pos:'Orta Saha',ovr:71}, {name:'Ismaïl Aissati',pos:'On Numara',ovr:75},
        {name:'Modou Barrow',pos:'Sol Kanat',ovr:74}, {name:'Sedat Şahintürk',pos:'Sol Kanat',ovr:71},
        {name:'Alihan Kalkan',pos:'Sağ Kanat',ovr:70}, {name:'Burak Çalık',pos:'Sağ Kanat',ovr:73},
        {name:'Hugo Rodallega',pos:'Forvet',ovr:76}, {name:'Oscar Estupiñán',pos:'Forvet',ovr:75}
      ]
    }
  },
  {
    id: 'adana', name: 'Adanaspor',
    eras: {
      '1990-2000': [
        {name:'Hasan Gültang',pos:'Kaleci',ovr:71},{name:'Kazim Konak',pos:'Kaleci',ovr:70},
        {name:'Şenol Yavaş',pos:'Stoper',ovr:73},{name:'Hamdi Aslan',pos:'Stoper',ovr:73},{name:'Ali Asım Balkaya',pos:'Stoper',ovr:71},{name:'Atakan Sancarbarlaz',pos:'Stoper',ovr:70},
        {name:'Bülent Bölükbaşı',pos:'Sol Bek',ovr:74},{name:'Engin Özdemir',pos:'Sol Bek',ovr:71},
        {name:'Hayati Köse',pos:'Sağ Bek',ovr:72},{name:'Emrah Eren',pos:'Sağ Bek',ovr:73},
        {name:'Fuat Buruk',pos:'Ön Libero',ovr:72},{name:'Altan Aksoy',pos:'Ön Libero',ovr:74},
        {name:'Ahmet Oğuz Çetin',pos:'Orta Saha',ovr:71},{name:'Alban Bushi',pos:'Orta Saha',ovr:72},
        {name:'Mehmet Yozgatlı',pos:'On Numara',ovr:74},{name:'Olivier Suray',pos:'On Numara',ovr:72},
        {name:'Hakan Tecimer',pos:'Sol Kanat',ovr:73},{name:'Alban Bushaj',pos:'Sol Kanat',ovr:74},
        {name:'Mustafa Özer',pos:'Sağ Kanat',ovr:70},{name:'Volkan Kürşat Bekiroğlu',pos:'Sağ Kanat',ovr:70},
        {name:'Cenk İşler',pos:'Forvet',ovr:76},{name:'Cafer Aydın',pos:'Forvet',ovr:75}
      ],
      '2000-2010': [
        {name:'Serkan Kırıntılı',pos:'Kaleci',ovr:74},{name:'Alper Boğuşlu',pos:'Kaleci',ovr:71},
        {name:'Kaya Atıcı',pos:'Stoper',ovr:72},{name:'Engin Özdemir',pos:'Stoper',ovr:72},{name:'Bülent Bölükbaşı',pos:'Stoper',ovr:73},{name:'Ali Asım Balkaya',pos:'Stoper',ovr:71},
        {name:'Hayati Köse',pos:'Sol Bek',ovr:72},{name:'Mustafa Özer',pos:'Sol Bek',ovr:70},
        {name:'Şenol Yavaş',pos:'Sağ Bek',ovr:72},{name:'Emrah Eren',pos:'Sağ Bek',ovr:72},
        {name:'Fuat Buruk',pos:'Ön Libero',ovr:72},{name:'Altan Aksoy',pos:'Ön Libero',ovr:74},
        {name:'Ahmet Oğuz Çetin',pos:'Orta Saha',ovr:71},{name:'Cafer Aydın',pos:'Orta Saha',ovr:75},
        {name:'Mehmet Yozgatlı',pos:'On Numara',ovr:74},{name:'Olivier Suray',pos:'On Numara',ovr:72},
        {name:'Hakan Tecimer',pos:'Sol Kanat',ovr:73},{name:'Alban Bushaj',pos:'Sol Kanat',ovr:74},
        {name:'Volkan Kürşat Bekiroğlu',pos:'Sağ Kanat',ovr:70},{name:'Cenk İşler',pos:'Sağ Kanat',ovr:76},
        {name:'Mehmet Öğüt',pos:'Forvet',ovr:72},{name:'Koray Ercin Çelikkaya',pos:'Forvet',ovr:71}
      ],
      '2010-2020': [
        {name:'Hayrullah Mert Akyüz',pos:'Kaleci',ovr:72}, {name:'Goran Karačić',pos:'Kaleci',ovr:71},
        {name:'Ousmane Viera',pos:'Stoper',ovr:73}, {name:'Maurício Ramos',pos:'Stoper',ovr:73},
        {name:'Renan Diniz',pos:'Stoper',ovr:72}, {name:'Didi',pos:'Stoper',ovr:72},
        {name:'Canberk Dilaver',pos:'Sol Bek',ovr:71}, {name:'Barış Memiş',pos:'Sol Bek',ovr:70},
        {name:'Digão',pos:'Sağ Bek',ovr:72}, {name:'Yiğitcan Gölboyu',pos:'Sağ Bek',ovr:70},
        {name:'Bekir Yılmaz',pos:'Ön Libero',ovr:73}, {name:'Mustafa Samican Keskin',pos:'Ön Libero',ovr:72},
        {name:'Vladimir Koman',pos:'Orta Saha',ovr:75}, {name:'Cem Özdemir',pos:'Orta Saha',ovr:72},
        {name:'Tevfik Altındağ',pos:'Orta Saha',ovr:73}, {name:'Ahmet Dereli',pos:'On Numara',ovr:73},
        {name:'Ahmet Bahçıvan',pos:'On Numara',ovr:71}, {name:'Roni',pos:'Sol Kanat',ovr:74},
        {name:'Magaye Gueye',pos:'Sol Kanat',ovr:74}, {name:'Fırat Kaplan',pos:'Sağ Kanat',ovr:71},
        {name:'Vinícius',pos:'Forvet',ovr:72}, {name:'Edgar Silva',pos:'Forvet',ovr:73}
      ]
    }
  },
  {
    id: 'bolu', name: 'Boluspor',
    eras: {
      '1990-2000': [
        {name:'Taşkın Aksoy',pos:'Kaleci',ovr:71},{name:'Olkan Yavruoğlu',pos:'Kaleci',ovr:69},
        {name:'Abdulkerim Koç',pos:'Stoper',ovr:73},{name:'Fatih Kerimoğlu',pos:'Stoper',ovr:72},{name:'Arif Bacacı',pos:'Stoper',ovr:72},{name:'Tacettin Doğan',pos:'Stoper',ovr:71},
        {name:'Cüneyt Karakuş',pos:'Sol Bek',ovr:70},{name:'Alain Eyobo',pos:'Sol Bek',ovr:71},
        {name:'Murat Vatansever',pos:'Sağ Bek',ovr:70},{name:'Adnan Yıldız',pos:'Sağ Bek',ovr:70},
        {name:'Recep Çetin',pos:'Ön Libero',ovr:76},{name:'İmdat Kum',pos:'Ön Libero',ovr:72},
        {name:'Halil İbrahim Eren',pos:'Orta Saha',ovr:74},{name:'Mehmet Karaayaz',pos:'Orta Saha',ovr:71},
        {name:'Faruk Yiğit',pos:'On Numara',ovr:74},{name:'Salih Yorulmaz',pos:'On Numara',ovr:71},
        {name:'Sedat Varak',pos:'Sol Kanat',ovr:70},
        {name:'Tuncay Çavuşoğlu',pos:'Sağ Kanat',ovr:70},{name:'Targan Seymen',pos:'Sağ Kanat',ovr:71},
        {name:'Ali Beykoz',pos:'Forvet',ovr:74},{name:'Mersud Demirovic',pos:'Forvet',ovr:73},{name:'Ayhan Erusta',pos:'Forvet',ovr:71}
      ],
      '2000-2010': [
        {name:'Atacan Öztürk',pos:'Kaleci',ovr:74},{name:'Emrah Tuncel',pos:'Kaleci',ovr:71},
        {name:'Adem Dursun',pos:'Stoper',ovr:74},{name:'Erhan Çatalcam',pos:'Stoper',ovr:73},{name:'Tolga Doğantez',pos:'Stoper',ovr:73},{name:'Cemil Vatansever',pos:'Stoper',ovr:72},
        {name:'Hüseyin Yoğurtçu',pos:'Sol Bek',ovr:72},{name:'Caner Bulut',pos:'Sol Bek',ovr:71},
        {name:'Erdem Özgenç',pos:'Sağ Bek',ovr:73},{name:'İbrahim Yavuz',pos:'Sağ Bek',ovr:72},
        {name:'Onur Tuncer',pos:'Ön Libero',ovr:72},{name:'Gentian Lika',pos:'Ön Libero',ovr:74},
        {name:'Kenan Özer',pos:'Orta Saha',ovr:75},{name:'Mehmet Sedef',pos:'Orta Saha',ovr:74},
        {name:'Elionar Bombinha',pos:'On Numara',ovr:76},{name:'Bilal Türkgüler',pos:'On Numara',ovr:75},
        {name:'Alassane Diakhâte',pos:'Sol Kanat',ovr:74},{name:'Özgür Can Özcan',pos:'Sol Kanat',ovr:73},
        {name:'Mithat Yaşar',pos:'Sağ Kanat',ovr:73},{name:'Umut Eskiköy',pos:'Sağ Kanat',ovr:72},
        {name:'Caner Altın',pos:'Forvet',ovr:73},{name:'Ümit Can Batman',pos:'Forvet',ovr:71}
      ]
    }
  },
  {
    id: 'gra', name: 'Göztepe',
    eras: {
      '1990-2000': [
        {name:'Yüksel Özçimen',pos:'Kaleci',ovr:72},{name:'Ümit Özışık',pos:'Kaleci',ovr:71},
        {name:'Suat Arıcan',pos:'Stoper',ovr:72},{name:'Şenol Sevindi',pos:'Stoper',ovr:72},{name:'Besim Durmuş',pos:'Stoper',ovr:71},{name:'Burak Başar',pos:'Stoper',ovr:71},
        {name:'Can Çaylan',pos:'Sol Bek',ovr:71},{name:'Hasan Büyükbaş',pos:'Sol Bek',ovr:70},
        {name:'Gürhan Dizlek',pos:'Sağ Bek',ovr:71},{name:'Selahattin Gözoğlu',pos:'Sağ Bek',ovr:70},
        {name:'Alaattin Arslan',pos:'Ön Libero',ovr:72},{name:'Şener Dayı',pos:'Ön Libero',ovr:71},
        {name:'Şenol Ustaömer',pos:'Orta Saha',ovr:72},{name:'İlkan Aksoy',pos:'Orta Saha',ovr:72},
        {name:'Altan Aksoy',pos:'On Numara',ovr:74},{name:'Ali Yüksel Can',pos:'On Numara',ovr:72},
        {name:'İsmail Alan',pos:'Sol Kanat',ovr:71},{name:'Emin Taş',pos:'Sol Kanat',ovr:71},
        {name:'Ayhan Korkmaz',pos:'Sağ Kanat',ovr:72},{name:'Yaşar Akçura',pos:'Sağ Kanat',ovr:72},
        {name:'Hüsnü Akın',pos:'Forvet',ovr:76},{name:'Tahir Karapınar',pos:'Forvet',ovr:74}
      ],
      '2000-2010': [
        {name:'Radoslaw Majdan',pos:'Kaleci',ovr:75},{name:'Ramazan Silin',pos:'Kaleci',ovr:73},
        {name:'Servet Çetin',pos:'Stoper',ovr:78},{name:'Saffet Akbaş',pos:'Stoper',ovr:74},{name:'Hüseyin Anekli',pos:'Stoper',ovr:72},{name:'Emre Güsar',pos:'Stoper',ovr:72},
        {name:'Tayfun Yungul',pos:'Sol Bek',ovr:73},{name:'Burhan Akçan',pos:'Sol Bek',ovr:71},
        {name:'Tufan Apaydın',pos:'Sağ Bek',ovr:72},{name:'Mehmet Önür',pos:'Sağ Bek',ovr:71},
        {name:'Kemalettin Şentürk',pos:'Ön Libero',ovr:75},{name:'Salih Akkaya',pos:'Ön Libero',ovr:71},
        {name:'Bülent Üçüncü',pos:'Orta Saha',ovr:74},{name:'Mustafa Akhanım',pos:'Orta Saha',ovr:75},
        {name:'Mustafa Özkan',pos:'On Numara',ovr:78},{name:'Nedim Vatansever',pos:'On Numara',ovr:75},
        {name:'Zafer Biryol',pos:'Sol Kanat',ovr:76},{name:'Mustafa Özsöğüt',pos:'Sol Kanat',ovr:74},
        {name:'Recep Gayık',pos:'Sağ Kanat',ovr:74},{name:'Sergio Custodio',pos:'Sağ Kanat',ovr:73},
        {name:'Mehmet Gönülaçar',pos:'Forvet',ovr:75},{name:'Ersen Martin',pos:'Forvet',ovr:76}
      ]
    }
  },
  {
    id: 'adiyaman', name: 'Adıyamanspor',
    eras: {
      '1990-2000': [
        {name:'Murat Şahin',pos:'Kaleci',ovr:67},{name:'Hasan Yılmaz',pos:'Kaleci',ovr:65},
        {name:'Kemal Doğan',pos:'Stoper',ovr:68},{name:'İsmail Çetin',pos:'Stoper',ovr:67},{name:'Ali Rıza',pos:'Stoper',ovr:66},{name:'Mustafa Güngör',pos:'Stoper',ovr:66},
        {name:'Serkan Yıldız',pos:'Sol Bek',ovr:66},{name:'Hakan Şahin',pos:'Sol Bek',ovr:65},
        {name:'Emre Kaya',pos:'Sağ Bek',ovr:66},{name:'Volkan Aydın',pos:'Sağ Bek',ovr:65},
        {name:'Mehmet Öztürk',pos:'Ön Libero',ovr:67},{name:'Osman Arslan',pos:'Ön Libero',ovr:66},
        {name:'Yusuf Zengin',pos:'Orta Saha',ovr:67},{name:'Cem Akdağ',pos:'Orta Saha',ovr:66},
        {name:'Burak Çetin',pos:'On Numara',ovr:67},{name:'Selim Kara',pos:'On Numara',ovr:66},
        {name:'Deniz Koç',pos:'Sol Kanat',ovr:66},{name:'Uğur Şimşek',pos:'Sol Kanat',ovr:65},
        {name:'Kaan Erdoğan',pos:'Sağ Kanat',ovr:66},{name:'Erdem Yılmaz',pos:'Sağ Kanat',ovr:65},
        {name:'Serdar Aslan',pos:'Forvet',ovr:68},{name:'Murat Kılıç',pos:'Forvet',ovr:67}
      ]
    }
  }
  ,
  {
    id: 'konya', name: 'Konyaspor',
    eras: {
      '2010-2020': [
        {name:'Serkan Kırıntılı',pos:'Kaleci',ovr:76},{name:'Ertuğrul Taşkıran',pos:'Kaleci',ovr:73},
        {name:'Vuković',pos:'Stoper',ovr:75},{name:'Aničić',pos:'Stoper',ovr:74},{name:'Selim Ay',pos:'Stoper',ovr:73},{name:'Abdülkerim Bardakçı',pos:'Stoper',ovr:76},
        {name:'Barry Douglas',pos:'Sol Bek',ovr:77},{name:'Alper Uludağ',pos:'Sol Bek',ovr:72},
        {name:'Skubic',pos:'Sağ Bek',ovr:75},{name:'Ali Turan',pos:'Sağ Bek',ovr:73},
        {name:'Hadžiahmetović',pos:'Ön Libero',ovr:77},{name:'Jønsson',pos:'Ön Libero',ovr:74},
        {name:'Serkan Çamdalı',pos:'Orta Saha',ovr:77},{name:'Mehmet Topuz',pos:'Orta Saha',ovr:77},
        {name:'Milos Jevtović',pos:'On Numara',ovr:76},{name:'Ömer Ali Şahiner',pos:'On Numara',ovr:76},
        {name:'Shengelia',pos:'Sol Kanat',ovr:75},{name:'Fındıklı',pos:'Sol Kanat',ovr:73},
        {name:'Miya',pos:'Sağ Kanat',ovr:76},{name:'Ömer Ali',pos:'Sağ Kanat',ovr:75},
        {name:'Bajić',pos:'Forvet',ovr:76},{name:'Rangelov',pos:'Forvet',ovr:75}
      ],
      '2020-2026': [
        {name:'Ibrahim Šehić',pos:'Kaleci',ovr:75}, {name:'Eray Birniçan',pos:'Kaleci',ovr:71},
        {name:'Abdülkerim Bardakcı',pos:'Stoper',ovr:77}, {name:'Adil Demirbağ',pos:'Stoper',ovr:74},
        {name:'Marin Aničić',pos:'Stoper',ovr:73}, {name:'Uğurcan Yazğılı',pos:'Stoper',ovr:71},
        {name:'Guilherme',pos:'Sol Bek',ovr:73}, {name:'Alberk Koç',pos:'Sol Bek',ovr:70},
        {name:'Nejc Skubic',pos:'Sağ Bek',ovr:73}, {name:'Barış Yardımcı',pos:'Sağ Bek',ovr:71},
        {name:'Amir Hadžiahmetović',pos:'Ön Libero',ovr:74}, {name:'Soner Dikmen',pos:'Ön Libero',ovr:72},
        {name:'Amar Rahmanović',pos:'Orta Saha',ovr:74}, {name:'Paul-José M\'Poku',pos:'Orta Saha',ovr:75},
        {name:'Zymer Bytyqi',pos:'On Numara',ovr:74}, {name:'Endri Çekiçi',pos:'On Numara',ovr:73},
        {name:'Konrad Michalak',pos:'Sol Kanat',ovr:74}, {name:'Ahmet Karademir',pos:'Sol Kanat',ovr:67},
        {name:'Amilton',pos:'Sağ Kanat',ovr:73}, {name:'Ekrem Kayılıbal',pos:'Sağ Kanat',ovr:69},
        {name:'Sokol Cikalleshi',pos:'Forvet',ovr:75}, {name:'Ahmed Hassan',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'sivas', name: 'Sivasspor',
    eras: {
      '2010-2020': [
        {name:'Borjan',pos:'Kaleci',ovr:76},{name:'Korcan Çelikay',pos:'Kaleci',ovr:72},
        {name:'Navrátil',pos:'Stoper',ovr:74},{name:'Rajnoch',pos:'Stoper',ovr:74},{name:'Da Costa',pos:'Stoper',ovr:75},{name:'Murat Akça',pos:'Stoper',ovr:72},
        {name:'Ziya Erdal',pos:'Sol Bek',ovr:74},{name:'Yerlikaya',pos:'Sol Bek',ovr:71},
        {name:'Erman Kılıç',pos:'Sağ Bek',ovr:73},{name:'Faty',pos:'Sağ Bek',ovr:73},
        {name:'Bekmezci',pos:'Ön Libero',ovr:73},{name:'Adem Koçak',pos:'Ön Libero',ovr:74},
        {name:'Mehmet Nas',pos:'Orta Saha',ovr:74},{name:'Hakan Arslan',pos:'Orta Saha',ovr:74},
        {name:'Aatif Chahechouhe',pos:'On Numara',ovr:78},{name:'Taouil',pos:'On Numara',ovr:74},
        {name:'Grosicki',pos:'Sol Kanat',ovr:77},{name:'Utaka',pos:'Sol Kanat',ovr:75},
        {name:'Cicinho',pos:'Sağ Kanat',ovr:76},{name:'Sercan Yıldırım',pos:'Sağ Kanat',ovr:74},
        {name:'Eneramo',pos:'Forvet',ovr:76},{name:'Pedriel',pos:'Forvet',ovr:75}
      ],
      '2020-2026': [
        {name:'Muammer Yıldırım',pos:'Kaleci',ovr:73}, {name:'Ali Şaşal Vural',pos:'Kaleci',ovr:72},
        {name:'Dimitrios Goutas',pos:'Stoper',ovr:75}, {name:'Samba Camara',pos:'Stoper',ovr:73},
        {name:'Aaron Appindangoyé',pos:'Stoper',ovr:72}, {name:'Caner Osmanpaşa',pos:'Stoper',ovr:71},
        {name:'Uğur Çiftçi',pos:'Sol Bek',ovr:73}, {name:'Ziya Erdal',pos:'Sol Bek',ovr:70},
        {name:'Ahmet Oğuz',pos:'Sağ Bek',ovr:72}, {name:'Erdoğan Yeşilyurt',pos:'Sağ Bek',ovr:73},
        {name:'Isaac Cofie',pos:'Ön Libero',ovr:73}, {name:'Fredrik Ulvestad',pos:'Ön Libero',ovr:74},
        {name:'Fayçal Fajr',pos:'Orta Saha',ovr:75}, {name:'Hakan Arslan',pos:'Orta Saha',ovr:72},
        {name:'Kerem Atakan Kesgin',pos:'Orta Saha',ovr:71}, {name:'Sefa Yılmaz',pos:'On Numara',ovr:73},
        {name:'Jorge Félix',pos:'On Numara',ovr:74}, {name:'Max Gradel',pos:'Sol Kanat',ovr:76},
        {name:'Pedro Henrique',pos:'Sol Kanat',ovr:74}, {name:'Koray Altınay',pos:'Sağ Kanat',ovr:71},
        {name:'Mustapha Yatabaré',pos:'Forvet',ovr:75}, {name:'Olarenwaju Kayode',pos:'Forvet',ovr:75}
      ]
    }
  },
  {
    id: 'alanya', name: 'Alanyaspor',
    eras: {
      '2010-2020': [
        {name:'Haydar',pos:'Kaleci',ovr:73},{name:'Ufuk Ceylan',pos:'Kaleci',ovr:73},
        {name:'Welinton',pos:'Stoper',ovr:75},{name:'Merih Demiral',pos:'Stoper',ovr:78},{name:'Caulker',pos:'Stoper',ovr:75},{name:'Fofana',pos:'Stoper',ovr:74},
        {name:'Tzavellas',pos:'Sol Bek',ovr:75},{name:'N\'Sakala',pos:'Sol Bek',ovr:75},
        {name:'Kanak',pos:'Sağ Bek',ovr:73},{name:'Cenk Alkılıç',pos:'Sağ Bek',ovr:72},
        {name:'Sackey',pos:'Ön Libero',ovr:74},{name:'Ceyhun Gülselam',pos:'Ön Libero',ovr:75},
        {name:'Filipe Augusto',pos:'Orta Saha',ovr:76},{name:'Salih Uçan',pos:'Orta Saha',ovr:77},
        {name:'Emre Akbaba',pos:'On Numara',ovr:79},{name:'Bakasetas',pos:'On Numara',ovr:79},
        {name:'Guerrier',pos:'Sol Kanat',ovr:76},{name:'J. Fernandes',pos:'Sol Kanat',ovr:75},
        {name:'Efecan Karaca',pos:'Sağ Kanat',ovr:77},{name:'Djalma',pos:'Sağ Kanat',ovr:75},
        {name:'Vagner Love',pos:'Forvet',ovr:80},{name:'Cissé',pos:'Forvet',ovr:77}
      ],
      '2020-2026': [
        {name:'Serkan Kırıntılı',pos:'Kaleci',ovr:73}, {name:'Marafona',pos:'Kaleci',ovr:72},
        {name:'Chidozie Awaziem',pos:'Stoper',ovr:75}, {name:'Fatih Aksoy',pos:'Stoper',ovr:74},
        {name:'Nemanja Milunović',pos:'Stoper',ovr:73}, {name:'Miha Mevlja',pos:'Stoper',ovr:73},
        {name:'Cristian Borja',pos:'Sol Bek',ovr:74}, {name:'Alpay Çelebi',pos:'Sol Bek',ovr:70},
        {name:'Juanfran',pos:'Sağ Bek',ovr:74}, {name:'Tayfur Bingöl',pos:'Sağ Bek',ovr:71},
        {name:'Manolis Siopis',pos:'Ön Libero',ovr:73}, {name:'Leroy Fer',pos:'Ön Libero',ovr:74},
        {name:'Emre Akbaba',pos:'Orta Saha',ovr:76}, {name:'Umut Güneş',pos:'Orta Saha',ovr:71},
        {name:'Efkan Bekiroğlu',pos:'On Numara',ovr:75}, {name:'João Novais',pos:'On Numara',ovr:74},
        {name:'Wilson Eduardo',pos:'Sol Kanat',ovr:74}, {name:'Oğuz Aydın',pos:'Sol Kanat',ovr:73},
        {name:'Daniel Candeias',pos:'Sağ Kanat',ovr:74}, {name:'Efecan Karaca',pos:'Sağ Kanat',ovr:75},
        {name:'Famara Diédhiou',pos:'Forvet',ovr:76}, {name:'Khouma Babacar',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'kayseri', name: 'Kayserispor',
    eras: {
      '2010-2020': [
        {name:'Souleymanou Hamidou',pos:'Kaleci',ovr:75},{name:'Ertuğrul Taşkıran',pos:'Kaleci',ovr:73},
        {name:'Serdar Kesimal',pos:'Stoper',ovr:76},{name:'Zurab Khizanishvili',pos:'Stoper',ovr:74},{name:'Delio Toledo',pos:'Stoper',ovr:73},
        {name:'Hasan Ali Kaldırım',pos:'Sol Bek',ovr:77},{name:'Ragıp Başdağ',pos:'Sol Bek',ovr:73},
        {name:'Alex Yordanov',pos:'Sağ Bek',ovr:72},{name:'Samuel Johnson',pos:'Sağ Bek',ovr:73},
        {name:'Cleyton',pos:'Ön Libero',ovr:75},{name:'Mijailovic',pos:'Ön Libero',ovr:74},
        {name:'James Troisi',pos:'Orta Saha',ovr:74},{name:'Sefa Yılmaz',pos:'Orta Saha',ovr:74},
        {name:'Mehmet Topuz',pos:'On Numara',ovr:78},{name:'Franco Cángele',pos:'On Numara',ovr:77},
        {name:'Nordin Amrabat',pos:'Sol Kanat',ovr:78},{name:'Diego Biseswar',pos:'Sol Kanat',ovr:76},
        {name:'Pablo Mouche',pos:'Sağ Kanat',ovr:75},{name:'Gökhan Emreciksin',pos:'Sağ Kanat',ovr:74},
        {name:'Bobô',pos:'Forvet',ovr:80},{name:'Mert Nobre',pos:'Forvet',ovr:77},{name:'Ariza Makukula',pos:'Forvet',ovr:76}
      ],
      '2020-2026': [
        {name:'Silviu Lung Jr.',pos:'Kaleci',ovr:74}, {name:'Bilal Bayazıt',pos:'Kaleci',ovr:72},
        {name:'Majid Hosseini',pos:'Stoper',ovr:75}, {name:'Uğur Demirok',pos:'Stoper',ovr:73},
        {name:'Mert Çetin',pos:'Stoper',ovr:73}, {name:'Dimitrios Kolovetsios',pos:'Stoper',ovr:72},
        {name:'Lionel Carole',pos:'Sol Bek',ovr:73}, {name:'Yasır Subaşı',pos:'Sol Bek',ovr:70},
        {name:'Onur Bulut',pos:'Sağ Bek',ovr:73}, {name:'Gökhan Sazdağı',pos:'Sağ Bek',ovr:72},
        {name:'Joseph Attamah',pos:'Ön Libero',ovr:72}, {name:'Ali Karimi',pos:'Ön Libero',ovr:74},
        {name:'Olivier Kemen',pos:'Orta Saha',ovr:73}, {name:'Abdulkadir Parmak',pos:'Orta Saha',ovr:71},
        {name:'İbrahim Akdağ',pos:'Orta Saha',ovr:72}, {name:'Andrea Bertolacci',pos:'On Numara',ovr:75},
        {name:'Emrah Başsan',pos:'On Numara',ovr:73}, {name:'Miguel Cardoso',pos:'Sol Kanat',ovr:74},
        {name:'Carlos Mané',pos:'Sol Kanat',ovr:75}, {name:'Ramazan Civelek',pos:'Sağ Kanat',ovr:71},
        {name:'Mario Gavranović',pos:'Forvet',ovr:75}, {name:'Mame Thiam',pos:'Forvet',ovr:75}
      ]
    }
  },
  {
    id: 'antalyaspor', name: 'Antalyaspor',
    eras: {
      '2010-2020': [
        {name:'Saso Fornezzi',pos:'Kaleci',ovr:73}, {name:'Raïs M\'Bolhi',pos:'Kaleci',ovr:73},
        {name:'Diego Ângelo',pos:'Stoper',ovr:74}, {name:'Ondrej Celustka',pos:'Stoper',ovr:73},
        {name:'Lokman Gör',pos:'Stoper',ovr:72}, {name:'Can Arat',pos:'Stoper',ovr:70},
        {name:'Ramon Motta',pos:'Sol Bek',ovr:72}, {name:'Josip Kvesic',pos:'Sol Bek',ovr:70},
        {name:'Samuel Inkoom',pos:'Sağ Bek',ovr:71}, {name:'Rıdvan Şimşek',pos:'Sağ Bek',ovr:71},
        {name:'Jean Makoun',pos:'Ön Libero',ovr:73}, {name:'Sezer Badur',pos:'Ön Libero',ovr:71},
        {name:'Guilherme',pos:'Orta Saha',ovr:74}, {name:'Kadir Bekmezci',pos:'Orta Saha',ovr:71},
        {name:'Oğuz Mataracı',pos:'Orta Saha',ovr:70}, {name:'Zeki Yıldırım',pos:'On Numara',ovr:71},
        {name:'Serdar Özkan',pos:'On Numara',ovr:71}, {name:'Ozan İpek',pos:'Sol Kanat',ovr:72},
        {name:'Emrah Başsan',pos:'Sol Kanat',ovr:72}, {name:'Chico',pos:'Sağ Kanat',ovr:72},
        {name:'Dejan Lazarevic',pos:'Sağ Kanat',ovr:72}, {name:'Samuel Eto\'o',pos:'Forvet',ovr:82}
      ],
      '2020-2026': [
        {name:'Ruud Boffin',pos:'Kaleci',ovr:74}, {name:'Doğukan Özkan',pos:'Kaleci',ovr:71},
        {name:'Naldo',pos:'Stoper',ovr:74}, {name:'Veysel Sarı',pos:'Stoper',ovr:73},
        {name:'Bahadır Öztürk',pos:'Stoper',ovr:71}, {name:'Fyodor Kudryaşov',pos:'Stoper',ovr:73},
        {name:'Güray Vural',pos:'Sol Bek',ovr:72}, {name:'Berat Pınar',pos:'Sol Bek',ovr:69},
        {name:'Bünyamin Balcı',pos:'Sağ Bek',ovr:76}, {name:'Sherel Floranus',pos:'Sağ Bek',ovr:72},
        {name:'Nuri Şahin',pos:'Ön Libero',ovr:75}, {name:'Fredy',pos:'Ön Libero',ovr:74},
        {name:'Andrea Poli',pos:'Orta Saha',ovr:75}, {name:'Deni Milošević',pos:'Orta Saha',ovr:73},
        {name:'Doğukan Sinik',pos:'Orta Saha',ovr:72}, {name:'Houssam Ghacha',pos:'On Numara',ovr:73},
        {name:'Admir Mehmedi',pos:'On Numara',ovr:74}, {name:'Alassane Ndao',pos:'Sol Kanat',ovr:73},
        {name:'Sinan Gümüş',pos:'Sol Kanat',ovr:72}, {name:'Fernando',pos:'Sağ Kanat',ovr:73},
        {name:'Haji Wright',pos:'Forvet',ovr:77}, {name:'Luiz Adriano',pos:'Forvet',ovr:75}
      ]
    }
  }
  ,
  {
    id: 'gazi', name: 'Gaziantep FK',
    eras: {
      '2010-2020': [
        {name:'Beto',pos:'Kaleci',ovr:77},{name:'Tolgahan Acar',pos:'Kaleci',ovr:74},
        {name:'Dany Nounkeu',pos:'Stoper',ovr:78},{name:'Yalçın Ayhan',pos:'Stoper',ovr:76},{name:'Elyasa Süme',pos:'Stoper',ovr:75},{name:'Armand Deumi',pos:'Stoper',ovr:76},
        {name:'Şenol Can',pos:'Sol Bek',ovr:74},{name:'Ali Sakal',pos:'Sol Bek',ovr:73},
        {name:'Ivan de Souza',pos:'Sağ Bek',ovr:74},{name:'Erman Özkurt',pos:'Sağ Bek',ovr:71},
        {name:'Kerem Şeras',pos:'Ön Libero',ovr:74},{name:'Onur Kalafat',pos:'Ön Libero',ovr:74},
        {name:'Eren Özen',pos:'Orta Saha',ovr:73},{name:'Ivelin Popov',pos:'Orta Saha',ovr:76},
        {name:'Ömer Yalçın',pos:'On Numara',ovr:74},{name:'İlhan Özbay',pos:'On Numara',ovr:73},
        {name:'Ahmet Arı',pos:'Sol Kanat',ovr:72},{name:'Hakan Bayraktar',pos:'Sol Kanat',ovr:73},
        {name:'Erkan Sekman',pos:'Sağ Kanat',ovr:73},{name:'Murat Ceylan',pos:'Sağ Kanat',ovr:72},
        {name:'Mehmet Yılmaz',pos:'Forvet',ovr:75},{name:'Muhammet Demir',pos:'Forvet',ovr:75}
      ],
      '2020-2026': [
        {name:'Günay Güvenç',pos:'Kaleci',ovr:75}, {name:'Burak Bozan',pos:'Kaleci',ovr:70},
        {name:'Papy Djilobodji',pos:'Stoper',ovr:74}, {name:'Steven Caulker',pos:'Stoper',ovr:75},
        {name:'Roderick Miranda',pos:'Stoper',ovr:73}, {name:'Ulaş Zengin',pos:'Stoper',ovr:69},
        {name:'Halil İbrahim Pehlivan',pos:'Sol Bek',ovr:71}, {name:'Güray Vural',pos:'Sol Bek',ovr:71},
        {name:'Stelios Kitsiou',pos:'Sağ Bek',ovr:72}, {name:'Paweł Olkowski',pos:'Sağ Bek',ovr:71},
        {name:'Furkan Soyalp',pos:'Ön Libero',ovr:72}, {name:'Recep Niyaz',pos:'Ön Libero',ovr:71},
        {name:'Alexandru Maxim',pos:'Orta Saha',ovr:77}, {name:'Mirza Cihan',pos:'Orta Saha',ovr:70},
        {name:'Doğan Erdoğan',pos:'Orta Saha',ovr:71}, {name:'Ángelo Sagal',pos:'On Numara',ovr:74},
        {name:'João Vitor Brandão Figueiredo',pos:'On Numara',ovr:76}, {name:'Hamza Mendyl',pos:'Sol Kanat',ovr:71},
        {name:'Vladyslav Kobylianskyi',pos:'Sol Kanat',ovr:72}, {name:'Kenan Özer',pos:'Sağ Kanat',ovr:71},
        {name:'Muhammet Demir',pos:'Forvet',ovr:75}, {name:'Torgeir Børven',pos:'Forvet',ovr:72}
      ]
    }
  },
  {
    id: 'ist_bsk', name: 'İstanbul BB',
    eras: {
      '2010-2020': [
        {name:'Ufuk Ceylan',pos:'Kaleci',ovr:75},{name:'Volkan Babacan',pos:'Kaleci',ovr:74},
        {name:'Serhat Akyüz',pos:'Stoper',ovr:74},{name:'Yusuf Kurtuluş',pos:'Stoper',ovr:72},{name:'Gökhan Şekeroğlu',pos:'Stoper',ovr:72},
        {name:'Hasan Ali Kaldırım',pos:'Sol Bek',ovr:78},{name:'Cihan Haspolatlı',pos:'Sol Bek',ovr:75},
        {name:'Şener Özbayraklı',pos:'Sağ Bek',ovr:77},{name:'Eray Ataseven',pos:'Sağ Bek',ovr:71},
        {name:'Samuel Holmen',pos:'Ön Libero',ovr:77},{name:'Emrah Başsan',pos:'Ön Libero',ovr:74},
        {name:'Hasan Türk',pos:'Orta Saha',ovr:74},{name:'İlhan Özbay',pos:'Orta Saha',ovr:72},{name:'Koray Avcı',pos:'Orta Saha',ovr:72},
        {name:'Edin Višća',pos:'On Numara',ovr:84},{name:'Doka',pos:'On Numara',ovr:77},
        {name:'Cenk Şahin',pos:'Sol Kanat',ovr:74},{name:'Can Morgül',pos:'Sol Kanat',ovr:72},
        {name:'Mertan Caner Öztürk',pos:'Sağ Kanat',ovr:71},{name:'Yusuf Şimşek',pos:'Sağ Kanat',ovr:75},
        {name:'Batuhan Karadeniz',pos:'Forvet',ovr:76},{name:'Mehmet Yılmaz',pos:'Forvet',ovr:75}
      ],
      '2020-2026': [
        {name:'Volkan Babacan',pos:'Kaleci',ovr:75}, {name:'Muhammed Şengezer',pos:'Kaleci',ovr:73},
        {name:'Youssouf Ndayishimiye',pos:'Stoper',ovr:77}, {name:'Léo Duarte',pos:'Stoper',ovr:75},
        {name:'Ravil Tagir',pos:'Stoper',ovr:73}, {name:'Alexandru Epureanu',pos:'Stoper',ovr:72},
        {name:'Hasan Ali Kaldırım',pos:'Sol Bek',ovr:74}, {name:'Lucas Lima',pos:'Sol Bek',ovr:74},
        {name:'Şener Özbayraklı',pos:'Sağ Bek',ovr:73}, {name:'Júnior Caiçara',pos:'Sağ Bek',ovr:73},
        {name:'Mahmut Tekdemir',pos:'Ön Libero',ovr:74}, {name:'Tolga Ciğerci',pos:'Ön Libero',ovr:73},
        {name:'Salih Uçan',pos:'Orta Saha',ovr:75}, {name:'Peter Žulj',pos:'Orta Saha',ovr:75},
        {name:'Pizzi',pos:'On Numara',ovr:77}, {name:'Emre Çolak',pos:'On Numara',ovr:74},
        {name:'Trézéguet',pos:'Sol Kanat',ovr:77}, {name:'Nacer Chadli',pos:'Sol Kanat',ovr:75},
        {name:'Deniz Türüç',pos:'Sağ Kanat',ovr:75}, {name:'Ömer Ali Şahiner',pos:'Sağ Kanat',ovr:73},
        {name:'Stefano Okaka',pos:'Forvet',ovr:77}, {name:'Fredrik Gulbrandsen',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'malatya', name: 'Yeni Malatyaspor',
    eras: {
      '2010-2020': [
        {name:'Ertaç Özbir',pos:'Kaleci',ovr:74}, {name:'Vedat Kapurtu',pos:'Kaleci',ovr:70},
        {name:'Murat Akça',pos:'Stoper',ovr:72}, {name:'Sadık Çiftpınar',pos:'Stoper',ovr:73},
        {name:'Buğra Çağıran',pos:'Stoper',ovr:71}, {name:'Yiğitcan Erdoğan',pos:'Stoper',ovr:69},
        {name:'Mehmet Sak',pos:'Sol Bek',ovr:71}, {name:'Caner Arıcı',pos:'Sol Bek',ovr:70},
        {name:'Osman Fırat',pos:'Sağ Bek',ovr:69}, {name:'Pereira',pos:'Sağ Bek',ovr:70},
        {name:'Murat Yıldırım',pos:'Ön Libero',ovr:73}, {name:'Azubuike',pos:'Ön Libero',ovr:74},
        {name:'Aytaç Kara',pos:'Orta Saha',ovr:75}, {name:'Dialiba',pos:'Orta Saha',ovr:74},
        {name:'Sunday Mba',pos:'Orta Saha',ovr:72}, {name:'Nacer Barazite',pos:'On Numara',ovr:73},
        {name:'Danijel Aleksić',pos:'On Numara',ovr:77}, {name:'Adem Büyük',pos:'Sol Kanat',ovr:75},
        {name:'Eren Tozlu',pos:'Sol Kanat',ovr:73}, {name:'Berk Yıldız',pos:'Sağ Kanat',ovr:70},
        {name:'Khalid Boutaïb',pos:'Forvet',ovr:76}, {name:'Emanuel Dening',pos:'Forvet',ovr:72}
      ],
      '2020-2026': [
        {name:'Eyüp Türkaslan',pos:'Kaleci',ovr:71}, {name:'Oytun Özdoğan',pos:'Kaleci',ovr:69},
        {name:'Semih Kaya',pos:'Stoper',ovr:73}, {name:'Sadık Çiftpınar',pos:'Stoper',ovr:72},
        {name:'Oussama Haddadi',pos:'Stoper',ovr:72}, {name:'Teenage Hadebe',pos:'Stoper',ovr:72},
        {name:'Barış Başdaş',pos:'Sol Bek',ovr:70}, {name:'Issam Chebake',pos:'Sol Bek',ovr:71},
        {name:'Zeki Yavru',pos:'Sağ Bek',ovr:71}, {name:'Erşan Yaşa',pos:'Sağ Bek',ovr:68},
        {name:'Didier Ndong',pos:'Ön Libero',ovr:72}, {name:'Rayane Aabid',pos:'Ön Libero',ovr:71},
        {name:'Stevie Mallan',pos:'Orta Saha',ovr:72}, {name:'Fernando Zuqui',pos:'Orta Saha',ovr:73},
        {name:'Kenan Özer',pos:'On Numara',ovr:73}, {name:'Cengizhan Akgün',pos:'On Numara',ovr:71},
        {name:'Mounir Chouiar',pos:'Sol Kanat',ovr:72}, {name:'Mert Miraç Altıntaş',pos:'Sol Kanat',ovr:69},
        {name:'Ahmed Ildız',pos:'Sağ Kanat',ovr:71}, {name:'Benjamin Tetteh',pos:'Forvet',ovr:74},
        {name:'Walter Bwalya',pos:'Forvet',ovr:73}, {name:'Kubilay Kanatsızkuş',pos:'Forvet',ovr:70}
      ]
    }
  },
  {
    id: 'rus', name: 'Çaykur Rizespor',
    eras: {
      '2010-2020': [
        {name:'Charles İtandje',pos:'Kaleci',ovr:74}, {name:'Gökhan Akkan',pos:'Kaleci',ovr:73},
        {name:'Godfrey Oboabona',pos:'Stoper',ovr:73}, {name:'Ousmane Viera',pos:'Stoper',ovr:73},
        {name:'Ertuğrul Ersoy',pos:'Stoper',ovr:72}, {name:'Ümit Kurt',pos:'Stoper',ovr:71},
        {name:'Eren Albayrak',pos:'Sol Bek',ovr:73}, {name:'Dhurgham Ismail',pos:'Sol Bek',ovr:72},
        {name:'Koray Altınay',pos:'Sağ Bek',ovr:72}, {name:'Birol Parlak',pos:'Sağ Bek',ovr:69},
        {name:'Cédric Makiadi',pos:'Ön Libero',ovr:73}, {name:'Cumali Bişi',pos:'Ön Libero',ovr:71},
        {name:'Ludovic Sylvestre',pos:'Orta Saha',ovr:74}, {name:'Robin Yalçın',pos:'Orta Saha',ovr:73},
        {name:'Ahmet İlhan Özek',pos:'On Numara',ovr:75}, {name:'Nika Dzalamidze',pos:'On Numara',ovr:73},
        {name:'Ümit Korkmaz',pos:'Sol Kanat',ovr:72}, {name:'Sercan Kaya',pos:'Sol Kanat',ovr:71},
        {name:'Mehmet Akyüz',pos:'Sağ Kanat',ovr:73}, {name:'Deniz Kadah',pos:'Sağ Kanat',ovr:74},
        {name:'Léonard Kweuke',pos:'Forvet',ovr:76}, {name:'Patryk Tuszynski',pos:'Forvet',ovr:73}
      ],
      '2020-2026': [
        {name:'Gökhan Akkan',pos:'Kaleci',ovr:74}, {name:'Tarık Çetin',pos:'Kaleci',ovr:72},
        {name:'Sebastian Holmén',pos:'Stoper',ovr:73}, {name:'Selim Ay',pos:'Stoper',ovr:71},
        {name:'Emir Han Topçu',pos:'Stoper',ovr:72}, {name:'Fabrício Baiano',pos:'Stoper',ovr:72},
        {name:'Eren Albayrak',pos:'Sol Bek',ovr:71}, {name:'Cemali Sertel',pos:'Sol Bek',ovr:70},
        {name:'Gökhan Gönül',pos:'Sağ Bek',ovr:74}, {name:'Mithat Pala',pos:'Sağ Bek',ovr:70},
        {name:'Lebogang Phiri',pos:'Ön Libero',ovr:72}, {name:'Bryan Dabo',pos:'Ön Libero',ovr:73},
        {name:'Alper Potuk',pos:'Orta Saha',ovr:72}, {name:'Fernando Boldrin',pos:'Orta Saha',ovr:75},
        {name:'Erik Sabo',pos:'Orta Saha',ovr:72}, {name:'Gedson Fernandes',pos:'On Numara',ovr:76},
        {name:'Yannick Bolasie',pos:'On Numara',ovr:75}, {name:'Tyler Boyd',pos:'Sol Kanat',ovr:74},
        {name:'Konrad Michalak',pos:'Sol Kanat',ovr:73}, {name:'Yusuf Sarı',pos:'Sağ Kanat',ovr:73},
        {name:'Joel Pohjanpalo',pos:'Forvet',ovr:76}, {name:'Deniz Hümmet',pos:'Forvet',ovr:72}
      ]
    }
  },
  {
    id: 'kasımpaşa', name: 'Kasımpaşa',
    eras: {
      '2010-2020': [
        {name:'Andreas Isaksson',pos:'Kaleci',ovr:74}, {name:'Ramazan Köse',pos:'Kaleci',ovr:72},
        {name:'Ryan Donk',pos:'Stoper',ovr:74}, {name:'Kenneth Omeruo',pos:'Stoper',ovr:73},
        {name:'Vasil Bozhikov',pos:'Stoper',ovr:72}, {name:'Titi',pos:'Stoper',ovr:73},
        {name:'Olivier Veigneau',pos:'Sol Bek',ovr:72}, {name:'Ferhat Kiraz',pos:'Sol Bek',ovr:71},
        {name:'Strahil Popov',pos:'Sağ Bek',ovr:72}, {name:'Erhan Kartal',pos:'Sağ Bek',ovr:71},
        {name:'David Pavelka',pos:'Ön Libero',ovr:74}, {name:'Abdullah Durak',pos:'Ön Libero',ovr:72},
        {name:'André Castro',pos:'Orta Saha',ovr:75}, {name:'Adem Büyük',pos:'Orta Saha',ovr:76},
        {name:'Kerem Şeras',pos:'Orta Saha',ovr:72}, {name:'Óscar Scarione',pos:'On Numara',ovr:77},
        {name:'Tunay Torun',pos:'On Numara',ovr:73}, {name:'Bengali-Fodé Koita',pos:'Sol Kanat',ovr:73},
        {name:'Yonathan Del Valle',pos:'Sol Kanat',ovr:74}, {name:'Ryan Babel',pos:'Sağ Kanat',ovr:76},
        {name:'Eren Derdiyok',pos:'Forvet',ovr:76}, {name:'Hugo Rodallega',pos:'Forvet',ovr:75}
      ],
      '2020-2026': [
        {name:'Harun Tekin',pos:'Kaleci',ovr:73}, {name:'Ertuğrul Taşkıran',pos:'Kaleci',ovr:71},
        {name:'Ryan Donk',pos:'Stoper',ovr:74}, {name:'Jeffrey Bruma',pos:'Stoper',ovr:73},
        {name:'Uroš Spajić',pos:'Stoper',ovr:73}, {name:'Tomáš Břečka',pos:'Stoper',ovr:71},
        {name:'Eren Eren Elmalı',pos:'Sol Bek',ovr:72}, {name:'Sakıb Aytaç',pos:'Sol Bek',ovr:71},
        {name:'Florent Hadergjonaj',pos:'Sağ Bek',ovr:73}, {name:'Nabil Dirar',pos:'Sağ Bek',ovr:72},
        {name:'Rayane Aabid',pos:'Ön Libero',ovr:72}, {name:'Michal Trávník',pos:'Ön Libero',ovr:73},
        {name:'Valentin Eysseric',pos:'Orta Saha',ovr:74}, {name:'Haris Hajradinović',pos:'Orta Saha',ovr:75},
        {name:'Ahmet Engin',pos:'On Numara',ovr:71}, {name:'Doğucan Haspolat',pos:'On Numara',ovr:70},
        {name:'Awer Mabil',pos:'Sol Kanat',ovr:73}, {name:'Mortadha Ben Ouanes',pos:'Sol Kanat',ovr:71},
        {name:'Tunay Torun',pos:'Sağ Kanat',ovr:72}, {name:'Mamadou Fall',pos:'Sağ Kanat',ovr:73},
        {name:'Umut Bozok',pos:'Forvet',ovr:76}, {name:'Jackson Muleka',pos:'Forvet',ovr:75}
      ]
    }
  },
  {
    id: 'fatih', name: 'Fatih Karagümrük',
    eras: {
      '2020-2026': [
        {name:'Emiliano Viviano',pos:'Kaleci',ovr:76}, {name:'Yavuz Aygün',pos:'Kaleci',ovr:71},
        {name:'Mehdi Benatia',pos:'Stoper',ovr:79}, {name:'Davide Biraschi',pos:'Stoper',ovr:74},
        {name:'Fatih Kurucuk',pos:'Stoper',ovr:72}, {name:'Derrick Luckassen',pos:'Stoper',ovr:73},
        {name:'Caner Erkin',pos:'Sol Bek',ovr:76}, {name:'Levent Mercan',pos:'Sol Bek',ovr:71},
        {name:'Koray Altınay',pos:'Sağ Bek',ovr:72}, {name:'Vegar Hedenstad',pos:'Sağ Bek',ovr:71},
        {name:'Lucas Biglia',pos:'Ön Libero',ovr:77}, {name:'Adnan Uğur',pos:'Ön Libero',ovr:72},
        {name:'Andrea Bertolacci',pos:'Orta Saha',ovr:75}, {name:'Jimmy Durmaz',pos:'Orta Saha',ovr:74},
        {name:'Yann Karamoh',pos:'On Numara',ovr:76}, {name:'Vato Arveladze',pos:'On Numara',ovr:72},
        {name:'Emre Mor',pos:'Sol Kanat',ovr:75}, {name:'Kerim Frei',pos:'Sol Kanat',ovr:73},
        {name:'Tunay Torun',pos:'Sağ Kanat',ovr:72}, {name:'Rayyan Baniya',pos:'Sağ Kanat',ovr:71},
        {name:'Aleksandar Pešić',pos:'Forvet',ovr:75}, {name:'Ahmed Musa',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'pendik', name: 'Pendikspor',
    eras: {
      '2020-2026': [
        {name:'Erdem Canpolat',pos:'Kaleci',ovr:71}, {name:'Bahri Can Tosun',pos:'Kaleci',ovr:70},
        {name:'Alpaslan Öztürk',pos:'Stoper',ovr:73}, {name:'Welinton',pos:'Stoper',ovr:72},
        {name:'Khadim Rassoul',pos:'Stoper',ovr:71}, {name:'Berkay Sülüngöz',pos:'Stoper',ovr:68},
        {name:'Emre Taşdemir',pos:'Sol Bek',ovr:71}, {name:'Racine Coly',pos:'Sol Bek',ovr:70},
        {name:'Serkan Asan',pos:'Sağ Bek',ovr:71}, {name:'Ali Ülgen',pos:'Sağ Bek',ovr:69},
        {name:'Badou Ndiaye',pos:'Ön Libero',ovr:74}, {name:'Josip Vukovic',pos:'Ön Libero',ovr:71},
        {name:'Fredrik Midtsjø',pos:'Orta Saha',ovr:75}, {name:'Arnaud Lusamba',pos:'Orta Saha',ovr:72},
        {name:'İbrahim Akdağ',pos:'Orta Saha',ovr:71}, {name:'Endri Çekici',pos:'On Numara',ovr:74},
        {name:'Oscar Romero',pos:'On Numara',ovr:74}, {name:'Abdoulay Diaby',pos:'Sol Kanat',ovr:73}, {name:'Halil Akbunar',pos:'Sağ Kanat',ovr:74},
        {name:'Emeka Eze',pos:'Sağ Kanat',ovr:70}, {name:'Mame Thiam',pos:'Forvet',ovr:75},
        {name:'Umut Nayir',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'adademir', name: 'Adana Demirspor',
    eras: {
      '2020-2026': [
        {name:'Ertaç Özbir',pos:'Kaleci',ovr:75}, {name:'Goran Karačić',pos:'Kaleci',ovr:72},
        {name:'Tayyip Talha Sanuç',pos:'Stoper',ovr:76}, {name:'Samet Akaydin',pos:'Stoper',ovr:75},
        {name:'Semih Güler',pos:'Stoper',ovr:73}, {name:'Jovan Manev',pos:'Stoper',ovr:71},
        {name:'Kévin Rodrigues',pos:'Sol Bek',ovr:74}, {name:'Abdurrahim Dursun',pos:'Sol Bek',ovr:70},
        {name:'Jonas Svensson',pos:'Sağ Bek',ovr:75}, {name:'İsmail Çokçalış',pos:'Sağ Bek',ovr:71},
        {name:'Badou Ndiaye',pos:'Ön Libero',ovr:75}, {name:'Benjamin Stambouli',pos:'Ön Libero',ovr:74},
        {name:'Younès Belhanda',pos:'Orta Saha',ovr:77}, {name:'Emre Akbaba',pos:'Orta Saha',ovr:75},
        {name:'Gökhan Töre',pos:'On Numara',ovr:73}, {name:'Erhun Öztumer',pos:'On Numara',ovr:72},
        {name:'Henry Onyekuru',pos:'Sol Kanat',ovr:76}, {name:'Salih Kavrazlı',pos:'Sol Kanat',ovr:70},
        {name:'David Akintola',pos:'Sağ Kanat',ovr:75}, {name:'Yusuf Sarı',pos:'Sağ Kanat',ovr:74},
        {name:'Cherif Ndiaye',pos:'Forvet',ovr:76}, {name:'Fredrik Gulbrandsen',pos:'Forvet',ovr:73}
      ]
    }
  },
  {
    id: 'hatay', name: 'Hatayspor',
    eras: {
      '2020-2026': [
        {name:'Munir',pos:'Kaleci',ovr:75}, {name:'Yavuz Buğra Boyar',pos:'Kaleci',ovr:70},
        {name:'Jean-Claude Billong',pos:'Stoper',ovr:74}, {name:'Pablo',pos:'Stoper',ovr:73},
        {name:'Yusuf Abdioğlu',pos:'Stoper',ovr:71}, {name:'Strahil Popov',pos:'Stoper',ovr:71},
        {name:'Alexandros Katranis',pos:'Sol Bek',ovr:72}, {name:'Burak Çamoğlu',pos:'Sol Bek',ovr:70},
        {name:'Soner Örnek',pos:'Sağ Bek',ovr:71}, {name:'Youssouf Koné',pos:'Sağ Bek',ovr:71},
        {name:'Isaac Sackey',pos:'Ön Libero',ovr:73}, {name:'Rayane Aabid',pos:'Ön Libero',ovr:72},
        {name:'Rúben Ribeiro',pos:'Orta Saha',ovr:75}, {name:'Selim Ilgaz',pos:'Orta Saha',ovr:72},
        {name:'Muhammed Mert',pos:'On Numara',ovr:73}, {name:'Joseph Akomadi',pos:'On Numara',ovr:71},
        {name:'Adama Traoré',pos:'Sol Kanat',ovr:72}, {name:'Mohammed Kamara',pos:'Sol Kanat',ovr:69},
        {name:'Samed Karakoç',pos:'Sağ Kanat',ovr:68}, {name:'Babajide David',pos:'Sağ Kanat',ovr:72},
        {name:'Aaron Boupendza',pos:'Forvet',ovr:77}, {name:'Mame Biram Diouf',pos:'Forvet',ovr:75}
      ]
    }
  },
  {
    id: 'samsun', name: 'Samsunspor',
    eras: {
      '2020-2026': [
        {name:'Okan Kocuk',pos:'Kaleci',ovr:74}, {name:'Muammer Yıldırım',pos:'Kaleci',ovr:71},
        {name:'Rick van Drongelen',pos:'Stoper',ovr:74}, {name:'Lubomir Satka',pos:'Stoper',ovr:73},
        {name:'Yunus Emre Çift',pos:'Stoper',ovr:70}, {name:'Bedirhan Çetin',pos:'Stoper',ovr:67},
        {name:'Soner Gönül',pos:'Sol Bek',ovr:71}, {name:'Enes Albak',pos:'Sol Bek',ovr:67},
        {name:'Zeki Yavru',pos:'Sağ Bek',ovr:70}, {name:'Mickaël Tirpan',pos:'Sağ Bek',ovr:71},
        {name:'Taylan Antalyalı',pos:'Ön Libero',ovr:74}, {name:'Soner Aydoğdu',pos:'Ön Libero',ovr:71},
        {name:'Olivier Ntcham',pos:'Orta Saha',ovr:76}, {name:'Flavien Tait',pos:'Orta Saha',ovr:74},
        {name:'Carlo Holse',pos:'On Numara',ovr:77}, {name:'Emre Kılınç',pos:'On Numara',ovr:74},
        {name:'Arbnor Muja',pos:'Sol Kanat',ovr:73}, {name:'Gaëtan Laura',pos:'Sol Kanat',ovr:69},
        {name:'Moryké Fofana',pos:'Sağ Kanat',ovr:74}, {name:'Berhan Deniz',pos:'Sağ Kanat',ovr:67},
        {name:'Landry Dimata',pos:'Forvet',ovr:75}, {name:'Ercan Kara',pos:'Forvet',ovr:74}
      ]
    }
  },
  {
    id: 'eyup', name: 'Eyüpspor',
    eras: {
      '2020-2026': [
        {name:'Berke Özer',pos:'Kaleci',ovr:74}, {name:'Alp Köseer',pos:'Kaleci',ovr:69},
        {name:'Robin Yalçın',pos:'Stoper',ovr:73}, {name:'Luccas Claro',pos:'Stoper',ovr:72},
        {name:'Metehan Baltacı',pos:'Stoper',ovr:70}, {name:'Jakhongir Urozov',pos:'Stoper',ovr:70},
        {name:'Caner Erkin',pos:'Sol Bek',ovr:75}, {name:'Ömer Bayram',pos:'Sol Bek',ovr:71},
        {name:'Erdem Gökçe',pos:'Sağ Bek',ovr:68}, {name:'Fethi Özer',pos:'Sağ Bek',ovr:69},
        {name:'Taşkın İlter',pos:'Ön Libero',ovr:72}, {name:'Tugay Kacar',pos:'Ön Libero',ovr:72},
        {name:'Svit Seslar',pos:'Orta Saha',ovr:76}, {name:'Samu Saiz',pos:'Orta Saha',ovr:75},
        {name:'Adrien Regattin',pos:'Orta Saha',ovr:73}, {name:'Fredy',pos:'On Numara',ovr:74},
        {name:'İbrahim Akdağ',pos:'On Numara',ovr:71}, {name:'Prince Ampem',pos:'Sol Kanat',ovr:74},
        {name:'Sinan Gümüş',pos:'Sol Kanat',ovr:72}, {name:'Halil Akbunar',pos:'Sağ Kanat',ovr:74},
        {name:'Gianni Bruno',pos:'Forvet',ovr:74}, {name:'Thuram',pos:'Forvet',ovr:72}
      ]
    }
  },
  {
    id: 'bodrum', name: 'Bodrum FK',
    eras: {
      '2020-2026': [
        {name:'Diogo Sousa',pos:'Kaleci',ovr:74}, {name:'Gökhan Akkan',pos:'Kaleci',ovr:72},
        {name:'Arlind Ajeti',pos:'Stoper',ovr:73}, {name:'Christophe Hérelle',pos:'Stoper',ovr:72},
        {name:'Ali Aytemur',pos:'Stoper',ovr:70}, {name:'Ondrej Celustka',pos:'Stoper',ovr:71},
        {name:'Cenk Şen',pos:'Sol Bek',ovr:71}, {name:'Süleyman Özdamar',pos:'Sol Bek',ovr:69},
        {name:'Üzeyir Ergün',pos:'Sağ Bek',ovr:70}, {name:'Omar Imeri',pos:'Sağ Bek',ovr:69},
        {name:'Musah Mohammed',pos:'Ön Libero',ovr:71}, {name:'Yusuf Sertkaya',pos:'Ön Libero',ovr:69},
        {name:'Taylan Antalyalı',pos:'Orta Saha',ovr:74}, {name:'Samet Yalçın',pos:'Orta Saha',ovr:71},
        {name:'Enis Bardhi',pos:'On Numara',ovr:75}, {name:'Fredy',pos:'On Numara',ovr:74},
        {name:'Zdravko Dimitrov',pos:'Sol Kanat',ovr:73}, {name:'Haqi Osman',pos:'Sol Kanat',ovr:70},
        {name:'Pedro Brazão',pos:'Sağ Kanat',ovr:72}, {name:'Kenan Özer',pos:'Sağ Kanat',ovr:71},
        {name:'Taulant Seferi',pos:'Forvet',ovr:75}, {name:'George Pușcaș',pos:'Forvet',ovr:74}
      ]
    }
  }
];

// Hem 38-0.html hem de admin statik panel (admin/public/static.html) tarafından
// kullanılabilmesi için TEAMS_ERA'yı window'a da atıyoruz.
if (typeof window !== 'undefined') {
  window.TEAMS_ERA = TEAMS_ERA;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TEAMS_ERA;
}
