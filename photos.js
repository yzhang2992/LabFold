(()=>{
 const {handlers,state,B,field,choice,file,lab,area,num,table,pdf,download,exportTable}=Studio
 let pictures=[],marks=[],pick=[],points=[],setup=[],rawImage,settings={},swatch=null
 const savePNG=c=>c.toBlob(b=>b?download(b,'LabFold.png'):alert('Export failed'))
 const pair=(...a)=>'<div class="pair">'+a.join('')+'</div>'
 function point(c,e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 async function load(f){
 let img=new Image(),url=URL.createObjectURL(f)
 try{img.src=url;await img.decode();return {img,title:f.name}}finally{URL.revokeObjectURL(url)}
 }
 function letter(i){return i>=26?letter(Math.floor(i/26)-1)+String.fromCharCode(65+i%26):String.fromCharCode(65+i)}
 handlers.panels=()=>{
 const options=[['move',L('移动标记','Move')],['text',L('文字','Text')],['arrow',L('箭头','Arrow')],['box',L('矩形','Rectangle')],['circle',L('椭圆','Ellipse')],['scale',L('标尺','Scale bar')]]
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+file('imgs','image/png,image/jpeg,image/webp',true)+'<small>'+L('按导入顺序排列，保留长宽比。拖动添加标记。','Files keep their aspect ratio. Drag to annotate.')+'</small><div id="pics"></div>'+
 pair(lab(L('列数','Columns'),field('col',2,'number')),lab(L('间隔 px','Gap px'),field('gap',28,'number')))+pair(lab(L('画布宽 px','Width px'),field('pw',2400,'number')),lab(L('面板宽高比','Panel ratio'),field('ratio',1.35,'number')))+lab(L('图注','Figure legend'),area('legend'))+
 '<label class="tick"><input type="checkbox" checked id="letters">A, B, C…</label>'+
 lab(L('操作','Mode'),choice('mode',options))+lab(L('文字','Label'),field('text'))+pair(lab(L('颜色','Color'),field('ink','#ff4c31','color')),lab(L('字号 px','Font px'),field('fontSize',46,'number')))+
 '<details><summary>'+L('显微比例尺','Scale bar')+'</summary><small>'+L('按原始图像像素标定。选择标尺并单击对应面板设置左端点。','Calibrate in original image pixels. Choose Scale bar and click a panel to place its left endpoint.')+'</small>'+pair(lab('μm / px',field('px','', 'number')),lab('μm',field('size','', 'number')))+'</details><div class="actions">'+B('undoM',L('撤销标记','Undo mark'))+B('resetM',L('清空标记','Clear marks'))+'</div></div>'+
 '<div class="panel"><div class="actions">'+B('pn','PNG',true)+B('pf','PDF')+B('empty',L('移除全部图像','Remove images'))+'</div><div id="waitimg" class="emptyPlot">'+L('导入图片开始排版','Import images to start')+'</div><canvas id="panelCanvas"></canvas><small id="pictureMsg"></small></div></div>'
 const c=$('panelCanvas'),g=c.getContext('2d')
 $('workspaceActions').innerHTML=B('savePanel',L('导出项目','Save file'))+file('loadPanel','.json')
 $('savePanel').onclick=()=>{
 const images=pictures.map(({img,title})=>{let a=document.createElement('canvas');a.width=img.width;a.height=img.height;a.getContext('2d').drawImage(img,0,0);return [title,a.toDataURL()]})
 download(new Blob([JSON.stringify({images,settings,marks:marks.map(m=>({...m,img:pictures.findIndex(p=>p.img===m.img)}))})]),'LabFold-panels.json')
 }
 $('loadPanel').onchange=async e=>{try{
 const data=JSON.parse(await e.target.files[0].text())
 const imgs=await Promise.all(data.images.map(async ([title,src])=>{if(!src.startsWith('data:image/png;base64,'))throw Error()
 let img=new Image();img.src=src;await img.decode();return {img,title}}))
 let tags=data.marks.map(m=>({...m,img:imgs[m.img].img}))
 pictures=imgs;marks=tags;settings=data.settings||{};if(page==='panels'){handlers.panels();draw()}
 }catch{alert('Invalid project')}}
 let drag=null,layout=[]
 function drawPic(){
 let n=pictures.length
 c.hidden=!n;$('waitimg').hidden=!!n;$('pn').disabled=$('pf').disabled=!n;if(!n)return
 let cols=Math.max(1,Math.min(n,Math.floor(+$('col').value)||1)),gap=Math.min(150,Math.max(0,+$('gap').value)),W=Math.min(8000,Math.max(300,+$('pw').value)),w=(W-gap*(cols+1))/cols,h=w/(+$('ratio').value||1),fs=Math.min(160,Math.max(10,+$('fontSize').value)),pad=fs*1.5,lines=$('legend').value.split('\n'),H=Math.ceil(Math.ceil(n/cols)*(h+gap+pad)+gap+($('legend').value?lines.length*pad:0))
 let ok=w>50&&H>0&&W*H<48000000&&H<16000
 $('pn').disabled=$('pf').disabled=!ok
 if(!ok){$('pictureMsg').textContent=L('请减小尺寸或间距。','Reduce dimensions or gap.');c.width=1;c.height=1;return}
 $('pictureMsg').textContent=W+' × '+H+' px'
 c.width=W;c.height=H;g.fillStyle='white';g.fillRect(0,0,W,H)
 layout=pictures.map(({img},i)=>{
 let left=gap+i%cols*(w+gap),top=gap+Math.floor(i/cols)*(h+gap+pad),scale=Math.min(w/img.width,h/img.height)
 g.fillStyle='#17213a';g.font='bold '+fs+'px Arial'
 if($('letters').checked)g.fillText(letter(i),left,top+fs)
 let x=left+(w-img.width*scale)/2,y=top+pad+(h-img.height*scale)/2
 g.drawImage(img,x,y,img.width*scale,img.height*scale)
 return {x,y,w:img.width*scale,h:img.height*scale,scale,img}
 })
 g.font=fs*.78+'px Arial'
 lines.forEach((str,i)=>g.fillText(str,gap,H-(lines.length-i-.7)*pad,W-2*gap))
 for(let m of marks){
 let a=layout.find(l=>l.img===m.img);if(!a)continue
 let x=a.x+m.x*a.scale,y=a.y+m.y*a.scale,dx=m.dx*a.scale,dy=m.dy*a.scale
 g.save();g.strokeStyle=g.fillStyle=m.color;g.lineWidth=Math.max(2,m.fs*.08);g.font='bold '+m.fs+'px Arial'
 if(m.mode==='text')g.fillText(m.text,x,y)
 if(m.mode==='box')g.strokeRect(x,y,dx,dy)
 if(m.mode==='circle'){g.beginPath();g.ellipse(x+dx/2,y+dy/2,Math.abs(dx/2),Math.abs(dy/2),0,0,7);g.stroke()}
 if(m.mode==='scale'){g.fillRect(x,y,dx,m.fs*.16);g.fillText(m.text,x,y-m.fs*.26)}
 if(m.mode==='arrow'){
 g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();g.translate(x+dx,y+dy);g.rotate(Math.atan2(dy,dx));g.beginPath();g.moveTo(0,0);g.lineTo(-m.fs*.6,-m.fs*.25);g.lineTo(-m.fs*.6,m.fs*.25);g.fill()}
 g.restore()
 }
 }
 function cards(){
 $('pics').innerHTML=pictures.map((p,i)=>'<div class="picrow"><span>'+letter(i)+' · '+esc(p.title)+'</span><button data-up="'+i+'" aria-label="Move earlier">'+I('chevron-up')+'</button><button data-rm="'+i+'" aria-label="Remove">×</button></div>').join('')
 drawPic();draw()
 }
 $('pics').onclick=e=>{let b=e.target.closest('button');if(!b)return;let i=+b.dataset.up
 if(i>0)[pictures[i-1],pictures[i]]=[pictures[i],pictures[i-1]]
 if(b.dataset.rm!=null){let [p]=pictures.splice(+b.dataset.rm,1);marks=marks.filter(m=>m.img!==p.img)}cards()}
 $('imgs').onchange=async e=>{try{let ps=await Promise.all([...e.target.files].map(load));pictures.push(...ps);cards()}catch{alert(L('图片读取失败','Could not read image'))}e.target.value=''}
 for(let id of ['col','gap','pw','ratio','legend','letters','fontSize','ink','mode','text','size','px']){
 let el=$(id),key=el.type==='checkbox'?'checked':'value';if(settings[id]!=null)el[key]=settings[id];el.oninput=()=>{settings[id]=el[key];drawPic()}
 }
 c.onpointerdown=e=>{
 let [x,y]=point(c,e),a=layout.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(!a)return
 x=(x-a.x)/a.scale;y=(y-a.y)/a.scale
 let mode=$('mode').value,m={img:a.img,x,y,dx:0,dy:0,mode,fs:Math.max(10,+$('fontSize').value),text:$('text').value,color:$('ink').value}
 if(mode==='move'){
 m=marks.filter(v=>v.img===a.img).sort((p,q)=>Math.hypot(x-p.x,y-p.y)-Math.hypot(x-q.x,y-q.y))[0];if(!m)return
 }else{
 if(mode==='text'&&!m.text)return $('text').focus()
 if(mode==='scale'){m.dx=+$('size').value/+$('px').value;m.text=$('size').value+' μm';if(!(+ $('size').value>0&&+$('px').value>0&&m.x+m.dx<=a.img.width))return alert(L('请检查标定、长度和位置。','Check calibration, size and location.'))}
 marks.push(m)
 }
 drag={a,m,x,y,ox:m.x,oy:m.y};c.setPointerCapture(e.pointerId);drawPic()
 }
 c.onpointermove=e=>{if(!drag)return;let [u,v]=point(c,e),{m,a,x,y,ox,oy}=drag,dx=(u-a.x)/a.scale-x,dy=(v-a.y)/a.scale-y
 if($('mode').value==='move'){m.x=ox+dx;m.y=oy+dy}else if(!['text','scale'].includes(m.mode)){m.dx=dx;m.dy=dy}drawPic()}
 c.onpointerup=c.onpointercancel=()=>drag=null
 $('pn').onclick=()=>savePNG(c);$('pf').onclick=()=>pdf(c,'Panels');$('undoM').onclick=()=>{marks.pop();drawPic()};$('resetM').onclick=()=>{marks=[];drawPic()}
 $('empty').onclick=()=>{if(confirm(L('清空图片？','Remove all images?'))){pictures=[];marks=[];cards()}}
 cards()
 }
 handlers.digitize=()=>{
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+file('photo','image/png,image/jpeg,image/webp')+'<p>'+L('仅适用水平 X 轴与竖直 Y 轴。依次点击左下、右下、左上三个刻度交点并填对应数值，再点击数据点。','For axis-aligned graphs, click lower left, lower right and upper left tick intersections. Set their values, then click points.')+'</p>'+
 pair(...['xmin','xmax','ymin','ymax'].map(id=>lab(id,field(id,settings[id]??'','number'))))+
 pair(...['X','Y'].map(id=>lab(id,choice(id+'mode',['Linear','Log10'],settings[id+'mode']))))+
 '<div class="actions">'+B('undoPoint',L('撤销','Undo'))+B('resetPts',L('重新标定','Reset axes'))+'</div><details><summary>'+L('按颜色提取曲线','Trace by color')+'</summary><small>'+L('单条彩色曲线。点击取色后按列取匹配像素的中位数，请核对识别点。','For one colored curve. Click to sample its color. Review the median of matched pixels per column.')+'</small>'+lab(L('容差','Tolerance'),field('tol',32,'number'))+lab(L('取样间隔 px','Step px'),field('step',8,'number'))+B('sampleColor',L('取色并提取','Pick and trace'))+'</details></div><div class="panel"><strong id="stepText"></strong><canvas id="digit"></canvas><div class="actions">'+B('dxl','Excel')+B('dcsv','CSV')+B('dgraph',L('转到绘图','Plot'))+'</div><small>'+L('读取值为近似值。点击表格中的行删除对应点。','Values are approximate. Click a row to remove a point.')+'</small><div id="coords"></div></div></div>'
 let c=$('digit'),g=c.getContext('2d',{willReadFrequently:true}),sampling=false,rows=[]
 function redraw(){
 $('stepText').textContent=[L('左下','Lower left'),L('右下','Lower right'),L('左上','Upper left'),sampling?L('点击曲线','Click the curve'):L('点击数据点','Click data points')][setup.length]
 c.hidden=!rawImage
 if(rawImage){c.width=rawImage.width;c.height=rawImage.height;g.drawImage(rawImage,0,0)}
 rows=[['X','Y']]
 function dot([x,y],color){g.strokeStyle=color;g.lineWidth=Math.max(1,c.width/450);g.beginPath();g.arc(x,y,c.width/165,0,7);g.stroke()}
 setup.forEach(p=>dot(p,'#eb632e'))
 try{
 if(setup.length===3){
 let [[x0,y0],[x1],[,y1]]=setup
 function scale(v,a,b,id){
 let lo=$(id+'min').value,hi=$(id+'max').value,l=$(id.toUpperCase()+'mode').value==='Log10'
 if(!lo||!hi||+lo===+hi||a===b||(l&&Math.min(+lo,+hi)<=0))throw Error()
 let t=(v-a)/(b-a);return l?(+lo)*Math.pow(hi/lo,t):+lo+t*(hi-lo)
 }
 scale(x0,x0,x1,'x');scale(y0,y0,y1,'y')
 points.forEach(p=>{dot(p,'#2563eb');rows.push([scale(p[0],x0,x1,'x'),scale(p[1],y0,y1,'y')])})
 }
 $('coords').innerHTML=table(rows)
 }catch{$('coords').textContent=L('请检查四个刻度和坐标。','Check all four tick values and axis positions.')}
 for(let id of ['dxl','dcsv','dgraph'])$(id).disabled=rows.length<2
 }
 $('photo').onchange=async e=>{if(!e.target.files.length)return;rawImage=(await load(e.target.files[0])).img;setup=[];points=[];redraw()}
 c.onclick=e=>{
 let p=point(c,e)
 if(setup.length<3)setup.push(p)
 else if(sampling){
 sampling=false;g.drawImage(rawImage,0,0);let buf=g.getImageData(0,0,c.width,c.height).data,at=(x,y)=>4*(Math.floor(y)*c.width+Math.floor(x)),s=at(...p),found=[]
 for(let x=Math.floor(setup[0][0]);x<=setup[1][0];x+=Math.max(1,+$('step').value)){let ys=[]
 for(let y=Math.floor(setup[2][1]);y<=setup[0][1];y++){let i=at(x,y);if(Math.hypot(buf[i]-buf[s],buf[i+1]-buf[s+1],buf[i+2]-buf[s+2])<=+$('tol').value)ys.push(y)}
 if(ys.length)found.push([x,jStat.median(ys)])}
 if(found.length)points.push(...found);else alert(L('没有检测到匹配颜色','No matching color'))
 }else points.push(p)
 redraw()
 }
 $('coords').onclick=e=>{let r=e.target.closest('tr');if(r?.rowIndex>0){points.splice(r.rowIndex-1,1);redraw()}}
 $('sampleColor').onclick=()=>{sampling=setup.length===3;redraw()}
 $('undoPoint').onclick=()=>{if(points.length)points.pop();else setup.pop();redraw()}
 $('resetPts').onclick=()=>{setup=[];points=[];sampling=false;redraw()}
 for(let id of ['xmin','xmax','ymin','ymax','Xmode','Ymode'])$(id).oninput=()=>{settings[id]=$(id).value;redraw()}
 $('dxl').onclick=()=>exportTable(rows,'xlsx','Coordinates');$('dcsv').onclick=()=>exportTable(rows,'csv','Coordinates')
 $('dgraph').onclick=()=>{if(state.matrix?.raw&&!confirm(L('替换当前表格？','Replace the active table?')))return;state.matrix={raw:rows.map(r=>r.join('\t')).join('\n'),graphType:'scatter',fit:'none',error:'none',xlab:'X',ylab:'Y',title:''};location.hash='graph'}
 redraw()
 }
})()
