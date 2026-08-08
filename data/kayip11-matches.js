// ============================================================
// KAYIP 11 — EFSANE MAÇ VERİTABANI
// ============================================================
// Bu dosyayı düzenleyerek yeni maçlar ekleyebilirsiniz.
// HTML dosyasına (kayip11.html) dokunmanıza gerek yoktur.
//
// YENİ MAÇ EKLEME:
//   Aşağıdaki şablondaki gibi bir obje ekleyin:
//   {
//     id: 'benzersiz-id',
//     title: 'Maç Başlığı',
//     team: 'Takım Adı',
//     score: 'Takım 1-0 Rakip',
//     tags: ['YIL','Turnuva'],
//     players: [
//       {name:'Oyuncu Adı', no:1, pos:'GK', x:50, y:92},
//       ... 11 oyuncu ...
//     ]
//   }
//
// DİZİLİŞ KOORDİNATLARI (x: 0-100 yatay, y: 0-100 dikey):
//   y=92  -> Kaleci (GK)                    y=80-75 -> Defans (SB/STP/SLB/SĞB)
//   y=62-56 -> Orta saha (DOS/OS)           y=40-35 -> Hücum orta saha (OOS/KANAT)
//   y=15-16 -> Forvet (FV)
//
// MEVKİ KISALTMALARI:
//   GK = Kaleci, SB = Sağ/Sol Bek, STP = Stoper, SLB = Sol Bek, SĞB = Sağ Bek
//   DOS = Defansif Orta Saha, OS = Orta Saha, OOS = Ofansif Orta Saha
//   KANAT = Kanat, FV = Forvet
// ============================================================

const MATCHES = [
  { id:'liv2005', title:'İstanbul Mucizesi', team:'Liverpool', score:'Liverpool 3-3 AC Milan (pen. 3-2)', tags:['2005','Şampiyonlar Ligi Finali'], players:[ {name:'Jerzy Dudek', no:1, pos:'GK', x:50, y:92}, {name:'Steve Finnan', no:2, pos:'SB', x:83, y:75}, {name:'Sami Hyypiä', no:4, pos:'STP', x:63, y:80}, {name:'Jamie Carragher', no:23, pos:'STP', x:37, y:80}, {name:'Djimi Traoré', no:33, pos:'SB', x:17, y:75}, {name:'Steven Gerrard', no:8, pos:'OS', x:63, y:53}, {name:'Xabi Alonso', no:14, pos:'OS', x:37, y:53}, {name:'Harry Kewell', no:19, pos:'KANAT', x:83, y:36}, {name:'John Arne Riise', no:6, pos:'KANAT', x:17, y:36}, {name:'Milan Baroš', no:9, pos:'FV', x:62, y:16}, {name:'Luis García', no:10, pos:'FV', x:38, y:16}, ] },
  { id:'esp2010', title:'2010 Dünya Kupası Finali', team:'İspanya', score:'İspanya 1-0 Hollanda', tags:['2010','Dünya Kupası Finali'], players:[ {name:'Iker Casillas', no:1, pos:'GK', x:50, y:92}, {name:'Sergio Ramos', no:15, pos:'SB', x:83, y:75}, {name:'Gerard Piqué', no:3, pos:'STP', x:63, y:80}, {name:'Carles Puyol', no:5, pos:'STP', x:37, y:80}, {name:'Joan Capdevila', no:11, pos:'SB', x:17, y:75}, {name:'Sergio Busquets', no:16, pos:'DOS', x:63, y:58}, {name:'Xabi Alonso', no:14, pos:'DOS', x:37, y:58}, {name:'Pedro', no:18, pos:'KANAT', x:83, y:35}, {name:'Xavi Hernández', no:8, pos:'OOS', x:50, y:40}, {name:'Andrés Iniesta', no:6, pos:'KANAT', x:17, y:35}, {name:'David Villa', no:7, pos:'FV', x:50, y:15}, ] },
  { id:'ger2014', title:'Belo Horizonte Depremi', team:'Almanya', score:'Almanya 7-1 Brezilya', tags:['2014','Dünya Kupası Yarı Final'], players:[ {name:'Manuel Neuer', no:1, pos:'GK', x:50, y:92}, {name:'Philipp Lahm', no:16, pos:'SB', x:83, y:75}, {name:'Jérôme Boateng', no:17, pos:'STP', x:63, y:80}, {name:'Mats Hummels', no:5, pos:'STP', x:37, y:80}, {name:'Benedikt Höwedes', no:4, pos:'SB', x:17, y:75}, {name:'Sami Khedira', no:6, pos:'DOS', x:63, y:58}, {name:'Toni Kroos', no:18, pos:'DOS', x:37, y:58}, {name:'Thomas Müller', no:13, pos:'KANAT', x:83, y:35}, {name:'Mesut Özil', no:8, pos:'OOS', x:50, y:40}, {name:'André Schürrle', no:7, pos:'KANAT', x:17, y:35}, {name:'Miroslav Klose', no:11, pos:'FV', x:50, y:15}, ] },
  { id:'arg2022', title:'Lusail Destanı', team:'Arjantin', score:'Arjantin 3-3 Fransa (pen. 4-2)', tags:['2022','Dünya Kupası Finali'], players:[ {name:'Emiliano Martínez', no:23, pos:'GK', x:50, y:92}, {name:'Nahuel Molina', no:26, pos:'SB', x:83, y:75}, {name:'Cristian Romero', no:13, pos:'STP', x:63, y:80}, {name:'Nicolás Otamendi', no:19, pos:'STP', x:37, y:80}, {name:'Nicolás Tagliafico', no:3, pos:'SB', x:17, y:75}, {name:'Rodrigo De Paul', no:7, pos:'OS', x:70, y:56}, {name:'Enzo Fernández', no:24, pos:'OS', x:50, y:60}, {name:'Alexis Mac Allister', no:20, pos:'OS', x:30, y:56}, {name:'Ángel Di María', no:11, pos:'KANAT', x:83, y:32}, {name:'Julián Álvarez', no:9, pos:'FV', x:50, y:14}, {name:'Lionel Messi', no:10, pos:'KANAT', x:17, y:32}, ] },
  { id:'bar2011', title:'Wembley Resitali', team:'Barcelona', score:'Barcelona 3-1 Manchester United', tags:['2011','Şampiyonlar Ligi Finali'], players:[ {name:'Víctor Valdés', no:1, pos:'GK', x:50, y:92}, {name:'Dani Alves', no:2, pos:'SB', x:83, y:75}, {name:'Gerard Piqué', no:3, pos:'STP', x:63, y:80}, {name:'Carles Puyol', no:5, pos:'STP', x:37, y:80}, {name:'Éric Abidal', no:22, pos:'SB', x:17, y:75}, {name:'Sergio Busquets', no:16, pos:'DOS', x:50, y:60}, {name:'Xavi Hernández', no:6, pos:'OS', x:68, y:42}, {name:'Andrés Iniesta', no:8, pos:'OS', x:32, y:42}, {name:'Pedro', no:17, pos:'KANAT', x:83, y:20}, {name:'Lionel Messi', no:10, pos:'FV', x:50, y:14}, {name:'David Villa', no:7, pos:'KANAT', x:17, y:20}, ] },
  { id:'esp2012', title:'Kiev Şov', team:'İspanya', score:'İspanya 4-0 İtalya', tags:['2012','Avrupa Şampiyonası Finali'], players:[ {name:'Iker Casillas', no:1, pos:'GK', x:50, y:92}, {name:'Álvaro Arbeloa', no:18, pos:'SB', x:83, y:75}, {name:'Gerard Piqué', no:3, pos:'STP', x:63, y:80}, {name:'Sergio Ramos', no:15, pos:'STP', x:37, y:80}, {name:'Jordi Alba', no:11, pos:'SB', x:17, y:75}, {name:'Sergio Busquets', no:16, pos:'DOS', x:63, y:58}, {name:'Xabi Alonso', no:14, pos:'DOS', x:37, y:58}, {name:'David Silva', no:21, pos:'KANAT', x:83, y:35}, {name:'Xavi Hernández', no:8, pos:'OOS', x:50, y:40}, {name:'Andrés Iniesta', no:6, pos:'KANAT', x:17, y:35}, {name:'Cesc Fàbregas', no:10, pos:'FV', x:50, y:15}, ] },
  { id:'bra2002', title:'Yokohama Zaferi', team:'Brezilya', score:'Brezilya 2-0 Almanya', tags:['2002','Dünya Kupası Finali'], players:[ {name:'Marcos', no:1, pos:'GK', x:50, y:92}, {name:'Cafu', no:2, pos:'SĞB', x:85, y:65}, {name:'Roberto Carlos', no:6, pos:'SLB', x:15, y:65}, {name:'Lúcio', no:3, pos:'STP', x:70, y:80}, {name:'Edmílson', no:5, pos:'STP', x:50, y:80}, {name:'Roque Júnior', no:4, pos:'STP', x:30, y:80}, {name:'Gilberto Silva', no:8, pos:'DOS', x:65, y:50}, {name:'Kléberson', no:15, pos:'DOS', x:35, y:50}, {name:'Ronaldinho', no:11, pos:'OOS', x:50, y:35}, {name:'Rivaldo', no:10, pos:'FV', x:30, y:18}, {name:'Ronaldo Nazário', no:9, pos:'FV', x:70, y:18} ] },
  { id:'fra1998', title:'Stade de France', team:'Fransa', score:'Fransa 3-0 Brezilya', tags:['1998','Dünya Kupası Finali'], players:[ {name:'Fabien Barthez', no:16, pos:'GK', x:50, y:92}, {name:'Lilian Thuram', no:15, pos:'SB', x:83, y:75}, {name:'Frank Leboeuf', no:18, pos:'STP', x:63, y:80}, {name:'Marcel Desailly', no:8, pos:'STP', x:37, y:80}, {name:'Bixente Lizarazu', no:3, pos:'SB', x:17, y:75}, {name:'Christian Karembeu', no:19, pos:'DOS', x:70, y:60}, {name:'Didier Deschamps', no:7, pos:'DOS', x:50, y:60}, {name:'Emmanuel Petit', no:17, pos:'DOS', x:30, y:60}, {name:'Zinedine Zidane', no:10, pos:'OOS', x:50, y:40}, {name:'Youri Djorkaeff', no:6, pos:'OOS', x:30, y:30}, {name:'Stéphane Guivarch', no:9, pos:'FV', x:50, y:15} ] },
  { id:'rma2014', title:'La Decima', team:'Real Madrid', score:'Real Madrid 4-1 Atletico Madrid', tags:['2014','Şampiyonlar Ligi Finali'], players:[ {name:'Iker Casillas', no:1, pos:'GK', x:50, y:92}, {name:'Dani Carvajal', no:15, pos:'SB', x:83, y:75}, {name:'Sergio Ramos', no:4, pos:'STP', x:63, y:80}, {name:'Raphaël Varane', no:2, pos:'STP', x:37, y:80}, {name:'Fábio Coentrão', no:5, pos:'SB', x:17, y:75}, {name:'Sami Khedira', no:6, pos:'DOS', x:50, y:60}, {name:'Luka Modrić', no:19, pos:'OS', x:70, y:45}, {name:'Ángel Di María', no:22, pos:'OS', x:30, y:45}, {name:'Gareth Bale', no:11, pos:'KANAT', x:83, y:25}, {name:'Cristiano Ronaldo', no:7, pos:'KANAT', x:17, y:25}, {name:'Karim Benzema', no:9, pos:'FV', x:50, y:15} ] },
  { id:'mil2007', title:'Atina İntikamı', team:'AC Milan', score:'AC Milan 2-1 Liverpool', tags:['2007','Şampiyonlar Ligi Finali'], players:[ {name:'Dida', no:1, pos:'GK', x:50, y:92}, {name:'Massimo Oddo', no:44, pos:'SB', x:83, y:75}, {name:'Alessandro Nesta', no:13, pos:'STP', x:63, y:80}, {name:'Paolo Maldini', no:3, pos:'STP', x:37, y:80}, {name:'Marek Jankulovski', no:18, pos:'SB', x:17, y:75}, {name:'Gennaro Gattuso', no:8, pos:'OS', x:70, y:55}, {name:'Andrea Pirlo', no:21, pos:'DOS', x:50, y:65}, {name:'Massimo Ambrosini', no:23, pos:'OS', x:30, y:55}, {name:'Clarence Seedorf', no:10, pos:'OOS', x:30, y:35}, {name:'Kaká', no:22, pos:'OOS', x:70, y:35}, {name:'Filippo Inzaghi', no:9, pos:'FV', x:50, y:15} ] },
  { id:'mun1999', title:'Camp Nou Mucizesi', team:'Manchester United', score:'Manchester United 2-1 Bayern Münih', tags:['1999','Şampiyonlar Ligi Finali'], players:[ {name:'Peter Schmeichel', no:1, pos:'GK', x:50, y:92}, {name:'Gary Neville', no:2, pos:'SB', x:83, y:75}, {name:'Ronny Johnsen', no:6, pos:'STP', x:63, y:80}, {name:'Jaap Stam', no:5, pos:'STP', x:37, y:80}, {name:'Denis Irwin', no:3, pos:'SB', x:17, y:75}, {name:'David Beckham', no:7, pos:'DOS', x:70, y:56}, {name:'Roy Keane', no:16, pos:'DOS', x:50, y:62}, {name:'Nicky Butt', no:8, pos:'DOS', x:30, y:56}, {name:'Jesper Blomqvist', no:15, pos:'KANAT', x:83, y:35}, {name:'Dwight Yorke', no:19, pos:'FV', x:62, y:16}, {name:'Andy Cole', no:9, pos:'FV', x:38, y:16} ] },
  { id:'gs2000', title:'Kopenhag Gecesi', team:'Galatasaray', score:'Galatasaray 0-0 Arsenal (pen. 4-1)', tags:['2000','UEFA Kupası Finali'], players:[ {name:'Cláudio Taffarel', no:1, pos:'GK', x:50, y:92}, {name:'Capone', no:3, pos:'SB', x:83, y:75}, {name:'Gheorghe Popescu', no:4, pos:'STP', x:63, y:80}, {name:'Bülent Korkmaz', no:5, pos:'STP', x:37, y:80}, {name:'Ergün Penbe', no:18, pos:'SB', x:17, y:75}, {name:'Suat Kaya', no:8, pos:'DOS', x:63, y:58}, {name:'Gheorghe Hagi', no:10, pos:'OOS', x:50, y:42}, {name:'Ümit Davala', no:22, pos:'KANAT', x:83, y:35}, {name:'Okan Buruk', no:7, pos:'KANAT', x:17, y:35}, {name:'Hakan Şükür', no:9, pos:'FV', x:62, y:16}, {name:'Arif Erdem', no:6, pos:'FV', x:38, y:16} ] },
];

// HTML sayfasına global olarak sun (kayip11.html script tag'i ile yükler)
if (typeof window !== 'undefined') {
  window.MATCHES = MATCHES;
}

