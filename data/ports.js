import { ANCHORAGE_ROWS } from './anchorages.js';
// name|country|lat|lon|high-season EUR per night for a 12 m monohull|things 1-5|size 1-5|popularity 1-5|anchorage nearby 0/1|region
// Coordinates, 1-5 ratings and any price without an entry in PRICES are planning estimates.
const ROWS = `
Helsinki|FI|60.155|24.96|40|5|5|4|1|baltic
Hanko|FI|59.815|22.965|38|3|1|3|1|baltic
Mariehamn|FI|60.095|19.925|36|4|1|4|1|baltic
Tallinn|EE|59.450|24.755|36|5|4|5|0|baltic
Kuressaare|EE|58.240|22.470|24|4|1|3|1|baltic
Ventspils|LV|57.400|21.535|22|3|2|2|0|baltic
Klaipėda|LT|55.720|21.095|25|4|3|3|0|baltic
Gdynia|PL|54.517|18.560|28|5|4|4|0|baltic
Łeba|PL|54.770|17.550|20|3|1|3|0|baltic
Kołobrzeg|PL|54.190|15.553|22|3|2|3|0|baltic
Świnoujście|PL|53.925|14.260|24|3|2|3|0|baltic
Sassnitz|DE|54.515|13.650|24|4|1|3|1|baltic
Stralsund|DE|54.318|13.105|24|4|2|3|0|baltic
Warnemünde|DE|54.185|12.090|30|4|3|4|0|baltic
Travemünde (Lübeck)|DE|53.965|10.885|28|5|3|4|0|baltic
Heiligenhafen|DE|54.375|10.985|26|3|1|4|1|baltic
Kiel|DE|54.370|10.160|25|3|4|4|0|baltic
Flensburg|DE|54.800|9.435|25|4|2|4|1|baltic
Copenhagen|DK|55.690|12.610|38|5|5|5|0|baltic
Helsingør|DK|56.043|12.618|32|4|2|3|0|baltic
Rønne (Bornholm)|DK|55.100|14.690|28|5|1|4|1|baltic
Klintholm|DK|54.952|12.465|27|4|1|3|1|baltic
Svendborg|DK|55.055|10.618|28|4|2|4|1|baltic
Marstal (Ærø)|DK|54.855|10.525|30|4|1|4|1|baltic
Aarhus|DK|56.160|10.225|32|5|4|4|0|baltic
Skagen|DK|57.718|10.590|34|4|1|4|0|baltic
Nynäshamn (Stockholm)|SE|58.900|17.955|33|5|4|5|1|baltic
Visby (Gotland)|SE|57.638|18.280|38|5|2|5|0|baltic
Västervik|SE|57.757|16.650|30|4|1|3|1|baltic
Kalmar|SE|56.658|16.370|28|4|2|3|1|baltic
Karlskrona|SE|56.160|15.595|28|4|2|3|1|baltic
Ystad|SE|55.425|13.820|27|4|1|3|0|baltic
Malmö (Limhamn)|SE|55.583|12.915|26|4|4|3|0|baltic
Marstrand|SE|57.885|11.580|38|5|1|5|1|baltic
Cuxhaven|DE|53.880|8.705|28|3|2|3|0|northsea
Helgoland|DE|54.175|7.895|28|4|1|4|0|northsea
Norderney|DE|53.700|7.165|28|3|1|4|0|northsea
Den Helder|NL|52.962|4.780|28|3|2|2|0|northsea
Amsterdam (IJmuiden)|NL|52.458|4.560|38|5|5|5|0|northsea
Scheveningen|NL|52.098|4.265|38|4|4|4|0|northsea
Vlissingen|NL|51.445|3.595|29|3|2|3|0|northsea
Oostende|BE|51.238|2.918|38|4|3|4|0|northsea
Dunkirk|FR|51.048|2.365|32|3|3|2|0|channel
Boulogne-sur-Mer|FR|50.728|1.590|34|4|2|2|0|channel
Dieppe|FR|49.932|1.085|36|4|2|3|0|channel
Le Havre|FR|49.488|0.095|37|3|4|2|0|channel
Cherbourg|FR|49.648|-1.620|38|4|3|3|1|channel
Saint-Malo|FR|48.643|-2.025|42|5|2|5|1|channel
Roscoff|FR|48.720|-3.965|40|4|1|3|1|channel
Ramsgate|GB|51.328|1.425|42|3|2|2|0|channel
Dover|GB|51.118|1.315|44|4|2|3|0|channel
Brighton|GB|50.808|-0.102|50|4|4|4|0|channel
Cowes|GB|50.762|-1.298|55|4|1|5|1|channel
Weymouth|GB|50.608|-2.450|38|4|2|4|1|channel
Dartmouth|GB|50.345|-3.570|46|5|1|5|1|channel
Plymouth|GB|50.363|-4.140|46|4|4|4|1|channel
Falmouth|GB|50.152|-5.055|44|5|2|5|1|channel
St Peter Port (Guernsey)|GG|49.455|-2.532|38|4|1|4|1|channel
Brest|FR|48.378|-4.490|36|4|4|3|1|biscay
Camaret|FR|48.280|-4.592|33|4|1|3|1|biscay
Lorient|FR|47.708|-3.360|36|3|3|3|0|biscay
Belle-Île|FR|47.348|-3.150|38|5|1|5|1|biscay
Les Sables-d'Olonne|FR|46.495|-1.792|37|4|2|4|0|biscay
La Rochelle|FR|46.146|-1.168|42|5|3|5|0|biscay
Royan|FR|45.620|-1.030|38|3|2|3|0|biscay
Capbreton|FR|43.655|-1.447|36|3|1|3|0|biscay
San Sebastián|ES|43.323|-1.988|40|5|4|5|1|biscay
Getxo (Bilbao)|ES|43.340|-3.018|40|5|4|4|0|biscay
Santander|ES|43.445|-3.790|36|4|3|3|1|biscay
Gijón|ES|43.548|-5.665|34|4|4|3|0|biscay
Tangier|MA|35.792|-5.800|40|5|4|4|0|gibraltar
A Coruña|ES|43.367|-8.395|36|4|4|3|0|iberia
Camariñas|ES|43.127|-9.183|24|2|1|2|1|iberia
Muros|ES|42.776|-9.055|26|3|1|3|1|iberia
Vigo|ES|42.243|-8.726|38|4|4|3|1|iberia
Baiona|ES|42.121|-8.846|45|4|2|4|1|iberia
Viana do Castelo|PT|41.694|-8.820|32|3|2|2|0|iberia
Porto (Leixões)|PT|41.183|-8.705|40|5|5|5|0|iberia
Figueira da Foz|PT|40.147|-8.858|32|2|2|2|0|iberia
Nazaré|PT|39.586|-9.074|32|4|2|4|0|iberia
Peniche|PT|39.353|-9.375|30|3|2|3|0|iberia
Cascais|PT|38.692|-9.418|61|4|3|5|1|iberia
Lisbon|PT|38.697|-9.170|55|5|5|5|0|iberia
Sesimbra|PT|38.436|-9.107|38|4|2|3|1|iberia
Sines|PT|37.950|-8.867|32|2|2|2|1|iberia
Lagos|PT|37.102|-8.674|74|5|2|5|1|iberia
Portimão|PT|37.118|-8.529|62|4|3|4|1|iberia
Vilamoura|PT|37.074|-8.123|65|3|2|4|0|iberia
Ayamonte|ES|37.212|-7.408|35|3|2|2|1|iberia
Chipiona|ES|36.748|-6.429|36|3|2|2|0|iberia
Cádiz|ES|36.541|-6.285|38|5|3|4|0|iberia
Barbate|ES|36.184|-5.934|36|3|1|2|0|gibraltar
La Línea (Gibraltar)|ES|36.157|-5.360|27|4|3|4|1|gibraltar
Estepona|ES|36.414|-5.155|55|3|2|3|0|alboran
Benalmádena|ES|36.596|-4.512|62|3|3|4|0|alboran
Málaga|ES|36.717|-4.412|70|5|4|5|0|alboran
Motril|ES|36.720|-3.520|42|2|2|2|0|alboran
Almerimar|ES|36.696|-2.793|38|3|2|3|0|alboran
Almería|ES|36.832|-2.462|42|4|3|3|0|alboran
Águilas|ES|37.403|-1.576|36|3|2|2|1|eastspain
Cartagena|ES|37.597|-0.981|44|5|3|4|0|eastspain
Torrevieja|ES|37.972|-0.684|45|3|3|3|0|eastspain
Alicante|ES|38.339|-0.480|58|4|4|4|0|eastspain
Dénia|ES|38.844|0.115|50|4|2|4|0|eastspain
Valencia|ES|39.431|-0.317|42|5|5|5|0|eastspain
Peñíscola|ES|40.357|0.407|38|4|1|3|1|eastspain
Tarragona|ES|41.106|1.253|42|4|3|3|0|eastspain
Barcelona|ES|41.376|2.184|110|5|5|5|0|eastspain
Palamós|ES|41.843|3.128|78|3|2|3|1|lion
Roses|ES|42.254|3.176|75|3|2|3|1|lion
Ibiza|ES|38.915|1.443|150|4|3|5|1|balearic
Sant Antoni (Ibiza)|ES|38.978|1.303|110|3|2|4|1|balearic
Formentera|ES|38.733|1.418|150|4|1|5|1|balearic
Palma|ES|39.565|2.635|120|5|5|5|1|balearic
Port de Sóller|ES|39.796|2.692|70|5|1|5|1|balearic
Pollença|ES|39.904|3.086|62|4|2|4|1|balearic
Porto Colom|ES|39.419|3.264|60|3|1|3|1|balearic
Ciutadella|ES|39.998|3.829|62|4|2|4|1|balearic
Maó|ES|39.889|4.266|65|4|2|4|1|balearic
Port-Vendres|FR|42.519|3.107|48|3|1|3|0|lion
Sète|FR|43.399|3.700|45|4|2|3|0|lion
Port Camargue|FR|43.515|4.130|50|3|2|3|0|lion
Marseille|FR|43.294|5.370|62|5|5|5|1|lion
Cassis|FR|43.213|5.536|58|5|1|5|1|lion
Bandol|FR|43.135|5.752|60|3|2|3|1|lion
Porquerolles|FR|43.003|6.199|75|4|1|5|1|lion
Saint-Tropez|FR|43.277|6.636|150|4|2|5|1|ligurian
Antibes|FR|43.586|7.128|105|4|3|4|1|ligurian
Nice|FR|43.695|7.285|100|5|5|5|1|ligurian
Calvi|FR|42.567|8.759|75|5|2|5|1|corsica
Ajaccio|FR|41.920|8.740|68|4|3|4|1|corsica
Bonifacio|FR|41.388|9.162|95|5|1|5|1|corsica
Bastia|FR|42.700|9.453|58|3|3|3|0|corsica
Sanremo|IT|43.815|7.785|90|3|3|3|0|ligurian
Genoa|IT|44.405|8.922|90|5|5|4|0|ligurian
Portovenere|IT|44.050|9.835|130|5|1|5|1|ligurian
Viareggio|IT|43.862|10.240|75|3|2|3|0|ligurian
Portoferraio (Elba)|IT|42.813|10.329|90|4|2|4|1|tyrrhenian
Porto Santo Stefano|IT|42.437|11.122|80|3|1|3|1|tyrrhenian
Civitavecchia|IT|42.095|11.785|75|4|3|3|0|tyrrhenian
Rome (Ostia)|IT|41.737|12.247|85|5|5|5|0|tyrrhenian
Ponza|IT|40.896|12.966|110|4|1|4|1|tyrrhenian
Gaeta|IT|41.211|13.573|75|4|2|3|1|tyrrhenian
Procida|IT|40.766|14.034|100|5|1|4|1|tyrrhenian
Naples|IT|40.830|14.220|115|5|5|5|0|tyrrhenian
Capri|IT|40.558|14.243|240|5|1|5|1|tyrrhenian
Salerno|IT|40.660|14.760|85|4|3|3|0|tyrrhenian
Agropoli|IT|40.354|14.984|65|3|2|2|1|tyrrhenian
Tropea|IT|38.682|15.901|75|4|1|4|0|tyrrhenian
Olbia|IT|40.922|9.520|70|3|3|3|1|sardinia
La Maddalena|IT|41.211|9.405|90|5|1|5|1|sardinia
Alghero|IT|40.562|8.311|70|4|2|4|1|sardinia
Carloforte|IT|39.144|8.312|60|3|1|3|1|sardinia
Cagliari|IT|39.208|9.115|65|5|4|4|0|sardinia
Villasimius|IT|39.122|9.508|80|4|1|4|1|sardinia
Trapani|IT|38.012|12.512|60|4|2|3|0|sicily
Palermo|IT|38.128|13.372|75|5|5|4|0|sicily
Lipari|IT|38.478|14.957|85|5|1|5|1|sicily
Milazzo|IT|38.215|15.247|65|3|2|2|0|sicily
Messina|IT|38.198|15.560|75|3|4|3|0|sicily
Catania|IT|37.498|15.095|70|4|4|4|0|sicily
Syracuse|IT|37.062|15.285|65|5|3|5|1|sicily
Valletta|MT|35.893|14.502|75|5|3|5|1|sicily
Roccella Ionica|IT|38.327|16.433|45|2|1|2|0|ioniansea
Crotone|IT|39.078|17.133|50|3|2|2|0|ioniansea
Santa Maria di Leuca|IT|39.795|18.360|65|3|1|3|0|ioniansea
Brindisi|IT|40.656|17.967|60|3|3|3|0|adriatic
Bari|IT|41.136|16.860|65|4|4|3|0|adriatic
Vieste|IT|41.887|16.177|60|4|1|3|1|adriatic
Ancona|IT|43.612|13.483|65|3|3|3|0|adriatic
Venice|IT|45.430|12.350|110|5|4|5|0|adriatic
Trieste|IT|45.648|13.758|75|4|4|4|0|adriatic
Piran|SI|45.527|13.564|75|4|1|4|0|adriatic
Rovinj|HR|45.077|13.634|204|5|1|5|1|adriatic
Pula|HR|44.873|13.843|69|4|3|4|1|adriatic
Mali Lošinj|HR|44.537|14.462|75|4|1|4|1|adriatic
Zadar|HR|44.120|15.222|105|5|3|5|0|adriatic
Šibenik|HR|43.732|15.888|118|4|2|4|1|adriatic
Trogir|HR|43.513|16.248|111|5|1|5|0|adriatic
Split|HR|43.502|16.430|175|5|4|5|0|adriatic
Hvar|HR|43.171|16.442|125|5|1|5|1|adriatic
Vis|HR|43.061|16.185|80|4|1|4|1|adriatic
Korčula|HR|42.962|17.138|125|5|1|5|1|adriatic
Dubrovnik|HR|42.668|18.126|170|5|3|5|0|adriatic
Kotor|ME|42.426|18.768|75|5|2|5|1|adriatic
Bar|ME|42.098|19.088|45|2|2|2|0|adriatic
Durrës|AL|41.306|19.452|40|3|3|2|0|adriatic
Sarandë|AL|39.870|20.005|50|4|2|4|1|ionian
Corfu (Gouvia)|GR|39.650|19.850|85|5|3|5|1|ionian
Paxos (Gaios)|GR|39.198|20.186|20|4|1|4|1|ionian
Preveza|GR|38.956|20.755|40|3|2|3|1|ionian
Lefkada|GR|38.832|20.711|55|4|2|5|1|ionian
Fiskardo (Kefalonia)|GR|38.460|20.577|20|4|1|5|1|ionian
Sami (Kefalonia)|GR|38.253|20.648|13|4|1|3|1|ionian
Zakynthos|GR|37.781|20.900|20|4|2|4|1|ionian
Patras|GR|38.262|21.737|35|3|4|2|0|ionian
Galaxidi|GR|38.378|22.385|15|4|1|3|0|ionian
Katakolo|GR|37.645|21.320|18|4|1|3|1|ionian
Pylos|GR|36.917|21.696|12|4|1|3|1|ionian
Kalamata|GR|37.023|22.104|40|4|3|3|0|ionian
Gythio|GR|36.760|22.567|15|3|1|3|0|ionian
Monemvasia|GR|36.688|23.040|10|5|1|4|1|aegean
Nafplio|GR|37.568|22.796|15|5|2|4|1|aegean
Hydra|GR|37.352|23.466|20|5|1|5|1|aegean
Poros|GR|37.499|23.456|13|4|1|4|1|aegean
Aegina|GR|37.746|23.427|15|4|1|4|1|aegean
Athens (Alimos)|GR|37.912|23.704|52|5|5|5|0|aegean
Lavrion|GR|37.712|24.060|65|3|1|3|0|aegean
Kythnos (Merichas)|GR|37.391|24.397|12|3|1|3|1|aegean
Syros|GR|37.440|24.944|18|4|2|4|1|aegean
Mykonos|GR|37.466|25.326|45|4|2|5|1|aegean
Paros|GR|37.086|25.150|18|5|1|5|1|aegean
Naxos|GR|37.107|25.374|18|5|1|5|1|aegean
Milos (Adamas)|GR|36.725|24.446|8|5|1|5|1|aegean
Santorini (Vlychada)|GR|36.336|25.435|40|5|1|5|0|aegean
Skiathos|GR|39.161|23.493|22|4|1|4|1|aegean
Thessaloniki|GR|40.585|22.945|45|5|5|4|0|aegean
Chania|GR|35.519|24.018|25|5|2|5|0|aegean
Heraklion|GR|35.344|25.136|25|5|4|4|0|aegean
Kos|GR|36.891|27.302|68|4|2|4|1|dodecanese
Leros|GR|37.130|26.849|45|3|1|3|1|dodecanese
Samos (Pythagoreio)|GR|37.689|26.945|25|4|1|3|1|dodecanese
Symi|GR|36.618|27.838|20|5|1|5|1|dodecanese
Rhodes|GR|36.450|28.228|75|5|3|5|0|dodecanese
Kuşadası|TR|37.869|27.260|70|5|2|4|0|turkey
Bodrum|TR|37.033|27.424|85|5|2|5|1|turkey
Datça|TR|36.723|27.689|30|4|1|3|1|turkey
Marmaris|TR|36.850|28.275|60|4|2|5|1|turkey
Göcek|TR|36.754|28.940|80|4|1|5|1|turkey
Fethiye|TR|36.622|29.103|60|5|2|5|1|turkey
Kaş|TR|36.205|29.632|55|5|1|5|1|turkey
Antalya|TR|36.834|30.606|60|5|4|4|0|turkey
Çeşme|TR|38.322|26.303|80|4|1|4|1|turkey`.trim();

const U = {
 yw:'https://yachtway.com/news/marina-slip-rates-2026-2027/', bt:'https://boattomorrow.com/articles/best-marinas-greece-alimos-to-lefkada',
 sh:'https://www.sea-help.eu/en/news-general/croatia-marina-prices-2026-part-2/', ms:'https://blog.my-sea.com/en/region-news/croatia-2026-berth-costs-passage-planning/',
 at:'https://atraques.es/en/guides/marina-berth-prices-spain/', al:'https://alcaidesamarina.com/en/berthing/berthing-rates-spain/',
 ca:'https://yellowcabtttours.pt/blog/cascais-marina-guide/', gk:'https://greekcitytimes.com/2026/05/20/alimos-marina-greece-marine-tourism/'};
// conf: 'published' = a marina tariff (possibly relayed by an article); 'reported' = a price guide or range.
const PRICES = {
 'La Línea (Gibraltar)':{low:15,mid:27,high:27,conf:'published',src:U.al,date:'2026/27',note:'Alcaidesa tariff + 21% VAT, harbour dues extra. High rate runs May–Nov.'},
 'Cascais':{low:39,mid:61,high:61,conf:'published',src:U.ca,date:'2026',note:'Tariff + 23% VAT as relayed by a travel guide; high rate runs Apr–Sep.'},
 'Lagos':{low:47,mid:74,high:74,conf:'published',src:U.yw,date:'2026/27',note:'Scaled down from a 45 ft quote, + 23% VAT. No mid-season rate found, so the high rate is used.'},
 'Pula':{low:69,mid:69,high:69,conf:'published',src:U.yw,date:'2026/27',note:'Marina Polesana, single rate, VAT included. ACI Pula differs.'},
 'Trogir':{low:77,mid:111,high:111,conf:'published',src:U.yw,date:'2026/27',note:'Marina Trogir, VAT included. High rate runs Jun–Sep; €77 applies in spring and October.'},
 'Dubrovnik':{low:127,mid:162,high:170,conf:'reported',src:U.sh,date:'2026',note:'Sources conflict: €187 for 13 m here, €88 for 10 m elsewhere.'},
 'Split':{conf:'reported',src:U.sh,date:'2026'}, 'Rovinj':{conf:'reported',src:U.ms,date:'2026',note:'Highest ACI rate. Cheaper moorings may exist.'},
 'Zadar':{conf:'reported',src:U.sh,date:'2026',note:'Regional average.'}, 'Šibenik':{conf:'reported',src:U.sh,date:'2026',note:'Regional average.'},
 'Athens (Alimos)':{low:52,mid:52,high:52,conf:'published',src:U.gk,date:'2026',note:'€42 official + 24% VAT. One guide reports €80–120.'},
 'Lavrion':{conf:'reported',src:U.bt,date:'2026'},'Corfu (Gouvia)':{conf:'reported',src:U.bt,date:'2026',note:'Guides range €60–100.'},
 'Lefkada':{conf:'reported',src:U.bt,date:'2026',note:'Town marina range €40–65.'},'Preveza':{conf:'reported',src:U.bt,date:'2026'},'Kos':{conf:'reported',src:U.bt,date:'2026'},
 'Rhodes':{conf:'reported',src:U.bt,date:'2026'},'Poros':{conf:'reported',src:U.bt,date:'2026',note:'Town quay.'},'Milos (Adamas)':{conf:'reported',src:U.bt,date:'2026',note:'Town quay.'},
 'Fiskardo (Kefalonia)':{conf:'reported',src:U.bt,date:'2026',note:'Town quay.'},'Sami (Kefalonia)':{conf:'reported',src:U.bt,date:'2026',note:'Town quay.'}};
for (const n of ['Vigo','Baiona','Estepona','Benalmádena','Alicante','Dénia','Valencia','Tarragona','Palamós','Roses','Ibiza','Formentera','Palma','Pollença','Maó'])
  PRICES[n] = {conf:'reported',src:U.at,date:'2026',note:'Regional peak range, scaled to 12 m.'};

for (const n of ['Sassnitz','Stralsund','Heiligenhafen','Kiel','Flensburg','Travemünde (Lübeck)','Warnemünde']) PRICES[n] = {conf:'reported',src:'https://www.yacht.de/en/travel-and-charter/germany/baltic-sea-harbours-2026-search-for-berths-in-sh-requires-patience/',date:'2026',note:'Regional average of about €23–25, adjusted for popularity.'};
PRICES['Marstal (Ærø)'] = {conf:'reported',src:'https://www.toernfinder.de/en/sailing-magazine/danish-islands-holiday/',date:'2026',note:'225 DKK for 9–12 m.'};

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[łŁ]/g,'l').replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const COUNTRY = {FI:'Finland',EE:'Estonia',LV:'Latvia',LT:'Lithuania',PL:'Poland',DE:'Germany',DK:'Denmark',SE:'Sweden',NL:'Netherlands',BE:'Belgium',GB:'United Kingdom',GG:'Guernsey',MA:'Morocco',ES:'Spain',PT:'Portugal',FR:'France',IT:'Italy',MT:'Malta',SI:'Slovenia',HR:'Croatia',ME:'Montenegro',AL:'Albania',GR:'Greece',TR:'Turkey'};
export const SCHENGEN = new Set(['FI','EE','LV','LT','PL','DE','DK','SE','NL','BE','ES','PT','FR','IT','MT','SI','HR','GR']);
const HARBOURS = ROWS.split('\n').map(r => {
  const [name,cc,lat,lon,high,things,size,pop,anchor,region] = r.split('|');
  const h = +high, p = PRICES[name] || {};
  return { id:slug(name), name, cc, lat:+lat, lon:+lon, things:+things, size:+size, pop:+pop, anchor:anchor==='1', region,
    price:{ low:p.low ?? Math.round(h*.45), mid:p.mid ?? Math.round(h*.7), high:p.high ?? h, conf:p.conf||'estimate', src:p.src||null, date:p.date||null, note:p.note||'', splitEstimated:p.low==null } };
});
// Anchorages sit alongside ports. `backup` is the nearest port's price, for nights the weather forces you into a marina.
const gap=(a,b)=>Math.hypot(a.lat-b.lat,(a.lon-b.lon)*Math.cos(a.lat*Math.PI/180));
const ANCHORAGES = ANCHORAGE_ROWS.split('\n').map(r => {
  const [name,cc,lat,lon,open,depth,seabed,things,pop,shop,region,note] = r.split('|'), p={lat:+lat,lon:+lon};
  const near=[...HARBOURS].sort((a,b)=>gap(p,a)-gap(p,b))[0];
  return { id:'a-'+slug(name), kind:'anchorage', name, cc, ...p, things:+things, size:1, pop:+pop, anchor:true, shop:shop==='1', region,
    open:open?open.split(','):[], depth, seabed, note:note||'', backup:near.price, near:near.name, price:{low:0,mid:0,high:0,conf:'estimate',src:null,date:null,note:''} };
});
export const PORTS = [...HARBOURS, ...ANCHORAGES];
