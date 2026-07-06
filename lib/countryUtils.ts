// Normalize country names from user input to canonical topojson names
const ALIASES: Record<string, string> = {
  'usa': 'United States of America',
  'us': 'United States of America',
  'u.s.': 'United States of America',
  'u.s.a.': 'United States of America',
  'united states': 'United States of America',
  'america': 'United States of America',
  'uk': 'United Kingdom',
  'u.k.': 'United Kingdom',
  'england': 'United Kingdom',
  'scotland': 'United Kingdom',
  'wales': 'United Kingdom',
  'britain': 'United Kingdom',
  'great britain': 'United Kingdom',
  'korea': 'South Korea',
  'republic of korea': 'South Korea',
  'dprk': 'North Korea',
  'russia': 'Russia',
  'bosnia': 'Bosnia and Herz.',
  'bosnia and herzegovina': 'Bosnia and Herz.',
  'czech republic': 'Czechia',
  'republic of ireland': 'Ireland',
  'uae': 'United Arab Emirates',
  'trinidad': 'Trinidad and Tobago',
  'tobago': 'Trinidad and Tobago',
  'swaziland': 'eSwatini',
  'east timor': 'Timor-Leste',
  'timor': 'Timor-Leste',
  'dr congo': 'Dem. Rep. Congo',
  'drc': 'Dem. Rep. Congo',
  'democratic republic of congo': 'Dem. Rep. Congo',
  'democratic republic of the congo': 'Dem. Rep. Congo',
  'republic of congo': 'Congo',
  'congo-brazzaville': 'Congo',
  'ivory coast': "Côte d'Ivoire",
  "cote d'ivoire": "Côte d'Ivoire",
  'central african republic': 'Central African Rep.',
  'dominican republic': 'Dominican Rep.',
  'south sudan': 'S. Sudan',
  'falkland islands': 'Falkland Is.',
  'falklands': 'Falkland Is.',
  'equatorial guinea': 'Eq. Guinea',
  'solomon islands': 'Solomon Is.',
  'western sahara': 'W. Sahara',
  'north macedonia': 'Macedonia',
  'burma': 'Myanmar',
  'holland': 'Netherlands',
  'persia': 'Iran',
  'siam': 'Thailand',
  'ceylon': 'Sri Lanka',
  'rhodesia': 'Zimbabwe',
}

// All canonical country names from the 110m topojson
const CANONICAL_NAMES = new Set([
  'Afghanistan','Albania','Algeria','Angola','Antarctica','Argentina','Armenia',
  'Australia','Austria','Azerbaijan','Bahamas','Bangladesh','Belarus','Belgium',
  'Belize','Benin','Bhutan','Bolivia','Bosnia and Herz.','Botswana','Brazil',
  'Brunei','Bulgaria','Burkina Faso','Burundi','Cambodia','Cameroon','Canada',
  'Central African Rep.','Chad','Chile','China','Colombia','Congo','Costa Rica',
  'Croatia','Cuba','Cyprus','Czechia',"Côte d'Ivoire",'Dem. Rep. Congo','Denmark',
  'Djibouti','Dominican Rep.','Ecuador','Egypt','El Salvador','Eq. Guinea','Eritrea',
  'Estonia','Ethiopia','Falkland Is.','Fiji','Finland','Fr. S. Antarctic Lands',
  'France','Gabon','Gambia','Georgia','Germany','Ghana','Greece','Greenland',
  'Guatemala','Guinea','Guinea-Bissau','Guyana','Haiti','Honduras','Hungary',
  'Iceland','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Jamaica',
  'Japan','Jordan','Kazakhstan','Kenya','Kosovo','Kuwait','Kyrgyzstan','Laos',
  'Latvia','Lebanon','Lesotho','Liberia','Libya','Lithuania','Luxembourg','Macedonia',
  'Madagascar','Malawi','Malaysia','Mali','Mauritania','Mexico','Moldova','Mongolia',
  'Montenegro','Morocco','Mozambique','Myanmar','N. Cyprus','Namibia','Nepal',
  'Netherlands','New Caledonia','New Zealand','Nicaragua','Niger','Nigeria',
  'North Korea','Norway','Oman','Pakistan','Palestine','Panama','Papua New Guinea',
  'Paraguay','Peru','Philippines','Poland','Portugal','Puerto Rico','Qatar','Romania',
  'Russia','Rwanda','S. Sudan','Saudi Arabia','Senegal','Serbia','Sierra Leone',
  'Slovakia','Slovenia','Solomon Is.','Somalia','Somaliland','South Africa',
  'South Korea','Spain','Sri Lanka','Sudan','Suriname','Sweden','Switzerland',
  'Syria','Taiwan','Tajikistan','Tanzania','Thailand','Timor-Leste','Togo',
  'Trinidad and Tobago','Tunisia','Turkey','Turkmenistan','Uganda','Ukraine',
  'United Arab Emirates','United Kingdom','United States of America','Uruguay',
  'Uzbekistan','Vanuatu','Venezuela','Vietnam','W. Sahara','Yemen','Zambia',
  'Zimbabwe','eSwatini',
])

export function normalizeCountry(input: string): string | null {
  const trimmed = input.trim()
  // Exact match first
  if (CANONICAL_NAMES.has(trimmed)) return trimmed
  // Alias lookup (case-insensitive)
  const lower = trimmed.toLowerCase()
  if (ALIASES[lower]) return ALIASES[lower]
  // Case-insensitive canonical match
  for (const name of CANONICAL_NAMES) {
    if (name.toLowerCase() === lower) return name
  }
  return null
}

export function getVisitedCountries(checkIns: { country: string }[]): Set<string> {
  const visited = new Set<string>()
  for (const c of checkIns) {
    const canonical = normalizeCountry(c.country)
    if (canonical) visited.add(canonical)
  }
  return visited
}
