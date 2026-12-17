import pro from '../pro/data/pro-detail.json';
import posters from '../data/free-previews.json';

// Original layout studies for the 20 blocks whose manifest has no capture.
// Reference the existing local effect assets by slug, never the external product.
const art = {
  'hero-25': ['Voxel', 'Make waves.', 'chroma-current'],
  'hero-26': ['Orbit', 'Deploy globally.', 'globe', 'split'],
  'hero-27': ['Studio No. 8', 'Form in motion', 'satin-ridges', 'editorial'],
  'hero-28': ['Botanica', 'Living spaces.', null, 'plant'],
  'hero-29': ['Metric', 'See every drop.', 'spiral-funnel', 'split'],
  'hero-30': ['Runway', '$24,680', 'terminal-rain', 'spend'],
  'hero-31': ['Solstice', 'Chase the eclipse', 'horizon-bloom', 'timeline'],
  'hero-32': ['Exposure', 'Light trails', 'long-exposure', 'dial'],
  'hero-33': ['Connect', 'Work in sync.', 'photon-knot', 'signup'],
  'hero-34': ['Tides', 'North Shore', 'gradient-waves', 'surf'],
  'features-14': ['Flow', 'One continuous pipeline', 'axial-beam', 'pipeline'],
  'features-15': ['Signal', 'Threat detection', null, 'radar'],
  'features-16': ['Prism', 'One workspace', 'luminous-filaments', 'panels'],
  'features-17': ['Meridian', 'Around the world', 'horizon-bloom', 'zones'],
  'stats-16': ['Universe', 'Teams worldwide', 'galaxy', 'teams'],
  'stats-17': ['Beacon', 'Annual volume', 'luminous-filaments', 'volume'],
  'stats-18': ['Checkout', 'Daily traffic', 'landscape', 'traffic'],
  'about-13': ['Collective', 'Curiosity', 'grainient', 'values'],
  'about-14': ['Atelier', 'In the studio', '/assets/demo/person.webp', 'photo'],
  'about-15': ['Side B', 'Independent sound', null, 'record'],
};

const assets = new Map(pro.components.map(item => [item.slug, item.preview]));
const cover = (file,x=0,y=0,w=360,h=194) => <image href={file} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice"/>;
const text = (x,y,value,size=10,weight=500,anchor='start') =>
  <text x={x} y={y} fill="currentColor" style={{fontSize:size, fontWeight:weight}} textAnchor={anchor}>{value}</text>;

export function BlockPreview({ slug }) {
  const [brand, title, asset, kind] = art[slug];
  const url = assets.get(asset) || posters[asset]?.poster || asset;
  const split = ['split','signup','plant','dial','radar','photo','record'].includes(kind);
  const paper = ['photo','plant','record'].includes(kind);
  const colors = ['#8a79ff','#56cbca','#ffac70'];
  const dark = '#10111a';
  const fg = paper ? dark : 'white';
  const stats = { teams:'48,290',volume:'$2.8B',traffic:'12,408' }[kind];
  return <svg viewBox="0 0 360 194" aria-hidden="true" data-block-preview={slug}
    style={{position:'absolute',inset:0,width:'100%',height:'100%',background:paper?'#f8edd9':dark,color:fg,fontFamily:'Geist, sans-serif'}}>
    {url && kind!=='photo' && (split?cover(url,182,0,178,194):cover(url))}
    {url && kind!=='photo' && <rect width="360" height="194" fill="#080918" opacity=".21"/>}
    {text(21,24,brand,12,700)}
    {text(337,24,'About      Contact',9,500,'end')}
    {kind==='plant' && <>
      {Array.from({length:9},(_,i) => <g key={i} transform={'rotate('+(i-4)*17+' 264 137)'}>
        <path d="M264 136 Q240 93 264 42 Q286 95 264 136" fill={['#72924b','#304d36','#51754b'][i%3]}/>
        <path d="M264 136V62" stroke="#b7cd84" strokeWidth="1"/>
      </g>)}
      <path d="M231 125h66l-9 50h-48Z" fill="#c8774a"/>
    </>}
    {kind==='photo' && [-13,7].map((r,i)=><g key={r} transform={'rotate('+r+' 266 105)'}>
      <rect x={202+i*20} y="43" width="94" height="124" fill="white" stroke="#d6c1af"/>
      {cover(url,207+i*20,48,84,99)}
    </g>)}
    {kind==='record' && <>
      <circle cx="279" cy="108" r="66" fill="#201e25"/>
      {Array.from({length:8},(_,i)=><circle key={i} cx="279" cy="108" r={24+i*5.3} fill="none" stroke="#48434f"/>)}
      <circle cx="279" cy="108" r="17" fill="#f7744c"/><circle cx="279" cy="108" r="3" fill="white"/>
      {colors.map((c,i)=><rect key={c} x="182" y="72" width="80" height="100" fill={c} transform={'rotate('+(i-2)*12+' 262 172)'}/>)}
    </>}
    {kind==='radar' && <>
      {[22,44,66].map(r=><circle key={r} cx="263" cy="108" r={r} fill="#50eead10" stroke="#50eead88"/>)}
      <path d="M263 108l46-47a66 66 0 0 1 19 36Z" fill="#50eead77"/>
      <circle cx="237" cy="120" r="4" fill="#50eead"/><circle cx="301" cy="95" r="3" fill="#50eead"/>
    </>}
    {['pipeline','zones','panels'].includes(kind) ? <>
      {text(180,65,title,21,680,'middle')}
      {kind==='pipeline' && <path d="M68 121h224" stroke="#95c6ff" strokeWidth="2" strokeDasharray="4 3"/>}
      {colors.map((c,i)=><g key={c}>
        <rect x={26+106*i} y="84" width="96" height="75" rx="9" stroke={c} strokeOpacity=".7" fill="#171927" fillOpacity=".87"/>
        {kind==='zones' ? text(74+i*106,115,['08:00','12:00','18:00'][i],18,630,'middle') :
          <path d={kind==='pipeline'?'M-9 0H9M3 -6l6 6-6 6':'M-15 7Q-6 -12 0 0T15 -7'}
            transform={'translate('+(74+i*106)+' 109)'} stroke={c} strokeWidth="3" fill="none"/>}
        {text(74+i*106,140,({zones:['London','Dubai','Tokyo'],pipeline:['Upload','Process','Deliver'],panels:['Design','Build','Launch']})[kind][i],12,600,'middle')}
      </g>)}
    </> : stats ? <>
      {text(23,76,title,14)}{text(21,119,stats,40,730)}
      {kind!=='teams' && [17,23,14,31,25,42,32,15,21,27,44,35,29,49,34,42].map((h,i)=>
        <rect key={i} x={23+20*i} y={175-h} width="14" height={h} rx="2" fill={i===13?'#fbad6e':'#bac2ff'} opacity={.5+i/34}/>)}
    </> : <>
      <g style={['editorial','photo','plant'].includes(kind)?{fontFamily:'Georgia,serif',fontStyle:'italic'}:undefined}>
        {text(split?20:180,kind==='values'?111:92,title,kind==='values'?45:split?16:28,670,split?'start':'middle')}
      </g>
      {kind==='dial' && <g>
        {Array.from({length:36},(_,i)=><path key={i} d="M267 53v10" stroke="white" transform={'rotate('+i*10+' 267 109)'}/>)}
        {text(267,114,'1/60',16,650,'middle')}
      </g>}
      {kind==='timeline'? <>
        <path d="M58 151H302" stroke="#ffffffaf" strokeWidth="2"/><circle cx="205" cy="151" r="5" fill="white"/>
      </> : kind==='spend' || kind==='surf' || kind==='values' ?
        text(180,135,({spend:'Monthly spend',surf:'2.4 m     /     14 s     /     NW',values:'What we believe'})[kind],12,500,'middle') :
        <g transform={'translate('+(split?20:137)+' 111)'}>
          <rect width={kind==='signup'?138:86} height="25" rx="12.5" fill={fg}/>
          <text x="13" y="16" style={{fontSize:10, whiteSpace:'pre'}} fill={paper?'#fff':dark}>{kind==='signup'?'Your email             →':'Explore   →'}</text>
        </g>}
    </>}
  </svg>;
}

export const hasBlockPreview = slug => Object.hasOwn(art, slug);
