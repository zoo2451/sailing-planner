// name|country|lat|lon|open to (wind directions that make it unsafe)|depth m|seabed|things 1-5|popularity 1-5|shops ashore 0/1|region|note
// Compiled from general cruising knowledge. Positions are approximate. Check a chart, the forecast and local rules before using any of them.
export const ANCHORAGE_ROWS = `
Hanö|SE|56.012|14.835|W,SW,NW|4-8|sand|4|3|1|baltic|Small island; the harbour is usually the better choice.
Karlskrona islands (Tjurkö)|SE|56.130|15.640|S,SW|3-6|mud|3|3|0|baltic|Rocks nearby, so use detailed charts.
Nyord|DK|55.030|12.200|N,NE|3-5|sand|3|3|0|baltic|Shallow approaches.
Dyvig|DK|55.043|9.700||3-6|mud|4|4|1|baltic|Nearly landlocked.
Lyø (Revkrog)|DK|55.053|10.150|W,SW|3-6|sand|3|4|0|baltic|
Avernakø|DK|55.036|10.285|E,SE|3-6|sand|3|4|0|baltic|
Osborne Bay|GB|50.768|-1.258|N,NE,E|3-5|mud|3|5|0|channel|Busy at weekends; wash from ships.
Newtown Creek|GB|50.723|-1.415||2-4|mud|4|5|0|channel|Nature reserve; small and shallow.
Portland Harbour|GB|50.585|-2.450|E,NE|4-8|mud|3|3|1|channel|
Studland Bay|GB|50.645|-1.935|E,NE,SE|3-5|sand|4|5|1|channel|Part is a seagrass no-anchor zone.
Salcombe|GB|50.232|-3.768|S|4-8|sand|5|5|1|channel|Harbour dues apply; bar is dangerous in southerlies.
Cawsand Bay|GB|50.332|-4.195|E,SE,NE|4-6|sand|4|4|1|channel|
Helford River|GB|50.097|-5.125|E|3-6|mud|5|5|1|channel|Avoid the marked eelgrass area.
Morgat|FR|48.222|-4.500|S,SE,E|3-6|sand|4|4|1|biscay|
Houat (Treac'h er Goured)|FR|47.380|-2.945|E,NE,SE|3-6|sand|5|5|0|biscay|
Île d'Yeu (Anse des Vieilles)|FR|46.692|-2.308|S,SE,SW|3-6|sand|4|3|0|biscay|
La Concha (San Sebastián)|ES|43.318|-1.993|N,NW|4-8|sand|5|5|1|biscay|Swell makes it rolly.
Santander (El Puntal)|ES|43.457|-3.772|SW,W|4-6|sand|4|4|0|biscay|Strong tidal stream.
Corcubión|ES|42.935|-9.190|S|5-9|mud|3|3|1|iberia|
Ensenada de San Simón|ES|42.300|-8.640|SW|3-6|mud|3|3|1|iberia|Keep clear of mussel rafts.
Cascais Bay|PT|38.694|-9.415|S,SE,SW|4-7|sand|4|4|1|iberia|
Alvor|PT|37.127|-8.597||2-4|sand|4|4|1|iberia|Shallow, shifting entrance; enter on a rising tide in calm seas.
Ferragudo (Portimão)|PT|37.120|-8.520|S|3-5|sand|4|4|1|iberia|
Ilha da Culatra|PT|36.998|-7.840|E|4-7|sand|4|4|1|iberia|Strong tide.
Getares (Algeciras)|ES|36.102|-5.442|E,NE|4-8|sand|3|2|1|gibraltar|
San José (Cabo de Gata)|ES|36.765|-2.107|E,SE,S|4-8|sand|4|3|0|alboran|Nature park rules apply.
Espalmador|ES|38.782|1.427|W,NW,SW|3-6|sand|5|5|0|balearic|Seagrass ban; buoys may need booking.
Cala Portals Vells|ES|39.473|2.522|E,SE|4-8|sand|4|5|1|balearic|Seagrass ban outside sand patches.
Cala Taulera (Maó)|ES|39.880|4.307||3-6|mud|4|4|0|balearic|Stays may be limited.
Carloforte roads|IT|39.145|8.320|E,SE|3-6|sand|3|3|1|sardinia|
Porto Giunco (Villasimius)|IT|39.110|9.520|E,SE|4-7|sand|5|4|1|sardinia|Marine reserve zones apply.
Favignana (Cala Azzurra)|IT|37.912|12.362|S,SE,SW|4-8|sand|5|5|0|sicily|Marine reserve; buoys or permit.
Mondello|IT|38.207|13.327|N,NE|4-8|sand|4|4|1|sicily|
Syracuse Great Harbour|IT|37.055|15.278|E|5-9|mud|5|5|1|sicily|Report to the port authority.
Vliho Bay (Lefkada)|GR|38.687|20.700||4-9|mud|4|5|1|ionian|Excellent shelter; sudden summer squalls do happen.
Sivota (Lefkada)|GR|38.622|20.683|SE|5-9|mud|4|5|1|ionian|
Abelike (Meganisi)|GR|38.668|20.790|N,NE|5-10|sand|4|5|0|ionian|Often stern-tied to shore.
One House Bay (Atokos)|GR|38.480|20.817|E,SE,S|4-9|sand|5|5|0|ionian|Day stop in settled weather.
Vathy (Ithaca)|GR|38.370|20.715|NW|4-8|mud|5|5|1|ionian|
Agia Efimia (Kefalonia)|GR|38.302|20.598|E,NE|4-8|sand|4|4|1|ionian|
Navarino Bay (Pylos)|GR|36.950|21.680|SW|4-9|sand|5|4|0|ionian|
Lakka (Paxos)|GR|39.240|20.133|N|4-7|sand|5|5|1|ionian|
Mourtos (Sivota mainland)|GR|39.410|20.232|N,NW|4-7|sand|4|4|1|ionian|
Petriti (Corfu)|GR|39.455|20.003|N,NE|3-6|mud|3|4|1|ionian|
Garitsa Bay (Corfu town)|GR|39.612|19.928|S,SE|5-9|mud|5|5|1|ionian|
Ksamil|AL|39.768|19.998|W,NW,SW|4-7|sand|4|4|1|ionian|Check in at Sarandë first.
Porto Palermo|AL|40.063|19.792|S,SW|6-12|mud|5|3|0|adriatic|Check in at a port of entry first.
Bigova|ME|42.355|18.705|S,SW|4-8|mud|4|3|1|adriatic|Needs a cruising permit.
Risan (Bay of Kotor)|ME|42.512|18.692||5-12|mud|5|4|1|adriatic|Needs a cruising permit.
Tivat Bay|ME|42.425|18.685|NW|4-9|mud|4|4|1|adriatic|Needs a cruising permit.
Porto Koufo|GR|39.963|23.918||6-12|sand|4|3|1|aegean|
Vathi (Sifnos)|GR|36.928|24.688|W|4-8|sand|5|4|1|aegean|
Russian Bay (Poros)|GR|37.508|23.425|S|4-8|mud|4|4|0|aegean|
Elafonisos (Simos)|GR|36.470|22.975|S,SE|4-8|sand|5|4|0|aegean|Good in the meltemi.
Datça (Kargı)|TR|36.700|27.700|S,SE|5-10|sand|4|3|1|turkey|Transit log needed.
Tersane (Göcek)|TR|36.675|28.915||5-12|mud|5|5|0|turkey|Transit log needed; waste rules apply.`.trim();
