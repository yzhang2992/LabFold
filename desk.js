(()=>{
const {handlers,state,B,field,lab,area,num,choice,table,download,exportTable,saveProject}=Studio
const txt=(s,n)=>download(new Blob([s],{type:'text/plain;charset=utf-8'}),n)
const val=k=>$(k).value.trim(),act=(id,fn)=>$(id).onclick=()=>{try{fn()}catch(e){$('resultBox').textContent=L('请检查输入','Check input')+' · '+e.message}}
function desk(items,buttons='',onchange=()=>{}){
 let key=page,s=state[key]??={}
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+items.map(([id,t,v='',type='text'])=>lab(t,Array.isArray(type)?choice(id,type,s[id]??v):type==='area'?area(id,s[id]??v):field(id,s[id]??v,type))).join('')+'<div class="actions">'+buttons+'</div></div><div class="panel"><div id="resultBox"></div><div id="extras"></div></div></div>'
 $('workspaceActions').innerHTML=B('storeIt',L('保存项目','Save project'),false,'save')
 $('storeIt').onclick=()=>saveProject({[key]:s})
 for(let [id] of items){s[id]=$(id).value;$(id).oninput=()=>{s[id]=$(id).value;onchange(s)}}
 onchange(s);return s
}
const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')
const weights='1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.9984 20.18 22.99 24.305 26.982 28.085 30.974 32.06 35.45 39.948 39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.63 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.224 92.906 95.95 98 101.07 102.906 106.42 107.868 112.414 114.818 118.71 121.76 127.6 126.904 131.293 132.905 137.327 138.905 140.116 140.908 144.242 145 150.36 151.964 157.25 158.925 162.5 164.93 167.259 168.934 173.045 174.967 178.49 180.948 183.84 186.207 190.23 192.217 195.084 196.967 200.592 204.38 207.2 208.98 209 210 222 223 226 227 232.038 231.036 238.029 237 244 243 247 247 251 252 257 258 259 266 267 268 269 270 277 278 281 282 285 286 289 290 293 294 294'.split(' ').map(Number)
function mass(str){
 let total=0
 for(let part of str.replace(/\s/g,'').split(/[·.]/)){
 let k=part.match(/^\d+/)?.[0]||'',a=part.slice(k.length),stack=[0]
 if(!a)throw Error(part)
 while(a){
 let m=a.match(/^([A-Z][a-z]?|\(|\))(\d*)/);if(!m)throw Error(a)
 let [,x,n]=m;a=a.slice(m[0].length)
 if(x==='('&&!n){stack.push(0);continue}
 let w=x===')'?stack.pop():weights[symbols.indexOf(x)]
 if(!stack.length||!w||n&&+n===0)throw Error(x)
 stack[stack.length-1]+=w*(+n||1)
 }
 if(stack.length!==1||k&&+k===0)throw Error('()')
 total+=stack[0]*(+k||1)
 }
 return total
}
handlers.chem=()=>{
 let aa='ARNDCQEGHILKMFPSTWYV',w=[71.079,156.188,114.104,115.089,103.139,128.131,129.116,57.052,137.141,113.16,113.16,128.174,131.193,147.177,97.117,87.078,101.105,186.213,163.176,99.133]
 let s=desk([['formula',L('化学式','Formula'),'Ca(OH)2'],['protein',L('氨基酸单字母序列','Amino acid sequence'),'','area']],B('mw',L('计算','Calculate'),true))
 let cols=[1,18,1,2,13,14,15,16,17,18,1,2,13,14,15,16,17,18]
 $('extras').innerHTML='<details open><summary>'+L('元素周期表 · 点击添加','Periodic table · click to insert')+'</summary><small>'+L('近似原子量，部分放射性元素使用代表性质量数。','Approximate weights, with representative mass numbers for some radioactive elements.')+'</small><div class="periodic">'+symbols.map((x,i)=>{let z=i+1,c=cols[i]||(z<55?(z-19)%18+1:z<87?z-54-(z>71?14:0):z-86-(z>103?14:0)),r=z<=2?1:z<=10?2:z<=18?3:z<=36?4:z<=54?5:z<=86?6:7;if(z>=57&&z<=71||z>=89&&z<=103){c=z-(z<80?54:86);r=z<80?8:9}return '<button style="grid-area:'+r+'/'+c+'" title="'+z+' · '+weights[i]+'" id="atom'+i+'">'+x+'</button>'}).join('')+'</div></details>'+table([['AA','Residue (Da)','Class'],...[...aa].map((x,i)=>[x,w[i],'DE'.includes(x)?'Acidic':'RHK'.includes(x)?'Basic':'STNQCY'.includes(x)?'Polar':'Nonpolar'])])
 symbols.forEach((x,i)=>$('atom'+i).onclick=()=>{s.formula=$('formula').value+=x;$('mw').click()})
 act('mw',()=>{
 let p=s.protein.replace(/\s/g,'').toUpperCase(),o=s.formula?num(mass(s.formula))+' g/mol':''
 if(p){
 if([...p].some(x=>!aa.includes(x)))throw Error('AA')
 let m=18.015+[...p].reduce((t,x)=>t+w[aa.indexOf(x)],0),lo=0,hi=14
 for(let i=0;i<48;i++){let h=(lo+hi)/2,f=k=>1/(1+10**(h-k)),q=f(9.69)+f(2.34)-1
 for(let [x,k] of Object.entries({D:3.86,E:4.25,C:8.33,Y:10.07,K:10.53,R:12.48,H:6}))q+=(p.split(x).length-1)*(f(k)-Number('DECY'.includes(x)))
 if(q>0)lo=h;else hi=h}
 o+=' · '+num(m)+' Da · pI ≈ '+num(lo)+' · '+L('未修饰单链，通用 pKa 估算','Unmodified chain, generic pKa estimates')
 }
 $('resultBox').textContent=o
 });$('mw').click()
}
handlers.equations=()=>{
 const s=desk([['fn','f(x) = 0','x^2-2'],['lo','x min','0','number'],['hi','x max','2','number'],['at','x','1','number'],['sig','σx','0.1','number'],['digits',L('有效数字','Significant digits'),4,'number'],['tex','LaTeX','y=\\sqrt{x^2+1}','area']],B('solveFn',L('求根与误差传播','Root & uncertainty'),true)+B('typeset','LaTeX')+B('svgEq','SVG'))
 act('solveFn',()=>{
 let a=+s.lo,b=+s.hi,x=+s.at,f=x=>safeMath(s.fn,{x}),u=f(a),v=f(b),r='—'
 if(a<b&&u*v<=0){for(let i=0;i<70;i++){let m=(a+b)/2;if(f(m)*u<=0)b=m;else a=m}if(Math.abs(f(b))<1e-7)r=num(b)}
 let y=f(x),d=math.derivative(s.fn,'x').evaluate({x})
 $('resultBox').innerHTML=table([['x*', 'f(x)','Scientific','σy ≈ |f′(x)| σx'],[r,y.toPrecision(+s.digits),y.toExponential(+s.digits-1),Math.abs(d*s.sig)]])+'<small>'+L('求根要求区间内连续且两端异号。','Root finding needs continuity and a sign change.')+'</small>'
 })
 act('typeset',()=>{if(!window.MathJax?.tex2svg)return;$('extras').replaceChildren(MathJax.tex2svg(s.tex))})
 act('svgEq',()=>{let svg=$('extras').querySelector('svg');if(svg)txt(svg.outerHTML,'formula.svg')})
 $('solveFn').click();$('typeset').click()
}

handlers.cite=()=>{
 let s=desk([['doi','DOI'],['authors',L('作者，用分号分隔','Authors separated by ;')],['year',L('年份','Year')],['paper',L('标题','Title')],['journal',L('期刊','Journal')],['volume','Volume'],['issue','Issue'],['pages','Pages'],['style',L('格式','Style'),'APA 7',['APA 7','Harvard','Vancouver']],['bib','BibTeX','','area'],['library',L('文献列表','Reading list'),'','area'],['find',L('搜索','Search')]],B('doiFetch',L('联网查 DOI · Crossref','Online DOI · Crossref'))+B('fromBib',L('读取 BibTeX','Read BibTeX'))+B('addRef',L('加入列表','Add'))+B('outRefs',L('导出','Export')),s=>{
 let {authors:a,year:y,paper:t,journal:j,volume:v,issue:i,pages:p,doi:d,style}=s
 let ref=(style==='Vancouver'?a+'. '+t+'. '+j+'. '+y+';'+v+(i?'('+i+')':'')+':'+p:a+' ('+y+'). '+(style==='Harvard'?'‘'+t+'’':t)+'. '+j+', '+v+(i?'('+i+')':'')+', '+p)+'. '+(d?'https://doi.org/'+d:'')
 $('resultBox').innerHTML='<small>'+L('期刊文章草稿，请核对作者缩写、大小写和斜体。','Journal draft. Verify initials, capitalization and italics.')+'</small><p id="ref">'+esc(ref)+'</p>'+B('outBib','BibTeX')+'<hr><pre>'+esc(s.library.split('\n').filter(x=>x.toLowerCase().includes(s.find.toLowerCase())).join('\n'))+'</pre>'
 $('outBib').onclick=()=>txt('@article{ref'+y+',\n'+Object.entries({author:a.replace(/;\s*/g,' and '),year:y,title:t,journal:j,volume:v,number:i,pages:p,doi:d}).map(([k,v])=>k+'={'+v+'}').join(',\n')+'\n}','ref.bib')
 })
 function set(o){for(let k of Object.keys(o))$(k).value=s[k]=o[k]??'';$('paper').oninput()}
 $('doiFetch').onclick=async()=>{try{let doi=s.doi.replace(/^https?:\/\/(dx\.)?doi.org\//,'').trim();if(!/^10\.\d+\/.+/.test(doi))throw Error()
 let m=(await (await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi),{referrerPolicy:'no-referrer'})).json()).message
 if(page==='cite')set({doi,authors:m.author?.map(a=>a.name||[a.family,a.given].join(', ')).join('; '),year:m.issued?.['date-parts'][0][0],paper:m.title?.[0],journal:m['container-title']?.[0],volume:m.volume,issue:m.issue,pages:m.page})
 }catch{alert(L('请检查 DOI 或网络','Check DOI or connection'))}}
 $('fromBib').onclick=()=>{let o={};for(let m of s.bib.matchAll(/\b(author|title|journal|year|volume|number|pages|doi)\s*=\s*[{"]([^}"]*)/gi)){let k=m[1].toLowerCase();o[({author:'authors',title:'paper',number:'issue'})[k]||k]=m[2].replace(/ and /g,'; ')}set(o)}
 $('addRef').onclick=()=>set({library:(s.library+'\n'+$('ref').textContent).trim()})
 $('outRefs').onclick=()=>txt(s.library,'references.txt')
}
for(let key of ['notes','report'])handlers[key]=()=>{
 let fields=(key==='notes'?['日期|Date','观察|Observations','想法|Ideas','待办|Next steps']:['摘要|Abstract','引言|Introduction','方法|Methods','结果|Results','讨论|Discussion','参考文献|References']).map((k,i)=>['sec'+i,tr(k),'','area'])
 let text='',s=desk([['titleDoc',L('标题','Title')],...fields,['caption',L('每行一条图注','One caption per line'),'','area'],['layout',L('布局','Layout'),'Report',['Report','Poster']],['matrix',L('文献综述，每行以制表符分隔来源、发现、局限','Review matrix · tab-separated source, finding, limitation'),'','area']],B('printDoc','PDF',true)+B('txtDoc','TXT')+B('review','Excel'),s=>{
 let blocks=fields.filter(([k])=>s[k]).map(([k,t])=>[t,s[k]]).concat(s.caption.split('\n').filter(Boolean).map((v,i)=>['Fig. '+(i+1),v]))
 text=[s.titleDoc,...blocks.map(r=>r.join('\n')),s.matrix].join('\n\n')
 $('resultBox').innerHTML='<small>'+L('词数（含中文单字）','Words incl. individual Han characters')+' '+(text.match(/\p{Script=Han}|[a-zA-Z0-9]+/gu)||[]).length+'</small><h2>'+esc(s.titleDoc)+'</h2><div class="'+(s.layout==='Poster'?'poster':'')+'">'+blocks.map(([t,v])=>'<section><b>'+esc(t)+'</b><pre>'+esc(v)+'</pre></section>').join('')+'</div>'+(s.matrix?table([['Source','Finding','Limitation'],...s.matrix.split('\n').map(r=>r.split('\t'))]):'')
 })
 $('txtDoc').onclick=()=>txt(text,'LabFold.txt');$('printDoc').onclick=()=>window.print();$('review').onclick=()=>exportTable([['Source','Finding','Limitation'],...s.matrix.split('\n').map(r=>r.split('\t'))],'xlsx')
}
handlers.grades=()=>{
 desk([['points',L('每行填绩点和学分，用逗号分隔','Grade points, credits per line'),'','area'],['current',L('平时成绩 %','Current %')],['target',L('目标 %','Goal %')],['weight',L('期末占比 %','Exam weight %')],['tasks',L('每行填截止日期和作业','YYYY-MM-DD assignment per line'),'','area']], '',s=>{
 let rows=s.points.trim().split('\n').map(x=>x.split(/[,\s，]+/).map(Number)),w=s.weight/100
 let g=rows.every(([a,b])=>a>=0&&b>0)?rows.reduce((t,[a,b])=>t+a*b,0)/rows.reduce((t,[a,b])=>t+b,0):NaN
 $('resultBox').innerHTML='<h2>GPA '+num(g)+'</h2><h3>'+L('期末所需','Exam needed')+' '+num(w>0&&w<=1&&s.current&&s.target?(s.target-s.current*(1-w))/w:NaN)+'%</h3>'+table([['Task','Date','Days'],...s.tasks.split('\n').filter(Boolean).sort().map(x=>{let [d,...t]=x.split(' ');return [t.join(' '),d,Math.round((new Date(d+'T00:00:00')-new Date().setHours(0,0,0,0))/86400000)]})])
 })
}
let clocks=[],tick
handlers.timer=()=>{
 clearInterval(tick)
 $('studioBody').innerHTML='<div class="panel">'+lab(L('名称','Name'),field('clockName'))+lab(L('秒','Seconds'),field('seconds',60,'number'))+B('addTime',L('开始','Start'),true)+'<p>'+L('保持页面打开，后台提醒可能延迟。','Keep this tab open. Background alerts may be delayed.')+'</p><div id="times"></div></div>'
 function update(){if(page!=='timer')return
 $('times').innerHTML=clocks.map(({name},i)=>'<div class="actions">'+esc(name)+' <b id="t'+i+'"></b>'+B('pause'+i,'Ⅱ / ▶')+B('redo'+i,'↺')+B('del'+i,'×')+'</div>').join('')
 clocks.forEach((c,i)=>{$('pause'+i).onclick=()=>{if(c.end){c.left=Math.max(0,c.end-Date.now());c.end=0}else c.end=Date.now()+c.left};$('redo'+i).onclick=()=>c.end=Date.now()+c.ms;$('del'+i).onclick=()=>{clocks.splice(i,1);update()}})}
 $('addTime').onclick=()=>{let ms=1000*val('seconds');if(ms>0){clocks.push({name:val('clockName')||'#'+(clocks.length+1),ms,end:Date.now()+ms});update()}}
 update();tick=setInterval(()=>clocks.forEach((c,i)=>{let t=Math.ceil((c.end?c.end-Date.now():c.left)/1000);if(page==='timer')$('t'+i).textContent=t>0?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'✓';if(c.end&&t<=0){c.end=c.left=0;alert(c.name+' ✓')}}),400)
}

handlers.code=()=>{
 let s=desk([['lang',L('语言','Language'),'Python',['Python','R','SQL']],['query',L('模板','Template'),'Summary',['Summary','Regression','Group mean']],['colA','X / Group','x'],['colB','Y','y'],['pattern',L('正则','Regex'),'\\d+'],['sample',L('测试文本','Test text'),'','area']],B('rx',L('匹配','Match')),s=>{
 let {colA:a,colB:b,lang,query}=s,i=['Summary','Regression','Group mean'].indexOf(query)
 let code=lang==='SQL'?['SELECT COUNT(*), AVG('+b+'), MIN('+b+'), MAX('+b+') FROM data;', 'SELECT REGR_SLOPE('+b+', '+a+'), REGR_INTERCEPT('+b+', '+a+') FROM data;','SELECT '+a+', AVG('+b+') FROM data GROUP BY '+a+';'][i]:lang==='R'?'d <- read.csv("data.csv")\n'+['summary(d)','summary(lm('+b+' ~ '+a+', data=d))','aggregate('+b+' ~ '+a+', data=d, FUN=mean)'][i]:'import pandas as pd\nd = pd.read_csv("data.csv")\n'+['print(d.describe())','from scipy.stats import linregress\nv = d[["'+a+'","'+b+'"]].dropna()\nprint(linregress(v.iloc[:,0],v.iloc[:,1]))','print(d.groupby("'+a+'")["'+b+'"].mean())'][i]
 $('resultBox').innerHTML=[a,b].every(k=>/^[a-zA-Z_]\w*$/.test(k))?area('snippet',code)+B('copyCode',L('复制','Copy'))+'<p>'+L('在线控制台在新标签打开，数据需自行导入。','Online consoles open separately. Import data there manually.')+'</p><div class="actions"><a class="btn" target="_blank" rel="noreferrer" href="https://pyodide.org/en/stable/console.html">Python ↗</a><a class="btn" target="_blank" rel="noreferrer" href="https://webr.r-wasm.org/latest/">R ↗</a></div>':L('列名请用英文字母、数字或下划线','Use simple column identifiers')
 if($('copyCode')&&lang!=='SQL'){
 $('resultBox').insertAdjacentHTML('beforeend',B('consoleOpen',L('加载在线控制台','Load online console'))+'<div id="consoleFrame"></div>')
 $('consoleOpen').onclick=()=>{
 let frame=document.createElement('iframe');frame.sandbox='allow-scripts';frame.style.cssText='width:100%;height:340px;border:0'
 let py=lang==='Python'
 frame.srcdoc='<style>body{font:14px system-ui;color:#263851;background:#f3f6fa}textarea,pre{width:100%;white-space:pre-wrap;overflow-wrap:anywhere}textarea{height:150px}button{padding:6px 16px}</style><textarea id="src">'+(py?'print(2+2)':'print(2+2)')+'</textarea><button disabled id="run">Run</button><pre id="out">Loading…</pre><script type="module">let btn=document.querySelector("#run"),o=document.querySelector("#out"),src=document.querySelector("#src");try{'+(py?'let base="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",{loadPyodide}=await import(base+"pyodide.mjs"),rt=await loadPyodide({indexURL:base,stdout:v=>o.textContent+=v+String.fromCharCode(10),stderr:v=>o.textContent+=v+String.fromCharCode(10)});async function execute(s){await rt.loadPackagesFromImports(s);let v=await rt.runPythonAsync(s);if(v!=null)o.textContent+=String(v)}':'let base="https://webr.r-wasm.org/latest/",{WebR}=await import(base+"webr.mjs"),rt=new WebR({baseUrl:base,channelType:1});await rt.init();async function execute(s){let t=new rt.Shelter();try{let r=await t.captureR(s,{withAutoprint:true});o.textContent=r.output.map(v=>String(v.data)).join(String.fromCharCode(10))}finally{t.purge()}}')+';btn.disabled=false;o.textContent="Ready";btn.onclick=async()=>{btn.disabled=true;o.textContent="";try{await execute(src.value)}catch(e){o.textContent+=e.message}finally{btn.disabled=false}}}catch(e){o.textContent=e.message+" · Try the external link."}</script>'
 $('consoleFrame').replaceChildren(frame)
 }
 }
 if($('copyCode'))$('copyCode').onclick=()=>clip($('snippet').value)
 })
 $('rx').onclick=()=>{
 let u=URL.createObjectURL(new Blob(["onmessage=({data:[p,t]})=>{try{postMessage((t.match(new RegExp(p,'gu'))||[]).slice(0,500).join('\\n')||'∅')}catch(e){postMessage(e.message)}}"],{type:'text/javascript'})),w=new Worker(u)
 let done=t=>{clearTimeout(timer);w.terminate();URL.revokeObjectURL(u);if(page==='code')$('extras').textContent=t},timer=setTimeout(()=>done('Timeout'),1200)
 w.onmessage=e=>done(e.data);w.postMessage([s.pattern,s.sample])
 }
}
})()
