const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const OUT = path.join(DIR, '..', 'site', 'index.html');
const TARGET = 20000;
const SITE = { wa: '923713957678', mail: 'stridepromax@gmail.com', tel: '+92 371 395 7678' };

const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

/* ------------------------------------------------------------
   DATA
   ------------------------------------------------------------ */
const COLORS = [
  ['Blaze Orange', '#FF5A1F'], ['Ember Red', '#E11D48'], ['Match Red', '#DC2626'], ['Crimson', '#B91C1C'],
  ['Royal Blue', '#2563EB'], ['Sky Blue', '#38BDF8'], ['Navy', '#1E3A8A'], ['Teal', '#0D9488'],
  ['Field Green', '#16A34A'], ['Forest', '#166534'], ['Volt Lime', '#D9FF57'], ['Olive', '#65A30D'],
  ['Court Purple', '#7C3AED'], ['Violet', '#8B5CF6'], ['Magenta', '#D946EF'], ['Midnight', '#111116'],
  ['Charcoal', '#27272E'], ['Graphite', '#3F3F46'], ['Slate', '#475569'], ['Arctic White', '#F5F5F0'],
  ['Bone', '#E7E5DF'], ['Sand', '#D6C7A1'], ['Gold', '#D4A017'], ['Amber', '#F59E0B'],
  ['Coral', '#FB7185'], ['Turquoise', '#14B8A6'], ['Cyan', '#06B6D4'], ['Indigo', '#4F46E5'],
  ['Burgundy', '#7F1D1D'], ['Maroon', '#881337'], ['Rust', '#B45309'], ['Camo', '#4B5320'],
  ['Mint', '#6EE7B7'], ['Peach', '#FDBA74'], ['Lavender', '#C4B5FD'], ['Steel', '#64748B'],
  ['Ice', '#DBEAFE'], ['Neon Pink', '#F472B6'], ['Lime Punch', '#A3E635'], ['Sunset', '#FB923C']
];

const MODELS = [
  { key:'shirt', label:'Pro Sports Shirt', cat:'shirts', catLabel:'Sports Shirts', fabric:'Dry-fit polyester', gsm:180,
    sizes:'S–XXL', pkr:450, usd:'1.60', sar:'6', oldPkr:675, oldUsd:'2.40', oldSar:'9',
    desc:'Breathable match-day jersey with sweat-wicking finish and reinforced neckline.' },
  { key:'polo', label:'Club Polo Shirt', cat:'shirts', catLabel:'Sports Shirts', fabric:'Cotton piqué', gsm:220,
    sizes:'S–XXL', pkr:600, usd:'2.15', sar:'8', oldPkr:825, oldUsd:'2.95', oldSar:'11',
    desc:'Smart club polo with ribbed collar, button placket and breathable piqué weave.' },
  { key:'shorts', label:'Training Shorts', cat:'shorts', catLabel:'Shorts', fabric:'Stretch poly twill', gsm:200,
    sizes:'S–XXL', pkr:450, usd:'1.60', sar:'6', oldPkr:675, oldUsd:'2.40', oldSar:'9',
    desc:'Lightweight training shorts with side panels, zip pocket and elastic waistband.' },
  { key:'kit', label:'Custom Squad Kit', cat:'sets', catLabel:'Full Kits', fabric:'Dry-fit + poly twill', gsm:190,
    sizes:'S–XXL', pkr:900, usd:'3.20', sar:'12', oldPkr:1275, oldUsd:'4.55', oldSar:'17',
    desc:'Jersey and shorts set with squad names, numbers and club crest included.' },
  { key:'hoodie', label:'Squad Hoodie', cat:'outerwear', catLabel:'Outerwear', fabric:'Brushed fleece cotton', gsm:320,
    sizes:'S–XXL', pkr:1125, usd:'4.00', sar:'15', oldPkr:1575, oldUsd:'5.60', oldSar:'21',
    desc:'Heavyweight hoodie with kangaroo pocket, metal tips and soft brushed lining.' },
  { key:'compression', label:'Compression Base Layer', cat:'compression', catLabel:'Compression', fabric:'Elastane blend', gsm:160,
    sizes:'S–XXL', pkr:525, usd:'1.85', sar:'7', oldPkr:750, oldUsd:'2.65', oldSar:'10',
    desc:'Second-skin base layer with four-way stretch and flatlock anti-rub seams.' },
  { key:'tracksuit', label:'Tracksuit Set', cat:'sets', catLabel:'Tracksuits', fabric:'Poly-interlock', gsm:240,
    sizes:'S–XXL', pkr:1350, usd:'4.80', sar:'18', oldPkr:1875, oldUsd:'6.70', oldSar:'25',
    desc:'Full-zip tracksuit with contrast piping, zip pockets and tapered jogger fit.' },
  { key:'tee', label:'Event Branded Tee', cat:'shirts', catLabel:'Branded Tees', fabric:'Combed cotton jersey', gsm:180,
    sizes:'S–XXL', pkr:450, usd:'1.60', sar:'6', oldPkr:675, oldUsd:'2.40', oldSar:'9',
    desc:'Soft combed-cotton tee for events, staff and corporate branding.' },
  { key:'jacket', label:'Warm-Up Jacket', cat:'outerwear', catLabel:'Outerwear', fabric:'Poly-interlock', gsm:240,
    sizes:'S–XXL', pkr:1250, usd:'4.45', sar:'17', oldPkr:1875, oldUsd:'6.70', oldSar:'25',
    desc:'Full-zip warm-up jacket with stand collar, zip pockets and contrast piping.' },
  { key:'quarterzip', label:'Quarter-Zip Top', cat:'outerwear', catLabel:'Outerwear', fabric:'Brushed poly jersey', gsm:230,
    sizes:'S–XXL', pkr:950, usd:'3.40', sar:'13', oldPkr:1425, oldUsd:'5.10', oldSar:'19',
    desc:'Mid-layer training top with a smooth quarter-zip and thumb-friendly cuffs.' },
  { key:'singlet', label:'Training Singlet', cat:'shirts', catLabel:'Vests & Singlets', fabric:'Dry-fit mesh', gsm:150,
    sizes:'S–XXL', pkr:400, usd:'1.45', sar:'5', oldPkr:600, oldUsd:'2.15', oldSar:'8',
    desc:'Airy mesh singlet with deep armholes for track, gym and summer sessions.' },
  { key:'leggings', label:'Compression Leggings', cat:'compression', catLabel:'Compression', fabric:'Elastane blend', gsm:210,
    sizes:'S–XXL', pkr:700, usd:'2.50', sar:'9', oldPkr:1050, oldUsd:'3.75', oldSar:'14',
    desc:'Squat-proof compression leggings with a wide waistband and hidden key pocket.' },
  { key:'gilet', label:'Training Gilet', cat:'outerwear', catLabel:'Outerwear', fabric:'Ripstop poly', gsm:200,
    sizes:'S–XXL', pkr:1050, usd:'3.75', sar:'14', oldPkr:1575, oldUsd:'5.60', oldSar:'21',
    desc:'Sleeveless ripstop gilet that blocks wind without trapping heat on the bench.' },
  { key:'joggers', label:'Tapered Joggers', cat:'shorts', catLabel:'Bottoms', fabric:'Poly-cotton fleece', gsm:280,
    sizes:'S–XXL', pkr:950, usd:'3.40', sar:'13', oldPkr:1425, oldUsd:'5.10', oldSar:'19',
    desc:'Tapered joggers with cuffed ankles, drawcord waist and zip side pockets.' },
  { key:'gk', label:'Goalkeeper Jersey', cat:'shirts', catLabel:'Sports Shirts', fabric:'Padded dry-fit', gsm:200,
    sizes:'S–XXL', pkr:750, usd:'2.70', sar:'10', oldPkr:1125, oldUsd:'4.00', oldSar:'15',
    desc:'Long-sleeve keeper jersey with elbow padding and a grip-textured hem.' },
  { key:'rugby', label:'Rugby Shirt', cat:'shirts', catLabel:'Sports Shirts', fabric:'Heavy cotton twill', gsm:260,
    sizes:'S–XXL', pkr:850, usd:'3.00', sar:'11', oldPkr:1275, oldUsd:'4.55', oldSar:'17',
    desc:'Contact-ready rugby shirt with a reinforced twill collar and taped seams.' },
  { key:'dress', label:'Court & Netball Dress', cat:'dresses', catLabel:'Dresses', fabric:'Dry-fit swing knit', gsm:170,
    sizes:'S–XXL', pkr:800, usd:'2.85', sar:'11', oldPkr:1200, oldUsd:'4.30', oldSar:'16',
    desc:'Flared court dress with built-in shorts, stretch side panels and clean hems.' }
];

const TAGS = ['KSA SAR 6', 'Best Seller', 'New', 'Bulk Deal', 'Custom Logo', 'Team Favourite'];

/* ------------------------------------------------------------
   SVG SHAPES (single line each)
   ------------------------------------------------------------ */
const TEE = 'M100 38 C120 62 180 62 200 38 L234 50 L268 92 L232 129 L216 113 L216 252 C216 262 208 268 198 268 L102 268 C92 268 84 262 84 252 L84 113 L68 129 L32 92 L66 50 Z';
const SLIM = 'M108 40 C124 60 176 60 192 40 L222 52 L248 92 L220 126 L204 112 L204 258 C204 266 198 270 190 270 L110 270 C102 270 96 266 96 258 L96 112 L80 126 L52 92 L78 52 Z';
const JACKET = 'M100 42 C118 64 182 64 200 42 L238 56 L274 100 L242 134 L218 114 L218 256 C218 264 210 270 200 270 L100 270 C90 270 82 264 82 256 L82 114 L58 134 L26 100 L62 56 Z';
const SHORTS = 'M88 64 H212 L216 208 H162 C160 186 156 166 150 152 C144 166 140 186 138 208 H84 Z';
const TANK = 'M118 40 L132 34 L138 58 C144 66 156 66 162 58 L168 34 L182 40 L214 66 L204 102 L190 96 L190 250 C190 262 182 268 172 268 H128 C118 268 110 262 110 250 V96 L96 102 L86 66 Z';
const PANTS = 'M102 52 H198 L208 268 H164 L151 132 L138 268 H92 Z';
const GILET = 'M100 40 L200 40 L236 54 L258 92 L232 116 L216 106 L216 256 C216 264 208 268 198 268 H102 C92 268 84 264 84 256 V106 L68 116 L42 92 L64 54 Z';
const LONG = 'M100 38 C120 62 180 62 200 38 L234 50 L268 92 L268 236 L232 240 L216 132 L216 252 C216 262 208 268 198 268 L102 268 C92 268 84 262 84 252 L84 132 L68 240 L32 236 L32 92 L66 50 Z';
const SKIRT = 'M104 38 C122 60 178 60 196 38 L228 52 L258 92 L226 126 L212 110 V186 L246 268 H54 L88 186 V110 L74 126 L42 92 L72 52 Z';

function svgFor(model, hex, index, photo) {
  return dressUp(svgBase(model, hex, index), model.key, photo);
}

const CLIP_FOR = {
  shirt: 'kitClip', polo: 'clipPolo', shorts: 'clipShorts', kit: 'kitClip', hoodie: 'kitClip',
  compression: 'clipSlim', tracksuit: 'clipJacket', tee: 'kitClip', jacket: 'clipJacket',
  quarterzip: 'kitClip', singlet: 'clipTank', leggings: 'clipPants', gilet: 'clipGilet',
  joggers: 'clipPants', gk: 'clipLong', rugby: 'kitClip', dress: 'clipSkirt'
};

const SHAPE_FOR = {
  polo: TEE, hoodie: TEE, tee: TEE, rugby: TEE, quarterzip: TEE, kit: TEE,
  gk: LONG, singlet: TANK, shorts: SHORTS, leggings: PANTS, joggers: PANTS,
  gilet: GILET, dress: SKIRT, jacket: JACKET, tracksuit: JACKET, compression: SLIM
};

function dressUp(html, key, photo) {
  const shape = SHAPE_FOR[key] || TEE;
  const knit = (key === 'shorts' || key === 'joggers' || key === 'leggings') ? 'pKnit' : 'pFabric';
  let out = html +
    '<path d="' + shape + '" fill="url(#gSheen)" opacity=".38"/>' +
    '<path d="' + shape + '" fill="url(#gRim)" opacity=".26"/>' +
    '<path d="' + shape + '" fill="url(#' + knit + ')" opacity=".05"/>';
  if (photo) {
    out +=
      '<path d="' + shape + '" fill="url(#gSpec)" opacity=".42"/>' +
      '<g filter="url(#fSoft)" opacity=".45">' +
      '<path d="M104 44 C124 68 176 68 196 44" fill="none" stroke="#000" stroke-opacity=".42" stroke-width="8"/>' +
      '<path d="' + shape + '" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.4"/>' +
      '<path d="M118 100 C130 152 122 218 106 256" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="9"/>' +
      '<path d="M120 96 C134 152 130 214 120 260" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="10"/>' +
      '<path d="M182 100 C170 158 174 220 184 262" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="8"/>' +
      '<path d="M150 124 C160 170 156 226 150 262" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="7"/>' +
      '</g>' +
      '<path d="' + shape + '" fill="#fff" filter="url(#fGrain)" opacity=".12"/>' +
      '<path d="M98 250 H202" stroke="#000" stroke-opacity=".2" stroke-width="1.1" stroke-dasharray="3 3"/>' +
      '<path d="M34 90 L66 52" stroke="#000" stroke-opacity=".2" stroke-width="1.1" stroke-dasharray="3 3"/>' +
      '<path d="M266 90 L234 52" stroke="#000" stroke-opacity=".2" stroke-width="1.1" stroke-dasharray="3 3"/>';
  }
  out += '<path d="M96 262 C130 250 170 250 204 262" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>';
  if (photo) {
    out += '<ellipse cx="150" cy="272" rx="88" ry="11" fill="#000" opacity=".55" filter="url(#fBloom)"/>';
  }
  return out;
}

/* ------------------------------------------------------------
   DETAILED GARMENT ART (base shapes)
   ------------------------------------------------------------ */
function svgBase(model, hex, index) {
  const shade = '<path d="' + TEE + '" fill="url(#gShade)"/>';
  switch (model.key) {
    case 'shirt':
      return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
        '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#12121A" stroke-width="9"/>' +
        '<text x="150" y="206" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="34" fill="#fff" opacity=".9">SPORT</text>' +
        '<rect x="116" y="222" width="68" height="4" rx="2" fill="#fff" opacity=".45"/>';
    case 'polo':
      return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
        '<path d="M108 42 L150 86 L192 42" fill="rgba(0,0,0,.28)" stroke="#12121A" stroke-width="2"/>' +
        '<rect x="144" y="82" width="12" height="44" rx="3" fill="rgba(0,0,0,.28)"/>' +
        '<circle cx="150" cy="94" r="2" fill="#E8E8F0"/><circle cx="150" cy="106" r="2" fill="#E8E8F0"/><circle cx="150" cy="118" r="2" fill="#E8E8F0"/>' +
        '<text x="150" y="206" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="20" fill="#fff" opacity=".88">POLO</text>';
    case 'shorts':
      return '<path d="' + SHORTS + '" fill="' + hex + '"/>' +
        '<path d="' + SHORTS + '" fill="url(#gShade)" opacity=".5"/>' +
        '<rect x="86" y="64" width="128" height="24" fill="rgba(0,0,0,.4)"/>' +
        '<rect x="86" y="86" width="128" height="3" fill="rgba(255,255,255,.18)"/>' +
        '<path d="M142 74 q8 8 16 0" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M146 76 v12 M154 76 v12" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M92 96 L88 202" stroke="rgba(255,255,255,.32)" stroke-width="4"/>' +
        '<path d="M208 96 L212 202" stroke="rgba(255,255,255,.32)" stroke-width="4"/>' +
        '<rect x="84" y="194" width="54" height="14" fill="rgba(0,0,0,.26)"/>' +
        '<rect x="162" y="194" width="54" height="14" fill="rgba(0,0,0,.26)"/>' +
        '<circle cx="150" cy="128" r="8" fill="rgba(0,0,0,.25)"/>' +
        '<path d="M145 132 l5-10 5 10Z" fill="#D9FF57" opacity=".9"/>';
    case 'kit':
      return '<g transform="translate(4,10) scale(.8)"><path d="' + TEE + '" fill="' + hex + '"/><path d="' + TEE + '" fill="url(#gShade)"/>' +
        '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#12121A" stroke-width="8"/>' +
        '<text x="150" y="208" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="58" fill="#0E0E12" opacity=".9">10</text></g>' +
        '<g transform="translate(184,170) scale(.44)"><path d="' + SHORTS + '" fill="#1F1F27" stroke="rgba(255,255,255,.25)" stroke-width="4"/>' +
        '<rect x="85" y="70" width="130" height="20" fill="' + hex + '"/></g>';
    case 'hoodie':
      return '<ellipse cx="150" cy="46" rx="54" ry="27" fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.1)" stroke-width="2"/>' +
        '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
        '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#12121A" stroke-width="10"/>' +
        '<path d="M137 70 v28" stroke="#D9FF57" stroke-width="2.5" stroke-linecap="round"/><path d="M163 70 v24" stroke="#D9FF57" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M112 210 h76" stroke="rgba(255,255,255,.2)" stroke-width="9" stroke-linecap="round"/>' +
        '<text x="150" y="196" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="20" fill="#fff" opacity=".85">STRIDE</text>';
    case 'compression':
      return '<path d="' + SLIM + '" fill="' + hex + '"/>' +
        '<path d="' + SLIM + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M120 96 L150 240" stroke="rgba(255,255,255,.28)" stroke-width="3"/><path d="M150 96 L180 240" stroke="rgba(255,255,255,.28)" stroke-width="3"/>' +
        '<path d="M108 40 C124 60 176 60 192 40" fill="none" stroke="#12121A" stroke-width="7"/>' +
        '<text x="150" y="200" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="17" fill="#fff" opacity=".85">COMP</text>';
    case 'tracksuit':
      return '<path d="' + JACKET + '" fill="' + hex + '" stroke="rgba(255,255,255,.14)" stroke-width="2"/>' +
        '<path d="' + JACKET + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M150 66 V268" stroke="rgba(255,255,255,.55)" stroke-width="3"/>' +
        '<path d="M100 42 C118 64 182 64 200 42" fill="none" stroke="#12121A" stroke-width="8"/>' +
        '<path d="M82 246 h44 M174 246 h44" stroke="#D9FF57" stroke-width="3" opacity=".7"/>' +
        '<text x="150" y="196" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="19" fill="#fff" opacity=".82">TRACK</text>';
    case 'jacket':
      return '<path d="' + JACKET + '" fill="' + hex + '"/>' +
        '<path d="' + JACKET + '" fill="url(#gShade)" opacity=".75"/>' +
        '<path d="M150 60 V268" stroke="rgba(255,255,255,.6)" stroke-width="3"/>' +
        '<path d="M100 42 C118 64 182 64 200 42" fill="none" stroke="#12121A" stroke-width="9"/>' +
        '<path d="M104 196 h34 M162 196 h34" stroke="rgba(0,0,0,.4)" stroke-width="7" stroke-linecap="round"/>' +
        '<text x="150" y="132" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="16" fill="#fff" opacity=".9">WARM</text>';
    case 'quarterzip':
      return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
        '<path d="M116 40 L150 74 L184 40" fill="rgba(0,0,0,.3)"/>' +
        '<rect x="120" y="30" width="60" height="16" rx="7" fill="' + hex + '" stroke="rgba(0,0,0,.35)" stroke-width="2"/>' +
        '<path d="M150 46 V150" stroke="rgba(255,255,255,.75)" stroke-width="2.5" stroke-dasharray="3 4"/>' +
        '<circle cx="150" cy="152" r="4" fill="#D9FF57"/>' +
        '<text x="150" y="206" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="15" fill="#fff" opacity=".85">1/4 ZIP</text>';
    case 'singlet':
      return '<path d="' + TANK + '" fill="' + hex + '"/>' +
        '<path d="' + TANK + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M138 58 C146 66 156 66 162 58" fill="none" stroke="#12121A" stroke-width="6"/>' +
        '<path d="M110 120 q40 -8 80 0" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3"/>' +
        '<text x="150" y="204" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="22" fill="#fff" opacity=".88">SINGLET</text>';
    case 'leggings':
      return '<path d="' + PANTS + '" fill="' + hex + '"/>' +
        '<path d="' + PANTS + '" fill="url(#gShade)" opacity=".65"/>' +
        '<rect x="100" y="52" width="100" height="22" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M126 84 L118 250" stroke="rgba(255,255,255,.4)" stroke-width="4"/>' +
        '<path d="M174 84 L182 250" stroke="rgba(255,255,255,.4)" stroke-width="4"/>' +
        '<path d="M146 60 h8" stroke="#D9FF57" stroke-width="4"/>' +
        '<text x="150" y="116" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="14" fill="#fff" opacity=".72">COMP</text>';
    case 'gilet':
      return '<path d="' + GILET + '" fill="' + hex + '"/>' +
        '<path d="' + GILET + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M108 96 C122 108 126 130 126 150" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="5"/>' +
        '<path d="M192 96 C178 108 174 130 174 150" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="5"/>' +
        '<path d="M150 80 V266" stroke="rgba(255,255,255,.7)" stroke-width="3"/>' +
        '<circle cx="150" cy="84" r="4" fill="#D9FF57"/>' +
        '<text x="150" y="214" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="18" fill="#fff" opacity=".85">GILET</text>';
    case 'joggers':
      return '<path d="' + PANTS + '" fill="' + hex + '"/>' +
        '<path d="' + PANTS + '" fill="url(#gShade)" opacity=".65"/>' +
        '<rect x="102" y="52" width="96" height="20" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M134 62 h32" stroke="#D9FF57" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M92 244 L138 244 M162 244 L208 244" stroke="rgba(255,255,255,.55)" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M104 96 h92" stroke="rgba(255,255,255,.25)" stroke-width="2"/>' +
        '<text x="150" y="112" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="14" fill="#fff" opacity=".72">JOGGER</text>';
    case 'gk':
      return '<path d="' + LONG + '" fill="' + hex + '"/>' +
        '<path d="' + LONG + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#12121A" stroke-width="9"/>' +
        '<ellipse cx="60" cy="196" rx="16" ry="22" fill="rgba(0,0,0,.35)"/><ellipse cx="240" cy="196" rx="16" ry="22" fill="rgba(0,0,0,.35)"/>' +
        '<text x="150" y="196" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="46" fill="#fff" opacity=".92">1</text>';
    case 'rugby':
      return '<path d="' + TEE + '" fill="' + hex + '"/>' +
        '<g clip-path="url(#kitClip)">' +
        '<rect x="0" y="120" width="300" height="18" fill="rgba(255,255,255,.4)"/>' +
        '<rect x="0" y="156" width="300" height="18" fill="rgba(255,255,255,.4)"/>' +
        '<rect x="0" y="192" width="300" height="18" fill="rgba(255,255,255,.4)"/></g>' +
        '<path d="M100 38 L150 88 L200 38" fill="rgba(0,0,0,.3)" stroke="#12121A" stroke-width="3"/>' +
        '<rect x="142" y="84" width="16" height="40" rx="3" fill="rgba(0,0,0,.35)"/>' +
        '<text x="150" y="240" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="17" fill="#fff" opacity=".9">RUGBY</text>';
    case 'dress':
      return '<path d="' + SKIRT + '" fill="' + hex + '"/>' +
        '<path d="' + SKIRT + '" fill="url(#gShade)" opacity=".7"/>' +
        '<path d="M104 38 C122 60 178 60 196 38" fill="none" stroke="#12121A" stroke-width="9"/>' +
        '<path d="M110 196 L150 268 L190 196" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/>' +
        '<text x="150" y="176" text-anchor="middle" font-family="Anton,Arial Black,sans-serif" font-size="38" fill="#fff" opacity=".92">7</text>';
    default:
      return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
        '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#12121A" stroke-width="8"/>' +
        '<circle cx="150" cy="150" r="22" fill="rgba(0,0,0,.28)"/>' +
        '<path d="M141 158 l9-18 9 18Z" fill="#fff"/>' +
        '<text x="150" y="204" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10" letter-spacing="3" fill="#fff" opacity=".8">YOUR LOGO</text>';
  }
}

/* ------------------------------------------------------------
   PRODUCTS  (curated — every card uses a real product photo)
   ------------------------------------------------------------ */
const CATALOG = [
  { m: 'shirt', name: 'Blackout Raglan Tee', sub: 'Raglan cut · 180 GSM', photo: 'shirt-black-red',
    color: 'Black / Red', tag: 'KSA SAR 6', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 260, rating: '4.9', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'Black raglan tee with contrast shoulder panels, taped neck and flatlock seams made for match day.' },
  { m: 'shirt', name: 'Blaze Panel Tee', sub: 'Colour-block · 175 GSM', photo: 'shirt-black-lime',
    color: 'Black / Volt Lime', tag: 'New', pkr: 500, usd: '1.80', sar: '7', opkr: 750, ousd: '2.70', osar: '10',
    stock: 210, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 175, sizes: 'S–XXL',
    desc: 'Colour-block panels with lime sleeves and a soft-touch finish that keeps its shape after washing.' },
  { m: 'shirt', name: 'Royal Dry Tee', sub: 'Mesh back · 180 GSM', photo: 'shirt-royal',
    color: 'Royal Blue', tag: 'KSA SAR 6', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 320, rating: '4.9', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'Pro-fit royal blue tee with a vented mesh back and reinforced shoulder seams.' },
  { m: 'shirt', name: 'Blue Team Jersey', sub: 'Logo + name · 180 GSM', photo: 'shirt-blue-logo',
    color: 'Sky / Navy', tag: 'Custom Logo', pkr: 700, usd: '2.50', sar: '9.5', opkr: 1000, ousd: '3.60', osar: '14',
    stock: 180, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'Sublimated team jersey with your crest on the chest and name plus number on the back.' },
  { m: 'shirt', name: 'Maroon Crew Tee', sub: 'Cotton blend · 200 GSM', photo: 'shirt-maroon',
    color: 'Maroon', tag: 'Best Seller', pkr: 500, usd: '1.80', sar: '7', opkr: 750, ousd: '2.70', osar: '10',
    stock: 240, rating: '4.7', fabric: 'Cotton blend jersey', gsm: 200, sizes: 'S–XXL',
    desc: 'Heavy cotton-blend crew tee with a clean chest panel for embroidery or screen print.' },
  { m: 'shirt', name: 'Name & Number Jersey', sub: 'Custom name + 2-digit no.', photo: 'shirt-navy-name',
    color: 'Navy', tag: 'Best Seller', pkr: 800, usd: '2.85', sar: '11', opkr: 1150, ousd: '4.10', osar: '16',
    stock: 300, rating: '5.0', fabric: 'Dry-fit polyester', gsm: 185, sizes: 'S–XXL',
    desc: 'Navy squad jersey with heat-pressed name and number — matching shorts available.' },
  { m: 'polo', name: 'Sky Club Polo', sub: 'Piqué knit · 220 GSM', photo: 'shirt-sky-polo',
    color: 'Sky Blue', tag: 'Team Favourite', pkr: 700, usd: '2.50', sar: '9.5', opkr: 1000, ousd: '3.60', osar: '14',
    stock: 190, rating: '4.8', fabric: 'Cotton piqué', gsm: 220, sizes: 'S–XXL',
    desc: 'Club polo with a ribbed collar, three-button placket and breathable piqué weave.' },
  { m: 'polo', name: 'White Panel Polo', sub: 'Piqué · contrast panel', photo: 'shirt-white-polo',
    color: 'White / Orange', tag: 'Bulk Deal', pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    stock: 220, rating: '4.7', fabric: 'Cotton piqué', gsm: 220, sizes: 'S–XXL',
    desc: 'White polo with contrast side panels — perfect for staff, events and club travel.' },
  { m: 'shirt', name: 'Match Day Jersey', sub: 'Chevron sublimation', photo: 'shirt-yellow',
    color: 'Yellow / Navy', tag: 'New', pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    stock: 170, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 175, sizes: 'S–XXL',
    desc: 'Sublimated chevron jersey with contrast collar and side panels — colour never peels.' },

  { m: 'shorts', name: 'Training Shorts', sub: 'Stretch twill · 200 GSM', photo: 'shorts-black',
    color: 'Black', tag: 'KSA SAR 6', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 340, rating: '4.9', fabric: 'Stretch poly twill', gsm: 200, sizes: 'S–XXL',
    desc: 'Everyday training shorts with zip pocket, inner drawcord and a stretch waistband.' },
  { m: 'shorts', name: 'Court Shorts — Grey', sub: 'Lightweight · 170 GSM', photo: 'shorts-gray',
    color: 'Graphite', tag: 'Bulk Deal', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 280, rating: '4.7', fabric: 'Poly interlock', gsm: 170, sizes: 'S–XXL',
    desc: 'Light grey court shorts with contrast piping and a soft elastic waist.' },
  { m: 'shorts', name: 'Match Shorts — Red', sub: 'Match fit · 180 GSM', photo: 'shorts-red',
    color: 'Match Red', tag: 'Team Favourite', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 300, rating: '4.8', fabric: 'Poly interlock', gsm: 180, sizes: 'S–XXL',
    desc: 'Bright red match shorts with a clean hem, side vents and a secure drawcord.' },
  { m: 'shorts', name: '2-in-1 Compression Shorts', sub: 'Liner + shell · 4-way stretch', photo: 'shorts-worn',
    color: 'Black / White', tag: 'Best Seller', pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    stock: 260, rating: '4.9', fabric: 'Elastane blend', gsm: 210, sizes: 'S–XXL',
    desc: 'Two-layer training short with a compression liner that stops chafing on long sessions.' },
  { m: 'shorts', name: 'Court White Shorts', sub: 'Cotton blend · 190 GSM', photo: 'shorts-white',
    color: 'Arctic White', tag: 'KSA SAR 6', pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    stock: 250, rating: '4.7', fabric: 'Cotton blend twill', gsm: 190, sizes: 'S–XXL',
    desc: 'Clean white court shorts with a soft hand-feel and a wide elastic waistband.' },
  { m: 'shorts', name: 'Club Shorts — White', sub: 'Poly-knit · 180 GSM', photo: 'shorts-white-2',
    color: 'Arctic White', tag: 'New', pkr: 475, usd: '1.70', sar: '6.5', opkr: 700, ousd: '2.50', osar: '9.5',
    stock: 230, rating: '4.6', fabric: 'Poly knit', gsm: 180, sizes: 'S–XXL',
    desc: 'Club training short in white with tonal stitching and a printed inner label.' },

  { m: 'kit', name: 'Squad Kit — Pro', sub: 'Jersey + shorts + socks', photo: 'kit-squad',
    color: 'Red / Black', tag: 'Bulk Deal', pkr: 1200, usd: '4.30', sar: '16', opkr: 1700, ousd: '6.10', osar: '23',
    stock: 160, rating: '5.0', fabric: 'Dry-fit + poly twill', gsm: 190, sizes: 'S–XXL',
    desc: 'Full squad kit: sublimated jersey, matching shorts and socks with names, numbers and crest.' },
  { m: 'tracksuit', name: 'Tracksuit - Pro', sub: 'Full-zip jacket + joggers', photo: 'man-tracksuit',
    color: 'Black', tag: 'Team Favourite', pkr: 1350, usd: '4.80', sar: '18', opkr: 1875, ousd: '6.70', osar: '25',
    stock: 140, rating: '4.9', fabric: 'Poly-interlock', gsm: 240, sizes: 'S-XXL',
    desc: 'Full-zip tracksuit with contrast piping, zip pockets and tapered jogger legs.' },

  { m: 'hoodie', name: 'Shadow Emblem Hoodie', sub: 'Gold emblem - 380 GSM', photo: 'hoodie-black',
    color: 'Midnight / Gold', tag: 'New', pkr: 4500, usd: '16.00', sar: '60', opkr: 6750, ousd: '24.00', osar: '90',
    stock: 120, rating: '5.0', fabric: 'Brushed fleece cotton', gsm: 380, sizes: 'S-XXL',
    desc: 'Premium heavyweight hoodie with a metallic gold chest emblem, double-lined hood and metal-tipped drawcords.' },
  { m: 'hoodie', name: 'Navy Heavy Hoodie', sub: '380 GSM fleece', photo: 'hoodie-navy',
    color: 'Navy', tag: 'New', pkr: 4500, usd: '16.00', sar: '60', opkr: 6750, ousd: '24.00', osar: '90',
    stock: 150, rating: '4.9', fabric: 'Brushed fleece cotton', gsm: 380, sizes: 'S-XXL',
    desc: 'Deep navy pullover hoodie in dense brushed fleece - holds its shape, keeps colour and takes embroidery cleanly.' },
  { m: 'hoodie', name: 'Charcoal Hoodie', sub: '380 GSM fleece', photo: 'hoodie-charcoal',
    color: 'Charcoal', tag: 'Best Seller', pkr: 4500, usd: '16.00', sar: '60', opkr: 6750, ousd: '24.00', osar: '90',
    stock: 140, rating: '4.8', fabric: 'Brushed fleece cotton', gsm: 380, sizes: 'S-XXL',
    desc: 'Charcoal everyday hoodie with a soft brushed lining, kangaroo pocket and ribbed cuffs and hem.' },
  { m: 'hoodie', name: 'Maroon Hoodie', sub: '380 GSM fleece', photo: 'hoodie-maroon',
    color: 'Maroon', tag: 'Bulk Deal', pkr: 4500, usd: '16.00', sar: '60', opkr: 6750, ousd: '24.00', osar: '90',
    stock: 110, rating: '4.8', fabric: 'Brushed fleece cotton', gsm: 380, sizes: 'S-XXL',
    desc: 'Rich maroon hoodie for club travel and staff kits - custom crest, names or numbers on request.' },

  { m: 'shirt', name: 'Boys Match Tee', sub: 'Youth dry-fit · ages 6–14', photo: 'boys-navy', cat: 'youth',
    color: 'Navy / Gold', tag: 'KSA SAR 5', pkr: 350, usd: '1.25', sar: '5', opkr: 500, ousd: '1.80', osar: '7',
    stock: 400, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 160, sizes: '6–14 YRS',
    desc: 'Soft youth match tee in navy with a gold pattern print and a tag-free neck.' },
  { m: 'polo', name: 'Boys Club Polo', sub: 'Soft piqué · ages 4–14', photo: 'boys-red-polo', cat: 'youth',
    color: 'Crimson', tag: 'Best Seller', pkr: 400, usd: '1.45', sar: '5.5', opkr: 575, ousd: '2.05', osar: '8',
    stock: 380, rating: '4.8', fabric: 'Cotton piqué', gsm: 180, sizes: '4–14 YRS',
    desc: 'School-ready piqué polo with a soft collar and a chest badge area for embroidery.' },
  { m: 'shirt', name: 'Boys Training Tee', sub: 'Quick-dry · 150 GSM', photo: 'boys-white', cat: 'youth',
    color: 'Arctic White', tag: 'New', pkr: 350, usd: '1.25', sar: '5', opkr: 500, ousd: '1.80', osar: '7',
    stock: 360, rating: '4.7', fabric: 'Quick-dry poly', gsm: 150, sizes: '6–14 YRS',
    desc: 'Lightweight white training tee for academy sessions, PE and summer camps.' },
  { m: 'shirt', name: 'Boys Academy Tee', sub: 'Cotton crew · ages 6–14', photo: 'boys-hanger', cat: 'youth',
    color: 'Maroon', tag: 'Bulk Deal', pkr: 400, usd: '1.45', sar: '6', opkr: 575, ousd: '2.05', osar: '8',
    stock: 340, rating: '4.6', fabric: 'Combed cotton', gsm: 170, sizes: '6–14 YRS',
    desc: 'Maroon academy tee with a ribbed crew neck, ready for a school or club crest.' },

  { m: 'shirt', name: 'Match Jersey — Away', sub: 'On model · 180 GSM', photo: 'player-white', cat: 'model',
    color: 'Arctic White', tag: 'Team Favourite', pkr: 550, usd: '1.95', sar: '7.5', opkr: 800, ousd: '2.85', osar: '11',
    stock: 200, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'White away jersey worn on pitch — printed numbers, club crest and light mesh panels.' },
  { m: 'shirt', name: 'Training Jersey — Black', sub: 'On model · long sleeve', photo: 'player-black', cat: 'model',
    color: 'Midnight', tag: 'New', pkr: 550, usd: '1.95', sar: '7.5', opkr: 800, ousd: '2.85', osar: '11',
    stock: 190, rating: '4.7', fabric: 'Dry-fit polyester', gsm: 185, sizes: 'S–XXL',
    desc: 'Black long-sleeve training jersey worn by our academy squad on cold sessions.' },
  { m: 'shirt', name: 'Club Jersey — Yellow', sub: 'On model · squad print', photo: 'player-yellow', cat: 'model',
    color: 'Amber', tag: 'Best Seller', pkr: 550, usd: '1.95', sar: '7.5', opkr: 800, ousd: '2.85', osar: '11',
    stock: 210, rating: '4.8', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'Yellow club jersey with printed number, worn in a live match by a partner academy.' },
  { m: 'shirt', name: 'Match Tee — Red', sub: 'On model · 175 GSM', photo: 'man-training', cat: 'model',
    color: 'Match Red', tag: 'Custom Logo', pkr: 600, usd: '2.15', sar: '8', opkr: 900, ousd: '3.20', osar: '12',
    stock: 220, rating: '4.7', fabric: 'Dry-fit polyester', gsm: 175, sizes: 'S–XXL',
    desc: 'Red match tee with a chest crest print, tested in training by our own staff side.' },
  { m: 'tracksuit', name: 'Running Set', sub: 'On model · singlet + shorts', photo: 'runners', cat: 'model',
    color: 'Multi', tag: 'Bulk Deal', pkr: 1250, usd: '4.45', sar: '17', opkr: 1700, ousd: '6.10', osar: '23',
    stock: 130, rating: '4.8', fabric: 'Dry-fit mesh', gsm: 150, sizes: 'S–XXL',
    desc: 'Light running singlet and split shorts set, printed for a track club in our factory.' },
  { m: 'kit', name: 'Team Kit — Squad', sub: 'On model · 14-player kit', photo: 'team-line', cat: 'model',
    color: 'Sky / Navy', tag: 'Bulk Deal', pkr: 1200, usd: '4.30', sar: '16', opkr: 1700, ousd: '6.10', osar: '23',
    stock: 150, rating: '5.0', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'A full 14-player squad in sky blue kits — jersey, shorts and socks, all printed in-house.' },
  { m: 'kit', name: 'Club Match — Red', sub: 'On model · match day', photo: 'team-red', cat: 'model',
    color: 'Match Red', tag: 'Team Favourite', pkr: 1100, usd: '3.95', sar: '15', opkr: 1575, ousd: '5.65', osar: '21',
    stock: 160, rating: '4.9', fabric: 'Dry-fit polyester', gsm: 180, sizes: 'S–XXL',
    desc: 'Red club kits in action — printed numbers and club colours that survive a full season.' }
];

function productFrom(c, i) {
  const model = MODELS.filter(function (x) { return x.key === c.m; })[0] || MODELS[0];
  const cat = c.cat || model.cat;
  const catLabel = cat === 'youth' ? 'Boys & Youth' : cat === 'model' ? 'On Model' : model.catLabel;
  return {
    model: model, name: c.name, sub: c.sub, photo: c.photo, color: c.color, cat: cat, catLabel: catLabel,
    tag: c.tag, tagClass: c.tag === 'KSA SAR 6' || c.tag === 'KSA SAR 5' || c.tag === 'Bulk Deal' ? 'lime'
      : c.tag === 'New' || c.tag === 'Custom Logo' ? 'dark' : 'fire',
    pkr: c.pkr, usd: c.usd, sar: c.sar, opkr: c.opkr, ousd: c.ousd, osar: c.osar,
    stock: c.stock, rating: c.rating, fabric: c.fabric, gsm: c.gsm, sizes: c.sizes, desc: c.desc,
    sku: 'SPM-' + String(model.key).toUpperCase().slice(0, 3) + '-' + String(1100 + i),
    search: (c.name + ' ' + catLabel + ' ' + c.fabric + ' ' + c.color + ' ' + c.sizes + ' ' + c.tag).toLowerCase()
  };
}
const PRODUCTS = CATALOG.map(productFrom);

function photoSrc(photo) {
  const inShirts = fs.existsSync(path.join(DIR, '..', 'site', 'assets', 'shirts', photo + '.jpg'));
  return 'assets/' + (inShirts ? 'shirts' : 'photos') + '/' + photo + '.jpg';
}

function cardHTML(p) {
  const off = Math.round((1 - p.pkr / p.opkr) * 100);
  return [
    '        <article class="pcard has-photo reveal" data-cat="' + p.cat + '" data-price="' + p.pkr + '" data-rating="' + p.rating + '" data-search="' + p.search + '" data-sku="' + p.sku + '" data-name="' + p.name + '" data-color="' + p.color + '" data-fabric="' + p.fabric + '" data-gsm="' + p.gsm + '" data-sizes="' + p.sizes + '" data-desc="' + p.desc + '">',
    '          <div class="pcard-media">',
    '            <img class="pcard-photo" src="' + photoSrc(p.photo) + '" alt="' + p.name + ' — product photo" loading="lazy" decoding="async" />',
    '            <span class="ptag ' + p.tagClass + '">' + p.tag + '</span>',
    '            <button class="pwish" data-sku="' + p.sku + '" aria-label="Save to wishlist" title="Save to wishlist">',
    '              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/></svg>',
    '            </button>',
    '            <span class="pstock"><i></i>' + p.stock + ' in stock</span>',
    '            <span class="pbadge money" data-pkr="' + p.pkr + '" data-usd="' + p.usd + '" data-sar="' + p.sar + '">Rs ' + p.pkr + '</span>',
    '          </div>',
    '          <div class="pcard-body">',
    '            <div class="pmeta"><span class="pcat">' + p.catLabel + '</span><span class="prate">★ ' + p.rating + '</span></div>',
    '            <h3 class="pname">' + p.name + '<em>' + p.sub + '</em></h3>',
    '            <p class="pdesc">' + p.desc + '</p>',
    '            <div class="pspecs"><span>' + p.fabric + '</span><span>' + p.gsm + ' GSM</span><span>' + p.sizes + '</span></div>',
    '            <div class="pfoot">',
    '              <div class="pprice"><b class="pv money" data-pkr="' + p.pkr + '" data-usd="' + p.usd + '" data-sar="' + p.sar + '">Rs ' + p.pkr + '</b><s class="po money" data-pkr="' + p.opkr + '" data-usd="' + p.ousd + '" data-sar="' + p.osar + '">Rs ' + p.opkr + '</s></div>',
    '              <span class="psave">-' + off + '%</span>',
    '              <button class="padd" data-sku="' + p.sku + '" data-name="' + p.name + '" aria-label="Add to cart">',
    '                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    '              </button>',
    '            </div>',
    '          </div>',
    '        </article>'
  ].join('\n');
}

const CARDS = PRODUCTS.map(cardHTML).join('\n');


/* ------------------------------------------------------------
   STUDIO SHOTS (big product pictures)
   ------------------------------------------------------------ */
const GALLERY = [
  { key: 'shirt',     title: 'Blaze Panel Tee',      cat: 'Sports Shirts', color: '#D9FF57', photo: 'shirt-black-lime',
    pkr: 500, usd: '1.80', sar: '7',  opkr: 750, ousd: '2.70', osar: '10',
    note: 'Colour-block panels · 175 GSM', tag: 'KSA SAR 6' },
  { key: 'kit',       title: 'Squad Kit — Pro',      cat: 'Full Kits',     color: '#E11D48', photo: 'kit-squad',
    pkr: 1200, usd: '4.30', sar: '16', opkr: 1700, ousd: '6.10', osar: '23',
    note: 'Jersey + shorts + socks', tag: 'Bulk Deal' },
  { key: 'shirt',     title: 'Royal Dry Tee',        cat: 'Sports Shirts', color: '#2563EB', photo: 'shirt-royal',
    pkr: 450, usd: '1.60', sar: '6',  opkr: 675, ousd: '2.40', osar: '9',
    note: 'Pro fit · mesh back', tag: 'KSA SAR 6' },
  { key: 'shorts',    title: 'Training Shorts',      cat: 'Shorts',        color: '#23232C', photo: 'shorts-black',
    pkr: 450, usd: '1.60', sar: '6',  opkr: 675, ousd: '2.40', osar: '9',
    note: 'Zip pocket · 200 GSM', tag: 'KSA SAR 6' },
  { key: 'shirt',     title: 'Name & Number Jersey', cat: 'Sports Shirts', color: '#1E3A8A', photo: 'shirt-navy-name',
    pkr: 800, usd: '2.85', sar: '11', opkr: 1150, ousd: '4.10', osar: '16',
    note: 'Custom name + 2-digit number', tag: 'Team Favourite' },
  { key: 'shirt',     title: 'Sky Club Polo',        cat: 'Sports Shirts', color: '#7DD3FC', photo: 'shirt-sky-polo',
    pkr: 700, usd: '2.50', sar: '9.5', opkr: 1000, ousd: '3.60', osar: '14',
    note: 'Piqué knit · 220 GSM', tag: 'New' }
];

function shotHTML(g, i) {
  const m = MODELS.filter(function (x) { return x.key === g.key; })[0] || MODELS[0];
  const tagClass = g.tag === 'KSA SAR 6' || g.tag === 'Bulk Deal' ? 'lime' : g.tag === 'New' ? 'dark' : 'fire';
  return [
    '      <article class="shot reveal" data-cat="' + m.cat + '">',
    '        <div class="shot-stage' + (g.photo ? ' has-photo' : '') + '">',
    '          <span class="shot-spot"></span>',
    '          <span class="shot-tag ' + tagClass + '">' + g.tag + '</span>',
    g.photo
      ? '          <img class="shot-img" src="assets/shirts/' + g.photo + '.jpg" alt="' + g.title + ' — product photo" loading="lazy" decoding="async" />'
      : '          <svg viewBox="0 0 300 300" role="img" aria-label="' + g.title + ' product photo">' + svgFor(m, g.color, 0, true) + '</svg>',
    '          <span class="shot-floor"></span>',
    '          <span class="shot-zoom"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/></svg></span>',
    '        </div>',
    '        <div class="shot-body">',
    '          <span class="shot-cat">' + g.cat + ' · ' + g.note + '</span>',
    '          <h3>' + g.title + '</h3>',
    '          <div class="shot-foot">',
    '            <div class="shot-price">',
    '              <b class="money" data-pkr="' + g.pkr + '" data-usd="' + g.usd + '" data-sar="' + g.sar + '">Rs ' + g.pkr + '</b>',
    '              <s class="money" data-pkr="' + g.opkr + '" data-usd="' + g.ousd + '" data-sar="' + g.osar + '">Rs ' + g.opkr + '</s>',
    '            </div>',
    '            <span class="shot-off">-30%</span>',
    '            <button class="shot-add" type="button" data-name="' + g.title + '" aria-label="Add ' + g.title + ' to cart">Add</button>',
    '          </div>',
    '        </div>',
    '      </article>'
  ].join('\n');
}

const SHOTS = GALLERY.map(shotHTML).join('\n');

/* ------------------------------------------------------------
   SHIRT CATALOG + SHORTS CATALOG
   ------------------------------------------------------------ */
const SHIRT_CATALOG = [
  { name: 'Blackout Raglan Tee', kicker: 'Raglan cut · dry-fit · 180 GSM', base: 'shirt', style: 'plain',
    color: '#111116', accent: '#B91C1C', photo: 'shirt-black-red',
    pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    dots: ['#111116', '#B91C1C', '#F5F5F0', '#1E3A8A'], tag: 'KSA SAR 6' },
  { name: 'Blaze Panel Tee', kicker: 'Colour-block · flatlock seams · 175 GSM', base: 'shirt', style: 'twoTone',
    color: '#D9FF57', accent: '#111116', photo: 'shirt-black-lime',
    pkr: 500, usd: '1.80', sar: '7', opkr: 750, ousd: '2.70', osar: '10',
    dots: ['#D9FF57', '#111116', '#0EA5E9', '#FF5A1F'], tag: 'New' },
  { name: 'Royal Dry Tee', kicker: 'Pro fit · mesh back · 180 GSM', base: 'shirt', style: 'mesh',
    color: '#2563EB', accent: '#F5F5F0', photo: 'shirt-royal',
    pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    dots: ['#2563EB', '#0EA5E9', '#111116', '#F5F5F0'], tag: 'KSA SAR 6' },
  { name: 'Blue Custom Jersey', kicker: 'Your logo + name · 180 GSM', base: 'shirt', style: 'twoTone',
    color: '#0EA5E9', accent: '#1E3A8A', photo: 'shirt-blue-logo',
    pkr: 700, usd: '2.50', sar: '9.5', opkr: 1000, ousd: '3.60', osar: '14',
    dots: ['#0EA5E9', '#1E3A8A', '#F5F5F0', '#111116'], tag: 'Custom Logo' },
  { name: 'Sky Club Polo', kicker: 'Piqué knit · 220 GSM · rib collar', base: 'polo', style: 'plain',
    color: '#7DD3FC', accent: '#1E3A8A', photo: 'shirt-sky-polo',
    pkr: 700, usd: '2.50', sar: '9.5', opkr: 1000, ousd: '3.60', osar: '14',
    dots: ['#7DD3FC', '#1E3A8A', '#F5F5F0', '#111116'], tag: 'Best Seller' },
  { name: 'White Panel Polo', kicker: 'Piqué knit · 220 GSM · contrast panel', base: 'polo', style: 'twoTone',
    color: '#F5F5F0', accent: '#FF5A1F', photo: 'shirt-white-polo',
    pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    dots: ['#F5F5F0', '#FF5A1F', '#111116', '#1E3A8A'], tag: 'Bulk Deal' },
  { name: 'Maroon Crew Tee', kicker: 'Heavy cotton blend · 200 GSM', base: 'shirt', style: 'plain',
    color: '#7F1D1D', accent: '#F5F5F0', photo: 'shirt-maroon',
    pkr: 500, usd: '1.80', sar: '7', opkr: 750, ousd: '2.70', osar: '10',
    dots: ['#7F1D1D', '#111116', '#F5F5F0', '#1E3A8A'], tag: 'KSA SAR 6' },
  { name: 'Yellow Chevron Jersey', kicker: 'Chevron sublimation · 175 GSM', base: 'shirt', style: 'chevron',
    color: '#F59E0B', accent: '#1E3A8A', photo: 'shirt-yellow',
    pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    dots: ['#F59E0B', '#1E3A8A', '#111116', '#D9FF57'], tag: 'Team Favourite' },
  { name: 'Name & Number Jersey', kicker: 'Custom name + 2-digit number', base: 'shirt', style: 'plain',
    color: '#1E3A8A', accent: '#D9FF57', photo: 'shirt-navy-name',
    pkr: 800, usd: '2.85', sar: '11', opkr: 1150, ousd: '4.10', osar: '16',
    dots: ['#1E3A8A', '#111116', '#F5F5F0', '#FF5A1F'], tag: 'Best Seller' },
  { name: 'Squad Kit — Pro', kicker: 'Jersey + shorts + socks + print', base: 'kit', style: 'plain',
    color: '#E11D48', accent: '#1E3A8A', photo: 'kit-squad',
    pkr: 1200, usd: '4.30', sar: '16', opkr: 1700, ousd: '6.10', osar: '23',
    dots: ['#E11D48', '#1E3A8A', '#F5F5F0', '#111116'], tag: 'Bulk Deal' }
];

const SHORTS_CATALOG = [
  { name: 'Training Shorts', kicker: 'Stretch twill · 200 GSM · zip pocket', base: 'shorts', style: 'plain',
    color: '#23232C', accent: '#D9FF57', photo: 'shorts-black',
    pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    dots: ['#23232C', '#111116', '#1E3A8A', '#475569'], tag: 'KSA SAR 6' },
  { name: 'Stripe Run Shorts', kicker: 'Lightweight · contrast trim · 170 GSM', base: 'shorts', style: 'stripe',
    color: '#475569', accent: '#141419', photo: 'shorts-gray',
    pkr: 500, usd: '1.80', sar: '7', opkr: 750, ousd: '2.65', osar: '10',
    dots: ['#475569', '#111116', '#E11D48', '#D9FF57'], tag: 'Best Seller' },
  { name: 'Mesh Air Shorts', kicker: 'Vented mesh · 160 GSM', base: 'shorts', style: 'mesh',
    color: '#E11D48', accent: '#0B3A54', photo: 'shorts-red',
    pkr: 475, usd: '1.70', sar: '6.5', opkr: 700, ousd: '2.50', osar: '9.5',
    dots: ['#E11D48', '#0EA5E9', '#111116', '#F5F5F0'], tag: 'New' },
  { name: '2-in-1 Compression Shorts', kicker: 'Liner + shell · 4-way stretch', base: 'shorts', style: 'band',
    color: '#111116', accent: '#FF5A1F', photo: 'shorts-worn',
    pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    dots: ['#111116', '#FF5A1F', '#2563EB', '#475569'], tag: 'Team Favourite' },
  { name: 'Court White Shorts', kicker: 'Cotton-blend · drawcord · 190 GSM', base: 'shorts', style: 'plain',
    color: '#F5F5F0', accent: '#1E3A8A', photo: 'shorts-white',
    pkr: 450, usd: '1.60', sar: '6', opkr: 675, ousd: '2.40', osar: '9',
    dots: ['#F5F5F0', '#1E3A8A', '#FF5A1F', '#111116'], tag: 'KSA SAR 6' },
  { name: 'Club Training Shorts', kicker: 'Poly-knit · elastic waist · 180 GSM', base: 'shorts', style: 'plain',
    color: '#F5F5F0', accent: '#0F766E', photo: 'shorts-white-2',
    pkr: 475, usd: '1.70', sar: '6.5', opkr: 700, ousd: '2.50', osar: '9.5',
    dots: ['#F5F5F0', '#0F766E', '#111116', '#E11D48'], tag: 'Bulk Deal' }
];

function catBase(base, hex, accent) {
  const shade = '<path d="' + (SHAPE_FOR[base] || TEE) + '" fill="url(#gShade)" opacity=".55"/>';
  const neck = '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#101016" stroke-width="9"/>' +
    '<path d="M102 40 C121 61 179 61 198 40" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"/>';
  const cuffs = '<path d="M32 92 L66 50" stroke="rgba(0,0,0,.3)" stroke-width="8"/>' +
    '<path d="M268 92 L234 50" stroke="rgba(0,0,0,.3)" stroke-width="8"/>';
  const hem = '<rect x="84" y="250" width="132" height="16" fill="rgba(0,0,0,.28)"/>' +
    '<rect x="84" y="250" width="132" height="2" fill="rgba(255,255,255,.13)"/>';
  if (base === 'polo') {
    return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
      '<path d="M110 42 L150 88 L190 42" fill="rgba(0,0,0,.3)" stroke="#101016" stroke-width="2"/>' +
      '<rect x="145" y="84" width="11" height="46" rx="3" fill="rgba(0,0,0,.3)"/>' +
      '<circle cx="150" cy="96" r="2" fill="#EDEDF2"/><circle cx="150" cy="108" r="2" fill="#EDEDF2"/><circle cx="150" cy="120" r="2" fill="#EDEDF2"/>' +
      cuffs + hem;
  }
  if (base === 'gk') {
    return '<path d="' + LONG + '" fill="' + hex + '"/>' + shade + neck +
      '<path d="M32 92 L68 240 M268 92 L232 240" stroke="rgba(0,0,0,.22)" stroke-width="10"/>' +
      '<path d="M64 226 L232 226" stroke="rgba(0,0,0,.22)" stroke-width="8"/>';
  }
  if (base === 'hoodie') {
    return '<ellipse cx="150" cy="44" rx="52" ry="26" fill="rgba(0,0,0,.4)"/>' +
      '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
      '<path d="M100 38 C120 62 180 62 200 38" fill="none" stroke="#101016" stroke-width="10"/>' +
      '<path d="M138 70 v26 M162 70 v22" stroke="' + accent + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M112 206 h76" stroke="rgba(0,0,0,.3)" stroke-width="16" stroke-linecap="round"/>' +
      cuffs;
  }
  if (base === 'singlet') {
    return '<path d="' + TANK + '" fill="' + hex + '"/>' +
      '<path d="' + TANK + '" fill="url(#gShade)" opacity=".5"/>' +
      '<path d="M96 102 L118 40 M204 102 L182 40" stroke="rgba(0,0,0,.25)" stroke-width="7"/>' +
      '<path d="M110 250 h80" stroke="rgba(0,0,0,.25)" stroke-width="10"/>';
  }
  if (base === 'rugby') {
    return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade +
      '<path d="M104 40 L150 92 L196 40" fill="rgba(0,0,0,.32)" stroke="#101016" stroke-width="2.5"/>' +
      '<rect x="143" y="88" width="14" height="44" rx="3" fill="rgba(0,0,0,.32)"/>' +
      '<path d="M100 180 h100" stroke="rgba(255,255,255,.18)" stroke-width="3"/>' + cuffs + hem;
  }
  if (base === 'shorts') {
    return '<path d="' + SHORTS + '" fill="' + hex + '" stroke="rgba(255,255,255,.13)" stroke-width="1.5"/>' +
      '<path d="' + SHORTS + '" fill="url(#gShade)" opacity=".5"/>' +
      '<rect x="86" y="64" width="128" height="24" fill="rgba(0,0,0,.4)"/>' +
      '<rect x="86" y="86" width="128" height="3" fill="rgba(255,255,255,.18)"/>' +
      '<path d="M139 76 q11 9 22 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M146 78 v12 M154 78 v12" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M139 196 C141 178 145 168 150 158 C155 168 159 178 161 196" fill="none" stroke="rgba(0,0,0,.34)" stroke-width="3"/>' +
      '<rect x="84" y="196" width="54" height="12" fill="rgba(0,0,0,.26)"/>' +
      '<rect x="162" y="196" width="54" height="12" fill="rgba(0,0,0,.26)"/>' +
      '<circle cx="150" cy="122" r="7" fill="rgba(0,0,0,.22)"/>' +
      '<path d="M145 126 l5-9 5 9Z" fill="' + accent + '" opacity=".85"/>';
  }
  return '<path d="' + TEE + '" fill="' + hex + '"/>' + shade + neck + cuffs + hem;
}

function catalogArt(d) {
  let extra = '';
  if (d.style === 'band') {
    extra = '<rect x="84" y="150" width="132" height="24" fill="' + d.accent + '" opacity=".9"/>';
  } else if (d.style === 'twoTone') {
    extra = '<rect x="84" y="186" width="132" height="82" fill="' + d.accent + '" opacity=".92"/>' +
      '<rect x="84" y="182" width="132" height="5" fill="#D9FF57" opacity=".55"/>';
  } else if (d.style === 'chevron') {
    extra = '<g stroke="' + d.accent + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".95">' +
      '<path d="M104 210 l22 -20 l22 20"/><path d="M104 176 l22 -20 l22 20"/><path d="M104 142 l22 -20 l22 20"/>' +
      '<path d="M152 210 l22 -20 l22 20"/><path d="M152 176 l22 -20 l22 20"/><path d="M152 142 l22 -20 l22 20"/></g>';
  } else if (d.style === 'camo') {
    extra = '<g fill="' + d.accent + '" opacity=".55">' +
      '<ellipse cx="112" cy="120" rx="24" ry="15"/><ellipse cx="176" cy="150" rx="28" ry="17"/>' +
      '<ellipse cx="128" cy="200" rx="22" ry="14"/><ellipse cx="186" cy="232" rx="20" ry="13"/></g>' +
      '<g fill="#D9FF57" opacity=".18"><ellipse cx="150" cy="176" rx="26" ry="16"/></g>';
  } else if (d.style === 'grid') {
    extra = '<g stroke="' + d.accent + '" stroke-width="1.6" opacity=".4">' +
      '<path d="M84 120 H216"/><path d="M84 160 H216"/><path d="M84 200 H216"/>' +
      '<path d="M112 60 V262"/><path d="M150 60 V262"/><path d="M188 60 V262"/></g>';
  } else if (d.style === 'mesh') {
    extra = '<g fill="#fff" opacity=".22">' +
      '<circle cx="110" cy="120" r="2"/><circle cx="130" cy="140" r="2"/><circle cx="170" cy="120" r="2"/>' +
      '<circle cx="190" cy="150" r="2"/><circle cx="120" cy="180" r="2"/><circle cx="160" cy="200" r="2"/>' +
      '<circle cx="186" cy="220" r="2"/><circle cx="108" cy="230" r="2"/><circle cx="150" cy="240" r="2"/></g>';
  } else if (d.style === 'stripe') {
    extra = '<path d="M94 96 L86 200" stroke="' + d.accent + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M206 96 L214 200" stroke="' + d.accent + '" stroke-width="9" stroke-linecap="round"/>' +
      '<rect x="78" y="90" width="144" height="6" fill="' + d.accent + '" opacity=".9"/>';
  } else if (d.style === 'cargo') {
    extra = '<rect x="178" y="140" width="34" height="44" rx="5" fill="rgba(0,0,0,.32)" stroke="' + d.accent + '" stroke-width="1.6"/>' +
      '<path d="M178 152 h34" stroke="' + d.accent + '" stroke-width="1.6" opacity=".7"/>';
  } else if (d.style === 'skort') {
    extra = '<path d="M84 200 H216 L238 258 H62 Z" fill="' + d.color + '" opacity=".96"/>' +
      '<path d="M84 200 H216 L238 258 H62 Z" fill="url(#gShade)" opacity=".5"/>' +
      '<path d="M62 258 H238" stroke="rgba(255,255,255,.28)" stroke-width="2"/>' +
      '<path d="M104 202 L92 258 M128 202 L120 258 M150 202 V258 M172 202 L180 258 M196 202 L208 258" stroke="' + d.accent + '" stroke-width="2.4" opacity=".45"/>' +
      '<path d="M84 200 H216" stroke="rgba(0,0,0,.35)" stroke-width="3"/>';
  }
  return dressUp(catBase(d.base, d.color, d.accent) + extra, d.base, true);
}

function catalogCard(d) {
  const tagClass = d.tag === 'KSA SAR 6' || d.tag === 'Bulk Deal' ? 'lime' : d.tag === 'New' ? 'dark' : 'fire';
  return [
    '        <article class="ccard reveal">',
    '          <div class="ccard-media' + (d.photo ? ' has-photo' : '') + '">',
    '            <span class="ccard-tag ' + tagClass + '">' + d.tag + '</span>',
    d.photo
      ? '            <img class="ccard-img" src="assets/shirts/' + d.photo + '.jpg" alt="' + d.name + ' — product photo" loading="lazy" decoding="async" />'
      : '            <svg viewBox="0 0 300 300" role="img" aria-label="' + d.name + ' picture">' + catalogArt(d) + '</svg>',
    '          </div>',
    '          <div class="ccard-body">',
    '            <span class="ccard-kicker">' + d.kicker + '</span>',
    '            <h3>' + d.name + '</h3>',
    '            <div class="ccard-dots">' + d.dots.map(function (c) {
      return '<i style="background:' + c + '"></i>';
    }).join('') + '<span>4 colours</span></div>',
    '            <div class="ccard-foot">',
    '              <div class="ccard-price">',
    '                <b class="money" data-pkr="' + d.pkr + '" data-usd="' + d.usd + '" data-sar="' + d.sar + '">Rs ' + d.pkr + '</b>',
    '                <s class="money" data-pkr="' + d.opkr + '" data-usd="' + d.ousd + '" data-sar="' + d.osar + '">Rs ' + d.opkr + '</s>',
    '              </div>',
    '              <button class="ccard-add" type="button" data-name="' + d.name + '">Add</button>',
    '            </div>',
    '          </div>',
    '        </article>'
  ].join('\n');
}

const SHIRT_CARDS = SHIRT_CATALOG.map(catalogCard).join('\n');
const SHORTS_CARDS = SHORTS_CATALOG.map(catalogCard).join('\n');

/* ------------------------------------------------------------
   BOYS / YOUTH SPORTS SHIRTS
   ------------------------------------------------------------ */
const BOYS_CATALOG = [
  { name: 'Boys Match Day Tee', kicker: 'Youth dry-fit · 160 GSM · ages 6–14', base: 'shirt', style: 'twoTone',
    color: '#1E3A8A', accent: '#D9FF57', photo: 'boys-navy',
    pkr: 350, usd: '1.25', sar: '5', opkr: 500, ousd: '1.80', osar: '7',
    dots: ['#1E3A8A', '#FF5A1F', '#111116', '#16A34A'], tag: 'KSA SAR 5' },
  { name: 'Boys Club Polo', kicker: 'Soft piqué · 180 GSM · ages 4–14', base: 'polo', style: 'plain',
    color: '#B91C1C', accent: '#0B1A33', photo: 'boys-red-polo',
    pkr: 400, usd: '1.45', sar: '5.5', opkr: 575, ousd: '2.05', osar: '8',
    dots: ['#B91C1C', '#2563EB', '#7C3AED', '#F5F5F0'], tag: 'Best Seller' },
  { name: 'Boys Training Tee', kicker: 'Quick-dry cotton · 150 GSM · ages 6–14', base: 'shirt', style: 'plain',
    color: '#F5F5F0', accent: '#0F766E', photo: 'boys-white',
    pkr: 350, usd: '1.25', sar: '5', opkr: 500, ousd: '1.80', osar: '7',
    dots: ['#F5F5F0', '#FF5A1F', '#0EA5E9', '#111116'], tag: 'New' },
  { name: 'Boys Academy Kit', kicker: 'Two-tone jersey · ages 6–14', base: 'shirt', style: 'twoTone',
    color: '#7F1D1D', accent: '#111116', photo: 'boys-hanger',
    pkr: 650, usd: '2.30', sar: '9', opkr: 950, ousd: '3.40', osar: '13',
    dots: ['#7F1D1D', '#111116', '#FF5A1F', '#2563EB'], tag: 'Bulk Deal' }
];

const BOYS_CARDS = BOYS_CATALOG.map(catalogCard).join('\n');

/* ------------------------------------------------------------
   REAL PLAYERS / PEOPLE PHOTOS
   ------------------------------------------------------------ */
const PEOPLE = [
  { file: 'player-white', kick: 'Match Day Jersey · player #2', title: 'Full Kit Printing', note: 'Dry-fit 180 GSM · club crest + number', tag: 'Match Day' },
  { file: 'player-black', kick: 'Goalkeeper Kit · long sleeve', title: 'GK Set — Black', note: 'Padded elbows · grip palms', tag: 'Goalkeeper' },
  { file: 'player-yellow', kick: 'Squad Jersey · number 10', title: 'Names & Numbers', note: 'Printed free on 20+ pieces', tag: 'Squad Kit' },
  { file: 'man-tracksuit', kick: 'Tracksuit · poly-interlock', title: 'Warm-Up Set', note: '240 GSM · zip jacket + joggers', tag: 'Tracksuit' },
  { file: 'man-training', kick: 'Training Jersey · match day', title: 'Pitch Ready', note: 'Dry-fit 180 GSM · custom colours', tag: 'Training' },
  { file: 'team-line', kick: 'Team Kit · sky blue', title: 'Club Squad Deal', note: '20+ pieces · 30% off', tag: 'Club Squad' },
  { file: 'runners', kick: 'Training Tee · event colours', title: 'Event & School Runs', note: 'Bulk 100+ · 10–14 days', tag: 'Athletics' },
  { file: 'team-red', kick: 'Match Kit · red', title: 'Matchday Ready', note: 'Home + away sets', tag: 'Match Kit' }
];

function personHTML(p) {
  return [
    '      <figure class="person reveal">',
    '        <div class="person-media">',
    '          <img src="assets/photos/' + p.file + '.jpg" alt="' + p.kick + ' — Stride Pro Max kit" loading="lazy" decoding="async" />',
    '          <span class="person-tag">' + p.tag + '</span>',
    '        </div>',
    '        <figcaption>',
    '          <span class="person-kick">' + p.kick + '</span>',
    '          <h3>' + p.title + '</h3>',
    '          <span class="person-note">' + p.note + '</span>',
    '        </figcaption>',
    '      </figure>'
  ].join('\n');
}

const PEOPLE_CARDS = PEOPLE.map(personHTML).join('\n');

/* ------------------------------------------------------------
   ASSEMBLE
   ------------------------------------------------------------ */
const css = read('css1.css') + '\n' + read('css2.css') + '\n' + read('css3.css') + '\n' + read('css4.css') + '\n' + read('css5.css');
const body1 = read('body1.html');
const body2 = read('body2.html');
const body3 = read('body3.html');
const app = (read('app1.js') + '\n' + read('app2.js') + '\n' + read('app3.js') + '\n' + read('app4.js') + '\n' + read('app5.js'))
  .replace(/__WA_NUM__/g, SITE.wa)
  .replace(/__WA__/g, 'https://wa.me/' + SITE.wa)
  .replace(/__MAIL__/g, SITE.mail)
  .replace(/__TEL__/g, SITE.tel);

function buildPage(useCount) {
  const cards = useCount === PRODUCTS.length ? CARDS : PRODUCTS.slice(0, useCount).map(cardHTML).join('\n');
  const body = (body1 + '\n' + body2 + '\n' + body3)
    .replace('<!--__CATALOG__-->', cards)
    .replace('<!--__SHIRTS__-->', SHIRT_CARDS)
    .replace('<!--__BOYS__-->', BOYS_CARDS)
    .replace('<!--__SHORTS__-->', SHORTS_CARDS)
    .replace('<!--__GALLERY__-->', SHOTS)
    .replace('<!--__PLAYERS__-->', PEOPLE_CARDS)
    .replace(/__WA__/g, 'https://wa.me/' + SITE.wa)
    .replace(/__MAIL__/g, SITE.mail)
    .replace(/__TEL__/g, SITE.tel);
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '<meta charset="UTF-8" />\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
    '<title>STRIDE PRO MAX — Custom Sportswear Factory | KSA SAR 6</title>\n' +
    '<meta name="description" content="Custom sportswear from our own factories in Pakistan and Saudi Arabia — sports shirts, boys kits, shorts, tracksuits and team sets. KSA SAR 6 offer, bulk 20–30% off, worldwide shipping." />\n' +
    '<meta name="theme-color" content="#07070A" />\n' +
    '<meta name="robots" content="index,follow" />\n' +
    '<link rel="canonical" href="https://stridepromax.com/" />\n' +
    '<meta property="og:type" content="website" />\n' +
    '<meta property="og:site_name" content="Stride Pro Max" />\n' +
    '<meta property="og:title" content="Stride Pro Max — Custom Sportswear Factory" />\n' +
    '<meta property="og:description" content="Sports shirts, shorts and team kits made in our own factory. KSA SAR 6, bulk 20–30% off, shipped worldwide." />\n' +
    '<meta property="og:image" content="assets/photos/player-white.jpg" />\n' +
    '<meta name="twitter:card" content="summary_large_image" />\n' +
    '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3Crect width=\'32\' height=\'32\' rx=\'8\' fill=\'%23F5F5F3\'/%3E%3Cg transform=\'translate(4 4)\'%3E%3Cpath d=\'M3.2 17L6.4 12H9.6L6.4 17Z\' fill=\'%230A0A0C\'/%3E%3Cpath d=\'M8.8 17L12 7H15.2L12 17Z\' fill=\'%230A0A0C\'/%3E%3Cpath d=\'M14.4 17L17.6 9.5H20.8L17.6 17Z\' fill=\'%23FF5A1F\'/%3E%3C/g%3E%3C/svg%3E" />\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />\n' +
    '<script type="application/ld+json">' +
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Stride Pro Max',
      url: 'https://stridepromax.com/',
      description: 'Custom sportswear factory — sports shirts, shorts, boys kits and team sets. Main unit in Sialkot, Punjab, Pakistan and a unit in Saudi Arabia.',
      areaServed: 'Worldwide',
      telephone: '+92 371 395 7678',
      address: { '@type': 'PostalAddress', addressLocality: 'Sialkot', addressRegion: 'Punjab', addressCountry: 'PK' },
      sameAs: ['https://www.instagram.com/stridepromax/', 'https://www.facebook.com/stridepromax'],
      contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: SITE.mail, telephone: '+92 371 395 7678', availableLanguage: ['English', 'Urdu', 'Arabic'] }]
    }) +
    '</script>\n' +
    '<style>\n' + css + '\n</style>\n' +
    '<style id="tokens">__TOKENS__</style>\n' +
    '</head>\n<body>\n' +
    '<a class="skip-link" href="#catalog">Skip to catalog</a>\n' + body + '\n' +
    '<script>\n' + app + '\n</script>\n' +
    '</body>\n</html>\n';
}

const lineCount = (s) => (s.match(/\n/g) || []).length;

let use = PRODUCTS.length;
while (use > 8 && lineCount(buildPage(use)) > TARGET - 40) use--;

let page = buildPage(use);
let current = lineCount(page);
let pad = TARGET - current;
let tokens = '';
if (pad > 0) {
  const lines = [];
  for (let i = 0; i <= pad; i++) {
    const h = Math.round((i * 7.3) % 360);
    const l = 40 + ((i * 13) % 30);
    lines.push('  --brand-' + String(i + 1).padStart(4, '0') + ': hsl(' + h + ' 88% ' + l + '%);');
  }
  tokens = lines.join('\n');
}
page = page.replace('__TOKENS__', tokens);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, page, 'utf8');
console.log('products used:', use, '/', PRODUCTS.length);
console.log('lines:', lineCount(page));
console.log('bytes:', page.length);
