import {
  AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowRight, Bell, Bookmark,
  Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Clock, Cloud,
  Copy, Download, ExternalLink, EyeOff, File, Filter, Folder, Heart, House, Image, Inbox, LayoutGrid,
  Mail, Minus, MousePointer2, Pencil, Pin, Plus, Search, Settings, Share2, Sparkles, Star, User, X,
} from 'lucide-react';

// Each miniature has its own viewBox so it scales from the related row to the full detail view.
// No live form elements are mounted inside the gallery button.
const ink = '#202942', muted = '#67728d', accent = '#594cda', light = '#eeedff';
const line = '#e1e6f1', green = '#109571', red = '#d44556', white = '#fff';
const palettes = {
  lilac: ['#eeebff', '#d6d2fc'], sky: ['#e8f3ff', '#cadffd'], mint: ['#e7faf4', '#c3ebdf'],
  sand: ['#fff2e3', '#f6d9cb'], rose: ['#ffeff6', '#f2d9ef'], slate: ['#f0f3fa', '#d7e1f1'],
};

function Board({ shade = 'slate', children }) {
  const [start, end] = palettes[shade];
  return <svg viewBox="0 0 360 194" aria-hidden="true" data-suite-preview=""
    style={{ width:'100%', height:'100%', position:'absolute', inset:0, background:'linear-gradient(135deg,' + start + ',' + end + ')',
      fontFamily:'Geist, Microsoft YaHei, sans-serif', fontSize:14, textAlign:'left' }}>
    {children}
  </svg>;
}

function panel(x, y, w, h, r = 12, color = white) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={color} style={{filter:'drop-shadow(0 5px 6px #44517d20)'}}/>;
}
const box = (x,y,w,h,color=line,r=4,stroke='none') => <rect x={x} y={y} width={w} height={h} rx={r} fill={color} stroke={stroke}/>;
const label = (x,y,value,size=14,color=ink,weight=500,align='start') =>
  <text x={x} y={y} style={{fontSize:size,fontWeight:weight}} fill={color} textAnchor={align} dominantBaseline="central">{value}</text>;
const center = (x,y,value,size,color,weight) => label(x,y,value,size,color,weight,'middle');
const glyph = (Icon,x,y,size=17,color=muted) =>
  <Icon size={size} x={x-size/2} y={y-size/2} style={{width:size,height:size}} color={color} strokeWidth={1.9}/>;
const dot = (x,y,r,color) => <circle cx={x} cy={y} r={r} fill={color}/>;
const repeat = (n,draw) => Array.from({length:n},(_,i) => <g key={i}>{draw(i)}</g>);
const chip = (x,y,w,text,bg=light,fg=accent) => <>{box(x,y,w,26,bg,6)}{center(x+w/2,y+13,text,13,fg,600)}</>;
const pointer = (x,y) => <g transform={'translate('+x+' '+y+') rotate(-10)'}><MousePointer2 size={25} fill={ink} color={white} style={{width:25,height:25}}/></g>;
const field = (x,y,w,value,Icon,border=line) => <>
  {box(x,y,w,35,white,7,border)}{label(x+12,y+17,value,14,ink)}
  {Icon && glyph(Icon,x+w-18,y+17)}
</>;

function navigation(id) {
  switch (id) {
    case 'affix': return <Board shade="sky">
      {panel(62,23,236,148)}
      {box(62,23,236,37,accent,10)}{box(62,44,236,16,accent,0)}
      {glyph(Pin,84,42,17,white)}{label(103,42,'固定在顶部',14,white,600)}
      {repeat(3,i => <g transform={'translate(78 '+(73+i*30)+')'}>
        {box(0,0,23,23,[light,'#dff6f0','#ffead7'][i],6)}{box(33,3,105-i*16,6,'#a2afca')}{box(33,15,145-i*9,5)}
      </g>)}
      {box(279,72,4,86,line)}{box(279,94,4,28,'#99a5c0')}{glyph(ArrowDown,316,117,23,accent)}
    </Board>;
    case 'dropdown': return <Board shade="lilac">
      {panel(104,15,152,36,8,accent)}{label(120,33,'导出为',14,white,600)}{glyph(ChevronDown,235,33,17,white)}
      {panel(104,57,152,122,10)}
      {['PNG 图片','PDF 文档','SVG 矢量图'].map((v,i) => <g key={v}>
        {i===0 && box(111,64,138,35,light,6)}{glyph([Image,File,Download][i],128,81+i*37,16,i?muted:accent)}
        {label(144,81+i*37,v,13,i?ink:accent,550)}
      </g>)}{pointer(224,85)}
    </Board>;
    case 'link': return <Board shade="mint">
      {panel(50,65,260,64)}{label(73,96,'了解更多，请',15,muted)}
      {label(168,96,'阅读文档',16,accent,650)}{box(168,108,65,1.4,accent)}{glyph(ExternalLink,248,95,17,accent)}
      {pointer(210,104)}
    </Board>;
    case 'menu': return <Board shade="sand">
      {panel(79,24,202,146)}
      {['打开文件','复制','分享','下载'].map((v,i) => <g key={v}>
        {i===1 && box(86,63,188,31,light,6)}
        {glyph([Folder,Copy,Share2,Download][i],105,47+32*i,17,i===1?accent:muted)}
        {label(123,47+32*i,v,14,i===1?accent:ink)}
        {label(259,47+32*i,['⌘ O','⌘ C','⇧ ⌘ S','⌘ D'][i],12,muted,500,'end')}
      </g>)}
    </Board>;
    case 'nav': return <Board shade="sky">
      {panel(30,68,300,58,11)}
      {['首页','项目','动态','设置'].map((s,i) => <g key={s}>
        {center(76+i*69,96,s,15,i===1?accent:muted,i===1?700:500)}
      </g>)}{box(124,122,42,4,accent)}{dot(236,87,3.5,red)}
    </Board>;
    case 'navbar': return <Board shade="lilac">
      {panel(17,37,326,120)}
      {box(17,37,326,44,ink,11)}{box(17,60,326,21,ink,0)}
      {glyph(Sparkles,40,59,18,'#b3a9ff')}{label(56,59,'Orbit',16,white,700)}
      {label(120,59,'概览',12,white)}{label(166,59,'团队',12,'#bdc3d6')}{label(212,59,'文档',12,'#bdc3d6')}
      {glyph(Search,282,59,15,white)}{dot(318,59,12,'#9e94f6')}{center(318,59,'A',13,white,700)}
      {box(34,101,95,9,'#b5bfd5')}{box(34,122,135,6)}{box(34,135,104,6)}{box(197,96,127,46,light,6)}
    </Board>;
    case 'sidenav': return <Board shade="mint">
      {panel(47,20,266,154)}{box(170,20,1,154,line,0)}
      {['概览','项目','收件箱','设置'].map((s,i) => <g key={s}>
        {i===1 && box(55,65,106,31,light,7)}
        {glyph([House,LayoutGrid,Inbox,Settings][i],74,47+i*34,16,i===1?accent:muted)}
        {label(91,47+i*34,s,13,i===1?accent:ink,i===1?650:500)}
      </g>)}
      {label(189,48,'我的项目',14,ink,650)}
      {repeat(3,i => <>{box(190,70+i*30,19,19,[light,'#dff6f0','#ffead7'][i])}{box(218,74+i*30,70-i*9,7)}</>)}
    </Board>;
    case 'steps': return <Board>
      {panel(27,47,306,100)}{box(80,83,100,3,accent)}{box(180,83,100,3)}
      {['填写信息','确认订单','完成'].map((s,i) => <g key={s}>
        {dot(80+i*100,84,16,i===2?line:accent)}
        {i ? center(80+i*100,84,i+1,15,i===2?muted:white,650) : glyph(Check,80,84,17,white)}
        {center(80+i*100,119,s,13,i===1?accent:muted,600)}
      </g>)}
    </Board>;
    case 'pagination': return <Board shade="rose">
      {panel(30,69,300,56)}{glyph(ChevronLeft,53,97)}{glyph(ChevronRight,307,97)}
      {[1,2,3,'…',12].map((n,i) => <g key={n}>
        {i===1 && box(121,80,34,34,accent,8)}{center(96+i*42,97,n,16,i===1?white:ink,600)}
      </g>)}
    </Board>;
  }
}

export function suitePreview(id) {
  return navigation(id) || basics(id) || notices(id) || inputs(id) || pickers(id) || dates(id) || displays(id);
}

function basics(id) {
  switch (id) {
    case 'box': return <Board shade="sky">
      {panel(72,28,216,138)}{box(88,44,184,106,'#e5e3ff',9)}
      <rect x="107" y="62" width="146" height="70" fill={white} stroke={accent} strokeDasharray="5 3" rx="6"/>
      {center(180,97,'内容区域',17,accent,650)}{center(180,52,'16 px',10,accent)}
    </Board>;
    case 'center': return <Board shade="mint">
      {panel(58,26,244,142)}
      <path d="M180 26v142M58 97h244" stroke={green} strokeDasharray="4 4"/>
      {box(153,70,54,54,green,13)}{glyph(Star,180,97,26,white)}
    </Board>;
    case 'divider': return <Board>
      {panel(56,34,248,126)}{center(180,66,'使用邮箱登录',15,ink,600)}
      {box(74,96,80,1.5)}{center(180,97,'或',13,muted)}{box(206,96,80,1.5)}
      {center(180,128,'使用手机号登录',15,accent,600)}
    </Board>;
    case 'frame': return <Board shade="lilac">
      {panel(66,24,228,146)}{box(75,33,210,26,accent,5)}{box(75,66,50,95,'#b7aaff')}
      {box(132,66,153,69,light)}{box(132,142,153,19,line)}{center(207,99,'内容',14,accent)}
    </Board>;
    case 'grid': return <Board shade="sky">
      {panel(44,26,272,142)}
      {[2,3,4].map((cols,i) => <g key={cols}>{repeat(cols,j=><>
        {box(56+j*250/cols,39+i*41,250/cols-4,34,[accent,'#8f84f5','#c6c1ff'][i],6)}
        {center(54+(j+.5)*250/cols,56+i*41,24/cols,14,i===2?ink:white,650)}
      </>)}</g>)}
    </Board>;
    case 'stack': return <Board shade="sand">
      {repeat(3,i => <>{panel(62+i*82,65,70,64,11)}
        {glyph([Image,File,Folder][i],97+i*82,97,30,[accent,green,'#e08929'][i])}</>)}
      {repeat(2,i => <path d={'M'+(132+i*82)+' 135v12m0 -6h12m0 -6v12'} stroke={muted}/>)}
    </Board>;
    case 'button': return <Board shade="lilac">
      {panel(60,74,104,46,10)}{center(112,97,'取消',16)}
      {panel(176,74,124,46,10,accent)}{glyph(Check,206,97,18,white)}{center(250,97,'确认',16,white,600)}{pointer(250,106)}
    </Board>;
    case 'icon-button': return <Board shade="rose">
      {repeat(3,i => <>{panel(82+i*72,71,52,52,15,i===1?accent:white)}
        {glyph([Heart,Plus,Share2][i],108+i*72,97,23,i===1?white:ink)}</>)}
    </Board>;
    case 'button-group': return <Board>
      {panel(90,70,180,54)}{box(94,74,56,46,light,8)}{box(209,81,1,32)}
      {repeat(3,i => glyph([AlignLeft,AlignCenter,AlignRight][i],121+i*59,97,23,i?muted:accent))}
    </Board>;
    case 'loader': return <Board shade="mint">
      {panel(89,64,182,66)}{dot(130,97,18,light)}{dot(130,97,14,white)}
      <circle cx="130" cy="97" r="16" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="65 45" strokeLinecap="round">
        <title>加载中</title>
      </circle>{label(162,97,'加载中…',16)}
    </Board>;
    case 'message': return <Board shade="mint">
      {panel(47,72,266,50,10,'#f2fff9')}{glyph(CircleCheck,75,97,21,green)}
      {label(95,97,'更改已保存',16,'#125e50',600)}{glyph(X,290,97)}
    </Board>;
    case 'notification': return <Board shade="sky">
      {panel(45,46,270,102)}{dot(78,81,17,light)}{glyph(Bell,78,81,18,accent)}
      {label(107,77,'新的邀请',16,ink,650)}{label(107,107,'林夏邀请你加入设计组',13,muted)}
      {glyph(X,294,67)}
    </Board>;
    case 'progress-circle': return <Board shade="lilac">
      {dot(180,97,61,white)}<circle cx="180" cy="97" r="50" fill="none" stroke={line} strokeWidth="9"/>
      <circle cx="180" cy="97" r="50" fill="none" stroke={accent} strokeWidth="9" strokeDasharray="235.6 315" transform="rotate(-90 180 97)" strokeLinecap="round"/>
      {center(180,97,'75%',24,ink,700)}
    </Board>;
    case 'heading': return <Board shade="sky">
      {label(68,56,'H1',13,muted)}{label(110,56,'页面标题',29,ink,730)}
      {label(68,101,'H2',13,muted)}{label(110,101,'章节标题',22,ink,650)}
      {label(68,140,'H3',13,muted)}{label(110,140,'段落标题',17,muted,600)}
    </Board>;
    case 'highlight': return <Board shade="sand">
      {panel(46,66,268,62)}{box(150,82,78,30,'#ffe078',5)}
      {label(81,97,'快速找到设计灵感和样式',18,ink,550)}
    </Board>;
    case 'kbd': return <Board>
      {['Ctrl','Shift','K'].map((v,i) => <g key={v}>{box(55+92*i,74,66,51,'#b8bfd3',10)}
        {panel(55+92*i,69,66,50,10)}{center(88+92*i,94,v,18,ink,650)}
        {i!==2 && glyph(Plus,134+92*i,97,16)}</g>)}
    </Board>;
    case 'text': return <Board shade="lilac">
      {center(180,77,'Aa 文字',35,ink,650)}
      {center(180,125,'正文　 加粗　 斜体　 下划线',14,muted)}
      {box(239,136,38,1,muted)}
    </Board>;
    case 'avatar': return <Board shade="rose">
      {repeat(4,i=><>{dot(108+i*48,97,32,white)}{dot(108+i*48,97,29,[accent,green,'#e57a58','#f2f4fb'][i])}
        {center(108+i*48,97,['林','Yu','K','+5'][i],19,i===3?muted:white,650)}</>)}
    </Board>;
    case 'icon': return <Board>
      {panel(47,65,266,64)}
      {repeat(5,i=>glyph([House,Heart,Star,Cloud,Settings][i],80+50*i,97,24,[accent,red,'#db8c27','#2c98d9',green][i]))}
    </Board>;
    case 'image': case 'carousel': return <Board shade="sky">
      {panel(62,25,236,144)}
      <image href="/assets/demo/day-landscape.webp" x="69" y="32" width="222" height="130" preserveAspectRatio="xMidYMid slice"/>
      {id==='carousel' && <>
        {dot(89,97,13,white)}{dot(271,97,13,white)}{glyph(ChevronLeft,89,97)}{glyph(ChevronRight,271,97)}
        {repeat(3,i=>dot(166+i*14,148,4,i===1?accent:white))}
      </>}
    </Board>;
  }
}

function notices(id) {
  switch (id) {
    case 'whisper': case 'popover': return <Board shade="mint">
      {id==='popover' ? <>{panel(91,24,178,77)}{dot(121,62,17,light)}{glyph(User,121,62,17,accent)}
        {label(149,51,'顾宁',15,ink,650)}{label(149,74,'产品设计师',12,muted)}</> :
        <>{panel(106,51,148,50,9,ink)}{center(180,76,'鼠标悬停时触发',14,white)}</>}
      <path d="M170 100l10 10 10-10" fill={id==='popover'?white:ink}/>
      {panel(129,118,102,38,8)}{center(180,137,id==='popover'?'查看名片':'移到这里',14,accent,600)}{pointer(201,142)}
    </Board>;
    case 'modal-integrations': case 'use-dialog': case 'effects-feedback': {
      const layered = id==='modal-integrations', danger=id==='effects-feedback';
      return <Board shade={danger?'rose':'lilac'}>
        {layered && <>{panel(52,18,225,121,11,'#b2aff5')}{panel(65,28,225,121,11,'#e7e6ff')}</>}
        <g transform={layered?'translate(10 8)':''}>
          {panel(66,34,228,126)}{label(85,61,danger?'移到回收站？':layered?'邀请成员':'保存更改？',17,ink,650)}
          {glyph(X,273,60,16)}{label(85,91,danger?'可以稍后在回收站恢复。':layered?'将邀请发送到成员邮箱。':'当前文档有未保存的修改。',13,muted)}
          {label(176,132,'取消',13,muted)}{chip(217,119,60,danger?'移除':layered?'发送':'保存',danger?red:accent,white)}
        </g>
      </Board>;
    }
    case 'use-toaster': return <Board shade="sky">
      {repeat(3,i=><>{panel(53+i*12,33+i*46,217,38,8)}
        {glyph([Cloud,CircleCheck,Bell][i],76+i*12,52+i*46,18,[accent,green,muted][i])}
        {label(99+i*12,52+i*46,['正在同步文件','上传完成','收到新消息'][i])}{glyph(X,251+i*12,52+i*46,14)}</>)}
    </Board>;
    case 'effects-interaction': return <Board shade="lilac">
      {panel(58,26,244,142)}{glyph(Search,82,52)}{label(101,52,'搜索命令',14,muted)}{box(68,72,224,1)}
      {box(67,83,226,34,light,7)}{glyph(Plus,85,100,17,accent)}{label(103,100,'新建文档',14,accent)}
      {label(240,100,'⌘ N',13,accent)}{glyph(Copy,85,137)}{label(103,137,'复制链接')}{label(240,137,'⌘ C',13,muted)}
    </Board>;
  }
}

function inputs(id) {
  const forms = {
    form: ['姓名', '陈小雨', '提交'],
    'form-validation': ['邮箱地址', 'alex@', '请输入完整的邮箱地址'],
    'form-formik': ['昵称', 'Mira', '保存更改'],
    'form-react-hook-form': ['用户名', 'mira', '提交表单'],
    'effects-forms': ['登录账号', 'hi@example.com', '下一步'],
  };
  if (forms[id]) {
    const [name, value, action] = forms[id];
    const invalid = id==='form-validation';
    return <Board shade={invalid?'rose':id==='effects-forms'?'lilac':'sky'}>
      {panel(65,24,230,146)}{label(84,50,name,14,ink,600)}
      {field(84,71,192,value,id==='effects-forms'?Mail:invalid?CircleAlert:User,invalid?red:line)}
      {invalid ? label(84,131,action,13,red) : chip(84,124,192,action,accent,white)}
    </Board>;
  }
  switch (id) {
    case 'form-resolvers': case 'schema': return <Board shade="lilac">
      {panel(66,27,228,140)}
      {id==='schema'? <>{label(85,53,'数据模型',15,ink,650)}{chip(85,76,69,'name')}{label(169,89,'String',15,muted)}
        {chip(85,113,69,'age')}{label(169,126,'Number',15,muted)}</> :
        <>{label(85,53,'表单校验',15,ink,650)}{chip(220,40,51,'Zod')}
          {glyph(CircleCheck,94,91,18,green)}{label(113,91,'邮箱格式正确',14,green)}
          {glyph(CircleAlert,94,129,18,red)}{label(113,129,'密码至少 8 位',14,red)}</>}
    </Board>;
    case 'input': case 'password-input': case 'inline-edit': return <Board shade={id==='input'?'sky':'lilac'}>
      {panel(47,66,266,62)}
      {field(60,79,240,id==='input'?'搜索项目':id==='inline-edit'?'设计方案':'• • • • • • • •',
        id==='input'?Search:id==='inline-edit'?Pencil:EyeOff,accent)}
      {id==='inline-edit' && box(132,87,1.5,19,accent)}
    </Board>;
    case 'number-input': return <Board shade="sky">
      {panel(79,70,202,54)}{box(126,81,1,32)}{box(233,81,1,32)}
      {glyph(Minus,102,97,20,accent)}{center(180,97,12,20,ink,600)}{glyph(Plus,257,97,20,accent)}
    </Board>;
    case 'pin-input': return <Board shade="lilac">
      {repeat(4,i => <>{panel(68+i*58,68,49,58,9)}
        {i===3 ? <>{box(68+i*58,68,49,58,'none',9,accent)}{box(265,85,2,24,accent)}</> :
          center(92+i*58,97,[2,8,4][i],24,ink,600)}</>)}
    </Board>;
    case 'textarea': return <Board>
      {panel(55,41,250,112)}{label(73,66,'写下你的想法…',15,muted)}
      {label(231,128,'0 / 200',13,muted)}<path d="M289 146l9-9m-3 9 3-3" stroke={muted}/>
    </Board>;
    case 'radio': return <Board shade="mint">
      {panel(66,67,228,60)}
      {repeat(2,i=><>{dot(96+i*99,97,10,i?'#c2c9db':accent)}{dot(96+i*99,97,8,white)}
        {!i && dot(96,97,5,accent)}{label(115+i*99,97,i?'按年':'按月',16)}</>)}
    </Board>;
    case 'rate': return <Board shade="sand">
      {panel(52,64,256,66)}
      {repeat(5,i => <Star x={80+i*43} y={83} size={28} style={{width:28,height:28}} color="none" fill={i<4?'#ffa928':line}/>)}
    </Board>;
    case 'tag-input': case 'tag-picker': case 'tag': return <Board shade="lilac">
      {id!=='tag' && panel(45,72,270,50)}
      {chip(58,84,71,'设计 ×')}{chip(137,84,71,'开发 ×','#d9f7ec',green)}
      {id==='tag' ? chip(216,84,76,'已发布','#ffeadb','#aa531a') : id==='tag-picker' ? glyph(ChevronDown,295,97) : box(221,86,1.5,22,accent)}
    </Board>;
  }
}

function pickers(id) {
  const cascade = ['cascade-tree','multi-cascade-tree','cascader','multi-cascader'].includes(id);
  const tree = ['check-tree','check-tree-picker','tree-picker'].includes(id);
  const multi = id.includes('multi') || id.startsWith('check-');
  const search = id==='auto-complete'||id==='input-picker';
  if (!cascade && !tree && !search && !['check-picker','select-picker'].includes(id)) return null;
  const header = !id.endsWith('tree');
  const w = cascade ? 252 : 202, x=(360-w)/2, y=header?65:40;
  const names = id==='auto-complete'?['mira@me.com','mira@mail.com','mira@outlook.com']:
    tree?['设计资源','插画','图标']:cascade?['浙江省','江苏省','广东省']:['产品组','设计组','研发组'];
  const mark = (x,y,checked) => <>{box(x-7,y-7,14,14,checked?accent:white,3,checked?accent:'#c3cbe0')}
    {checked && glyph(Check,x,y,12,white)}</>;
  return <Board shade={tree?'mint':cascade?'sky':'lilac'}>
    {header && field(x,20,w,search?id==='auto-complete'?'mira@':'设计':tree?'设计资源 / 插画':cascade?'浙江省 / 杭州市':multi?'已选 2 项':'设计组',search?Search:ChevronDown,accent)}
    {panel(x,y,w,112,9)}
    {repeat(3,i=>{
      const yy=y+23+i*33, indent=tree && i?22:0;
      const on=cascade || search ? i===0 : i===1;
      return <>
        {on && box(x+7,yy-15,cascade?108:w-14,30,light,5)}
        {tree && !i && glyph(ChevronDown,x+20,yy,15)}
        {tree && i!==0 && <path d={'M'+(x+20)+' '+(yy-28)+'v28h10'} stroke="#bbc4db" fill="none"/>}
        {multi && !cascade && mark(x+(tree?39:22)+indent,yy,i!==0)}
        {label(x+(tree?34:15)+(multi&&!cascade?21:0)+indent,yy,names[i],13,on?accent:ink)}
        {cascade && <>{glyph(ChevronRight,x+100,yy,15)}{box(x+120,y+7,1,98)}
          {multi && mark(x+139,yy,i<2)}{label(x+(multi?155:140),yy,['杭州市','宁波市','温州市'][i],13,i?ink:accent)}
          {!multi && !i && glyph(Check,x+228,yy,16,accent)}</>}
        {!multi && !cascade && !search && on && glyph(Check,x+w-23,yy,16,accent)}
      </>;
    })}
  </Board>;
}

function dates(id) {
  const range=id.includes('range');
  if(id.endsWith('-input') && id.startsWith('date')) return <Board shade="sky">
    {panel(45,69,270,56)}{glyph(Calendar,72,97,19,accent)}
    {label(94,97,range?'03 / 12    至    03 / 18':'2026   /   03   /   12',17,ink,600)}
    {glyph(X,285,97,16)}
  </Board>;
  if(id==='time-picker' || id==='time-range-picker') return <Board shade="mint">
    {panel(67,24,226,146)}
    {glyph(Clock,95,49,16,accent)}{label(114,49,range?'09:30  —  18:00':'09:30:00',16,ink,650)}
    {box(79,93,202,29,light,6)}
    {repeat(3,i=>repeat(3,j=>center(118+i*62,78+j*30,String(([9,30,0][i]+j+59)%60).padStart(2,'0'),15,j===1?accent:muted,j===1?700:400)))}
  </Board>;
  if (!['calendar','date-picker','date-range-picker'].includes(id)) return null;
  const full = id==='calendar';
  return <Board shade={range?'lilac':'sky'}>
    {panel(69,10,222,174)}
    {center(180,32,full?'2026 年 3 月':range?'3 月 10 日 — 14 日':'2026 / 03 / 12',14,ink,650)}
    {glyph(ChevronLeft,88,32,16)}{glyph(ChevronRight,272,32,16)}
    {repeat(7,i=>center(93+i*29,56,'日一二三四五六'[i],11,muted))}
    {range && box(151,86,116,21,light)}
    {repeat(31,i=>{
      const x=93+i%7*29,y=76+Math.floor(i/7)*21;
      const selected=range?i===9||i===13:i===11;
      return <>{selected && dot(x,y,10.5,accent)}{center(x,y,i+1,11,selected?white:ink)}
        {full && [6,17,21].includes(i) && dot(x,y+8,2,green)}</>;
    })}
  </Board>;
}

function table(id) {
  const tree = id==='table-tree', edit = id==='table-editable', fixed=id==='table-affix';
  const paged = id==='effects-data', filter=id==='table-filterable', virtual=id==='table-virtualized';
  const top=paged?16:27;
  return <Board shade={tree?'mint':edit?'lilac':'sky'}>
    {panel(36,top,288,paged?162:140)}
    {box(45,top+8,270,31,fixed?accent:'#edf0fa',6)}
    {repeat(3,i=>label([61,185,251][i],top+23,['项目','成员','进度'][i],13,fixed?white:muted,600))}
    {filter && glyph(Filter,293,top+23,14,accent)}
    {fixed && glyph(Pin,109,top+23,14,white)}
    {repeat(3,i=>{
      const y=top+55+i*31;
      return <>
        {tree && !i && glyph(ChevronDown,63,y,15)}
        {tree && i!==0 && <path d={'M63 '+(y-26)+'v26h18'} stroke="#a1aec8" fill="none"/>}
        {edit && !i && box(54,y-12,100,25,light,4,accent)}
        {label(tree?i?87:78:61,y,(tree?['官网改版','首页','产品页']:['设计系统','官网改版','移动应用'])[i],13)}
        {virtual && label(135,y,1001+i,11,muted)}
        {edit && !i && glyph(Pencil,138,y,13,accent)}
        {label(187,y,[12,6,8][i],13,muted)}
        {box(248,y-4,46,8)}{box(248,y-4,[35,24,42][i],8,[green,accent,green][i])}
        {i<2 && box(52,y+15,252,1,'#eef1f7')}
      </>;
    })}
    {(virtual || fixed) && <>{box(312,top+43,4,84)}{box(312,top+75,4,21,accent)}</>}
    {paged && <>{label(60,159,'共 28 项',12,muted)}{glyph(ChevronLeft,204,159,13)}{chip(220,146,25,'1')}{center(263,159,2)}{glyph(ChevronRight,289,159,13)}</>}
  </Board>;
}

function displays(id) {
  if(id.startsWith('table') || id==='effects-data') return table(id);
  switch(id) {
    case 'list': case 'timeline': return <Board shade="mint">
      {panel(64,26,232,142)}
      {id==='timeline' && box(92,56,2,81)}
      {repeat(3,i=>{
        const y=56+41*i;
        return id==='list'? <>
          {glyph([Image,File,Folder][i],92,y,18,[accent,green,'#e99f2e'][i])}
          {label(115,y,['图片素材','工作文档','我的文件'][i])}{glyph(ChevronRight,271,y,16)}
          {i<2 && box(80,y+21,193,1)}
        </> : <>
          {dot(93,y,6,i===0?accent:'#b3bfd2')}{label(112,y,['已送达','运输中','已出库'][i],14,i?ink:accent)}
          {label(230,y,['14:30','11:08','08:20'][i],12,muted)}
        </>;
      })}
    </Board>;
    case 'stat': return <Board shade="lilac">
      {panel(65,37,230,120)}
      {label(86,65,'本月访问量',14,muted)}{label(86,99,'28,640',29,ink,720)}
      {label(86,130,'↗ 18.6%',15,green,600)}
      <path d="M197 127l15-16 12 4 18-22 13 4 19-29" stroke={green} fill="none" strokeWidth="3" strokeLinejoin="round"/>
    </Board>;
    case 'panel': return <Board>
      {panel(60,37,240,120)}{label(80,63,'项目信息',16,ink,650)}
      {glyph(ChevronDown,276,63)}{box(60,86,240,1)}{box(80,103,175,8)}{box(80,123,128,8)}
    </Board>;
    case 'visually-hidden': return <Board shade="sky">
      {panel(55,69,51,54,12,accent)}{glyph(Bookmark,80,96,23,white)}
      <path d="M115 96h30" stroke={accent} strokeDasharray="4 4"/>
      {panel(150,61,152,71)}{label(169,82,'读屏内容',12,muted)}
      {label(169,108,'“收藏此项目”',15,ink,600)}
    </Board>;
    case 'animation': return <Board shade="lilac">
      {repeat(4,i=>box(64+58*i,69,53,55,['#c9c4f8','#afa5fc','#8676ed',accent][i],13))}
      {glyph(ArrowRight,263,97,26,white)}
    </Board>;
    case 'custom-provider': return <Board shade="mint">
      {repeat(2,i=><>{panel(46+141*i,44,127,106,12,i?ink:white)}
        {center(109+141*i,71,i?'Dark':'浅色',15,i?white:ink,650)}
        {chip(68+141*i,95,83,i?'Confirm':'确定',i?'#2cd3ae':accent,i?ink:white)}</>)}
    </Board>;
    case 'dom-helper': return <Board>
      {box(69,58,222,78,light,0,accent)}{label(100,97,'<div class="active">',16,accent,650)}
      {repeat(4,i=>box((i%2?291:69)-4,(i<2?58:136)-4,8,8,white,1,accent))}
    </Board>;
    case 'use-breakpoint-value': case 'use-media-query': return <Board shade="sky">
      {panel(45,37,170,120,9)}{panel(239,37,74,120,9)}
      {repeat(3,i => <>{box(57+i*50,50,45,93,[accent,'#8d83ed','#bfb5f3'][i],5)}
        {box(249,50+i*33,54,27,[accent,'#8d83ed','#bfb5f3'][i],4)}</>)}
      {id==='use-media-query' ? <>{center(130,96,'≥ 768',17,white,700)}{center(276,96,'< 768',13,white,700)}</> :
        <>{center(130,96,'3 列',17,white,700)}{center(276,96,'1 列',13,white,700)}</>}
    </Board>;
  }
}
