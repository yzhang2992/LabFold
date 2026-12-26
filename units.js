// Each factor converts to one reference unit within its dimension.
const dimensions=[],unitIndex=new Map()
function units(title,factors){
 const group={title,factors,keys:Object.keys(factors)}
 dimensions.push(group)
 for(const key of group.keys){if(unitIndex.has(key))throw Error(key);unitIndex.set(key,group)}
}
units('体积|Volume',{L:1,mL:1e-3,μL:1e-6,nL:1e-9,pL:1e-12,fL:1e-15,'m³':1000,'cm³':.001,'mm³':1e-6,'μm³':1e-15})
units('质量|Mass',{kg:1000,g:1,mg:1e-3,μg:1e-6,ng:1e-9,pg:1e-12,fg:1e-15})
units('摩尔浓度|Molarity',{M:1,mM:1e-3,μM:1e-6,nM:1e-9,pM:1e-12,fM:1e-15,'mol/L':1,'mmol/L':1e-3,'μmol/L':1e-6,'nmol/L':1e-9,'mol/m³':1e-3})
units('质量浓度|Mass concentration',{'g/L':1,'g/mL':1000,'mg/mL':1,'mg/L':.001,'mg/dL':.01,'μg/mL':.001,'μg/μL':1,'ng/μL':.001,'ng/mL':1e-6,'μg/L':1e-6,'ng/L':1e-9,'% w/v':10})
units('物质的量|Amount',{mol:1,mmol:.001,μmol:1e-6,nmol:1e-9,pmol:1e-12,fmol:1e-15})
units('温度|Temperature',{K:1,'°C':1,'°F':5/9})
units('温差|Temperature difference',{'ΔK':1,'Δ°C':1,'Δ°F':5/9})
units('时间|Time',{s:1,min:60,h:3600,d:86400,ms:.001,μs:1e-6,ns:1e-9})
units('长度|Length',{m:1,cm:.01,mm:.001,μm:1e-6,nm:1e-9,Å:1e-10,pm:1e-12,km:1e3})
units('面积|Area',{'m²':1,'cm²':1e-4,'mm²':1e-6,'μm²':1e-12,'nm²':1e-18})
units('压力|Pressure',{Pa:1,kPa:1000,MPa:1e6,atm:101325,bar:1e5,mbar:100,mmHg:133.322387415,Torr:101325/760,psi:6894.757293})
units('能量|Energy',{J:1,kJ:1000,mJ:.001,cal:4.184,kcal:4184,eV:1.602176634e-19})
units('摩尔能量|Molar energy',{'J/mol':1,'kJ/mol':1000,'cal/mol':4.184,'kcal/mol':4184})
units('摩尔熵|Molar entropy',{'J/(mol·K)':1,'kJ/(mol·K)':1000,'cal/(mol·K)':4.184})
units('比热容|Specific heat',{'J/(g·K)':1,'J/(kg·K)':.001,'kJ/(kg·K)':1,'cal/(g·K)':4.184})
units('摩尔质量|Molar mass',{'g/mol':1,'kg/mol':1e3,'mg/mmol':1,'mg/mol':.001})
units('分子质量|Molecular mass',{Da:1,kDa:1000,MDa:1e6})
units('摩尔反应速率|Reaction rate',Object.fromEntries(['M','mM','μM','nM'].flatMap(c=>['s','min','h'].map(s=>[c+'/'+s,unitIndex.get(c).factors[c]/unitIndex.get(s).factors[s]]))))
units('一级速率常数|First-order rate',{'1/s':1,'1/min':1/60,'1/h':1/3600})
units('二级速率常数|Second-order rate',{'1/(M·s)':1,'1/(mM·s)':1000,'1/(μM·s)':1e6,'1/(M·min)':1/60,'1/(mM·min)':1000/60})
units('流量|Flow rate',{'mL/min':1,'μL/min':.001,'L/min':1000,'mL/h':1/60,'L/h':1000/60,'mL/s':60,'μL/s':.06})
units('酶活性|Enzyme activity',{U:1,mU:.001,kU:1000,kat:6e7,nkat:.06})
units('比活性|Specific activity',{'U/mg':1,'U/g':.001,'mU/mg':.001,'U/μg':1000})
units('活性浓度|Activity concentration',{'U/mL':1,'U/L':.001,'mU/mL':.001,'U/μL':1000})
units('比例|Fraction',{'%':.01,ppm:1e-6,ppb:1e-9,'1':1,'‰':.001})
units('电势|Voltage',{V:1,mV:.001,μV:1e-6})
units('角度|Angle',{'°':Math.PI/180,rad:1})
units('频率|Frequency',{Hz:1,kHz:1e3,MHz:1e6,GHz:1e9,rpm:1/60})
units('核酸长度|DNA length',{bp:1,kbp:1000,Mbp:1e6,Gbp:1e9})
units('质量摩尔浓度|Molality',{'mol/kg':1,'mmol/kg':.001,'μmol/kg':1e-6})
units('当量浓度|Normality',{'eq/L':1,'mEq/L':.001})
units('渗透浓度|Osmolarity',{'Osm/L':1,'mOsm/L':.001})
units('扩散系数|Diffusivity',{'m²/s':1,'cm²/s':1e-4,'μm²/s':1e-12})
units('通量|Flux',{'mol/(m²·s)':1,'mmol/(m²·s)':1e-3,'μmol/(m²·s)':1e-6})
units('摩尔吸光系数|Molar absorptivity',{'L/(mol·cm)':1,'L/(mmol·cm)':1000,'m²/mol':10})
units('面积体积比|Area per volume',{'μm⁻¹':1,'mm⁻¹':.001,'m⁻¹':1e-6})
units('数据存储|Data size',{B:1,kB:1e3,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:2**20,GiB:2**30,TiB:2**40})
function convertUnit(x,a,b){
 if(!a&&!b)return x
 const g=unitIndex.get(a)
 if(!g||g!==unitIndex.get(b)||!Number.isFinite(x))throw Error('units')
 if(g===unitIndex.get('K')){
 const k=a==='K'?x:a==='°C'?x+273.15:(x+459.67)*5/9
 if(k<0)throw Error('temperature')
 return a===b?x:b==='K'?k:b==='°C'?k-273.15:k*1.8-459.67
 }
 return a===b?x:x*g.factors[a]/g.factors[b]
}
for(const item of db.filter(v=>!v.fn&&!v.code)){
 if(item.n==='热量')item.a[2][2]='ΔK'
 if(item.n==='离心力换算')item.a[1][2]='rpm'
 if(item.n==='希尔方程')item.a[0][2]=item.a[1][2]='μM'
 if(item.n.endsWith('抑制')){item.a.forEach((a,i)=>a[2]=i?'μM':'μM/min');item.u='μM/min'}
 if(item.n==='缓冲容量')item.u='mol/L'
 if(item.n==='质量误差')item.a.forEach(a=>a[2]='Da')
 if(item.n==='溶液稀释')item.hint='C₁ 为原液浓度，V₁ 为原液体积，C₂ 为目标浓度。/C₁ and V₁ describe the stock, C₂ the target concentration.'
 item.base=item.u?.split(' · ').at(-1)
}
const converterId=db.findIndex(x=>x.n==='单位换算')
function optionList(keys,selected){return keys.map(k=>'<option '+(selected===k?'selected':'')+' value="'+esc(k)+'">'+esc(k)+'</option>').join('')}
function picker(id,u,label){
 if(!unitIndex.has(u))return u&&u!='text'?' · '+esc(u):''
 return '<select class="unit" aria-label="'+esc(label)+'" id="'+id+'" onchange="calc(false)">'+optionList(unitIndex.get(u).keys,u)+'</select>'
}
function selectedUnit(id,base){return unitIndex.has(base)?($(id)?.value||base):base}
function fieldHTML(a,i){
 const [key,,u]=a
 return '<div class="'+(arrayField(a)||u==='text'?'wide':'')+'"><label for="in'+i+'">'+esc(key)+(u&&u!='text'&&!unitIndex.has(u)?' · '+esc(u):'')+'</label><div class="measure">'+(arrayField(a)?'<textarea id="in'+i+'"></textarea>':'<input id="in'+i+'" autocomplete="off">')+(unitIndex.has(u)?picker('unit'+i,u,key+L(' 单位',' unit')):'')+'</div></div>'
}
function conversionLine(x,a,b){return a===b?'':format(x)+' '+a+' = '+format(convertUnit(x,a,b))+' '+b+'\n'}
function unitPanel(entry){
 const old=entry?.v,base=old?.[1]||'mL',dest=old?.[2]||'L'
 dlg.innerHTML='<div class="row"><h2>'+I('replace')+L('单位换算','Unit converter')+'</h2><div class="row"><span id="fs">'+star(cur)+'</span><button aria-label="Close" onclick="dlg.close()">'+I('x')+'</button></div></div><p>'+L('选择物理量，输入数值即可实时换算。','Choose a quantity and type a value for live conversion.')+'</p><label>'+L('换算类型','Quantity')+'<select id="dim" onchange="unitMode()">'+dimensions.map((g,i)=>'<option value="'+i+'" '+(g===unitIndex.get(base)?'selected':'')+'>'+tr(g.title)+'</option>').join('')+'<option value="mw">'+L('摩尔浓度 ⇄ 质量浓度（需摩尔质量）','Molarity ⇄ mass concentration (MW)')+'</option></select></label><div class="actions">'+['mL','g','M','g/L','mol','K','mw'].map(u=>btn(u==='mw'?'M ⇄ g/L':tr(unitIndex.get(u).title),`switchDim('${u}')`)).join('')+'</div><div id="bridge"></div><div class="convertgrid"><label>'+L('从','From')+'<select id="from" onchange="unitCalc()"></select></label><button class="btn" aria-label="Swap" onclick="swapUnits()">'+I('arrow-left-right')+'</button><label>'+L('到','To')+'<select id="to" onchange="unitCalc()"></select></label></div><label>'+L('数值','Value')+'<input id="quantity" oninput="unitCalc()" autocomplete="off"></label><div id="result"></div><div class="actions">'+btn(L('存入历史','Save to history'),'unitCalc(true)','history','primary')+btn(L('分享工具','Share'),'share()','link')+'</div><small id="info"></small>'
 $('quantity').value=old?.[0]||'1'
 if(old?.[3])$('dim').value='mw'
 unitMode(base,dest,old?.[3]);if(!dlg.open)dlg.showModal();dlg.scrollTop=0;draw()
}
function switchDim(key){$('dim').value=key==='mw'?key:dimensions.indexOf(unitIndex.get(key));unitMode()}
function unitMode(a,b,mw){
 const bridge=$('dim').value==='mw',g=bridge?unitIndex.get(a||'M'):dimensions[+$('dim').value],h=bridge?unitIndex.get(g===unitIndex.get('M')?'g/L':'M'):g
 $('bridge').innerHTML=bridge?'<label>'+L('摩尔质量','Molar mass')+' · g/mol<input id="mw" value="58.44" oninput="unitCalc()"></label>':''
 if(mw&&$('mw'))$('mw').value=mw
 $('from').innerHTML=optionList(g.keys,a||g.keys[0]);$('to').innerHTML=optionList(h.keys,b||(bridge?h.keys[0]:h.keys[1]))
 unitCalc()
}
function swapUnits(){const a=$('from').value,b=$('to').value,m=$('mw')?.value;if(Number.isFinite(window.converted))$('quantity').value=+window.converted.toPrecision(14);unitMode(b,a,m)}
function unitCalc(saveIt=false){
 window.converted=null
 try{
 let a=$('from').value,b=$('to').value,x=parse($('quantity').value),m=$('mw')?.value,y
 if(m!==undefined){let w=parse(m);fmtCheck(w>0&&x>=0);y=unitIndex.get(a)===unitIndex.get('M')?convertUnit(convertUnit(x,a,'M')*w,'g/L',b):convertUnit(convertUnit(x,a,'g/L')/w,'M',b)}
 else y=convertUnit(x,a,b)
 fmtCheck(Number.isFinite(y));window.converted=y
 let line=x+' '+a+' = '+(+y.toPrecision(12))+' '+b
 $('result').innerHTML='<div class="box"><h2>'+esc(line)+'</h2></div>'+btn(L('复制结果','Copy'),'clip(this.dataset.line)','copy').replace('<button','<button data-line="'+esc(line)+'"')
 if(saveIt){hist=[{i:cur,time:Date.now(),v:[String(x),a,b,m],result:line},...hist].slice(0,40);save('hist',hist);render();$('info').textContent=L('已保存','Saved')}
 lucide.createIcons({root:$('result')})
 }catch{$('result').innerHTML='<p class="error">'+L('请检查数值、绝对零度或摩尔质量。','Check value, absolute zero or molar mass.')+'</p>'}
}
function clearAnswer(){if($('answer'))$('answer').innerHTML=''}
