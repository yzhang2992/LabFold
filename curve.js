// Ordinary least squares with an intercept. Duplicate x values are independent observations.
function fitStandards(rows){
 const n=rows.length
 if(n<2)throw Error('points')
 const mean=i=>rows.reduce((s,r)=>s+r[i],0)/n
 const a=mean(0),b=mean(1)
 let xx=0,yy=0,xy=0
 for(let [x,y] of rows){xx+=(x-a)**2;yy+=(y-b)**2;xy+=(x-a)*(y-b)}
 if(!xx||!Number.isFinite(xx))throw Error('range')
 const m=xy/xx,k=b-m*a
 if(!Number.isFinite(m)||!Number.isFinite(k)||!Number.isFinite(yy))throw Error('range')
 return {n,m,k,r2:yy?Math.max(0,Math.min(1,xy/xx*(xy/yy))):null,lo:Math.min(...rows.map(r=>r[0])),hi:Math.max(...rows.map(r=>r[0]))}
}
const curve=(()=>{
 const get=k=>$('cv-'+k)
 const state={std:'',unknown:'',unit:'mg/mL',signal:'Absorbance',title:'',plotSamples:true}
 let fit,standards,results,plot
 const num=v=>Number.isFinite(v)?String(+v.toPrecision(7)):'—'
 const errors={
 points:['请输入至少两行标准点。','Enter at least two standard points.'],
 range:['标准浓度必须包含至少两个不同的有限值。','Use at least two distinct, finite concentrations.'],
 invalid:['检查列数、空值和数字格式，稀释倍数须大于零。','Check columns, missing values and numbers. Dilution factors must be positive.'],
 flat:['斜率为零，无法反算。','A zero slope prevents inverse prediction.'],
 limit:['最多支持 10000 行。','Up to 10,000 rows are supported.']
 }
 function read(text,samples){
  if(!text.trim())return []
  const lines=text.trim().split(/\r?\n/),out=[]
  if(lines.length>10001)throw Error('limit')
  for(let [i,line] of lines.entries()){
   if(!line.trim())continue
   const cells=line.trimEnd().split(/[\t,，;]/.test(line)?/[\t,，;]/:/\s+/).map(x=>x.trim())
   if(i===0&&/^(x|concentration|standard|sample|name|id|样品|样本|标准|浓度|编号)(\b|[\u4e00-\u9fff])/i.test(cells[0])&&!Number.isFinite(+cells[1]))continue
   const fail=()=>{let err=Error('invalid');err.line=i+1;err.samples=samples;throw err}
   const number=v=>{if(!v||!Number.isFinite(+v))fail();return +v}
   if(samples){
    if(cells.length>3)fail()
    if(cells.length===1)cells.unshift('S'+(out.length+1))
    let d=cells[2]?number(cells[2]):1
    if(d<=0)fail()
    out.push([cells[0]||'S'+(out.length+1),number(cells[1]),d])
   }else{
    if(cells.length!==2)fail()
    out.push(cells.map(number))
   }
  }
  return out
 }
 function title(){return state.title.trim()||L('标准曲线','Standard curve')}
 function equation(){return 'y = '+num(fit.m)+'x '+(fit.k<0?'−':'+')+' '+num(Math.abs(fit.k))}
 function drawChart(){
  const c=plot=document.createElement('canvas');c.width=2400;c.height=1600
  const g=c.getContext('2d');g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,1200,800)
  const left=168,right=1145,top=150,bottom=661
  let xspan=fit.hi-fit.lo,xmin=fit.lo-.055*xspan,xmax=fit.hi+.055*xspan
  let ys=standards.map(r=>r[1]).concat([fit.m*fit.lo+fit.k,fit.m*fit.hi+fit.k])
  let ymin=Math.min(...ys),ymax=Math.max(...ys),dy=(ymax-ymin||1)*.1
  ymin-=dy;ymax+=dy
  const X=x=>left+(x-xmin)*(right-left)/(xmax-xmin),Y=y=>bottom-(y-ymin)*(bottom-top)/(ymax-ymin)
  function text(s,x,y,size=22,align='center',color='#273a5d',max=1100){
   g.font=(size>=32?'bold ':'')+size+'px Arial, sans-serif';g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)
  }
  function line(a,b,x,y,col,width=1){
   g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()
  }
  text(title(),600,47,36)
  text(equation()+'      R² = '+num(fit.r2)+'      n = '+fit.n,600,102,25,'center','#305ccc')
  for(let i=0;i<=5;i++){
   let x=fit.lo+xspan*i/5,y=ymin+(ymax-ymin)*i/5
   line(X(x),top,X(x),bottom,'#e0e7f1');line(left,Y(y),right,Y(y),'#e0e7f1')
   text(num(x),X(x),bottom+27,21,'center','#435475',153);text(num(y),left-12,Y(y),20,'right','#435475',108)
  }
  line(left,top,left,bottom,'#435475',2);line(left,bottom,right,bottom,'#435475',2)
  text(L('浓度','Concentration')+' ('+state.unit+')',650,734,25)
  g.save();g.translate(32,405);g.rotate(-Math.PI/2);text(state.signal,0,0,24,'center','#273a5d',470);g.restore()
  line(X(fit.lo),Y(fit.m*fit.lo+fit.k),X(fit.hi),Y(fit.m*fit.hi+fit.k),'#3569dd',3)
  for(let [x,y] of standards){
   g.fillStyle='#1748a5';g.beginPath();g.arc(X(x),Y(y),7,0,Math.PI*2);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()
  }
  const points=state.plotSamples?results.filter(r=>r.inside):[]
  if(points.length){
   points.forEach(r=>{let x=X(r.x),y=Y(r.y);g.setLineDash([6,6]);line(left,y,x,y,'#c75b28a0',1.5);line(x,y,x,bottom,'#c75b28a0',1.5);g.setLineDash([]);g.fillStyle='#e17132';g.fillRect(x-6,y-6,12,12)})
  }
  text('● '+L('标准点','Standards'),points.length?395:640,777,20,'center','#1748a5')
  if(points.length)text('■ '+L('范围内样品（稀释后）','In-range samples before correction'),830,777,20,'center','#b14d1d',600)
  get('chart').replaceChildren(c)
 }
 function compute(){
  fit=null;results=[];plot=null
  get('summary').textContent='';get('table').textContent='';get('error').textContent=''
  get('png').disabled=get('xlsx').disabled=true
  get('chart').innerHTML='<div class="emptyPlot">'+I('chart-spline')+'<strong>'+L('输入标准点后显示拟合图','Enter standards to plot your data')+'</strong></div>'
  if(!state.std.trim()){draw();return}
  try{
   standards=read(state.std,false);fit=fitStandards(standards)
   const {m,k,r2,n,lo,hi}=fit
   get('summary').innerHTML='<strong>'+esc(equation())+'</strong> · R² = '+num(r2)+' · n = '+n+'<br>'+L('标准范围','Calibration range')+' '+num(lo)+' – '+num(hi)+' '+esc(state.unit)+(n===2?'<p>'+L('两点仅能定直线，无法检验线性。','Two points define a line but cannot test linearity.')+'</p>':'')
   drawChart();get('png').disabled=false
   if(!m)throw Error('flat')
   const tolerance=(hi-lo)*1e-10
   results=read(state.unknown,true).map(([id,y,d])=>{
    const x=(y-k)/m
    if(!Number.isFinite(x*d))throw Error('range')
    return {id,y,d,x,orig:x*d,inside:x>=lo-tolerance&&x<=hi+tolerance}
   })
   drawChart()
   if(results.length){
    get('table').innerHTML='<p>'+L('稀释后浓度','Measured concentration')+' x = (y − '+(k<0?'('+num(k)+')':num(k))+') / '+num(m)+'<br>'+L('原样浓度','Original concentration')+' = x × '+L('稀释倍数','dilution factor')+'</p><div class="cvScroll"><table><thead><tr>'+columns().map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+results.map(r=>'<tr class="'+(r.inside?'':'outside')+'">'+row(r).map(v=>'<td>'+esc(typeof v==='number'?num(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
   }
   get('xlsx').disabled=false
  }catch(err){
   get('error').textContent=(err.line?(err.samples?L('样品','Samples'):L('标准点','Standards'))+' · '+L('行','Row')+' '+err.line+' — ':'')+L(...(errors[err.message]||errors.invalid))
  }
  draw()
 }
 function columns(){return [L('样品','Sample'),'y',L('稀释倍数','Factor'),'x ('+state.unit+')',L('原样','Original')+' ('+state.unit+')',L('范围','Range')]}
 function row(r){return [r.id,r.y,r.d,r.x,r.orig,r.inside?L('范围内','In range'):L('超出范围，外推','Extrapolated')]}
 function excel(){
  const w=XLSX.utils.book_new()
  const add=(a,n)=>XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(a),n)
  add([[title()],['Slope',fit.m],['Intercept',fit.k],['R²',fit.r2],['n',fit.n],['Units',state.unit],['Equation',equation()]],'Fit')
  add([['x ('+state.unit+')',state.signal,'Fitted y','Residual'],...standards.map(([x,y])=>[x,y,fit.m*x+fit.k,y-(fit.m*x+fit.k)])],'Standards')
  add([columns(),...results.map(row)],'Samples');XLSX.writeFile(w,'LabFold-curve.xlsx')
 }
 async function importSheet(file,key){
  if(!file)return
  try{
   let wb=XLSX.read(await file.arrayBuffer()),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',blankrows:false})
   if(!rows.length)throw Error()
   let txt=rows.map(r=>r.map(String).join('\t')).join('\n')
   state[key]=txt;if(page==='curve'){get(key).value=txt;compute()}
  }catch{alert(L('文件读取失败，请检查工作表。','Cannot read this worksheet.'))}
 }
 function renderCurve(){
  const importBox=(key,label,help)=>'<div class="cvGroup"><div class="row"><strong>'+label+'</strong><label class="cvLoad">'+I('file-up')+L('导入','Import')+'<input type="file" id="cv-'+key+'File" accept=".xlsx,.xls,.csv"></label></div><small>'+help+'</small><textarea id="cv-'+key+'" aria-label="'+label+'" spellcheck="false"></textarea></div>'
  $('area').innerHTML='<section class="gelApp cvApp"><div class="gelTop"><div><h1>'+L('标准曲线','Standard curve')+'</h1><small>'+L('线性最小二乘拟合 · 含截距 · 数据仅保留在此页面','Linear least squares with intercept · Data stays in this tab')+'</small></div><button class="btn" id="cv-clear">'+L('清空数据','Clear data')+'</button></div><div class="cvLayout"><div class="cvPanel">'+
  '<div class="cvPair"><label>'+L('浓度单位','X unit')+'<input id="cv-unit" maxlength="26"></label><label>'+L('读数名称','Y label')+'<input id="cv-signal" maxlength="40"></label></div>'+
  importBox('std',L('标准点','Standards'),L('每行两列，浓度 x、读数 y。重复测量分行填写。','Two columns per row, concentration x and reading y. Put replicates on separate rows.'))+
  importBox('unknown',L('未知样品','Unknowns'),L('每行填一个读数，或填样品名、读数、稀释倍数。倍数默认 1。','One reading per line, or sample name, reading and optional dilution factor (default 1).'))+
  '<small>'+L('支持粘贴 Excel 或导入首张表。用逗号或制表符分列。更改单位只修改标签，请先统一浓度单位。','Paste from Excel or import the first sheet. Separate columns with tabs or commas. Use consistent units. The unit field labels the data only.')+'</small><button class="btn primary" id="cv-run">'+I('calculator')+L('拟合并反算','Fit and calculate')+'</button><div role="alert" class="error" id="cv-error"></div></div>'+
  '<div class="cvPanel"><label>'+L('图表标题','Plot title')+'<input maxlength="80" id="cv-title" placeholder="'+L('标准曲线','Standard curve')+'"></label><div id="cv-chart"></div><div id="cv-summary"></div><label class="cvToggle"><input type="checkbox" id="cv-show">'+L('标出范围内样品','Plot in-range samples')+'</label><div class="actions"><button class="btn primary" id="cv-png">'+I('download')+'PNG · 2400 × 1600</button><button class="btn" id="cv-xlsx">'+I('sheet')+'Excel</button></div><div id="cv-table"></div></div></div></section>'
  for(let key of ['std','unknown','unit','signal','title']){
   get(key).value=state[key]
   get(key).oninput=e=>{state[key]=e.target.value;compute()}
  }
  for(let key of ['std','unknown'])get(key+'File').onchange=e=>{importSheet(e.target.files[0],key);e.target.value=''}
  get('show').checked=state.plotSamples;get('show').onchange=e=>{state.plotSamples=e.target.checked;compute()}
  get('run').onclick=compute;get('xlsx').onclick=excel
  get('png').onclick=()=>{if(plot)plot.toBlob(b=>{if(!b)return;let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='LabFold-curve.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})}
  get('clear').onclick=()=>{if(confirm(L('清空所有标准点和样品？','Clear all standards and samples?'))){state.std=state.unknown='';renderCurve()}}
  compute()
 }
 return {render:renderCurve}
})()
