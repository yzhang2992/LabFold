// Detect horizontal marks on a reduced luminance image. Geometry remains in source pixels.
function findGelMarks(pixels,w,h,polarity,sensitivity){
 const n=w*h,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const sum=new Float64Array((w+1)*(h+1)),stride=w+1
 for(let y=0;y<h;y++){
  let s=0
  for(let x=0;x<w;x++){
   const i=4*(y*w+x)
   s+=pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114
   sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+s
  }
 }
 function mean(x,y,rx,ry){
  let a=Math.max(0,x-rx),b=Math.min(w,x+rx+1),c=Math.max(0,y-ry),d=Math.min(h,y+ry+1)
  return (sum[d*stride+b]-sum[d*stride+a]-sum[c*stride+b]+sum[c*stride+a])/((b-a)*(d-c))
 }
 let r=Math.max(1,Math.round(w/300)),v=Math.max(1,Math.round(h/550)),bg=Math.max(7,Math.round(h/26))
 const contrast=new Float32Array(n),hist=new Uint32Array(257)
 let pos=0,neg=0
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
  let d=mean(x,y,r,v)-mean(x,y,r,bg)
  contrast[k]=d;hist[Math.round(Math.abs(d))]++
  if(d>0)pos+=d*d*d;else neg-=d*d*d
 }
 let sign=polarity==='auto'?(pos>=neg?1:-1):Number(polarity)
 function pct(f){let s=0;for(let i=0;i<hist.length;i++)if((s+=hist[i])>=f*n)return i;return 255}
 let threshold=Math.max(4,pct(.5)*5,pct(.997)*.19)*Math.pow(2,(50-sensitivity)/31)
 let mask=new Uint8Array(n),queue=new Int32Array(n),marks=[]
 for(let i=0;i<n;i++)mask[i]=contrast[i]*sign>=threshold?1:0
 for(let k=0;k<n;k++){
  if(!mask[k])continue
  let end=1,left=w,right=0,top=h,bottom=0
  queue[0]=k;mask[k]=0
  for(let j=0;j<end;j++){
   let i=queue[j],x=i%w,y=(i/w)|0
   left=Math.min(x,left);right=Math.max(x,right);top=Math.min(top,y);bottom=Math.max(bottom,y)
   for(let q of [i-1,i+1,i-w,i+w]){
    if(mask[q]&&Math.abs(q%w-x)<=1){queue[end++]=q;mask[q]=0}
   }
  }
  let width=right-left+1,height=bottom-top+1
  if(width<Math.max(5,w*.009)||width>w*.72||height>h*.14||width<height*1.18||end<width*height*.27||height<2)continue
  marks.push({x:left,y:top,w:width,h:height})
 }
 let lanes=[]
 for(let b of marks.sort((a,b)=>b.w-a.w).slice(0,1500)){
  let mid=b.x+b.w/2,closest=null,dist=Infinity
  for(let l of lanes){
   let d=Math.abs(l.mid-mid)
   if(d<dist&&d<Math.max(l.width,b.w)*.52){closest=l;dist=d}
  }
  if(!closest){closest={mid,width:b.w,bands:[]};lanes.push(closest)}
  let l=closest
  l.bands.push(b);l.mid+=(mid-l.mid)/l.bands.length
 }
 return {sign,lanes:lanes.slice(0,100).map(l=>{
  let x=clamp(Math.min(...l.bands.map(b=>b.x))-r,0,w-1)
  return {x,w:Math.min(w,Math.max(...l.bands.map(b=>b.x+b.w))+r)-x,bands:l.bands}
 }).sort((a,b)=>a.x-b.x)}
}
const gel=(()=>{
const palette=['#44e2fa','#f5bc52','#a697ff','#54efb2','#ff83ac','#99d5ff']
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let src,W,H,lanes=[],sel,drag,undo=[],redo=[],mode='edit',opacity='auto',sense=50,show=true,showIds=true,zoom=1,scale=1,name='',detected=1,dirty=false,serial=0
const G=s=>$('gel-'+s)
let samples=[['','']],report=true,caption='',notes=[],highlight=true,angle=60
const pad=()=>report?Math.ceil(W*.21):0
const headerH=()=>report?Math.ceil(W*.32):0
const footerH=()=>report&&caption.trim()?Math.ceil(W*.105):0
const frameH=()=>H+headerH()+footerH()
function dataPanel(){
 return '<section class="samples"><div class="row"><h2>'+I('list-ordered')+L('泳道数据','Lane data')+'</h2><label class="cvLoad">'+I('file-up')+L('导入','Import')+'<input type="file" accept=".xlsx,.csv,.xls" id="gel-sheet"></label></div><small>'+L('按从左到右的顺序填两列，可直接粘贴 Excel。空泳道请保留一行。','Enter two columns from left to right or paste from Excel. Keep a row for each empty lane.')+'</small><div class="sampleRow sampleHead"><span>#</span><span>'+L('样品名','Sample')+'</span><span>'+L('上样量','Load')+'</span></div><div id="gel-rows"></div><div class="actions"><button class="btn" id="gel-more">'+I('plus')+L('加一行','Add row')+'</button><button class="btn" id="gel-resetData">'+L('清空表格','Clear table')+'</button></div><small id="gel-match" role="status"></small></section>'
}
function laneData(i){return samples[i]||['','']}
function dataCount(){return samples.reduce((n,a,i)=>a.some(v=>v.trim())?i+1:n,0)}
function matchMessage(){
 if(!G('match'))return
 let n=dataCount(),diff=src&&n>0&&n!==lanes.length
 G('match').className=diff?'error':'meta'
 G('match').textContent=diff?L('数据至第 '+n+' 行，检测到 '+lanes.length+' 个泳道。请先核对空道、漏检和顺序。','Data through row '+n+', '+lanes.length+' lanes. Check gaps, missing lanes and order.'):L('编号按泳道位置自动更新，样品数据按行对应。','Numbers follow lane positions. Sample rows stay in order.')
}
function syncRows(){
 if(!G('rows'))return
 const count=Math.max(samples.length,lanes.length,1)
 G('rows').innerHTML=Array.from({length:count},(_,i)=>'<div class="sampleRow"><b>'+ (i+1)+'</b>'+laneData(i).map((v,j)=>'<input aria-label="'+(j?L('上样量','Load'):L('样品','Sample'))+' '+(i+1)+'" maxlength="50" data-row="'+i+'" data-col="'+j+'" value="'+esc(v)+'" autocomplete="off">').join('')+'<button data-remove="'+i+'" aria-label="'+L('删除行','Delete row')+' '+(i+1)+'">×</button></div>').join('')
 matchMessage()
}
function putRows(rows,start=0,col=0,replace=false){
 if(!rows.length)return
 if(replace&&dataCount()&&!confirm(L('替换已有样品表？','Replace the sample table?')))return
 if(replace)samples=[]
 rows.slice(0,200-start).forEach((row,r)=>{
  while(samples.length<=start+r)samples.push(['',''])
  row.slice(0,2-col).forEach((value,j)=>samples[start+r][col+j]=String(value??'').trim().slice(0,50))
 })
 syncRows();repaint()
}
function bindData(){
 syncRows()
 G('rows').oninput=e=>{
  let {row,col}=e.target.dataset
  if(row===undefined)return
  while(samples.length<=+row)samples.push(['',''])
  samples[row][col]=e.target.value;matchMessage();repaint()
 }
 G('rows').onpaste=e=>{
  let text=e.clipboardData.getData('text')
  if(!/[\n\t,，]/.test(text))return
  e.preventDefault()
  putRows(text.replace(/\r/g,'').replace(/\n$/,'').split('\n').map(r=>r.split(/[\t,，]/)),+e.target.dataset.row,+e.target.dataset.col)
 }
 G('rows').onclick=e=>{
  let i=e.target.dataset.remove
  if(i===undefined)return
  samples.splice(+i,1);syncRows();repaint()
 }
 G('more').onclick=()=>{
  if(Math.max(samples.length,lanes.length)>=200)return
  let n=Math.max(samples.length,lanes.length,1)
  while(samples.length<=n)samples.push(['',''])
  syncRows();G('rows').querySelectorAll('input')[n*2].focus()
 }
 G('resetData').onclick=()=>{if(!dataCount()||confirm(L('清空样品名称和上样量？','Clear all sample names and loads?'))){samples=[['','']];syncRows();repaint()}}
 G('sheet').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  try{
   const wb=XLSX.read(await f.arrayBuffer()),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:'',blankrows:true})
   if(/^(样品名?|样品名称|sample( name)?|name)$/i.test(String(rows[0]?.[0]).trim()))rows.shift()
   if(!rows.length||rows.length>200)throw Error()
   putRows(rows,0,0,true)
  }catch{alert(L('请导入 1 至 200 行样品名和上样量。','Import 1–200 rows of sample names and loads.'))}
  e.target.value=''
 }
}
function reportControls(){
 return '<section class="figOptions"><h2>'+I('type')+L('图版标签','Figure labels')+'</h2><label>'+L('布局','Layout')+'<select id="gel-format"><option value="paper">'+L('图版 · 四周留白','Figure · margins')+'</option><option value="overlay">'+L('仅原图范围','Original frame')+'</option></select></label><label>'+L('名称角度','Name angle')+'<select id="gel-angle"><option>45°</option><option>60°</option><option>90°</option></select></label><label>'+L('图注','Caption')+'<textarea id="gel-caption" rows="2" maxlength="180"></textarea></label><small>'+L('最多显示两行。两侧数值由你填写，不从图片推断。','Two caption lines. Enter side labels yourself. No values are inferred.')+'</small><div class="actions"><button class="btn" id="gel-addNote">'+I('plus')+L('侧标','Side label')+'</button></div><div id="gel-notes"></div><small>'+L('位置为距图顶百分比。也可选择条带并把标签放到左侧或右侧。','Position is a percentage from the top. You can also select a band and send its label to either side.')+'</small></section>'
}
function renderNotes(){
 G('notes').innerHTML=notes.map((n,i)=>'<div class="noteRow"><select data-note="'+i+'" data-key="side" aria-label="Side"><option value="left">'+L('左','Left')+'</option><option value="right" '+(n.side==='right'?'selected':'')+'>'+L('右','Right')+'</option></select><input aria-label="Label" data-note="'+i+'" data-key="text" maxlength="50" value="'+esc(n.text)+'"><input type="number" min="0" max="100" step="0.1" aria-label="Position %" data-note="'+i+'" data-key="pos" value="'+n.pos+'"><button data-rm="'+i+'" aria-label="Delete">×</button></div>').join('')
}
function bindFigure(){
 bindData()
 G('format').value=report?'paper':'overlay'
 G('format').onchange=e=>{report=e.target.value==='paper';refresh()}
 G('angle').value=angle+'°';G('angle').onchange=e=>{angle=parseInt(e.target.value);repaint()}
 G('caption').value=caption
 G('caption').oninput=e=>{caption=e.target.value;repaint();G('size').textContent=(W+2*pad())*scale+' × '+frameH()*scale+' px'}
 G('boxes').checked=highlight;G('boxes').onchange=e=>{highlight=e.target.checked;repaint()}
 G('side').onchange=e=>{if(sel?.band){remember();sel.band.side=e.target.value;refresh()}}
 G('addNote').onclick=()=>{notes.push({text:'',side:'left',pos:50});renderNotes();G('notes').querySelectorAll('[data-key=text]')[notes.length-1].focus()}
 G('notes').oninput=e=>{
  const {note,key}=e.target.dataset;if(key===undefined)return
  notes[note][key]=key==='pos'?clamp(+e.target.value,0,100):e.target.value;repaint()
 }
 G('notes').onclick=e=>{const i=e.target.dataset.rm;if(i!==undefined){notes.splice(+i,1);renderNotes();repaint()}}
 renderNotes()
}
function sideMark(ctx,side,y,text,font){
 if(!text)return
 const left=side==='left',x=left?0:W,dir=left?-1:1,limit=report?pad()*.87:W*.18
 ctx.save();ctx.font=font+'px Arial';ctx.textAlign=left?'right':'left';ctx.textBaseline='middle'
 y=clamp(y,font*.65,H-font*.65)
 ctx.strokeStyle=ctx.fillStyle='#141c2a';ctx.lineWidth=Math.max(.7,W/780)
 if(report){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*font*.42,y);ctx.stroke()
  ctx.fillText(text,x+dir*font*.56,y,limit)
 }else{
  ctx.textAlign=left?'left':'right';let w=Math.min(limit,ctx.measureText(text).width)+font*.38
  ctx.fillStyle='#ffffffdb';ctx.fillRect(left?0:W-w,y-font*.62,w,font*1.24)
  ctx.fillStyle='#111827';ctx.fillText(text,x-dir*font*.18,y,limit)
 }
 ctx.restore()
}
function paintHeader(ctx,l,i,font){
 const [sample,amount]=laneData(i),text=l.label||sample,mid=l.x+l.w/2
 const n=String(i+1),s=Math.max(1,Math.min(font*1.18,l.w*.45,W*.034))
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#172033'
 if(report){
  ctx.font='bold '+s*.85+'px Arial';ctx.fillText(n,mid,-s*.73,l.w)
  ctx.font=s+'px Arial';ctx.fillText(amount,mid,-s*2.05,l.w*1.1)
  ctx.translate(mid,-s*3.05);ctx.rotate(-angle*Math.PI/180);ctx.textAlign='left'
  ctx.fillText(text,0,0,Math.min((headerH()-s*3.8)/Math.sin(angle*Math.PI/180),(W+pad()-mid-s*.65)/Math.cos(angle*Math.PI/180)))
 }else{
  const labels=[n,text,amount].filter(Boolean)
  ctx.fillStyle='#101a30e6';ctx.fillRect(l.x,0,l.w,labels.length*s*1.12)
  ctx.fillStyle='#fff';ctx.font=s*.88+'px Arial';labels.forEach((v,j)=>ctx.fillText(v,mid,s*(.55+1.12*j),l.w*.97))
 }
 ctx.restore()
}

function remember(){
 undo.push({lanes:JSON.stringify(lanes),dirty});if(undo.length>40)undo.shift();redo=[];dirty=true
}
function restore(a,b){
 if(!a.length)return
 b.push({lanes:JSON.stringify(lanes),dirty});let rec=a.pop();lanes=JSON.parse(rec.lanes);dirty=rec.dirty;sel=null;drag=null;show=true;refresh()
}
function detect(replace=false){
 if(replace){if(dirty&&!confirm(L('重新识别会覆盖手动标注，仍可撤销。继续吗？','Replace manual edits with a new draft? You can undo this.')))return;remember()}
 let f=Math.min(1,1500/Math.max(W,H)),w=Math.max(1,Math.round(W*f)),h=Math.max(1,Math.round(H*f))
 let ctx=canvas(w,h).getContext('2d');ctx.drawImage(src,0,0,w,h)
 let res=findGelMarks(ctx.getImageData(0,0,w,h).data,w,h,opacity,sense)
 detected=res.sign
 lanes=res.lanes.map(l=>({x:l.x*W/w,w:l.w*W/w,bands:l.bands.map(b=>({x:b.x*W/w,w:b.w*W/w,y:b.y*H/h,h:b.h*H/h}))}))
 sel=null;dirty=false;show=true;mode='edit';refresh()
}
function setSource(image,label){
 src=image;W=image.naturalWidth||image.width;H=image.naturalHeight||image.height;name=label
 notes=[];caption='';undo=[];redo=[];drag=null;zoom=1;scale=1;opacity='auto';sense=50;showIds=true;detect();renderGel()
}
async function load(file){
 if(!file)return
 if(dirty&&!confirm(L('打开新图片会清除当前标注，继续吗？','Opening another image clears these edits. Continue?')))return
 const id=++serial,url=URL.createObjectURL(file)
 try{
  const image=new Image();image.src=url;await image.decode()
  if(id!==serial||page!=='gel')return
  if(image.naturalWidth<32||image.naturalHeight<32||image.naturalWidth*image.naturalHeight>48000000||Math.max(image.naturalWidth,image.naturalHeight)>15500)throw Error()
  setSource(image,file.name)
 }catch{alert(L('请选择可读取的 PNG、JPG 或 WebP，至少 32 × 32 像素，最多 4800 万像素。','Choose a readable PNG, JPG or WebP, at least 32 × 32 and up to 48 megapixels.'))}
 finally{URL.revokeObjectURL(url)}
}
function sort(){
 lanes.sort((a,b)=>a.x+a.w/2-b.x-b.w/2);lanes.forEach(l=>l.bands.sort((a,b)=>a.y+a.h/2-b.y-b.h/2))
}
function drawGel(c,exporting=false){
 const top=headerH(),margin=pad(),ctx=c.getContext('2d')
 ctx.save();ctx.scale(c.width/(W+2*margin),c.height/frameH());ctx.clearRect(0,0,W+margin*2,frameH());if(report){ctx.fillStyle="#fff";ctx.fillRect(0,0,W+margin*2,frameH())}
 ctx.translate(margin,top);ctx.drawImage(src,0,0,W,H)
 if(show||exporting){
  let pen=Math.max(.7,W/620),font=Math.max(7,Math.min(W*.022,...lanes.map(l=>l.w*.4)))
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineJoin='round'
  lanes.forEach((l,i)=>{
   const color=l.color||palette[i%palette.length]
   ctx.fillStyle=color;ctx.font='bold '+font+'px Arial'
   paintHeader(ctx,l,i,font)
   if(highlight){
   ctx.strokeStyle=color;ctx.lineWidth=pen*.8;ctx.setLineDash([pen*3,pen*2]);ctx.globalAlpha=.75
   ctx.strokeRect(l.x,0,l.w,H);ctx.setLineDash([]);ctx.globalAlpha=1}
   l.bands.forEach((b,j)=>{
    const col=b.color||color
    ctx.strokeStyle=col;ctx.lineWidth=pen;ctx.fillStyle=col+'26'
    if(highlight){ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeRect(b.x,b.y,b.w,b.h)}
    if(b.label&&b.side&&b.side!=='inline'){sideMark(ctx,b.side,b.y+b.h/2,b.label,font);return}
    if(showIds||b.label){
     const size=Math.max(5,Math.min(font*.73,b.h*1.2)),str=b.label||String(j+1)
     ctx.font='bold '+size+'px Arial'
     let tw=Math.min(ctx.measureText(str).width+size*.5,Math.max(W*.044,8))
     let x=Math.min(W-tw/2,b.x+b.w+tw/2+pen)
     ctx.fillStyle='#101a30';ctx.fillRect(x-tw/2,b.y+b.h/2-size*.62,tw,size*1.24)
     ctx.fillStyle=col;ctx.fillText(str,x,b.y+b.h/2,tw*.92)
    }
   })
  })
  for(let note of notes)sideMark(ctx,note.side,H*note.pos/100,note.text,font)
  if(report&&caption.trim()){
   ctx.fillStyle='#172033';ctx.font=W*.028+'px Arial';ctx.textAlign='left'
   caption.split('\n').slice(0,2).forEach((v,j)=>ctx.fillText(v,-margin*.86,H+W*(.032+j*.042),W+margin*1.7))
  }
  if(!exporting&&sel){
   let b=sel.band||sel.lane,y=b.y??0,h=b.h??H
   ctx.strokeStyle='#fff';ctx.lineWidth=pen*1.5;ctx.strokeRect(b.x,y,b.w,h)
   ctx.fillStyle='#fff';for(let x of [b.x,b.x+b.w])for(let v of [y,y+h])ctx.fillRect(x-pen*2.5,v-pen*2.5,pen*5,pen*5)
  }
 }
 ctx.restore()
}
function repaint(){
 if(!G('view')||!src)return
 const c=G('view'),f=Math.min(1.8,2400/Math.max(W+pad()*2,frameH()))
 c.width=Math.round((W+pad()*2)*f);c.height=Math.round((frameH())*f);c.style.width=zoom*100+'%';drawGel(c)
}
function refresh(){
 if(!G('view'))return
 G("caption").disabled=G("angle").disabled=!report;sort();repaint();if(G("rows")&&G("rows").children.length!==Math.max(samples.length,lanes.length,1))syncRows();matchMessage()
 G('count').textContent=lanes.length+' '+L('泳道','lanes')+'  ·  '+lanes.reduce((a,b)=>a+b.bands.length,0)+' '+L('条带','bands')
 G('status').textContent=(!lanes.length?L('未检测到标记，可手动添加。','No marks found. Add lanes manually.'):dirty?L('已手动编辑','Manually edited'):L('自动初稿，导出前请核对','Automatic draft. Review before export.'))
 G('undo').disabled=!undo.length;G('redo').disabled=!redo.length
 G('overlay').checked=show;G('numbers').checked=showIds
 G('view').style.cursor=mode==='edit'?'default':'crosshair'
 for(let key of ['edit','lane','band'])G(key).setAttribute('aria-pressed',mode===key)
 G('help').textContent=mode==='edit'?L('拖动框移动，拖动边缘缩放。点击顶部编号选择泳道。','Drag a box to move or its edges to resize. Select a lane by its top number.'):mode==='lane'?L('横向拖出泳道范围。','Drag horizontally to draw a lane.'):L('拖出条带矩形，自动归入最近的泳道。','Draw a band rectangle to assign it to the nearest lane.')
 let b=sel?.band||sel?.lane
 G('selected').hidden=!b
 if(b){
  let i=lanes.indexOf(sel.lane),j=sel.lane.bands.indexOf(b)
  G('kind').textContent=L('泳道','Lane')+' '+(i+1)+(j<0?'':' · '+L('条带','Band')+' '+(j+1))
  G('label').value=b.label||'';G('label').placeholder=j<0?(laneData(i)[0]||String(i+1)):String(j+1)
  G('sideWrap').hidden=j<0;G('side').value=b.side||'inline'
  G('color').value=b.color||sel.lane.color||palette[i%palette.length]
 }
 G('size').textContent=(W+2*pad())*scale+' × '+(frameH())*scale+' px'
}
function point(e){
 let r=G('view').getBoundingClientRect()
 return {x:(e.clientX-r.left)/r.width*(W+2*pad())-pad(),y:(e.clientY-r.top)/r.height*(frameH())-headerH()}
}
function down(e){
 if(e.button!==0||drag||!show)return
 let {x,y}=point(e),tolerance=(W+2*pad())/G('view').getBoundingClientRect().width*6
 let hit=null
 if(mode==='edit'){
  if(y>=0)for(let l of lanes)for(let b of l.bands)if(x>=b.x-tolerance&&x<=b.x+b.w+tolerance&&y>=b.y-tolerance&&y<=b.y+b.h+tolerance)hit={lane:l,band:b}
  if(!hit){let l=lanes.find(a=>x>=a.x-tolerance&&x<=a.x+a.w+tolerance);if(l)hit={lane:l}}
  sel=hit
  if(!sel||y<0||y>H){refresh();return}
 }else{
  x=clamp(x,0,W);y=clamp(y,0,H)
  remember()
  if(mode==='lane'){
   const lane={x,w:1,bands:[]};lanes.push(lane);sel={lane}
  }else{
   let l=lanes.slice().sort((a,b)=>Math.abs(a.x+a.w/2-x)-Math.abs(b.x+b.w/2-x))[0]
   if(!l){l={x:clamp(x-W*.04,0,W*.92),w:W*.08,bands:[]};lanes.push(l)}
   const band={x,y,w:1,h:1};l.bands.push(band);sel={lane:l,band}
  }
 }
 const b=sel.band||sel.lane
 const edge=(p,a,s)=>Math.abs(p-a)<Math.min(tolerance,s*.32)?-1:Math.abs(p-a-s)<Math.min(tolerance,s*.32)?1:0
 drag={id:e.pointerId,x,y,initial:{...b},xs:sel.lane.bands.map(a=>a.x),ex:edge(x,b.x,b.w),ey:sel.band?edge(y,b.y,b.h):0,moved:false}
 G('view').setPointerCapture(e.pointerId);repaint()
}
function move(e){
 if(!drag||e.pointerId!==drag.id)return
 let p=point(e),d=drag,o=d.initial,b=sel.band||sel.lane
 let x=clamp(p.x,0,W),y=clamp(p.y,0,H),dx=p.x-d.x,dy=p.y-d.y
 if(!d.moved&&Math.abs(dx)+Math.abs(dy)<.8)return
 if(!d.moved&&mode==='edit')remember()
 d.moved=true
 if(mode!=='edit'){
  b.x=Math.min(x,d.x);b.w=Math.abs(x-d.x)
  if(sel.band){b.y=Math.min(y,d.y);b.h=Math.abs(y-d.y)}
 }else{
  function resize(a,s,delta,edge,max){
   if(edge===-1){let z=clamp(a+delta,0,a+s-1);return [z,a+s-z]}
   if(edge===1)return [a,clamp(s+delta,1,max-a)]
   return [clamp(a+delta,0,max-s),s]
  }
  ;[b.x,b.w]=resize(o.x,o.w,dx,d.ex,W)
  if(sel.band)[b.y,b.h]=resize(o.y,o.h,dy,d.ey,H)
  else if(!d.ex)b.bands.forEach((v,i)=>v.x=clamp(d.xs[i]+b.x-o.x,0,W-v.w))
 }
 repaint()
}
function up(e){
 if(!drag||e.pointerId!==drag.id)return
 let b=sel.band||sel.lane
 if(mode!=='edit'&&(!drag.moved||b.w<2||b.h<2)){
  let w=sel.band?sel.lane.w*.8:W*.08;b.w=w;b.x=clamp(drag.x-w/2,0,W-w)
  if(sel.band){b.h=H*.021;b.y=clamp(drag.y-b.h/2,0,H-b.h)}
 }
 if(sel.band&&mode==='edit'&&drag.moved){
  let mid=b.x+b.w/2,l=lanes.find(l=>mid>=l.x&&mid<=l.x+l.w)
  if(l&&l!==sel.lane){sel.lane.bands=sel.lane.bands.filter(v=>v!==b);l.bands.push(b);sel.lane=l}
 }
 drag=null;mode='edit';refresh()
}
function remove(){
 if(!sel)return
 if(!sel.band&&sel.lane.bands.length&&!confirm(L('同时删除此泳道中的所有条带？','Remove this lane and all its bands?')))return
 remember()
 if(sel.band)sel.lane.bands=sel.lane.bands.filter(b=>b!==sel.band)
 else lanes=lanes.filter(l=>l!==sel.lane)
 sel=null;refresh()
}
function download(){
 if(dataCount()&&dataCount()!==lanes.length&&!confirm(L('数据与泳道数不一致。确认按当前顺序导出？','Sample and lane counts differ. Export in the current order?')))return
 let w=(W+pad()*2)*scale,h=(frameH())*scale
 if(w*h>64000000||Math.max(w,h)>16384){alert(L('导出尺寸过大，请降低倍率或使用较小的图像。','Export too large. Reduce the scale or choose a smaller image.'));return}
 try{
  let c=canvas(w,h);drawGel(c,true)
  c.toBlob(blob=>{
   if(!blob){alert(L('导出失败，请降低倍率。','Export failed. Try a lower scale.'));return}
   let url=URL.createObjectURL(blob),a=document.createElement('a')
   a.href=url;a.download=name.replace(/\.[^.]+$/,'')+'-annotated.png';a.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  },'image/png')
 }catch{alert(L('导出失败，请降低倍率。','Export failed. Try a lower scale.'))}
}

function renderGel(){
 if(!src){
  $('area').innerHTML='<section class="gelApp"><div class="gelTop"><div><h1>'+L('凝胶图像标注','Gel annotation')+'</h1><small>'+L('先填样品信息，再导入原图。识别后可逐项修改。','Enter sample details, then open your image. Review labels after detection.')+'</small></div></div><div class="gelStart">'+dataPanel()+'<div id="gel-drop" class="emptyPlot">'+I('image-up')+'<h2>'+L('拖入原始凝胶图','Drop your gel image here')+'</h2><p>PNG · JPG · WebP</p><button class="btn primary" id="gel-open">'+I('upload')+L('打开图片','Open image')+'</button><input hidden type="file" accept="image/png,image/jpeg,image/webp" id="gel-upload"><p>'+L('仅在原图上叠加可编辑标记。图片在本机处理，刷新后清除。','Editable overlays on your original image. Local processing only. Reloading clears the image.')+'</p></div></div></section>'
  bindData()
  G('open').onclick=()=>G('upload').click()
  G('upload').onchange=e=>{load(e.target.files[0]);e.target.value=''}
  G('drop').ondragover=e=>e.preventDefault()
  G('drop').ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])}
  draw();return
 }
 const button=(id,ic,text,primary=false)=>'<button type="button" id="gel-'+id+'" class="btn '+(primary?'primary':'')+'">'+I(ic)+text+'</button>'
 const label=(id,txt,field)=>'<label for="gel-'+id+'">'+txt+'</label>'+field
 const select=(id,options,value)=>'<select id="gel-'+id+'">'+options.map(([k,v])=>'<option value="'+k+'" '+(k==value?'selected':'')+'>'+v+'</option>').join('')+'</select>'
 $('area').innerHTML='<section class="gelApp"><div class="gelTop"><div><h1>'+L('凝胶图像标注','Gel annotation')+'</h1><small>'+L('图片仅在本机处理，刷新页面后清除。','Images stay on this device and clear on reload.')+'</small></div><div class="actions">'+button('pick','upload',L('打开图片','Open image'),true)+'<input id="gel-file" type="file" accept="image/png,image/jpeg,image/webp" hidden></div></div>'+
 '<div class="gelLayout"><div class="gelLeft"><div class="gelBar">'+button('edit','mouse-pointer-2',L('选择','Select'))+button('lane','columns-3',L('加泳道','Add lane'))+button('band','rectangle-horizontal',L('加条带','Add band'))+button('undo','undo-2','')+button('redo','redo-2','')+'</div>'+
 '<div id="gel-stage"><canvas id="gel-view" aria-label="Gel image editor"></canvas></div><div class="gelBottom"><strong>'+esc(name)+'</strong><span>'+W+' × '+H+' px</span>'+select('zoom',[[1,L('适应','Fit')],[1.5,'150%'],[2,'200%'],[3,'300%']],zoom)+'</div><div class="meta" id="gel-help"></div>'+
 '<div class="gelChecks"><label><input type="checkbox" id="gel-overlay">'+L('显示标注','Show overlay')+'</label><label><input type="checkbox" id="gel-numbers">'+L('条带编号','Band IDs')+'</label><label><input type="checkbox" id="gel-boxes">'+L('高亮框','Highlight boxes')+'</label></div>'+dataPanel()+'</div>'+
 '<aside><section><h2>'+I('scan-line')+L('自动识别','Detection')+'</h2><strong id="gel-count"></strong><small id="gel-status" role="status"></small>'+
 label('polarity',L('条带明暗','Band polarity'),select('polarity',[['auto',L('自动','Automatic')],['1',L('暗底亮带','Bright on dark')],['-1',L('亮底暗带','Dark on light')]],opacity))+
 label('sense',L('灵敏度','Sensitivity')+' · <output id="gel-level">'+sense+'</output>','<input type="range" min="0" max="100" id="gel-sense" value="'+sense+'">')+button('run','scan',L('重新识别','Detect again'))+'</section>'+
 '<section id="gel-selected" hidden><h2 id="gel-kind"></h2><div class="gelEdit">'+label('label',L('编号或名称','Label'),'<input id="gel-label" maxlength="50" autocomplete="off">')+'<input type="color" aria-label="Highlight color" id="gel-color"></div><label id="gel-sideWrap">'+L('标签位置','Label position')+select('side',[['inline',L('条带旁','By band')],['left',L('左侧','Left')],['right',L('右侧','Right')]],'inline')+'</label>'+button('delete','trash-2',L('删除所选','Delete selection'))+'</section>'+
 reportControls()+'<section><h2>'+I('download')+L('导出标注图','Export')+'</h2>'+select('scale',[[1,L('原始像素','Native resolution')],[2,'2×'],[3,'3×']],scale)+'<small id="gel-size"></small>'+button('export','download',L('下载 PNG','Save PNG'),true)+'</section></aside></div>'+
 '<div class="gelNote">'+L('仅用于图像标注。每个泳道从上到下独立编号。弱带、拖尾、倾斜和背景不均可能导致漏检或误检。图版模式在原图外增加标签留白，原图模式保持画幅，放大不会增加原图细节。','For visual annotation only. Bands are numbered from top to bottom within each lane. Faint marks, smears, tilt and uneven backgrounds can cause errors. Figure mode adds white margins for labels. Original frame keeps the image dimensions. Upscaling does not recover detail.')+'</div></section>'
 G('pick').onclick=()=>G('file').click();G('file').onchange=e=>load(e.target.files[0]);bindFigure()

 G('stage').ondragover=e=>{e.preventDefault();G('stage').classList.add('dropping')}
 G('stage').ondragleave=()=>G('stage').classList.remove('dropping')
 G('stage').ondrop=e=>{e.preventDefault();G('stage').classList.remove('dropping');load(e.dataTransfer.files[0])}
 for(let key of ['edit','lane','band'])G(key).onclick=()=>{mode=key;show=true;sel=null;refresh()}
 for(let [key,label] of [['undo',L('撤销','Undo')],['redo',L('重做','Redo')]])G(key).setAttribute('aria-label',G(key).title=label)
 G('undo').onclick=()=>restore(undo,redo);G('redo').onclick=()=>restore(redo,undo)
 G('polarity').onchange=e=>opacity=e.target.value
 G('sense').oninput=e=>G('level').textContent=sense=+e.target.value
 G('run').onclick=()=>detect(true);G('delete').onclick=remove
 G('overlay').onchange=e=>{show=e.target.checked;sel=null;mode='edit';refresh()}
 G('numbers').onchange=e=>{showIds=e.target.checked;refresh()}
 G('label').onchange=e=>{if(sel){remember();(sel.band||sel.lane).label=e.target.value.trim();refresh()}}
 G('color').onchange=e=>{if(sel){remember();(sel.band||sel.lane).color=e.target.value;refresh()}}
 G('zoom').onchange=e=>{zoom=+e.target.value;repaint()};G('zoom').setAttribute('aria-label','Zoom')
 G('scale').onchange=e=>{scale=+e.target.value;refresh()};G('scale').setAttribute('aria-label','Export scale')
 G('export').onclick=download
 const c=G('view')
 c.onpointerdown=down;c.onpointermove=move;c.onpointerup=up;c.onpointercancel=up
 draw();refresh()
}
return {render:renderGel}
})()


