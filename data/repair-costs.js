// Cost ranges in EUR for an 11 m monohull (scaled by length^1.5 in js/repairs.js), plus weeks in the yard.
// Anchored where possible to the sources below; the rest are planning estimates. Get yard quotes before buying.
export const SOURCES = [
 ['Practical Boat Owner: rig replacement','https://www.pbo.co.uk/?p=82842'],['ImproveSailing: maintenance costs','https://improvesailing.com/guides/average-sailboat-maintenance-costs'],
 ['YBW forum: refit costs','https://forums.ybw.com/threads/the-approx-costs-of-refitting-boats-by-size.579897']];
// part: words naming the item. self: words that are a fault on their own.
export const REPAIRS = [
 {key:'osmosis',name:'Osmosis treatment',c:[3000,7000,14000],weeks:6,self:/osmosis|osmotic|blister(s|ing)?/i},
 {key:'rigging',name:'Replace standing rigging',c:[2500,4000,6000],weeks:1,part:/standing rigging|\brigging|\bshrouds?\b|\bforestay\b/i,age:12,ageText:'Rigging is usually replaced every 10–15 years; insurers often ask.'},
 {key:'engine',name:'Replace engine',c:[8000,12000,16000],weeks:3,self:/engine (does(n.t| not)|won.t|will not) (start|run|work)|seized engine|engine (is )?seized|no engine|engine (is )?(dead|missing|removed)|(needs?|requires?) (a )?(new|replacement) engine|engine needs replac/i},
 {key:'service',name:'Engine overhaul or repair',c:[500,1500,4000],weeks:1,part:/\bengine|\bmotor\b|\bdiesel\b|gearbox/i,not:'engine',age:25,ageText:'An engine this old may need significant work.'},
 {key:'sails',name:'New main and headsail',c:[2500,4500,7000],weeks:0,part:/\bsails?\b|\bgenoa\b|mainsail|\bjib\b/i,age:12,ageText:'Sails commonly last 8–12 years.'},
 {key:'teak',name:'Teak deck repair or removal',c:[4000,12000,25000],weeks:5,part:/\bteak\b/i},
 {key:'deck',name:'Deck leaks or wet core',c:[1500,4500,10000],weeks:3,part:/\bdeck\b|window|hatch(es)?|portlight/i,self:/(soft|spongy|wet|delaminat\w+) (deck|core|spots?)|deck (is )?(soft|delaminat\w+)|delaminat\w+|\bleak(s|y|ing)?\b|water ingress/i},
 {key:'keel',name:'Keel or grounding repair',c:[1500,5000,12000],weeks:3,part:/\bkeel( bolts?)?\b/i,self:/grounding damage|ran aground/i},
 {key:'rudder',name:'Rudder or steering repair',c:[400,1500,4000],weeks:1,part:/\brudder|\bsteering/i},
 {key:'saildrive',name:'Saildrive seal or stern gear',c:[800,1600,3000],weeks:1,part:/saildrive|sail drive|propeller|stern ?(gear|gland)|\bshaft\b/i},
 {key:'seacocks',name:'Replace seacocks',c:[400,1000,2000],weeks:1,part:/seacocks?|through.hulls?|skin fittings?/i},
 {key:'electrics',name:'Batteries and wiring',c:[600,1800,4000],weeks:1,part:/batter(y|ies)|\bwiring|\belectric(s|al)?\b/i},
 {key:'electronics',name:'Navigation electronics',c:[1200,2500,5000],weeks:1,part:/electronics|chart ?plotter|autopilot|\bradar\b|\binstruments?\b|\bvhf\b/i},
 {key:'running',name:'Running rigging',c:[400,900,1800],weeks:0,part:/running rigging|\bhalyards?\b|\bsheets\b/i},
 {key:'canvas',name:'Sprayhood, bimini, upholstery',c:[900,2500,5000],weeks:0,part:/sprayhood|bimini|upholstery|cushions?|headlining/i},
 {key:'plumbing',name:'Heads, tanks or plumbing',c:[300,900,2500],weeks:1,part:/\bheads?\b|toilet|(water|fuel|holding) tank|plumbing|bilge pump/i},
 {key:'windlass',name:'Windlass',c:[700,1500,2500],weeks:0,part:/windlass|anchor winch/i},
 {key:'hull',name:'Hull or gelcoat repair',c:[800,3000,8000],weeks:2,part:/\bhull\b|gel ?coat/i},
 {key:'project',name:'General project work',c:[3000,8000,20000],weeks:4,self:/project boat|\bproject\b|needs? (some |a lot of |full |complete )?(work|tlc|refit|restoration|renovation)|fixer|for restoration|\bneglected\b|lavori da fare|da restaurare|à rénover/i}];
