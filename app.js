const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),I=i=>'<i data-lucide="'+i+'"></i>',draw=()=>lucide.createIcons(),saved=k=>JSON.parse(localStorage.getItem('lf'+k)||'[]'),save=(k,x)=>localStorage.setItem('lf'+k,JSON.stringify(x))
let en=localStorage.lang==='en',L=(a,b)=>en?b:a===b?a:a+' / '+b,tr=s=>L(...s.split('|')),favs=saved('fav'),hist=saved('hist'),catId=0,list=false,page='home',dlg=$('modal'),last,prec=6
const cols=['#315fee #e8efff','#069978 #ddf8f0','#8052dc #f0eaff','#e47c23 #fff0df','#ce4c85 #ffe7f2','#128eb6 #def5fc'],icons=['layers','flask-conical','microscope','dna','chart-column','binary','waypoints','square-radical','heart-pulse'],popular=['溶液稀释','描述性统计','序列组成','科学计算器','摩尔浓度','线性回归','缓冲液 pH','单位换算','酶反应速率','微生物多样性','基因表达倍数','混淆矩阵'].map(n=>db.findIndex(t=>t.n==n))
function switchLanguage(mode){
 en=mode;localStorage.lang=en?'en':'bi';header()
}
const statisticalGuide=`Continuous outcomes
• One sample against a reference mean → One-sample t-test
• Paired observations → Paired t-test
• Two independent groups → Welch t-test
• Three or more independent groups with equal variance → One-way ANOVA
• Repeated measurements → Repeated measures ANOVA or a mixed model

Categorical outcomes
• Observed versus expected counts → Chi-square goodness of fit
• Independent groups → Chi-square or Fisher’s exact test
• Paired binary observations → McNemar’s test

Association and prediction
• Linear association → Pearson correlation
• Monotonic association → Spearman correlation
• Continuous outcome → Linear regression
• Binary outcome → Logistic regression`
function guideBody(t){return t.e==='Choosing a statistical test'?(en?statisticalGuide:t.code+'\n\n'+statisticalGuide):t.code}
const sciNotes=['Two independent groups, ranked data','Paired data with approximately symmetric differences','Three independent groups','Three paired samples','One continuous sample','Compare two independent distributions','Test for normality','Compare variances across groups','Paired observations of equal length','Counts for two categorical variables','Enter cell counts','Independent groups with equal variances','Resample with replacement','Positive observations','Positive observations','Trim 10% from each tail','Compare group medians','One binary and one continuous variable','Mean and standard deviation of a normal population']
const notes=new Map(db.filter(v=>v.code&&v.f.startsWith('SciPy')).map((v,i)=>[v.e,sciNotes[i]]))
function hintText(t){
 if(notes.has(t.e))return L(t.hint.split('/')[0],notes.get(t.e))
 if(t.e==='Equilibrium constant')return L('aA + bB ⇌ cC · 使用活度','aA + bB ⇌ cC · Use activities')
 let parts=t.hint.split('。/')
 if(parts.length===2)return L(parts[0]+'。',parts[1])
 if(t.code&&t.hint.includes('/'))return L(...t.hint.split('/'))
 return t.hint
}
function resultKey(k){
 if(!en)return k
 if(k.includes('双侧'))return 'p (two-sided)'
 return k.split(' / ').at(-1)
}
function historyLine(line){if(!en)return line;return line.replace(/^(.+?) = /,(_,k)=>resultKey(k.replace(/^结果$/,'Result'))+' = ')}
function subtitle(t){return en?cats[t.c].split('|')[1]:t.e}
const pretty={'Solution Dilution':'C₁ V₁ = C₂ V₂','Molarity':'C = m / (M · V)','Henderson–Hasselbalch':'pH = pKₐ + log₁₀(A / HA)','Michaelis–Menten':'v = Vₘₐₓ [S] / (Kₘ + [S])','Beer–Lambert Law':'A = ε · l · c','Relative expression':'2 ⁻ΔΔCt'}
const display=t=>en&&notes.has(t.e)?'SciPy · '+notes.get(t.e):en&&t.e==='Choosing a statistical test'?'Data type · Groups · Pairing · Assumptions':pretty[t.e]||t.f.replaceAll('*',' · ').replaceAll('/',' / '),star=i=>'<button class="star '+(favs.includes(i)?'on':'')+'" aria-label="'+L('收藏','Favorite')+'" onclick="event.stopPropagation();favorite('+i+')">'+I('star')+'</button>'
function favorite(i){favs=favs.includes(i)?favs.filter(x=>x!==i):[i,...favs];save('fav',favs);render();if(dlg.open){$('fs').innerHTML=star(i);draw()}}
function header(){
document.documentElement.lang=en?'en':'zh-Hans'
document.title='LabFold · '+L('科学计算工具箱','Scientific Toolkit')
$('foot').innerHTML='LabFold · '+L('仅供课程学习，请核对单位、输入范围和模型假设。历史记录保存在本机。','For coursework. Check units, input ranges and model assumptions. History stays on this device.')+'<br>math.js · jStat · SheetJS · Lucide'
document.body.classList.toggle('dark',localStorage.theme=='dark')
$('nav').innerHTML=['home','gel','curve','tool-'+converterId,'book','fav','history'].map((v,i)=>'<a class="'+(page==v?'on':'')+'" href="#'+v+'" onclick="clearFilter()">'+I(['layout-grid','scan-line','chart-spline','replace','book-open','star','history'][i])+tr(['工具库|Tools','凝胶标注|Gel','标准曲线|Curve','单位换算|Units','公式手册|Formulas','我的收藏|Saved','历史记录|History'][i])+'</a>').join('')
$('prefs').innerHTML='<div class="modes" role="group" aria-label="Language"><button aria-pressed="'+(!en)+'" onclick="switchLanguage(false)">'+(en?'Bilingual':'中英双语')+'</button><button aria-pressed="'+en+'" onclick="switchLanguage(true)">English</button></div><button aria-label="Theme" onclick="localStorage.theme=document.body.classList.contains(\'dark\')?\'light\':\'dark\';header()">'+I(document.body.classList.contains('dark')?'sun':'moon')+'</button>'
$('heading').textContent=(en?'Scientific Toolkit':'科学计算工具箱 · Scientific Toolkit');$('desc').textContent=L('生命科学与数据分析','Calculators for life science and data analysis')
$('search').placeholder=L('搜索工具或公式','Search tools and formulas…');render()}
function clearFilter(){catId=0;$('search').value='';list=false;render()}
function filterTo(i){catId=i;render()}
function render(){
if(page==='curve'){curve.render();return}
if(page==='gel'){gel.render();return}
let term=$('search').value.trim().toLowerCase()
$('filters').innerHTML=cats.map((s,i)=>'<button class="'+(i==catId?'on':'')+'" onclick="filterTo('+i+')">'+I(icons[i])+(i?tr(s):L('全部','All'))+'</button>').join('')
let home=page=='home'&&!term&&!catId,entries=(page=='fav'?favs:page=='history'?hist.map(h=>h.i):db.map((_,i)=>i)).map((i,j)=>[i,j]).filter(([i])=>{let t=db[i];return t&&(!catId||t.c==catId)&&term.split(/\s+/).every(q=>(t.n+' '+t.e+' '+t.f+' '+t.hint+' '+cats[t.c]).toLowerCase().includes(q))})
function section(title,ic,items,controls=true){return '<div class="row section"><h2>'+I(ic)+esc(title)+'</h2>'+(page=='history'&&items.length?'<button onclick="hist=[];save(\'hist\',hist);render()">'+L('清空记录','Clear history')+'</button>':controls?'<div class="switch">'+['layout-grid','list'].map((x,i)=>'<button aria-label="'+x+'" class="'+(i==+list?'on':'')+'" onclick="list='+!!i+';render()">'+I(x)+'</button>').join('')+'</div>':'')+'</div><div class="grid '+(list?'list':'')+'">'+(items.length?items.map(([i,j],idx)=>{let t=db[i],[c,b]=cols[(home&&controls?idx:[0,0,1,2,3,5,4,0,1][t.c])%6].split(' '),h=page=='history'?hist[j]:null;return '<article class="card" tabindex="0" onkeydown="if(event.target===this&&event.key===\'Enter\')this.click()" onclick="openTool('+i+','+(h?j:-1)+')"><div class="row"><div class="badge" style="--color:'+c+';--tint:'+b+'">'+I(t.ic)+'</div>'+star(i)+'</div><div><h3>'+esc(en?t.e:t.n)+'</h3><small>'+esc(t.code?(en?'Guide · ':'学习模板 · ')+subtitle(t):h?new Date(h.time).toLocaleString(en?'en-US':'zh-CN'):subtitle(t))+'</small></div><div class="formula">'+esc(h?historyLine(h.result):display(t))+'</div></article>'}).join(''):'<p>'+L('这里还没有工具。','No tools here yet.')+'</p>')+'</div>'}
$('area').innerHTML=(home?'<div class="labShortcuts"><a href="#gel">'+I('scan-line')+'<span>'+L('凝胶图像标注','Gel annotation')+'<small>'+L('导入样品表 · 自动编号 · 标注原图','Sample sheet · Auto-numbering · Image labels')+'</small></span></a><a href="#curve">'+I('chart-spline')+'<span>'+L('标准曲线','Standard curve')+'<small>'+L('拟合曲线 · 批量反算','Linear fit · Batch calculations')+'</small></span></a></div>':'')+(home?section(L('常用工具','Popular tools'),'zap',popular.map(i=>[i])):'')+section(page=='fav'?L('我的收藏','Saved'):page=='history'?L('历史记录','History'):page=='book'?L('公式手册','Formula library'):term?L('搜索结果','Results'):catId?tr(cats[catId]):L('全部工具与模板','Tools and guides'),icons[catId],entries,!home)
if(page==='home'&&term&&/标准曲线|标准点|standard curve|calibration|curve/i.test(term))$('area').insertAdjacentHTML('afterbegin','<a class="btn primary" style="margin-top:14px" href="#curve">'+I('chart-spline')+L('标准曲线','Standard curve')+'</a>')
if(page==='home'&&term&&/gel|凝胶|泳道|条带|电泳|lane|band/i.test(term))$('area').insertAdjacentHTML('afterbegin','<a class="btn primary" style="margin-top:14px" href="#gel">'+I('scan-line')+L('凝胶图像标注','Gel annotation')+'</a>')
draw()}
$('search').oninput=render;$('slash').onclick=()=>$('search').focus();document.onkeydown=e=>{if(page!=='gel'&&page!=='curve'&&e.key=='/'&&!dlg.open&&document.activeElement!=$('search')){e.preventDefault();$('search').focus()}}
function route(){let h=location.hash.slice(1);if(/^tool-\d+$/.test(h)&&db[+h.slice(5)]){header();openTool(+h.slice(5));return}if(dlg.open)dlg.close();page=['curve','gel','book','fav','history'].includes(h)?h:'home';list=page=='book';header()}
window.onhashchange=route;dlg.onclose=()=>{if(location.hash.startsWith('#tool-'))history.replaceState(null,'','#'+page)}
dlg.onclick=e=>{if(e.target===dlg&& !dlg.getBoundingClientRect().containsPoint){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
const arrayField=a=>!a[2]&&a[1].includes(','),btn=(text,action,ic,cl='')=>'<button type="button" class="btn '+cl+'" onclick="'+action+'">'+(ic?I(ic):'')+text+'</button>'
let cur,t,arrays,values
function openTool(i,j=-1){
cur=i;t=db[i];last=null;arrays=t.a?.some(arrayField);values=j>=0?hist[j].v:null
history.replaceState(null,'','#tool-'+i)
if(i===converterId){unitPanel(hist[j]);return}
if(t.code){dlg.innerHTML='<div class="row"><h2>'+esc(en?t.e:t.n)+'</h2><div class="row"><span id="fs">'+star(i)+'</span><button onclick="dlg.close()">'+I('x')+'</button></div></div><p>'+esc(subtitle(t))+' · '+(t.e==='Choosing a statistical test'?L('学习指南','Study guide'):L('学习模板，需在本地运行','Guide · run code locally'))+'</p><div class="box">'+esc(hintText(t))+'</div><pre>'+esc(guideBody(t))+'</pre><div class="actions">'+btn(L('复制','Copy'),'clip(guideBody(t))','copy')+btn(L('分享','Share'),'share()','link')+'</div><small id="info"></small>';dlg.showModal();dlg.scrollTop=0;draw();return}
dlg.innerHTML='<div class="row"><div><h2>'+esc(en?t.e:t.n)+'</h2><small>'+esc(subtitle(t))+'</small></div><div class="row"><span id="fs">'+star(i)+'</span><button aria-label="Close" onclick="dlg.close()">'+I('x')+'</button></div></div><div class="box"><div class="formula">'+esc(display(t))+'</div>'+(t.hint?'<div class="meta">'+esc(hintText(t))+'</div>':'')+'</div>'+
(arrays?'<label>'+L('每列一组数据，支持逗号、空格或换行分隔。','One series per column. Separate with commas, spaces or newlines.')+'<span class="btn" style="display:block;margin:8px 0;cursor:pointer">'+L('选择文件','Choose file')+'<input class="filePick" type="file" accept=".csv,.xlsx,.xls" onchange="readFile(this)"></span></label><small>'+L('导入第一张表的前几列，首行可为标题。','Uses leading columns in the first sheet. Optional header.')+'</small><br>':'')+
(!t.fn?'<div class="solveRow"><label>'+L('求解目标','Solve for')+'<select id="solve" onchange="solveChange()"><option value="-1">'+esc(unitIndex.has(t.base)?t.n==='溶液稀释'?'V₂':L('结果','Result'):t.u||L('结果','Result'))+'</option>'+t.a.map(([k],i)=>'<option value="'+i+'">'+k+'</option>').join('')+'</select></label>'+(unitIndex.has(t.base)?'<label><span id="resultLabel">'+L('输出单位','Output unit')+'</span>'+picker('outUnit',t.base,L('结果单位','Result unit'))+'</label>':'')+'</div><br>':'')+
'<form id="form"><div class="fields">'+t.a.map(fieldHTML).join('')+'</div><div class="actions"><button class="btn primary">'+I('calculator')+L('计算','Calculate')+'</button>'+btn(L('重置','Reset'),'openTool(cur)','rotate-ccw')+btn(L('分享工具','Share'),'share()','link')+'<label style="margin-left:auto">'+L('有效数字','Digits')+' <input id="prec" type="number" min="1" max="14" value="'+prec+'" style="width:66px"></label></div></form><div id="result"></div>'
t.a.forEach((a,k)=>$('in'+k).value=values?.[k]??a[1])
if(j>=0&&hist[j].units){hist[j].units.forEach((u,k)=>{if(u&&$('unit'+k))$('unit'+k).value=u});if($('outUnit'))$('outUnit').value=hist[j].output}
$('form').addEventListener('input',e=>{if(e.target.tagName!=='SELECT'){let b=$('answer')||$('result');if(+$('solve')?.value>=0&&!$('answer'))return;b.innerHTML=''}})
$('form').onsubmit=e=>{e.preventDefault();calc(true)};if(!dlg.open)dlg.showModal();dlg.scrollTop=0;calc(false);draw()}
function solveChange(){let i=+$('solve').value;if($('resultLabel'))$('resultLabel').textContent=i<0?L('输出单位','Output unit'):L('已知结果单位','Known result unit');t.a.forEach((a,k)=>{let field=$('in'+k);field.disabled=k===i;field.placeholder=k===i?L('待求','Unknown'):'';if(k===i)field.value='';else if(!field.value)field.value=a[1]});$('result').innerHTML=i<0?'':'<label>'+L('已知结果（反求一个正实根）','Known result (find one positive root)')+'<input form="form" id="target" oninput="clearAnswer()"></label>';if(i<0)calc(false)}
function readFile(el){let f=el.files[0];if(!f)return;f.arrayBuffer().then(buf=>{let wb=XLSX.read(buf),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,blankrows:false});if(!Number.isFinite(+rows[0][0]))rows.shift();let arr=t.a.filter(arrayField).map((a,i)=>rows.map(r=>{fmtCheck(r[i]!=null&&r[i]!==''&&Number.isFinite(+r[i]));return +r[i]}).join(', '));arr.forEach((v,i)=>$('in'+i).value=v);calc(false)}).catch(()=>alert(L('请检查数据列和空白单元格。','Check columns and missing values.')))}
function parse(v){fmtCheck(v.trim()!==''&&Number.isFinite(Number(v)));return Number(v)}
const format=v=>Array.isArray(v)?v.map(format).join(', '):typeof v=='number'?Number.isFinite(v)?String(+v.toPrecision(prec)):'—':String(v)
function root(fn,target){let a=1e-18,y=fn(a)-target;for(let b=a*1.25;b<1e25;b*=1.25){let z=fn(b)-target;if(typeof z=='number'&&y*z<=0){for(let j=0;j<85;j++){let m=(a+b)/2;if((fn(m)-target)*y<=0)b=m;else a=m}if(Math.abs(fn(b)-target)<1e-7*Math.max(1e-9,Math.abs(target)))return b}a=b;y=z}throw Error('root')}
function calc(record){
let inverse=+$('solve')?.value>=0,box=$('result');if(inverse){if(!$('answer'))box.insertAdjacentHTML('beforeend','<div id="answer"></div>');box=$('answer')}
try{
prec=Math.min(14,Math.max(1,+$('prec').value||6));let raw=t.a.map((a,i)=>$('in'+i).value.trim()),args=t.a.map((a,i)=>arrayField(a)?raw[i].split(/[,，;；\s]+/).map(parse):a[2]=='text'?raw[i]:$('in'+i).disabled?1:parse(raw[i])),out,steps='',codes=''
let userUnits=t.a.map((a,i)=>selectedUnit('unit'+i,a[2])),output=selectedUnit('outUnit',t.base),notes=''
args=args.map((x,i)=>{let u=t.a[i][2];if(!unitIndex.has(u)||$('in'+i).disabled)return x
notes+=conversionLine(x,userUnits[i],u)
return convertUnit(x,userUnits[i],u)})
if(t.n=='溶液稀释'&&!inverse)fmtCheck(args[0]>=args[2]*(1-1e-14)&&args.every(v=>v>0))
if(t.n=='摩尔浓度'&&!inverse)fmtCheck(args.every(v=>v>0))
if(t.n=='混淆矩阵')fmtCheck(args.every(v=>v>=0&&Number.isInteger(v)))
if(t.fn){out=t.fn(...args);if(arrays)steps=t.a.map(([k],i)=>Array.isArray(args[i])?k+' · n = '+args[i].length+' · Σ = '+format(sum(args[i])):'').join('\n')}
else{
let scope=Object.fromEntries(t.a.map(([k],i)=>[k,args[i]])),node=math.compile(t.f),val=()=>node.evaluate(scope)
let baseValue,finalUnit; if(inverse){let [key,,u]=t.a[+$('solve').value],target=parse($('target').value)
if(unitIndex.has(t.base)){notes+=conversionLine(target,output,t.base);target=convertUnit(target,output,t.base)}
baseValue=root(x=>{scope[key]=x;return val()},target);scope[key]=baseValue
let chosen=userUnits[+$('solve').value]
out={[key+' '+(chosen||'')]:unitIndex.has(u)?convertUnit(baseValue,u,chosen):baseValue}
if(t.n==='溶液稀释')fmtCheck(scope.C1>=scope.C2*(1-1e-14)&&scope.C2>0&&scope.V1>0)
if(unitIndex.has(u))notes+=conversionLine(baseValue,u,chosen)}
else {let v=val();fmtCheck(Number.isFinite(v))
if(unitIndex.has(t.base)){
 let label=t.n==='溶液稀释'?'V₂ · '+output:output
 out={[label]:convertUnit(v,t.base,output)}
 finalUnit=conversionLine(v,t.base,output)
}else out={[t.u||L('结果','Result')]:v}}

let bind=t.a.map(([k])=>k+' = '+format(scope[k])).join('\n')
steps=notes+t.f+'\n= '+t.f.replace(/[A-Za-z][A-Za-z0-9]*/g,k=>Object.hasOwn(scope,k)?'('+format(scope[k])+')':k)+'\n= '+format(val())+' '+(t.base||'')+'\n'+(finalUnit||'')
codes='LaTeX\n'+math.parse(t.f).toTex()+'\n\nPython\nfrom math import *\n'+bind+'\nprint('+t.f.replaceAll('^','**').replaceAll('combinations','comb')+')\n\nR\n'+bind+'\nprint('+t.f.replaceAll('ceil(','ceiling(').replaceAll('combinations','choose')+')'
}
fmtCheck(Object.values(out).some(x=>typeof x=='string'||Array.isArray(x)||Number.isFinite(x)))
last=Object.entries(out).map(([k,v])=>[resultKey(k),format(v)]);let report=L(t.n,t.e)+'\n'+last.map(v=>v.join(' = ')).join('\n')
box.innerHTML='<div class="box">'+last.map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>'+(arrays?'<canvas id="plot" width="900" height="320"></canvas>':'')+(steps?'<details><summary>'+L('查看代入过程与数据摘要','Substitution and summary')+'</summary><pre>'+esc(steps)+'</pre></details>':'')+(codes?'<details><summary>LaTeX · Python · R</summary><pre>'+esc(codes)+'</pre></details>':'')+'<div class="actions">'+btn(L('复制结果','Copy'),'copyReport()','copy')+btn('CSV','downloadFile(0)','download')+btn('Excel','downloadFile(1)','sheet')+'</div><small id="info"></small>'
if(arrays)plot(args)
if(record&&!inverse){hist=[{i:cur,time:Date.now(),result:last[0].join(' = '),v:raw,units:userUnits,output},...hist].slice(0,40);try{save('hist',hist)}catch{}render()}draw()
}catch(e){box.innerHTML='<p class="error">'+L('无法计算，请检查输入、数据长度、定义域或正根是否存在。','Check inputs, sample lengths, domain or existence of a positive root.')+'</p>'}}
function plot(args){let c=$('plot'),g=c.getContext('2d'),paired=t.n=='线性回归'||t.n=='相关系数'||t.n=='曲线下面积',y=paired?args[1]:args[0],x=paired?args[0]:y.map((_,i)=>i+1),xmin=Math.min(...x),xmax=Math.max(...x),min=Math.min(...y),max=Math.max(...y),X=v=>100+750*(v-xmin)/(xmax-xmin||1),Y=v=>270-235*(v-min)/(max-min||1);g.font='21px sans-serif';g.fillStyle='#8696ac';g.strokeStyle='#9baaca55';for(let i=0;i<=4;i++){let v=min+(max-min)*i/4;g.fillText(+v.toPrecision(3),4,Y(v)+6);g.fillRect(96,Y(v),760,1)}g.fillText(xmin,98,305);g.fillText(xmax,814,305);g.fillText(paired?'X / Y':'index / '+t.a[0][0],400,310);g.fillStyle=g.strokeStyle='#467aff';g.lineWidth=3;g.beginPath();if(t.n=='线性回归'){let b=jStat.corrcoeff(x,y)*sd(y)/sd(x);for(let a of [xmin,xmax])g.lineTo(X(a),Y(avg(y)+b*(a-avg(x))))}else if(t.n!='相关系数')x.forEach((a,i)=>g.lineTo(X(a),Y(y[i])));g.stroke();x.forEach((a,i)=>{g.beginPath();g.arc(X(a),Y(y[i]),6,0,Math.PI*2);g.fill()})}
function downloadFile(ex){let w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([[t.e,'Result'],...last]),'LabFold');XLSX.writeFile(w,'LabFold.'+(ex?'xlsx':'csv'))}
async function clip(v){try{await navigator.clipboard.writeText(v);if($('info'))$('info').textContent=L('已复制','Copied');else alert(L('已复制','Copied'))}catch{prompt('Copy',v)}}
function copyReport(){clip(L(t.n,t.e)+'\n'+last.map(v=>v.join(' = ')).join('\n'))}
function share(){clip(location.protocol=='file:'?(window.onlineHome||'')+'#tool-'+cur:location.origin+location.pathname+'#tool-'+cur)}
route()


