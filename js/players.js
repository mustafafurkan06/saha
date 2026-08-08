// SAHA ORTAK OYUNCU VERITABANI
const PLAYERS = [
  {id:1,name:"Erling Haaland",uyruk:"Norveç",lig:"Premier League",kulup:"Manchester City",mevki:"Forvet",yas:25,no:9,ayak:"Sol",zorluk:1,deger:180,guc:96},
  {id:2,name:"Kylian Mbappé",uyruk:"Fransa",lig:"La Liga",kulup:"Real Madrid",mevki:"Forvet",yas:27,no:9,ayak:"Sağ",zorluk:1,deger:180,guc:95},
  {id:3,name:"Vinícius Júnior",uyruk:"Brezilya",lig:"La Liga",kulup:"Real Madrid",mevki:"Kanat",yas:25,no:7,ayak:"Sağ",zorluk:1,deger:150,guc:93},
  {id:4,name:"Jude Bellingham",uyruk:"İngiltere",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:22,no:5,ayak:"Sağ",zorluk:1,deger:150,guc:92},
  {id:5,name:"Lamine Yamal",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Kanat",yas:18,no:19,ayak:"Sol",zorluk:1,deger:120,guc:90},
  {id:6,name:"Bukayo Saka",uyruk:"İngiltere",lig:"Premier League",kulup:"Arsenal",mevki:"Kanat",yas:24,no:7,ayak:"Sol",zorluk:1,deger:130,guc:91},
  {id:7,name:"Mohamed Salah",uyruk:"Mısır",lig:"Premier League",kulup:"Liverpool",mevki:"Kanat",yas:33,no:11,ayak:"Sol",zorluk:1,deger:65,guc:90},
  {id:8,name:"Harry Kane",uyruk:"İngiltere",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Forvet",yas:32,no:9,ayak:"Sağ",zorluk:1,deger:110,guc:92},
  {id:9,name:"Cole Palmer",uyruk:"İngiltere",lig:"Premier League",kulup:"Chelsea",mevki:"Orta Saha",yas:23,no:10,ayak:"Sol",zorluk:1,deger:85,guc:88},
  {id:10,name:"Rodri",uyruk:"İspanya",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:29,no:16,ayak:"Sağ",zorluk:1,deger:110,guc:93},
  {id:11,name:"Lionel Messi",uyruk:"Arjantin",lig:"MLS",kulup:"Inter Miami",mevki:"Forvet",yas:38,no:10,ayak:"Sol",zorluk:1,deger:30,guc:88},
  {id:12,name:"Cristiano Ronaldo",uyruk:"Portekiz",lig:"Saudi Pro League",kulup:"Al Nassr",mevki:"Forvet",yas:41,no:7,ayak:"Sağ",zorluk:1,deger:15,guc:85},
  {id:13,name:"Neymar Jr",uyruk:"Brezilya",lig:"Brasileirão",kulup:"Santos",mevki:"Forvet",yas:34,no:10,ayak:"Sağ",zorluk:1,deger:45,guc:86},
{id:14,name:"Kevin De Bruyne",uyruk:"Belçika",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:34,no:17,ayak:"Sağ",zorluk:1,deger:60,guc:91},
  {id:15,name:"Robert Lewandowski",uyruk:"Polonya",lig:"La Liga",kulup:"Barcelona",mevki:"Forvet",yas:37,no:9,ayak:"Sağ",zorluk:1,deger:15,guc:89},
  {id:16,name:"Pedri",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Orta Saha",yas:23,no:8,ayak:"Sağ",zorluk:2,deger:80,guc:87},
  {id:17,name:"Jamal Musiala",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Orta Saha",yas:23,no:42,ayak:"Sağ",zorluk:2,deger:110,guc:90},
  {id:18,name:"Florian Wirtz",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayer Leverkusen",mevki:"Orta Saha",yas:23,no:7,ayak:"Sağ",zorluk:2,deger:110,guc:91},
  {id:19,name:"Arda Güler",uyruk:"Türkiye",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:21,no:15,ayak:"Sol",zorluk:2,deger:45,guc:82},
  {id:20,name:"Phil Foden",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:25,no:47,ayak:"Sol",zorluk:1,deger:130,guc:91},
  {id:21,name:"Federico Valverde",uyruk:"Uruguay",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:27,no:8,ayak:"Sağ",zorluk:2,deger:100,guc:90},
  {id:22,name:"Declan Rice",uyruk:"İngiltere",lig:"Premier League",kulup:"Arsenal",mevki:"Orta Saha",yas:26,no:41,ayak:"Sağ",zorluk:2,deger:110,guc:90},
  {id:23,name:"Martin Ødegaard",uyruk:"Norveç",lig:"Premier League",kulup:"Arsenal",mevki:"Orta Saha",yas:27,no:8,ayak:"Sol",zorluk:2,deger:95,guc:88},
  {id:24,name:"Bruno Fernandes",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester United",mevki:"Orta Saha",yas:31,no:8,ayak:"Sağ",zorluk:2,deger:70,guc:88},
  {id:25,name:"Victor Osimhen",uyruk:"Nijerya",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Forvet",yas:26,no:45,ayak:"Sağ",zorluk:2,deger:110,guc:90},
  {id:26,name:"Khvicha Kvaratskhelia",uyruk:"Gürcistan",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Kanat",yas:25,no:7,ayak:"Sol",zorluk:2,deger:85,guc:88},
  {id:27,name:"Antoine Griezmann",uyruk:"Fransa",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Forvet",yas:35,no:7,ayak:"Sol",zorluk:2,deger:25,guc:87},
  {id:28,name:"Lautaro Martínez",uyruk:"Arjantin",lig:"Serie A",kulup:"Inter",mevki:"Forvet",yas:28,no:10,ayak:"Sağ",zorluk:2,deger:110,guc:90},
  {id:29,name:"Julián Álvarez",uyruk:"Arjantin",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Forvet",yas:25,no:19,ayak:"Sağ",zorluk:2,deger:90,guc:89},
  {id:30,name:"Rafael Leão",uyruk:"Portekiz",lig:"Serie A",kulup:"AC Milan",mevki:"Kanat",yas:27,no:10,ayak:"Sağ",zorluk:2,deger:90,guc:88},
  {id:31,name:"Virgil van Dijk",uyruk:"Hollanda",lig:"Premier League",kulup:"Liverpool",mevki:"Defans",yas:34,no:4,ayak:"Sağ",zorluk:2,deger:30,guc:89},
  {id:32,name:"Alisson Becker",uyruk:"Brezilya",lig:"Premier League",kulup:"Liverpool",mevki:"Kaleci",yas:33,no:1,ayak:"Sağ",zorluk:2,deger:35,guc:90},
  {id:33,name:"Rúben Dias",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:28,no:3,ayak:"Sağ",zorluk:2,deger:80,guc:90},
  {id:34,name:"William Saliba",uyruk:"Fransa",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:25,no:2,ayak:"Sağ",zorluk:2,deger:80,guc:88},
  {id:35,name:"Gabriel Magalhães",uyruk:"Brezilya",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:28,no:6,ayak:"Sol",zorluk:3,deger:65,guc:87},
  {id:36,name:"Trent Alexander-Arnold",uyruk:"İngiltere",lig:"La Liga",kulup:"Real Madrid",mevki:"Defans",yas:27,no:12,ayak:"Sağ",zorluk:2,deger:70,guc:88},
  {id:37,name:"Alphonso Davies",uyruk:"Kanada",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Defans",yas:25,no:19,ayak:"Sol",zorluk:2,deger:60,guc:86},
  {id:38,name:"Joško Gvardiol",uyruk:"Hırvatistan",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:24,no:24,ayak:"Sol",zorluk:2,deger:80,guc:88},
  {id:39,name:"Theo Hernández",uyruk:"Fransa",lig:"Serie A",kulup:"AC Milan",mevki:"Defans",yas:28,no:19,ayak:"Sol",zorluk:3,deger:60,guc:86},
  {id:40,name:"Achraf Hakimi",uyruk:"Fas",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Defans",yas:27,no:2,ayak:"Sağ",zorluk:2,deger:65,guc:87},
  {id:41,name:"Thibaut Courtois",uyruk:"Belçika",lig:"La Liga",kulup:"Real Madrid",mevki:"Kaleci",yas:33,no:1,ayak:"Sol",zorluk:2,deger:30,guc:90},
  {id:42,name:"Gianluigi Donnarumma",uyruk:"İtalya",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Kaleci",yas:27,no:1,ayak:"Sağ",zorluk:2,deger:40,guc:89},
  {id:43,name:"Manuel Neuer",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Kaleci",yas:40,no:1,ayak:"Sağ",zorluk:2,deger:5,guc:87},
  {id:44,name:"Marc-André ter Stegen",uyruk:"Almanya",lig:"La Liga",kulup:"Barcelona",mevki:"Kaleci",yas:34,no:1,ayak:"Sağ",zorluk:2,deger:25,guc:88},
  {id:45,name:"Emiliano Martínez",uyruk:"Arjantin",lig:"Premier League",kulup:"Aston Villa",mevki:"Kaleci",yas:33,no:23,ayak:"Sağ",zorluk:2,deger:35,guc:88},
  {id:46,name:"Ederson",uyruk:"Brezilya",lig:"Premier League",kulup:"Manchester City",mevki:"Kaleci",yas:32,no:31,ayak:"Sol",zorluk:2,deger:40,guc:87},
  {id:47,name:"David Raya",uyruk:"İspanya",lig:"Premier League",kulup:"Arsenal",mevki:"Kaleci",yas:30,no:1,ayak:"Sağ",zorluk:3,deger:30,guc:86},
  {id:48,name:"Mike Maignan",uyruk:"Fransa",lig:"Serie A",kulup:"AC Milan",mevki:"Kaleci",yas:30,no:16,ayak:"Sol",zorluk:3,deger:35,guc:87},
  {id:49,name:"Jan Oblak",uyruk:"Slovenya",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Kaleci",yas:33,no:13,ayak:"Sağ",zorluk:2,deger:20,guc:87},
  {id:50,name:"Yann Sommer",uyruk:"İsviçre",lig:"Serie A",kulup:"Inter",mevki:"Kaleci",yas:37,no:1,ayak:"Sağ",zorluk:3,deger:10,guc:85},
  {id:51,name:"Dani Olmo",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Orta Saha",yas:27,no:20,ayak:"Sağ",zorluk:3,deger:60,guc:86},
  {id:52,name:"Fermín López",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Orta Saha",yas:22,no:16,ayak:"Sağ",zorluk:3,deger:50,guc:83},
  {id:53,name:"Pau Cubarsí",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Defans",yas:19,no:2,ayak:"Sağ",zorluk:3,deger:45,guc:82},
  {id:54,name:"Raphinha",uyruk:"Brezilya",lig:"La Liga",kulup:"Barcelona",mevki:"Kanat",yas:28,no:11,ayak:"Sol",zorluk:2,deger:60,guc:86},
  {id:55,name:"Gavi",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Orta Saha",yas:22,no:6,ayak:"Sağ",zorluk:2,deger:90,guc:86},
  {id:56,name:"Aurélien Tchouaméni",uyruk:"Fransa",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:26,no:14,ayak:"Sağ",zorluk:3,deger:90,guc:87},
  {id:57,name:"Eduardo Camavinga",uyruk:"Fransa",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:23,no:6,ayak:"Sol",zorluk:2,deger:90,guc:87},
  {id:58,name:"Antonio Rüdiger",uyruk:"Almanya",lig:"La Liga",kulup:"Real Madrid",mevki:"Defans",yas:33,no:22,ayak:"Sağ",zorluk:2,deger:30,guc:87},
  {id:59,name:"Dani Carvajal",uyruk:"İspanya",lig:"La Liga",kulup:"Real Madrid",mevki:"Defans",yas:34,no:2,ayak:"Sağ",zorluk:3,deger:15,guc:85},
  {id:60,name:"Eder Militão",uyruk:"Brezilya",lig:"La Liga",kulup:"Real Madrid",mevki:"Defans",yas:27,no:3,ayak:"Sağ",zorluk:2,deger:70,guc:87},
  {id:61,name:"Rodrygo",uyruk:"Brezilya",lig:"La Liga",kulup:"Real Madrid",mevki:"Kanat",yas:25,no:11,ayak:"Sağ",zorluk:2,deger:100,guc:89},
  {id:62,name:"Brahim Díaz",uyruk:"Fas",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:26,no:21,ayak:"Sağ",zorluk:3,deger:40,guc:83},
  {id:63,name:"Endrick",uyruk:"Brezilya",lig:"La Liga",kulup:"Real Madrid",mevki:"Forvet",yas:19,no:16,ayak:"Sağ",zorluk:2,deger:60,guc:80},
  {id:64,name:"Alexander Sørloth",uyruk:"Norveç",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Forvet",yas:29,no:9,ayak:"Sağ",zorluk:3,deger:30,guc:84},
  {id:65,name:"Marcos Llorente",uyruk:"İspanya",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Orta Saha",yas:30,no:14,ayak:"Sağ",zorluk:3,deger:35,guc:84},
  {id:66,name:"José María Giménez",uyruk:"Uruguay",lig:"La Liga",kulup:"Atletico Madrid",mevki:"Defans",yas:30,no:2,ayak:"Sağ",zorluk:3,deger:30,guc:85},
  {id:67,name:"Nico Williams",uyruk:"İspanya",lig:"La Liga",kulup:"Athletic Bilbao",mevki:"Kanat",yas:23,no:11,ayak:"Sol",zorluk:2,deger:60,guc:85},
  {id:68,name:"Iñaki Williams",uyruk:"Gana",lig:"La Liga",kulup:"Athletic Bilbao",mevki:"Forvet",yas:31,no:9,ayak:"Sağ",zorluk:3,deger:25,guc:83},
  {id:69,name:"Mikel Oyarzabal",uyruk:"İspanya",lig:"La Liga",kulup:"Real Sociedad",mevki:"Forvet",yas:28,no:10,ayak:"Sol",zorluk:3,deger:40,guc:85},
  {id:70,name:"Take Kubo",uyruk:"Japonya",lig:"La Liga",kulup:"Real Sociedad",mevki:"Kanat",yas:24,no:14,ayak:"Sol",zorluk:3,deger:50,guc:84},
  {id:71,name:"Isco",uyruk:"İspanya",lig:"La Liga",kulup:"Real Betis",mevki:"Orta Saha",yas:33,no:22,ayak:"Sağ",zorluk:2,deger:10,guc:83},
  {id:72,name:"Ayoze Pérez",uyruk:"İspanya",lig:"La Liga",kulup:"Villarreal",mevki:"Forvet",yas:32,no:7,ayak:"Sağ",zorluk:3,deger:20,guc:83},
  {id:73,name:"Álex Baena",uyruk:"İspanya",lig:"La Liga",kulup:"Villarreal",mevki:"Orta Saha",yas:24,no:11,ayak:"Sol",zorluk:3,deger:50,guc:84},
  {id:74,name:"Ferran Torres",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Forvet",yas:25,no:7,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:75,name:"Ansu Fati",uyruk:"İspanya",lig:"La Liga",kulup:"Barcelona",mevki:"Kanat",yas:23,no:10,ayak:"Sol",zorluk:3,deger:25,guc:80},
  {id:76,name:"Joshua Kimmich",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Orta Saha",yas:30,no:6,ayak:"Sağ",zorluk:2,deger:50,guc:87},
  {id:77,name:"Leroy Sané",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Kanat",yas:30,no:10,ayak:"Sol",zorluk:2,deger:80,guc:88},
  {id:78,name:"Serge Gnabry",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Kanat",yas:30,no:7,ayak:"Sağ",zorluk:3,deger:45,guc:85},
  {id:79,name:"Kingsley Coman",uyruk:"Fransa",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Kanat",yas:29,no:11,ayak:"Sağ",zorluk:2,deger:65,guc:86},
  {id:80,name:"Dayot Upamecano",uyruk:"Fransa",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Defans",yas:27,no:2,ayak:"Sağ",zorluk:3,deger:45,guc:86},
  {id:81,name:"Kim Min-jae",uyruk:"Güney Kore",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Defans",yas:29,no:3,ayak:"Sağ",zorluk:2,deger:55,guc:86},
  {id:82,name:"Aleksandar Pavlović",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Orta Saha",yas:21,no:22,ayak:"Sağ",zorluk:3,deger:40,guc:82},
  {id:83,name:"Michael Olise",uyruk:"Fransa",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Kanat",yas:24,no:17,ayak:"Sol",zorluk:3,deger:60,guc:85},
  {id:84,name:"Jonathan Tah",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Defans",yas:29,no:4,ayak:"Sağ",zorluk:3,deger:40,guc:85},
  {id:85,name:"Xavi Simons",uyruk:"Hollanda",lig:"Bundesliga",kulup:"RB Leipzig",mevki:"Orta Saha",yas:23,no:7,ayak:"Sağ",zorluk:3,deger:80,guc:87},
  {id:86,name:"Loïs Openda",uyruk:"Belçika",lig:"Bundesliga",kulup:"RB Leipzig",mevki:"Forvet",yas:25,no:15,ayak:"Sağ",zorluk:3,deger:50,guc:84},
  {id:87,name:"Benjamin Šeško",uyruk:"Slovenya",lig:"Bundesliga",kulup:"RB Leipzig",mevki:"Forvet",yas:22,no:30,ayak:"Sağ",zorluk:3,deger:55,guc:84},
  {id:88,name:"Granit Xhaka",uyruk:"İsviçre",lig:"Bundesliga",kulup:"Bayer Leverkusen",mevki:"Orta Saha",yas:32,no:34,ayak:"Sağ",zorluk:2,deger:15,guc:85},
  {id:89,name:"Patrik Schick",uyruk:"Çekya",lig:"Bundesliga",kulup:"Bayer Leverkusen",mevki:"Forvet",yas:30,no:14,ayak:"Sol",zorluk:3,deger:30,guc:84},
  {id:90,name:"Serhou Guirassy",uyruk:"Gine",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Forvet",yas:29,no:9,ayak:"Sağ",zorluk:3,deger:40,guc:85},
  {id:91,name:"Karim Adeyemi",uyruk:"Almanya",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Kanat",yas:24,no:27,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:92,name:"Julian Brandt",uyruk:"Almanya",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Orta Saha",yas:29,no:19,ayak:"Sağ",zorluk:3,deger:35,guc:84},
  {id:93,name:"Gregor Kobel",uyruk:"İsviçre",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Kaleci",yas:28,no:1,ayak:"Sağ",zorluk:3,deger:40,guc:86},
  {id:94,name:"Nico Schlotterbeck",uyruk:"Almanya",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Defans",yas:26,no:4,ayak:"Sol",zorluk:3,deger:45,guc:85},
  {id:95,name:"Jamie Gittens",uyruk:"İngiltere",lig:"Bundesliga",kulup:"Borussia Dortmund",mevki:"Kanat",yas:21,no:43,ayak:"Sağ",zorluk:3,deger:35,guc:82},
  {id:96,name:"Deniz Undav",uyruk:"Almanya",lig:"Bundesliga",kulup:"VfB Stuttgart",mevki:"Forvet",yas:29,no:27,ayak:"Sağ",zorluk:3,deger:30,guc:83},
  {id:97,name:"Ritsu Doan",uyruk:"Japonya",lig:"Bundesliga",kulup:"SC Freiburg",mevki:"Kanat",yas:27,no:42,ayak:"Sol",zorluk:3,deger:20,guc:82},
{id:98,name:"Viktor Gyökeres",uyruk:"İsveç",lig:"Portekiz Ligi",kulup:"Sporting CP",mevki:"Forvet",yas:27,no:9,ayak:"Sağ",zorluk:2,deger:85,guc:88},
  {id:99,name:"Aleksandar Mitrović",uyruk:"Sırbistan",lig:"Saudi Pro League",kulup:"Al-Hilal",mevki:"Forvet",yas:31,no:9,ayak:"Sağ",zorluk:3,deger:25,guc:84},
  {id:100,name:"Nicolò Barella",uyruk:"İtalya",lig:"Serie A",kulup:"Inter",mevki:"Orta Saha",yas:29,no:23,ayak:"Sağ",zorluk:3,deger:80,guc:88},
  {id:101,name:"Alessandro Bastoni",uyruk:"İtalya",lig:"Serie A",kulup:"Inter",mevki:"Defans",yas:26,no:95,ayak:"Sol",zorluk:3,deger:70,guc:87},
  {id:102,name:"Hakan Çalhanoğlu",uyruk:"Türkiye",lig:"Serie A",kulup:"Inter",mevki:"Orta Saha",yas:32,no:20,ayak:"Sol",zorluk:2,deger:45,guc:85},
  {id:103,name:"Marcus Thuram",uyruk:"Fransa",lig:"Serie A",kulup:"Inter",mevki:"Forvet",yas:28,no:9,ayak:"Sağ",zorluk:3,deger:65,guc:86},
  {id:104,name:"Federico Dimarco",uyruk:"İtalya",lig:"Serie A",kulup:"Inter",mevki:"Defans",yas:28,no:32,ayak:"Sol",zorluk:3,deger:50,guc:85},
  {id:105,name:"Denzel Dumfries",uyruk:"Hollanda",lig:"Serie A",kulup:"Inter",mevki:"Defans",yas:29,no:2,ayak:"Sağ",zorluk:3,deger:35,guc:84},
  {id:106,name:"Piotr Zieliński",uyruk:"Polonya",lig:"Serie A",kulup:"Inter",mevki:"Orta Saha",yas:31,no:20,ayak:"Sağ",zorluk:3,deger:30,guc:84},
{id:108,name:"Dušan Vlahović",uyruk:"Sırbistan",lig:"Serie A",kulup:"Juventus",mevki:"Forvet",yas:26,no:9,ayak:"Sağ",zorluk:3,deger:45,guc:85},
{id:109,name:"Kenan Yıldız",uyruk:"Türkiye",lig:"Serie A",kulup:"Juventus",mevki:"Kanat",yas:20,no:10,ayak:"Sol",zorluk:3,deger:40,guc:82},
{id:110,name:"Teun Koopmeiners",uyruk:"Hollanda",lig:"Serie A",kulup:"Juventus",mevki:"Orta Saha",yas:27,no:14,ayak:"Sol",zorluk:3,deger:55,guc:85},
{id:111,name:"Gleison Bremer",uyruk:"Brezilya",lig:"Serie A",kulup:"Juventus",mevki:"Defans",yas:28,no:3,ayak:"Sağ",zorluk:3,deger:50,guc:86},
{id:112,name:"Luka Modrić",uyruk:"Hırvatistan",lig:"La Liga",kulup:"Real Madrid",mevki:"Orta Saha",yas:40,no:10,ayak:"Sağ",zorluk:2,deger:10,guc:84},
  {id:113,name:"Christian Pulisic",uyruk:"ABD",lig:"Serie A",kulup:"AC Milan",mevki:"Kanat",yas:27,no:11,ayak:"Sağ",zorluk:2,deger:45,guc:85},
{id:114,name:"Alexis Saelemaekers",uyruk:"Belçika",lig:"Serie A",kulup:"AC Milan",mevki:"Kanat",yas:26,no:56,ayak:"Sağ",zorluk:3,deger:20,guc:81},
{id:115,name:"Tammy Abraham",uyruk:"İngiltere",lig:"Serie A",kulup:"AC Milan",mevki:"Forvet",yas:28,no:90,ayak:"Sağ",zorluk:3,deger:30,guc:83},
{id:116,name:"Paulo Dybala",uyruk:"Arjantin",lig:"Serie A",kulup:"AS Roma",mevki:"Forvet",yas:32,no:21,ayak:"Sol",zorluk:2,deger:25,guc:85},
  {id:117,name:"Lorenzo Pellegrini",uyruk:"İtalya",lig:"Serie A",kulup:"AS Roma",mevki:"Orta Saha",yas:29,no:7,ayak:"Sağ",zorluk:3,deger:35,guc:84},
  {id:118,name:"Mateo Retegui",uyruk:"İtalya",lig:"Serie A",kulup:"Atalanta",mevki:"Forvet",yas:26,no:32,ayak:"Sağ",zorluk:3,deger:40,guc:84},
  {id:119,name:"Charles De Ketelaere",uyruk:"Belçika",lig:"Serie A",kulup:"Atalanta",mevki:"Orta Saha",yas:25,no:17,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:120,name:"Gianluca Scamacca",uyruk:"İtalya",lig:"Serie A",kulup:"Atalanta",mevki:"Forvet",yas:27,no:90,ayak:"Sağ",zorluk:3,deger:30,guc:83},
  {id:121,name:"Scott McTominay",uyruk:"İskoçya",lig:"Serie A",kulup:"Napoli",mevki:"Orta Saha",yas:29,no:8,ayak:"Sağ",zorluk:2,deger:35,guc:84},
{id:122,name:"Rasmus Højlund",uyruk:"Danimarka",lig:"Premier League",kulup:"Manchester United",mevki:"Forvet",yas:23,no:9,ayak:"Sağ",zorluk:3,deger:65,guc:84},
  {id:123,name:"Riccardo Calafiori",uyruk:"İtalya",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:23,no:33,ayak:"Sol",zorluk:3,deger:45,guc:83},
  {id:124,name:"Ousmane Dembélé",uyruk:"Fransa",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Kanat",yas:28,no:10,ayak:"Sağ",zorluk:2,deger:60,guc:86},
  {id:125,name:"Vitinha",uyruk:"Portekiz",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Orta Saha",yas:25,no:17,ayak:"Sağ",zorluk:3,deger:50,guc:85},
  {id:126,name:"Fabián Ruiz",uyruk:"İspanya",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Orta Saha",yas:29,no:8,ayak:"Sol",zorluk:3,deger:40,guc:84},
  {id:127,name:"Bradley Barcola",uyruk:"Fransa",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Kanat",yas:23,no:29,ayak:"Sol",zorluk:3,deger:60,guc:85},
  {id:128,name:"Warren Zaïre-Emery",uyruk:"Fransa",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Orta Saha",yas:20,no:33,ayak:"Sağ",zorluk:3,deger:60,guc:84},
  {id:129,name:"Nuno Mendes",uyruk:"Portekiz",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Defans",yas:23,no:25,ayak:"Sol",zorluk:3,deger:55,guc:85},
  {id:130,name:"Gonçalo Ramos",uyruk:"Portekiz",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Forvet",yas:24,no:9,ayak:"Sağ",zorluk:3,deger:50,guc:84},
  {id:131,name:"Désiré Doué",uyruk:"Fransa",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Kanat",yas:20,no:14,ayak:"Sol",zorluk:3,deger:40,guc:82},
  {id:132,name:"Lucas Hernández",uyruk:"Fransa",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Defans",yas:29,no:21,ayak:"Sol",zorluk:3,deger:35,guc:85},
  {id:133,name:"Marquinhos",uyruk:"Brezilya",lig:"Ligue 1",kulup:"Paris Saint-Germain",mevki:"Defans",yas:31,no:5,ayak:"Sağ",zorluk:3,deger:35,guc:86},
  {id:134,name:"Alexandre Lacazette",uyruk:"Fransa",lig:"Ligue 1",kulup:"Lyon",mevki:"Forvet",yas:34,no:10,ayak:"Sağ",zorluk:3,deger:10,guc:83},
  {id:135,name:"Mauro Icardi",uyruk:"Arjantin",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Forvet",yas:32,no:9,ayak:"Sağ",zorluk:2,deger:20,guc:84},
  {id:136,name:"Barış Alper Yılmaz",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kanat",yas:26,no:7,ayak:"Sol",zorluk:3,deger:25,guc:82},
  {id:137,name:"Kerem Aktürkoğlu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Kanat",yas:27,no:9,ayak:"Sağ",zorluk:3,deger:20,guc:81},
  {id:138,name:"Davinson Sánchez",uyruk:"Kolombiya",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Defans",yas:29,no:6,ayak:"Sağ",zorluk:3,deger:15,guc:83},
  {id:139,name:"Lucas Torreira",uyruk:"Uruguay",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Orta Saha",yas:29,no:34,ayak:"Sağ",zorluk:3,deger:15,guc:83},
  {id:140,name:"Gabriel Sara",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Orta Saha",yas:26,no:20,ayak:"Sağ",zorluk:3,deger:20,guc:82},
  {id:141,name:"Fernando Muslera",uyruk:"Uruguay",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kaleci",yas:39,no:1,ayak:"Sağ",zorluk:3,deger:5,guc:83},
  {id:142,name:"Wilfried Zaha",uyruk:"Fildişi Sahili",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kanat",yas:32,no:14,ayak:"Sağ",zorluk:2,deger:15,guc:84},
  {id:143,name:"Hakim Ziyech",uyruk:"Fas",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Orta Saha",yas:32,no:22,ayak:"Sol",zorluk:2,deger:15,guc:83},
  {id:144,name:"Ferdi Kadıoğlu",uyruk:"Türkiye",lig:"Premier League",kulup:"Brighton",mevki:"Defans",yas:26,no:24,ayak:"Sağ",zorluk:3,deger:30,guc:82},
  {id:145,name:"Orkun Kökçü",uyruk:"Türkiye",lig:"Premier League",kulup:"Brighton",mevki:"Orta Saha",yas:24,no:10,ayak:"Sağ",zorluk:3,deger:30,guc:81},
  {id:146,name:"İrfan Can Kahveci",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Orta Saha",yas:29,no:17,ayak:"Sağ",zorluk:3,deger:10,guc:80},
  {id:147,name:"Cengiz Ünder",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Kanat",yas:28,no:17,ayak:"Sol",zorluk:3,deger:15,guc:80},
  {id:148,name:"Mert Müldür",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Defans",yas:27,no:16,ayak:"Sağ",zorluk:3,deger:8,guc:78},
  {id:149,name:"Salih Özcan",uyruk:"Türkiye",lig:"Bundesliga",kulup:"Wolfsburg",mevki:"Orta Saha",yas:27,no:8,ayak:"Sağ",zorluk:3,deger:12,guc:79},
  {id:150,name:"Enes Ünal",uyruk:"Türkiye",lig:"La Liga",kulup:"Getafe",mevki:"Forvet",yas:28,no:9,ayak:"Sağ",zorluk:3,deger:15,guc:80},
  {id:151,name:"Yunus Akgün",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kanat",yas:25,no:11,ayak:"Sol",zorluk:3,deger:10,guc:79},
  {id:152,name:"Abdülkerim Bardakcı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Defans",yas:31,no:42,ayak:"Sol",zorluk:3,deger:10,guc:80},
  {id:153,name:"Uğurcan Çakır",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kaleci",yas:29,no:1,ayak:"Sağ",zorluk:3,deger:10,guc:80},
  {id:154,name:"Merih Demiral",uyruk:"Türkiye",lig:"Saudi Pro League",kulup:"Al-Ahli",mevki:"Defans",yas:28,no:4,ayak:"Sağ",zorluk:3,deger:15,guc:82},
  {id:155,name:"Zeki Çelik",uyruk:"Türkiye",lig:"Serie A",kulup:"AS Roma",mevki:"Defans",yas:28,no:19,ayak:"Sağ",zorluk:3,deger:12,guc:79},
  {id:156,name:"Yusuf Yazıcı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Olympiakos",mevki:"Orta Saha",yas:29,no:23,ayak:"Sol",zorluk:3,deger:10,guc:79},
  {id:157,name:"Zinedine Zidane",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:53,no:5,ayak:"Sağ",zorluk:2,deger:100,guc:95},
  {id:158,name:"Ronaldinho",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:46,no:10,ayak:"Sağ",zorluk:2,deger:100,guc:94},
  {id:159,name:"Ronaldo Nazário",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:49,no:9,ayak:"Sağ",zorluk:2,deger:120,guc:96},
  {id:160,name:"Thierry Henry",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:48,no:14,ayak:"Sağ",zorluk:2,deger:90,guc:94},
  {id:161,name:"Andrés Iniesta",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:42,no:8,ayak:"Sağ",zorluk:3,deger:85,guc:93},
  {id:162,name:"Xavi Hernández",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:46,no:6,ayak:"Sağ",zorluk:3,deger:85,guc:93},
  {id:163,name:"David Beckham",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:51,no:7,ayak:"Sağ",zorluk:2,deger:80,guc:90},
  {id:164,name:"Paolo Maldini",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:58,no:3,ayak:"Sol",zorluk:3,deger:90,guc:95},
  {id:165,name:"Gianluigi Buffon",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:48,no:1,ayak:"Sağ",zorluk:3,deger:60,guc:94},
  {id:166,name:"Iker Casillas",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:44,no:1,ayak:"Sağ",zorluk:3,deger:60,guc:93},
  {id:167,name:"Kaká",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:43,no:22,ayak:"Sağ",zorluk:2,deger:85,guc:92},
  {id:168,name:"Wayne Rooney",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:40,no:10,ayak:"Sağ",zorluk:2,deger:75,guc:92},
  {id:169,name:"Steven Gerrard",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:45,no:8,ayak:"Sağ",zorluk:2,deger:80,guc:93},
  {id:170,name:"Frank Lampard",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:47,no:8,ayak:"Sağ",zorluk:2,deger:80,guc:92},
  {id:171,name:"Andrea Pirlo",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:47,no:21,ayak:"Sağ",zorluk:3,deger:70,guc:92},
  {id:172,name:"Alessandro Del Piero",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:51,no:10,ayak:"Sağ",zorluk:3,deger:65,guc:91},
  {id:173,name:"Francesco Totti",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:49,no:10,ayak:"Sağ",zorluk:2,deger:65,guc:91},
  {id:174,name:"Didier Drogba",uyruk:"Fildişi Sahili",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:47,no:11,ayak:"Sağ",zorluk:2,deger:65,guc:91},
  {id:175,name:"Roberto Carlos",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:53,no:3,ayak:"Sol",zorluk:2,deger:75,guc:92},
  {id:176,name:"Cafu",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:56,no:2,ayak:"Sağ",zorluk:3,deger:70,guc:91},
  {id:177,name:"Fernando Torres",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:41,no:9,ayak:"Sağ",zorluk:2,deger:50,guc:89},
  {id:178,name:"Michael Owen",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:45,no:10,ayak:"Sağ",zorluk:3,deger:50,guc:88},
  {id:179,name:"Fabio Cannavaro",uyruk:"İtalya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:52,no:5,ayak:"Sağ",zorluk:3,deger:60,guc:91},
  {id:180,name:"Patrick Vieira",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:49,no:4,ayak:"Sağ",zorluk:3,deger:65,guc:91},
  {id:181,name:"Zlatan Ibrahimović",uyruk:"İsveç",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:44,no:9,ayak:"Sağ",zorluk:2,deger:40,guc:91},
  {id:182,name:"Luis Suárez",uyruk:"Uruguay",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:38,no:9,ayak:"Sağ",zorluk:2,deger:15,guc:89},
  {id:183,name:"N'Golo Kanté",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:34,no:7,ayak:"Sağ",zorluk:2,deger:15,guc:87},
  {id:184,name:"Diego Maradona",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:64,no:10,ayak:"Sol",zorluk:2,deger:200,guc:98},
  {id:185,name:"Pelé",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:84,no:10,ayak:"Sağ",zorluk:2,deger:200,guc:99},
  {id:186,name:"Johan Cruyff",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:79,no:14,ayak:"Sağ",zorluk:2,deger:200,guc:97},
  {id:187,name:"Franz Beckenbauer",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:78,no:4,ayak:"Sağ",zorluk:3,deger:180,guc:97},
  {id:188,name:"Eusébio",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:71,no:10,ayak:"Sağ",zorluk:3,deger:150,guc:95},
  {id:189,name:"Michel Platini",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:70,no:10,ayak:"Sağ",zorluk:3,deger:160,guc:96},
  {id:190,name:"Marco van Basten",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:60,no:12,ayak:"Sağ",zorluk:3,deger:140,guc:95},
  {id:191,name:"Alan Shearer",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:55,no:9,ayak:"Sağ",zorluk:2,deger:80,guc:92},
  {id:192,name:"Ryan Giggs",uyruk:"Galler",lig:"Efsane",kulup:"—",mevki:"Kanat",yas:52,no:11,ayak:"Sol",zorluk:2,deger:70,guc:90},
  {id:193,name:"Paul Scholes",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:51,no:18,ayak:"Sağ",zorluk:2,deger:70,guc:91},
  {id:194,name:"John Terry",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Defans",yas:44,no:26,ayak:"Sağ",zorluk:3,deger:50,guc:90},
  {id:195,name:"Dennis Bergkamp",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:56,no:10,ayak:"Sağ",zorluk:2,deger:75,guc:91},
  {id:196,name:"Eric Cantona",uyruk:"Fransa",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:59,no:7,ayak:"Sağ",zorluk:2,deger:70,guc:90},
  {id:197,name:"Peter Schmeichel",uyruk:"Danimarka",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:61,no:1,ayak:"Sağ",zorluk:2,deger:55,guc:91},
  {id:198,name:"Raúl González",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:48,no:7,ayak:"Sağ",zorluk:2,deger:70,guc:91},
  {id:199,name:"Luís Figo",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Kanat",yas:52,no:7,ayak:"Sağ",zorluk:2,deger:60,guc:90},
  {id:200,name:"Carles Puyol",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:47,no:5,ayak:"Sağ",zorluk:3,deger:55,guc:90},
  {id:201,name:"Rivaldo",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:53,no:10,ayak:"Sol",zorluk:2,deger:65,guc:91},
  {id:202,name:"Romário",uyruk:"Brezilya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:59,no:11,ayak:"Sağ",zorluk:2,deger:75,guc:92},
  {id:203,name:"Enzo Fernández",uyruk:"Arjantin",lig:"Premier League",kulup:"Chelsea",mevki:"Orta Saha",yas:25,no:8,ayak:"Sağ",zorluk:2,deger:80,guc:87},
  {id:204,name:"Alexis Mac Allister",uyruk:"Arjantin",lig:"Premier League",kulup:"Liverpool",mevki:"Orta Saha",yas:27,no:10,ayak:"Sağ",zorluk:3,deger:70,guc:87},
  {id:205,name:"Moisés Caicedo",uyruk:"Ekvador",lig:"Premier League",kulup:"Chelsea",mevki:"Orta Saha",yas:24,no:25,ayak:"Sağ",zorluk:3,deger:80,guc:87},
  {id:206,name:"Bruno Guimarães",uyruk:"Brezilya",lig:"Premier League",kulup:"Newcastle United",mevki:"Orta Saha",yas:27,no:39,ayak:"Sağ",zorluk:2,deger:85,guc:88},
  {id:207,name:"Gabriel Martinelli",uyruk:"Brezilya",lig:"Premier League",kulup:"Arsenal",mevki:"Kanat",yas:24,no:11,ayak:"Sağ",zorluk:2,deger:80,guc:87},
  {id:208,name:"Darwin Núñez",uyruk:"Uruguay",lig:"Premier League",kulup:"Liverpool",mevki:"Forvet",yas:26,no:9,ayak:"Sağ",zorluk:2,deger:65,guc:86},
  {id:209,name:"Ronald Araújo",uyruk:"Uruguay",lig:"La Liga",kulup:"Barcelona",mevki:"Defans",yas:26,no:4,ayak:"Sağ",zorluk:2,deger:70,guc:87},
  {id:210,name:"Sadio Mané",uyruk:"Senegal",lig:"Saudi Pro League",kulup:"Al-Nassr",mevki:"Kanat",yas:34,no:10,ayak:"Sağ",zorluk:2,deger:15,guc:85},
  {id:211,name:"Riyad Mahrez",uyruk:"Cezayir",lig:"Saudi Pro League",kulup:"Al-Ahli",mevki:"Kanat",yas:34,no:11,ayak:"Sol",zorluk:3,deger:20,guc:85},
  {id:212,name:"Nicolas Jackson",uyruk:"Senegal",lig:"Premier League",kulup:"Chelsea",mevki:"Forvet",yas:24,no:15,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:213,name:"Son Heung-min",uyruk:"Güney Kore",lig:"Premier League",kulup:"Tottenham",mevki:"Kanat",yas:33,no:7,ayak:"Sağ",zorluk:2,deger:50,guc:87},
  {id:214,name:"Kaoru Mitoma",uyruk:"Japonya",lig:"Premier League",kulup:"Brighton",mevki:"Kanat",yas:28,no:22,ayak:"Sağ",zorluk:3,deger:40,guc:84},
  {id:215,name:"Weston McKennie",uyruk:"ABD",lig:"Serie A",kulup:"Juventus",mevki:"Orta Saha",yas:27,no:8,ayak:"Sağ",zorluk:3,deger:25,guc:82},
{id:217,name:"Reece James",uyruk:"İngiltere",lig:"Premier League",kulup:"Chelsea",mevki:"Defans",yas:26,no:24,ayak:"Sağ",zorluk:3,deger:45,guc:85},
  {id:218,name:"Christopher Nkunku",uyruk:"Fransa",lig:"Premier League",kulup:"Chelsea",mevki:"Forvet",yas:28,no:18,ayak:"Sağ",zorluk:2,deger:65,guc:86},
  {id:219,name:"Raheem Sterling",uyruk:"İngiltere",lig:"Premier League",kulup:"Arsenal",mevki:"Kanat",yas:31,no:14,ayak:"Sağ",zorluk:2,deger:45,guc:85},
  {id:220,name:"Kai Havertz",uyruk:"Almanya",lig:"Premier League",kulup:"Arsenal",mevki:"Forvet",yas:27,no:29,ayak:"Sağ",zorluk:2,deger:60,guc:86},
  {id:221,name:"Leandro Trossard",uyruk:"Belçika",lig:"Premier League",kulup:"Arsenal",mevki:"Kanat",yas:31,no:19,ayak:"Sol",zorluk:2,deger:30,guc:84},
  {id:222,name:"Alexander Isak",uyruk:"İsveç",lig:"Premier League",kulup:"Newcastle United",mevki:"Forvet",yas:26,no:14,ayak:"Sağ",zorluk:2,deger:75,guc:87},
  {id:223,name:"Ollie Watkins",uyruk:"İngiltere",lig:"Premier League",kulup:"Aston Villa",mevki:"Forvet",yas:30,no:11,ayak:"Sağ",zorluk:3,deger:65,guc:87},
  {id:224,name:"James Maddison",uyruk:"İngiltere",lig:"Premier League",kulup:"Tottenham",mevki:"Orta Saha",yas:29,no:10,ayak:"Sağ",zorluk:3,deger:60,guc:86},
  {id:225,name:"Cristian Romero",uyruk:"Arjantin",lig:"Premier League",kulup:"Tottenham",mevki:"Defans",yas:27,no:17,ayak:"Sağ",zorluk:2,deger:65,guc:87},
  {id:226,name:"Micky van de Ven",uyruk:"Hollanda",lig:"Premier League",kulup:"Tottenham",mevki:"Defans",yas:24,no:37,ayak:"Sol",zorluk:3,deger:55,guc:85},
  {id:227,name:"Dejan Kulusevski",uyruk:"İsveç",lig:"Premier League",kulup:"Tottenham",mevki:"Kanat",yas:25,no:21,ayak:"Sol",zorluk:3,deger:55,guc:85},
  {id:228,name:"Dominic Solanke",uyruk:"İngiltere",lig:"Premier League",kulup:"Tottenham",mevki:"Forvet",yas:28,no:19,ayak:"Sağ",zorluk:3,deger:50,guc:85},
  {id:229,name:"Morgan Rogers",uyruk:"İngiltere",lig:"Premier League",kulup:"Aston Villa",mevki:"Orta Saha",yas:23,no:27,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:230,name:"Edin Džeko",uyruk:"Bosna Hersek",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Forvet",yas:40,no:9,ayak:"Sağ",zorluk:2,deger:5,guc:82},
  {id:231,name:"Fred",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Orta Saha",yas:32,no:5,ayak:"Sağ",zorluk:3,deger:15,guc:82},
  {id:232,name:"Dušan Tadić",uyruk:"Sırbistan",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Orta Saha",yas:36,no:10,ayak:"Sol",zorluk:2,deger:5,guc:83},
  {id:233,name:"Milot Rashica",uyruk:"Kosova",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Kanat",yas:29,no:7,ayak:"Sağ",zorluk:3,deger:10,guc:80},
  {id:234,name:"Ciro Immobile",uyruk:"İtalya",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Forvet",yas:35,no:17,ayak:"Sağ",zorluk:2,deger:10,guc:84},
  {id:235,name:"Rafa Silva",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Orta Saha",yas:32,no:10,ayak:"Sol",zorluk:3,deger:10,guc:82},
  {id:236,name:"Semih Kılıçsoy",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Forvet",yas:20,no:9,ayak:"Sağ",zorluk:3,deger:15,guc:79},
  {id:237,name:"Paul Onuachu",uyruk:"Nijerya",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Forvet",yas:31,no:11,ayak:"Sağ",zorluk:3,deger:10,guc:81},
  {id:238,name:"Trezeguet",uyruk:"Mısır",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Kanat",yas:31,no:27,ayak:"Sağ",zorluk:3,deger:8,guc:79},
  {id:239,name:"Ashley Cole",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Defans",yas:44,no:3,ayak:"Sol",zorluk:3,deger:35,guc:88},
  {id:240,name:"Rio Ferdinand",uyruk:"İngiltere",lig:"Efsane",kulup:"—",mevki:"Defans",yas:46,no:5,ayak:"Sağ",zorluk:3,deger:55,guc:90},
  {id:241,name:"Gareth Bale",uyruk:"Galler",lig:"Efsane",kulup:"—",mevki:"Kanat",yas:36,no:11,ayak:"Sol",zorluk:2,deger:30,guc:86},
  {id:242,name:"Sergio Ramos",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:39,no:4,ayak:"Sağ",zorluk:2,deger:15,guc:86},
  {id:243,name:"Karim Benzema",uyruk:"Fransa",lig:"Saudi Pro League",kulup:"Al-Ittihad",mevki:"Forvet",yas:38,no:9,ayak:"Sağ",zorluk:2,deger:15,guc:86},
  {id:244,name:"João Cancelo",uyruk:"Portekiz",lig:"Portekiz Ligi",kulup:"Benfica",mevki:"Defans",yas:31,no:27,ayak:"Sağ",zorluk:3,deger:20,guc:84},
  {id:245,name:"Antony",uyruk:"Brezilya",lig:"Premier League",kulup:"Manchester United",mevki:"Kanat",yas:25,no:21,ayak:"Sol",zorluk:3,deger:25,guc:81},
  {id:246,name:"Lisandro Martínez",uyruk:"Arjantin",lig:"Premier League",kulup:"Manchester United",mevki:"Defans",yas:27,no:6,ayak:"Sol",zorluk:2,deger:45,guc:85},
  {id:247,name:"Alejandro Garnacho",uyruk:"Arjantin",lig:"Premier League",kulup:"Manchester United",mevki:"Kanat",yas:21,no:17,ayak:"Sol",zorluk:2,deger:45,guc:84},
  {id:248,name:"Kobbie Mainoo",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester United",mevki:"Orta Saha",yas:20,no:37,ayak:"Sağ",zorluk:3,deger:50,guc:83},
  {id:249,name:"Matthijs de Ligt",uyruk:"Hollanda",lig:"Premier League",kulup:"Manchester United",mevki:"Defans",yas:26,no:4,ayak:"Sağ",zorluk:2,deger:65,guc:86},
  {id:250,name:"Casemiro",uyruk:"Brezilya",lig:"Premier League",kulup:"Manchester United",mevki:"Orta Saha",yas:33,no:18,ayak:"Sağ",zorluk:2,deger:15,guc:85},
  {id:251,name:"Phil Foden",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:25,no:47,ayak:"Sol",zorluk:1,deger:130,guc:91},
  {id:252,name:"Bernardo Silva",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:31,no:20,ayak:"Sol",zorluk:2,deger:80,guc:88},
  {id:253,name:"Jack Grealish",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Kanat",yas:30,no:10,ayak:"Sağ",zorluk:2,deger:60,guc:85},
  {id:254,name:"John Stones",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:31,no:5,ayak:"Sağ",zorluk:2,deger:30,guc:85},
  {id:255,name:"Kyle Walker",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:35,no:2,ayak:"Sağ",zorluk:2,deger:15,guc:84},
  {id:256,name:"Luis Díaz",uyruk:"Kolombiya",lig:"Premier League",kulup:"Liverpool",mevki:"Kanat",yas:28,no:7,ayak:"Sağ",zorluk:2,deger:75,guc:87},
  {id:257,name:"Cody Gakpo",uyruk:"Hollanda",lig:"Premier League",kulup:"Liverpool",mevki:"Kanat",yas:27,no:18,ayak:"Sol",zorluk:3,deger:50,guc:85},
  {id:258,name:"Dominik Szoboszlai",uyruk:"Macaristan",lig:"Premier League",kulup:"Liverpool",mevki:"Orta Saha",yas:25,no:8,ayak:"Sağ",zorluk:3,deger:75,guc:87},
  {id:259,name:"Ryan Gravenberch",uyruk:"Hollanda",lig:"Premier League",kulup:"Liverpool",mevki:"Orta Saha",yas:24,no:38,ayak:"Sağ",zorluk:3,deger:35,guc:83},
  {id:260,name:"Diogo Jota",uyruk:"Portekiz",lig:"Premier League",kulup:"Liverpool",mevki:"Forvet",yas:28,no:20,ayak:"Sağ",zorluk:2,deger:50,guc:86},
  {id:261,name:"Ibrahima Konaté",uyruk:"Fransa",lig:"Premier League",kulup:"Liverpool",mevki:"Defans",yas:27,no:5,ayak:"Sağ",zorluk:3,deger:45,guc:85},
  {id:262,name:"Andrew Robertson",uyruk:"İskoçya",lig:"Premier League",kulup:"Liverpool",mevki:"Defans",yas:31,no:26,ayak:"Sol",zorluk:2,deger:30,guc:85},
  {id:263,name:"Bruno Fernandes",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester United",mevki:"Orta Saha",yas:31,no:8,ayak:"Sağ",zorluk:2,deger:70,guc:88},
  {id:264,name:"Marcus Rashford",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester United",mevki:"Kanat",yas:28,no:10,ayak:"Sağ",zorluk:2,deger:60,guc:85},
  {id:265,name:"Mason Mount",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester United",mevki:"Orta Saha",yas:26,no:7,ayak:"Sağ",zorluk:2,deger:45,guc:84},
  {id:266,name:"Diogo Dalot",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester United",mevki:"Defans",yas:26,no:20,ayak:"Sağ",zorluk:3,deger:30,guc:82},
{id:268,name:"Thomas Müller",uyruk:"Almanya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Forvet",yas:36,no:25,ayak:"Sağ",zorluk:2,deger:15,guc:86},
  {id:270,name:"Konrad Laimer",uyruk:"Avusturya",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Orta Saha",yas:28,no:27,ayak:"Sağ",zorluk:3,deger:25,guc:83},
  {id:271,name:"Sacha Boey",uyruk:"Fransa",lig:"Bundesliga",kulup:"Bayern Münih",mevki:"Defans",yas:24,no:23,ayak:"Sağ",zorluk:3,deger:30,guc:82},
  {id:272,name:"Moussa Diaby",uyruk:"Fransa",lig:"Premier League",kulup:"Aston Villa",mevki:"Kanat",yas:26,no:19,ayak:"Sol",zorluk:3,deger:55,guc:85},
  {id:273,name:"Amad Diallo",uyruk:"Fildişi Sahili",lig:"Premier League",kulup:"Manchester United",mevki:"Kanat",yas:23,no:16,ayak:"Sol",zorluk:3,deger:25,guc:81},
  {id:274,name:"Wout Weghorst",uyruk:"Hollanda",lig:"Premier League",kulup:"Burnley",mevki:"Forvet",yas:33,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:80},
  {id:275,name:"Mohamed Kudus",uyruk:"Gana",lig:"Premier League",kulup:"West Ham",mevki:"Orta Saha",yas:24,no:14,ayak:"Sol",zorluk:3,deger:40,guc:84},
  {id:276,name:"Jarrod Bowen",uyruk:"İngiltere",lig:"Premier League",kulup:"West Ham",mevki:"Kanat",yas:28,no:20,ayak:"Sol",zorluk:3,deger:50,guc:85},
  {id:277,name:"Lucas Paquetá",uyruk:"Brezilya",lig:"Premier League",kulup:"West Ham",mevki:"Orta Saha",yas:28,no:10,ayak:"Sağ",zorluk:3,deger:60,guc:86},
  {id:278,name:"James Ward-Prowse",uyruk:"İngiltere",lig:"Premier League",kulup:"West Ham",mevki:"Orta Saha",yas:31,no:7,ayak:"Sağ",zorluk:3,deger:30,guc:84},
  {id:279,name:"Eberechi Eze",uyruk:"İngiltere",lig:"Premier League",kulup:"Crystal Palace",mevki:"Orta Saha",yas:27,no:10,ayak:"Sağ",zorluk:3,deger:50,guc:85},
  {id:280,name:"Marc Guéhi",uyruk:"İngiltere",lig:"Premier League",kulup:"Crystal Palace",mevki:"Defans",yas:25,no:6,ayak:"Sağ",zorluk:3,deger:45,guc:84},
  {id:281,name:"João Pedro",uyruk:"Brezilya",lig:"Premier League",kulup:"Brighton",mevki:"Forvet",yas:23,no:9,ayak:"Sağ",zorluk:3,deger:40,guc:83},
  {id:282,name:"Evan Ferguson",uyruk:"İrlanda",lig:"Premier League",kulup:"Brighton",mevki:"Forvet",yas:21,no:28,ayak:"Sağ",zorluk:3,deger:35,guc:81},
  {id:283,name:"Pervis Estupiñán",uyruk:"Ekvador",lig:"Premier League",kulup:"Brighton",mevki:"Defans",yas:27,no:30,ayak:"Sol",zorluk:3,deger:30,guc:83},
  {id:284,name:"Sandro Tonali",uyruk:"İtalya",lig:"Premier League",kulup:"Newcastle United",mevki:"Orta Saha",yas:25,no:8,ayak:"Sağ",zorluk:2,deger:40,guc:85},
  {id:285,name:"Anthony Gordon",uyruk:"İngiltere",lig:"Premier League",kulup:"Newcastle United",mevki:"Kanat",yas:24,no:10,ayak:"Sol",zorluk:3,deger:60,guc:85},
  {id:286,name:"Sven Botman",uyruk:"Hollanda",lig:"Premier League",kulup:"Newcastle United",mevki:"Defans",yas:25,no:4,ayak:"Sol",zorluk:3,deger:45,guc:85},
  {id:287,name:"Youri Tielemans",uyruk:"Belçika",lig:"Premier League",kulup:"Aston Villa",mevki:"Orta Saha",yas:28,no:8,ayak:"Sağ",zorluk:3,deger:30,guc:84},
  {id:288,name:"Pau Torres",uyruk:"İspanya",lig:"Premier League",kulup:"Aston Villa",mevki:"Defans",yas:28,no:14,ayak:"Sol",zorluk:3,deger:45,guc:85},
  {id:289,name:"Declan Rice",uyruk:"İngiltere",lig:"Premier League",kulup:"Arsenal",mevki:"Orta Saha",yas:26,no:41,ayak:"Sağ",zorluk:2,deger:110,guc:90},
  {id:290,name:"Ben White",uyruk:"İngiltere",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:28,no:4,ayak:"Sağ",zorluk:3,deger:55,guc:85},
  {id:291,name:"Jurriën Timber",uyruk:"Hollanda",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:24,no:12,ayak:"Sağ",zorluk:3,deger:45,guc:84},
  {id:292,name:"Takehiro Tomiyasu",uyruk:"Japonya",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:27,no:18,ayak:"Sağ",zorluk:3,deger:25,guc:82},
  {id:293,name:"Jorginho",uyruk:"İtalya",lig:"Premier League",kulup:"Arsenal",mevki:"Orta Saha",yas:33,no:20,ayak:"Sağ",zorluk:3,deger:10,guc:83},
  {id:294,name:"Thomas Partey",uyruk:"Gana",lig:"Premier League",kulup:"Arsenal",mevki:"Orta Saha",yas:32,no:5,ayak:"Sağ",zorluk:3,deger:15,guc:83},
  {id:295,name:"Jakub Kiwior",uyruk:"Polonya",lig:"Premier League",kulup:"Arsenal",mevki:"Defans",yas:25,no:15,ayak:"Sol",zorluk:3,deger:25,guc:81},
  {id:296,name:"Federico Chiesa",uyruk:"İtalya",lig:"Premier League",kulup:"Liverpool",mevki:"Kanat",yas:28,no:14,ayak:"Sağ",zorluk:3,deger:40,guc:84},
  {id:297,name:"Harvey Elliott",uyruk:"İngiltere",lig:"Premier League",kulup:"Liverpool",mevki:"Orta Saha",yas:22,no:19,ayak:"Sol",zorluk:3,deger:30,guc:81},
  {id:298,name:"Jarrad Branthwaite",uyruk:"İngiltere",lig:"Premier League",kulup:"Everton",mevki:"Defans",yas:23,no:32,ayak:"Sol",zorluk:3,deger:40,guc:83},
  {id:299,name:"Amadou Onana",uyruk:"Belçika",lig:"Premier League",kulup:"Aston Villa",mevki:"Orta Saha",yas:24,no:24,ayak:"Sağ",zorluk:3,deger:50,guc:84},
  {id:300,name:"Matías Soule",uyruk:"Arjantin",lig:"Premier League",kulup:"West Ham",mevki:"Kanat",yas:22,no:8,ayak:"Sol",zorluk:3,deger:30,guc:81},
  {id:301,name:"Rayan Aït-Nouri",uyruk:"Cezayir",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:24,no:3,ayak:"Sol",zorluk:3,deger:35,guc:83},
  {id:302,name:"Ederson",uyruk:"Brezilya",lig:"Premier League",kulup:"Manchester City",mevki:"Kaleci",yas:32,no:31,ayak:"Sol",zorluk:2,deger:40,guc:87},
  {id:303,name:"Stefan Ortega",uyruk:"Almanya",lig:"Premier League",kulup:"Manchester City",mevki:"Kaleci",yas:32,no:18,ayak:"Sağ",zorluk:3,deger:10,guc:83},
  {id:304,name:"Matheus Nunes",uyruk:"Portekiz",lig:"Premier League",kulup:"Manchester City",mevki:"Orta Saha",yas:27,no:27,ayak:"Sağ",zorluk:3,deger:40,guc:83},
  {id:305,name:"Manuel Akanji",uyruk:"İsviçre",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:30,no:25,ayak:"Sağ",zorluk:3,deger:35,guc:85},
  {id:306,name:"Nathan Aké",uyruk:"Hollanda",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:30,no:6,ayak:"Sol",zorluk:3,deger:25,guc:84},
  {id:307,name:"Rico Lewis",uyruk:"İngiltere",lig:"Premier League",kulup:"Manchester City",mevki:"Defans",yas:21,no:82,ayak:"Sağ",zorluk:3,deger:35,guc:81},
  {id:308,name:"Oscar Bobb",uyruk:"Norveç",lig:"Premier League",kulup:"Manchester City",mevki:"Kanat",yas:22,no:52,ayak:"Sol",zorluk:3,deger:30,guc:81},
  {id:309,name:"Savinho",uyruk:"Brezilya",lig:"Premier League",kulup:"Manchester City",mevki:"Kanat",yas:21,no:26,ayak:"Sol",zorluk:3,deger:35,guc:82},
  {id:310,name:"Mason Greenwood",uyruk:"İngiltere",lig:"Ligue 1",kulup:"Marseille",mevki:"Forvet",yas:23,no:10,ayak:"Sol",zorluk:3,deger:35,guc:83},
  {id:311,name:"David Villa",uyruk:"İspanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:43,no:7,ayak:"Sağ",zorluk:3,deger:45,guc:88},
  {id:312,name:"Radamel Falcao",uyruk:"Kolombiya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:39,no:9,ayak:"Sağ",zorluk:2,deger:35,guc:87},
  {id:313,name:"Diego Forlán",uyruk:"Uruguay",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:46,no:10,ayak:"Sağ",zorluk:3,deger:35,guc:87},
  {id:314,name:"Gabriel Batistuta",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:56,no:9,ayak:"Sağ",zorluk:2,deger:80,guc:92},
  {id:315,name:"Hernán Crespo",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:50,no:9,ayak:"Sağ",zorluk:3,deger:40,guc:87},
  {id:316,name:"Juan Román Riquelme",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:47,no:10,ayak:"Sağ",zorluk:3,deger:50,guc:89},
  {id:317,name:"Javier Zanetti",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Defans",yas:52,no:4,ayak:"Sağ",zorluk:3,deger:45,guc:88},
  {id:318,name:"Pablo Zabaleta",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Defans",yas:40,no:5,ayak:"Sağ",zorluk:3,deger:10,guc:83},
  {id:319,name:"Sergio Agüero",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:37,no:10,ayak:"Sağ",zorluk:2,deger:15,guc:87},
  {id:320,name:"Carlos Tevez",uyruk:"Arjantin",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:41,no:10,ayak:"Sağ",zorluk:2,deger:15,guc:86},
  {id:321,name:"Ángel Di María",uyruk:"Arjantin",lig:"Portekiz Ligi",kulup:"Benfica",mevki:"Kanat",yas:38,no:11,ayak:"Sol",zorluk:2,deger:10,guc:85},
  {id:322,name:"Gerd Müller",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:79,no:13,ayak:"Sağ",zorluk:3,deger:120,guc:94},
  {id:323,name:"Bastian Schweinsteiger",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:41,no:31,ayak:"Sağ",zorluk:2,deger:30,guc:88},
  {id:324,name:"Philipp Lahm",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Defans",yas:41,no:21,ayak:"Sağ",zorluk:2,deger:35,guc:89},
  {id:325,name:"Miroslav Klose",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:47,no:11,ayak:"Sağ",zorluk:2,deger:25,guc:87},
  {id:326,name:"Oliver Kahn",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:56,no:1,ayak:"Sağ",zorluk:2,deger:40,guc:91},
  {id:327,name:"Lothar Matthäus",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:64,no:10,ayak:"Sağ",zorluk:2,deger:120,guc:95},
  {id:328,name:"Karl-Heinz Rummenigge",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:70,no:7,ayak:"Sağ",zorluk:3,deger:100,guc:93},
  {id:329,name:"Sepp Maier",uyruk:"Almanya",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:81,no:1,ayak:"Sağ",zorluk:3,deger:60,guc:90},
  {id:330,name:"Ruud Gullit",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:63,no:10,ayak:"Sağ",zorluk:2,deger:120,guc:94},
  {id:331,name:"Arjen Robben",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Kanat",yas:41,no:10,ayak:"Sol",zorluk:2,deger:35,guc:88},
  {id:332,name:"Wesley Sneijder",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:41,no:10,ayak:"Sağ",zorluk:2,deger:30,guc:87},
  {id:333,name:"Edwin van der Sar",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:54,no:1,ayak:"Sağ",zorluk:3,deger:35,guc:89},
  {id:334,name:"Ruud van Nistelrooy",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:49,no:9,ayak:"Sağ",zorluk:2,deger:40,guc:88},
  {id:335,name:"Robin van Persie",uyruk:"Hollanda",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:42,no:20,ayak:"Sol",zorluk:2,deger:25,guc:87},
  {id:336,name:"Deco",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:48,no:20,ayak:"Sağ",zorluk:3,deger:50,guc:89},
  {id:337,name:"Ricardo Carvalho",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Defans",yas:47,no:6,ayak:"Sağ",zorluk:3,deger:30,guc:86},
  {id:338,name:"Pepe",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Defans",yas:42,no:3,ayak:"Sağ",zorluk:2,deger:10,guc:85},
  {id:339,name:"Rui Costa",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:53,no:10,ayak:"Sağ",zorluk:3,deger:45,guc:88},
  {id:340,name:"Ricardo Quaresma",uyruk:"Portekiz",lig:"Efsane",kulup:"—",mevki:"Kanat",yas:42,no:7,ayak:"Sağ",zorluk:3,deger:20,guc:84},
  {id:341,name:"Burak Yılmaz",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:39,no:17,ayak:"Sağ",zorluk:2,deger:10,guc:83},
  {id:342,name:"Arda Turan",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:38,no:10,ayak:"Sağ",zorluk:2,deger:10,guc:82},
  {id:343,name:"Nihat Kahveci",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:47,no:9,ayak:"Sağ",zorluk:3,deger:10,guc:81},
  {id:344,name:"Rüştü Reçber",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Kaleci",yas:52,no:1,ayak:"Sağ",zorluk:3,deger:5,guc:82},
  {id:345,name:"Hakan Şükür",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:54,no:9,ayak:"Sağ",zorluk:2,deger:5,guc:81},
  {id:346,name:"Emre Belözoğlu",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:45,no:5,ayak:"Sol",zorluk:2,deger:5,guc:80},
  {id:347,name:"Gökhan Gönül",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Defans",yas:41,no:77,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:348,name:"Hamit Altıntop",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Orta Saha",yas:42,no:8,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:349,name:"Servet Çetin",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Defans",yas:44,no:58,ayak:"Sağ",zorluk:3,deger:2,guc:77},
{id:350,name:"Tuncay Şanlı",uyruk:"Türkiye",lig:"Efsane",kulup:"—",mevki:"Forvet",yas:43,no:9,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  // ===== SÜPER LİG 2025-26 GENİŞLETİLMİŞ HAVUZ =====
  // Galatasaray
  {id:351,name:"Roland Sallai",uyruk:"Macaristan",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kanat",yas:28,no:7,ayak:"Sol",zorluk:3,deger:12,guc:81},
  {id:352,name:"Kaan Ayhan",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Defans",yas:31,no:23,ayak:"Sağ",zorluk:3,deger:8,guc:79},
  {id:353,name:"Elias Jelert",uyruk:"Danimarka",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Defans",yas:22,no:24,ayak:"Sağ",zorluk:3,deger:10,guc:78},
  {id:354,name:"Berkan Kutlu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Orta Saha",yas:27,no:18,ayak:"Sol",zorluk:3,deger:6,guc:77},
  {id:355,name:"Michy Batshuayi",uyruk:"Belçika",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Forvet",yas:32,no:44,ayak:"Sağ",zorluk:3,deger:8,guc:80},
  {id:356,name:"Günay Güvenç",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Galatasaray",mevki:"Kaleci",yas:34,no:19,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  // Fenerbahçe
  {id:357,name:"Çağlar Söyüncü",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Defans",yas:29,no:2,ayak:"Sağ",zorluk:3,deger:18,guc:82},
  {id:358,name:"Bright Osayi-Samuel",uyruk:"Nijerya",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Defans",yas:27,no:21,ayak:"Sağ",zorluk:3,deger:10,guc:80},
  {id:359,name:"Sebastian Szymański",uyruk:"Polonya",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Orta Saha",yas:25,no:53,ayak:"Sağ",zorluk:3,deger:20,guc:83},
  {id:360,name:"Youssef En-Nesyri",uyruk:"Fas",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Forvet",yas:28,no:15,ayak:"Sağ",zorluk:3,deger:22,guc:84},
  {id:361,name:"Alexander Djiku",uyruk:"Gana",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Defans",yas:31,no:6,ayak:"Sağ",zorluk:3,deger:12,guc:81},
  {id:362,name:"Dominik Livaković",uyruk:"Hırvatistan",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Kaleci",yas:31,no:40,ayak:"Sağ",zorluk:3,deger:12,guc:83},
  {id:363,name:"Jayden Oosterwolde",uyruk:"Hollanda",lig:"Süper Lig",kulup:"Fenerbahçe",mevki:"Defans",yas:24,no:24,ayak:"Sol",zorluk:3,deger:10,guc:79},
  // Beşiktaş
  {id:364,name:"João Mário",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Orta Saha",yas:33,no:18,ayak:"Sağ",zorluk:3,deger:5,guc:81},
  {id:365,name:"Cher Ndour",uyruk:"İtalya",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Orta Saha",yas:21,no:13,ayak:"Sağ",zorluk:3,deger:8,guc:77},
  {id:366,name:"Emirhan Topçu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Defans",yas:24,no:14,ayak:"Sol",zorluk:3,deger:8,guc:78},
  {id:367,name:"Gedson Fernandes",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Orta Saha",yas:26,no:83,ayak:"Sağ",zorluk:3,deger:15,guc:82},
  {id:368,name:"Gabriel Paulista",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Defans",yas:34,no:4,ayak:"Sağ",zorluk:3,deger:5,guc:83},
  {id:369,name:"Arthur Masuaku",uyruk:"Kongo DC",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Defans",yas:31,no:26,ayak:"Sol",zorluk:3,deger:5,guc:79},
  {id:370,name:"Mert Günok",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Beşiktaş",mevki:"Kaleci",yas:36,no:34,ayak:"Sağ",zorluk:3,deger:3,guc:80},
  // Trabzonspor
  {id:371,name:"John Lundstram",uyruk:"İngiltere",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Orta Saha",yas:31,no:8,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:372,name:"Anthony Nwakaeme",uyruk:"Nijerya",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Kanat",yas:36,no:10,ayak:"Sağ",zorluk:3,deger:3,guc:82},
  {id:373,name:"Stefan Savić",uyruk:"Karadağ",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Defans",yas:34,no:15,ayak:"Sağ",zorluk:3,deger:5,guc:84},
  {id:374,name:"Cihan Çanak",uyruk:"Belçika",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Orta Saha",yas:20,no:14,ayak:"Sol",zorluk:3,deger:5,guc:75},
  {id:375,name:"Okay Yokuşlu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Orta Saha",yas:31,no:5,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:376,name:"Batista Mendy",uyruk:"Fransa",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Orta Saha",yas:26,no:6,ayak:"Sağ",zorluk:3,deger:8,guc:80},
  {id:377,name:"Eren Elmalı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Trabzonspor",mevki:"Defans",yas:25,no:18,ayak:"Sol",zorluk:3,deger:8,guc:78},
  // Adana Demirspor
  {id:378,name:"Mario Balotelli",uyruk:"İtalya",lig:"Süper Lig",kulup:"Adana Demirspor",mevki:"Forvet",yas:35,no:9,ayak:"Sağ",zorluk:2,deger:5,guc:82},
  {id:379,name:"Younès Belhanda",uyruk:"Fas",lig:"Süper Lig",kulup:"Adana Demirspor",mevki:"Orta Saha",yas:35,no:10,ayak:"Sağ",zorluk:3,deger:3,guc:80},
  {id:380,name:"Nani",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Adana Demirspor",mevki:"Kanat",yas:38,no:17,ayak:"Sağ",zorluk:2,deger:3,guc:80},
  {id:381,name:"Yusuf Sarı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Adana Demirspor",mevki:"Kanat",yas:27,no:7,ayak:"Sol",zorluk:3,deger:5,guc:77},
  {id:382,name:"Badou Ndiaye",uyruk:"Senegal",lig:"Süper Lig",kulup:"Adana Demirspor",mevki:"Orta Saha",yas:34,no:8,ayak:"Sağ",zorluk:3,deger:3,guc:79},
  // Antalyaspor
  {id:383,name:"Sam Larsson",uyruk:"İsveç",lig:"Süper Lig",kulup:"Antalyaspor",mevki:"Kanat",yas:32,no:11,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:384,name:"Erdal Rakip",uyruk:"İsveç",lig:"Süper Lig",kulup:"Antalyaspor",mevki:"Orta Saha",yas:29,no:6,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:385,name:"Bünyamin Balcı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Antalyaspor",mevki:"Defans",yas:25,no:2,ayak:"Sağ",zorluk:3,deger:5,guc:76},
  {id:386,name:"Safouri",uyruk:"İsrail",lig:"Süper Lig",kulup:"Antalyaspor",mevki:"Forvet",yas:31,no:9,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:387,name:"Naldo",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Antalyaspor",mevki:"Defans",yas:33,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:79},
  // Hatayspor
  {id:388,name:"Carlos Strandberg",uyruk:"İsveç",lig:"Süper Lig",kulup:"Hatayspor",mevki:"Forvet",yas:29,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:389,name:"Ayoub El Kaabi",uyruk:"Fas",lig:"Süper Lig",kulup:"Hatayspor",mevki:"Forvet",yas:32,no:11,ayak:"Sağ",zorluk:3,deger:5,guc:80},
  {id:390,name:"Saba Lobjanidze",uyruk:"Gürcistan",lig:"Süper Lig",kulup:"Hatayspor",mevki:"Kanat",yas:30,no:10,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:391,name:"Falaye Sacko",uyruk:"Mali",lig:"Süper Lig",kulup:"Hatayspor",mevki:"Defans",yas:30,no:22,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:392,name:"Kamil Ahmet Çörekçi",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Hatayspor",mevki:"Defans",yas:33,no:23,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  // Kasımpaşa
  {id:393,name:"Michał Trąbka",uyruk:"Polonya",lig:"Süper Lig",kulup:"Kasımpaşa",mevki:"Orta Saha",yas:27,no:6,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:394,name:"Mamadou Fall",uyruk:"Senegal",lig:"Süper Lig",kulup:"Kasımpaşa",mevki:"Defans",yas:24,no:12,ayak:"Sağ",zorluk:3,deger:5,guc:77},
  {id:395,name:"Haris Hajradinović",uyruk:"Bosna Hersek",lig:"Süper Lig",kulup:"Kasımpaşa",mevki:"Orta Saha",yas:31,no:10,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:396,name:"Mortadha Ben Ouanes",uyruk:"Tunus",lig:"Süper Lig",kulup:"Kasımpaşa",mevki:"Defans",yas:31,no:5,ayak:"Sol",zorluk:3,deger:3,guc:76},
  {id:397,name:"Yasin Özcan",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Kasımpaşa",mevki:"Defans",yas:19,no:16,ayak:"Sol",zorluk:3,deger:5,guc:75},
  // Samsunspor
  {id:398,name:"Mickaël Tırpan",uyruk:"Fransa",lig:"Süper Lig",kulup:"Samsunspor",mevki:"Defans",yas:30,no:22,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:399,name:"Rick van Drongelen",uyruk:"Hollanda",lig:"Süper Lig",kulup:"Samsunspor",mevki:"Defans",yas:27,no:3,ayak:"Sol",zorluk:3,deger:3,guc:77},
  {id:400,name:"Soner Gönül",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Samsunspor",mevki:"Orta Saha",yas:25,no:8,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  {id:401,name:"Carlo Holse",uyruk:"Danimarka",lig:"Süper Lig",kulup:"Samsunspor",mevki:"Kanat",yas:26,no:7,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:402,name:"Lubomir Satka",uyruk:"Slovakya",lig:"Süper Lig",kulup:"Samsunspor",mevki:"Defans",yas:29,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  // Eyüpspor
  {id:403,name:"Fredrik Midtsjø",uyruk:"Norveç",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Orta Saha",yas:31,no:5,ayak:"Sağ",zorluk:3,deger:5,guc:80},
  {id:404,name:"Mame Thiam",uyruk:"Senegal",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Forvet",yas:32,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:405,name:"Ahmed Kutucu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Forvet",yas:25,no:11,ayak:"Sağ",zorluk:3,deger:8,guc:78},
  {id:406,name:"Robin Yalçın",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Orta Saha",yas:31,no:6,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:407,name:"Caner Erkin",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Defans",yas:37,no:88,ayak:"Sol",zorluk:2,deger:3,guc:78},
  {id:408,name:"Tayfur Bingöl",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Eyüpspor",mevki:"Defans",yas:32,no:28,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  // Bodrumspor
  {id:409,name:"Hakan Özmert",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Bodrumspor",mevki:"Orta Saha",yas:40,no:10,ayak:"Sağ",zorluk:3,deger:1,guc:75},
  {id:410,name:"Gökçen Akgün",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Bodrumspor",mevki:"Kanat",yas:33,no:11,ayak:"Sağ",zorluk:3,deger:2,guc:76},
  {id:411,name:"Erkan Değişmez",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Bodrumspor",mevki:"Defans",yas:38,no:23,ayak:"Sol",zorluk:3,deger:1,guc:75},
  {id:412,name:"Samet Yalçın",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Bodrumspor",mevki:"Defans",yas:30,no:4,ayak:"Sağ",zorluk:3,deger:2,guc:76},
  {id:413,name:"Oğuzcan Kesgin",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Bodrumspor",mevki:"Orta Saha",yas:26,no:8,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  // Başakşehir
  {id:414,name:"Danijel Aleksić",uyruk:"Sırbistan",lig:"Süper Lig",kulup:"Başakşehir",mevki:"Forvet",yas:34,no:10,ayak:"Sağ",zorluk:3,deger:3,guc:79},
  {id:415,name:"Ömer Ali Şahiner",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Başakşehir",mevki:"Kanat",yas:33,no:13,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:416,name:"Lucas Biglia",uyruk:"Arjantin",lig:"Süper Lig",kulup:"Başakşehir",mevki:"Orta Saha",yas:39,no:8,ayak:"Sağ",zorluk:2,deger:1,guc:80},
  {id:417,name:"Mahmut Tekdemir",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Başakşehir",mevki:"Orta Saha",yas:37,no:21,ayak:"Sağ",zorluk:2,deger:1,guc:78},
  {id:418,name:"Volkan Babacan",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Başakşehir",mevki:"Kaleci",yas:37,no:1,ayak:"Sağ",zorluk:2,deger:1,guc:80},
  // Konyaspor
  {id:419,name:"Sokol Cikalleshi",uyruk:"Arnavutluk",lig:"Süper Lig",kulup:"Konyaspor",mevki:"Forvet",yas:35,no:9,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:420,name:"Uğur Can",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Konyaspor",mevki:"Defans",yas:31,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:421,name:"Bruno Paz",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Konyaspor",mevki:"Orta Saha",yas:27,no:6,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:422,name:"Francisco Calvo",uyruk:"Kosta Rika",lig:"Süper Lig",kulup:"Konyaspor",mevki:"Defans",yas:33,no:15,ayak:"Sol",zorluk:3,deger:3,guc:78},
  {id:423,name:"Soner Dikmen",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Konyaspor",mevki:"Orta Saha",yas:31,no:5,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  // Sivasspor
  {id:424,name:"Max Gradel",uyruk:"Fildişi Sahili",lig:"Süper Lig",kulup:"Sivasspor",mevki:"Kanat",yas:37,no:11,ayak:"Sağ",zorluk:2,deger:1,guc:80},
  {id:425,name:"Olarenwaju Kayode",uyruk:"Nijerya",lig:"Süper Lig",kulup:"Sivasspor",mevki:"Forvet",yas:32,no:9,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:426,name:"Hakan Arslan",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Sivasspor",mevki:"Orta Saha",yas:37,no:37,ayak:"Sağ",zorluk:3,deger:1,guc:77},
  {id:427,name:"Uğur Çiftçi",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Sivasspor",mevki:"Defans",yas:33,no:3,ayak:"Sol",zorluk:3,deger:3,guc:77},
  {id:428,name:"Samu Sáiz",uyruk:"İspanya",lig:"Süper Lig",kulup:"Sivasspor",mevki:"Orta Saha",yas:34,no:7,ayak:"Sağ",zorluk:3,deger:3,guc:79},
  // Alanyaspor
  {id:429,name:"João Novais",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Alanyaspor",mevki:"Orta Saha",yas:32,no:8,ayak:"Sol",zorluk:3,deger:3,guc:78},
  {id:430,name:"Efkan Bekiroğlu",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Alanyaspor",mevki:"Orta Saha",yas:30,no:5,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:431,name:"Florent Hadergjonaj",uyruk:"Kosova",lig:"Süper Lig",kulup:"Alanyaspor",mevki:"Defans",yas:31,no:2,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:432,name:"Fatih Aksoy",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Alanyaspor",mevki:"Defans",yas:27,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  {id:433,name:"Oğuz Aydın",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Alanyaspor",mevki:"Kanat",yas:25,no:7,ayak:"Sol",zorluk:3,deger:10,guc:79},
  // Kayserispor
  {id:434,name:"Mame Thiam",uyruk:"Senegal",lig:"Süper Lig",kulup:"Kayserispor",mevki:"Forvet",yas:33,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:435,name:"Miguel Cardoso",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Kayserispor",mevki:"Kanat",yas:31,no:10,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:436,name:"Ramazan Civelek",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Kayserispor",mevki:"Defans",yas:29,no:3,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  {id:437,name:"Ali Karimi",uyruk:"İran",lig:"Süper Lig",kulup:"Kayserispor",mevki:"Orta Saha",yas:31,no:6,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:438,name:"Carlos Mané",uyruk:"Portekiz",lig:"Süper Lig",kulup:"Kayserispor",mevki:"Kanat",yas:31,no:7,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  // Gaziantep FK
  {id:439,name:"Alexandru Maxim",uyruk:"Romanya",lig:"Süper Lig",kulup:"Gaziantep FK",mevki:"Orta Saha",yas:35,no:10,ayak:"Sağ",zorluk:2,deger:3,guc:80},
  {id:440,name:"João Figueiredo",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Gaziantep FK",mevki:"Forvet",yas:29,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:441,name:"Marko Jevtović",uyruk:"Sırbistan",lig:"Süper Lig",kulup:"Gaziantep FK",mevki:"Orta Saha",yas:31,no:5,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:442,name:"Furkan Söylemez",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Gaziantep FK",mevki:"Defans",yas:29,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:76},
  {id:443,name:"Ogün Özçiçek",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Gaziantep FK",mevki:"Orta Saha",yas:26,no:7,ayak:"Sağ",zorluk:3,deger:5,guc:77},
  // Rizespor
  {id:444,name:"Joel Pohjanpalo",uyruk:"Finlandiya",lig:"Süper Lig",kulup:"Rizespor",mevki:"Forvet",yas:31,no:9,ayak:"Sağ",zorluk:3,deger:8,guc:81},
  {id:445,name:"Adolfo Gaich",uyruk:"Arjantin",lig:"Süper Lig",kulup:"Rizespor",mevki:"Forvet",yas:26,no:11,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:446,name:"Mithat Pala",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Rizespor",mevki:"Orta Saha",yas:25,no:6,ayak:"Sağ",zorluk:3,deger:5,guc:77},
  {id:447,name:"Eren Albayrak",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Rizespor",mevki:"Defans",yas:33,no:3,ayak:"Sol",zorluk:2,deger:3,guc:77},
  {id:448,name:"Yannick Bolasie",uyruk:"Kongo DC",lig:"Süper Lig",kulup:"Rizespor",mevki:"Kanat",yas:36,no:7,ayak:"Sağ",zorluk:2,deger:1,guc:79},
  // Göztepe
  {id:449,name:"Rômulo",uyruk:"Brezilya",lig:"Süper Lig",kulup:"Göztepe",mevki:"Orta Saha",yas:30,no:8,ayak:"Sağ",zorluk:3,deger:5,guc:78},
  {id:450,name:"Mame Diouf",uyruk:"Senegal",lig:"Süper Lig",kulup:"Göztepe",mevki:"Forvet",yas:37,no:9,ayak:"Sağ",zorluk:2,deger:1,guc:79},
  {id:451,name:"Taha Altıkardeş",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Göztepe",mevki:"Defans",yas:22,no:4,ayak:"Sol",zorluk:3,deger:5,guc:76},
  {id:452,name:"İsmail Köybaşı",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Göztepe",mevki:"Defans",yas:36,no:3,ayak:"Sol",zorluk:2,deger:1,guc:77},
  {id:453,name:"Kenan Özer",uyruk:"Türkiye",lig:"Süper Lig",kulup:"Göztepe",mevki:"Kanat",yas:29,no:7,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  // Ankaragücü
  {id:454,name:"Gelson Dala",uyruk:"Angola",lig:"Süper Lig",kulup:"MKE Ankaragücü",mevki:"Forvet",yas:29,no:9,ayak:"Sağ",zorluk:3,deger:5,guc:79},
  {id:455,name:"Olimpiu Moruțan",uyruk:"Romanya",lig:"Süper Lig",kulup:"MKE Ankaragücü",mevki:"Orta Saha",yas:26,no:10,ayak:"Sol",zorluk:3,deger:5,guc:78},
  {id:456,name:"Emre Kılınç",uyruk:"Türkiye",lig:"Süper Lig",kulup:"MKE Ankaragücü",mevki:"Kanat",yas:31,no:7,ayak:"Sağ",zorluk:3,deger:3,guc:77},
  {id:457,name:"Uroš Radaković",uyruk:"Sırbistan",lig:"Süper Lig",kulup:"MKE Ankaragücü",mevki:"Defans",yas:31,no:4,ayak:"Sağ",zorluk:3,deger:3,guc:78},
  {id:458,name:"Federico Macheda",uyruk:"İtalya",lig:"Süper Lig",kulup:"MKE Ankaragücü",mevki:"Forvet",yas:34,no:17,ayak:"Sağ",zorluk:3,deger:3,guc:78}
];
// TEMİZLİK: dummy verileri kaldır
const _CLEAN_PLAYERS = PLAYERS.filter(p => p.yas > 10);

// OYUNCU VERİTABANI - tüm oyunlar buradan kullanır
window.PLAYERS = _CLEAN_PLAYERS;

// ============================================================
// ADMIN PANELİ SENKRONİZASYONU
// ============================================================
// Admin paneli (statik sürüm) oyuncu değişikliklerini
// localStorage'da "saha_admin_players" anahtarında saklar.
// AI Asistan ile yapılan takım güncellemeleri dahil tüm
// değişikliklerin oyunlara (Golcü, Draft, Piyasa, Rota, ...)
// yansıması için, oyunlar bu kayıtlı veriyi ÖNCELİKLİ kullanır.
//
// NOT: localStorage'da veri yoksa (admin hiç açılmadıysa veya
//      "Veri Sıfırla" denildiyse) orijinal js/players.js verisi kullanılır.
// ============================================================
(function () {
  try {
    if (typeof localStorage !== 'undefined') {
      var saved = localStorage.getItem('saha_admin_players');
      if (saved) {
        var adminPlayers = JSON.parse(saved);
        if (Array.isArray(adminPlayers) && adminPlayers.length > 0) {
          window.PLAYERS = adminPlayers;
          console.log('[SAHA] Admin paneli verisi kullanıldı: ' + adminPlayers.length + ' oyuncu');
        }
      }
    }
} catch (e) {
    console.warn('[SAHA] Admin verisi okunamadı, orijinal veri kullanılıyor:', e.message);
  }
})();

// ============================================================
// 38-0 YENİ OYUNCULARIN OYUN HAVUZUNA ENTEGRASYONU
// ============================================================
// 38-0 oyununa admin panelden eklenen yeni oyuncular (dönem
// düzenlemeleri "teams_era_edits" ve ekstra takımlar
// "teams_era_extra") buradan okunup window.PLAYERS havuzuna
// otomatik eklenir. Böylece oyuncu havuzunu kullanan tüm oyunlar
// (Golcü, Draft, Piyasa, Rota, ...) bu yeni oyuncuları da görür.
(function () {
  try {
    if (typeof localStorage === 'undefined') return;

    var basePool = window.PLAYERS || [];
    var added = 0;
    var seen = {};
    var maxId = 0;

    // Mevcut oyuncuları isim bazında işaretle + en büyük id'yi bul
    for (var i = 0; i < basePool.length; i++) {
      var p = basePool[i];
      if (p && p.name) seen[String(p.name).toLowerCase().trim()] = true;
      if (p && typeof p.id === 'number' && p.id > maxId) maxId = p.id;
    }

    // Eklenecek yeni oyuncuyu oluştur
    function makePlayer(name, teamName, pos, ovr) {
      var mevki = pos || 'Orta Saha';
      var guc = (ovr != null && ovr > 0) ? Math.max(55, Math.min(99, parseInt(ovr, 10))) : 75;
      var zorluk = guc >= 90 ? 1 : guc >= 82 ? 2 : 3;
      var deger = Math.max(1, Math.round(Math.pow(guc / 100, 3) * 220));
      return {
        id: ++maxId,
        name: name,
        uyruk: '',
        lig: 'Süper Lig',
        kulup: teamName || 'Bilinmiyor',
        mevki: mevki,
        yas: 25,
        no: 0,
        ayak: 'Sağ',
        zorluk: zorluk,
        deger: deger,
        guc: guc,
        _from38: true
      };
    }

    function addIfNew(name, teamName, pos, ovr) {
      if (!name) return;
      var key = String(name).toLowerCase().trim();
      if (seen[key]) return; // mevcut oyuncu, tekrar ekleme
      seen[key] = true;
      basePool.push(makePlayer(name, teamName, pos, ovr));
      added++;
    }

    // 1) Dönem düzenlemeleri: teams_era_edits = { "takim::donem": [ isim | {name,pos,ovr} ] }
    var editsStr = localStorage.getItem('teams_era_edits');
    if (editsStr) {
      var edits = JSON.parse(editsStr) || {};
      for (var k in edits) {
        if (!edits.hasOwnProperty(k)) continue;
        var list = edits[k];
        if (!Array.isArray(list)) continue;
        var teamName = '';
        var parts = k.split('::');
        if (parts.length === 2) {
          // Takım adını bulmak için TEAMS_ERA'dan arayalım
          var eraTeams = (typeof TEAMS_ERA !== 'undefined') ? TEAMS_ERA : [];
          for (var t = 0; t < eraTeams.length; t++) {
            if (eraTeams[t].id === parts[0]) { teamName = eraTeams[t].name; break; }
          }
        }
        for (var j = 0; j < list.length; j++) {
          var entry = list[j];
          if (entry && typeof entry === 'object') {
            addIfNew(entry.name, teamName, entry.pos, entry.ovr);
          } else if (typeof entry === 'string') {
            addIfNew(entry, teamName, null, null);
          }
        }
      }
    }

    // 2) Ekstra takımlar: teams_era_extra = [ {id, name, eras: { donem: [isim] } } ]
    var extraStr = localStorage.getItem('teams_era_extra');
    if (extraStr) {
      var extList = JSON.parse(extraStr) || [];
      for (var a = 0; a < extList.length; a++) {
        var team = extList[a];
        if (!team || !team.name) continue;
        var eras = team.eras || {};
        for (var eraName in eras) {
          if (!eras.hasOwnProperty(eraName)) continue;
          var pList = eras[eraName] || [];
          for (var b = 0; b < pList.length; b++) {
            var e2 = pList[b];
            if (e2 && typeof e2 === 'object') {
              addIfNew(e2.name, team.name, e2.pos, e2.ovr);
            } else if (typeof e2 === 'string') {
              addIfNew(e2, team.name, null, null);
            }
          }
        }
      }
    }

    if (added > 0) {
      window.PLAYERS = basePool;
      console.log('[SAHA] 38-0 yeni oyuncular havuza eklendi: ' + added + ' oyuncu (toplam: ' + basePool.length + ')');
    }
  } catch (e) {
    console.warn('[SAHA] 38-0 oyuncu entegrasyonu çalışamadı:', e.message);
  }
})();

console.log(`[SAHA] ${window.PLAYERS.length} oyuncu yüklendi`);

