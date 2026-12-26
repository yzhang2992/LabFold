(()=>{
const {handlers,B,choice,lab,field,area,file,table,num,exportTable,download,pdf}=Studio
const kinds={LC:'HPLC / GC · Chromatogram',IR:'IR / FTIR',H:'¹H NMR',C:'¹³C NMR',MS:'MS',UV:'UV–Vis',Raman:'Raman'}
const unit=k=>({LC:'min',IR:'cm⁻¹',H:'ppm',C:'ppm',MS:'m/z',UV:'nm',Raman:'cm⁻¹'})[k]
const regions={LC:[],
 IR:[[3200,3650,'O–H · 醇或酚，常较宽|O–H · alcohol or phenol, often broad'],[2500,3300,'O–H · 羧酸，须很宽且有羰基|O–H · acid if very broad with C=O'],[3250,3500,'N–H · 胺或酰胺|N–H · amine or amide'],[3260,3340,'≡C–H · 末端炔|≡C–H · terminal alkyne'],[3000,3100,'=C–H · 烯或芳环|=C–H · alkene or arene'],[2850,3000,'sp³ C–H'],[2690,2840,'醛 C–H|Aldehyde C–H'],[2210,2260,'C≡N'],[2100,2260,'C≡C'],[1630,1800,'C=O · 羰基|C=O · carbonyl'],[1730,1755,'酯 C=O|Ester C=O'],[1705,1725,'酮或酸 C=O|Ketone or acid C=O'],[1620,1680,'C=C'],[1450,1610,'芳环骨架或 C–H 弯曲|Aromatic ring or C–H bend'],[1000,1300,'C–O / C–N'],[650,900,'芳香 C–H 面外弯曲|Aromatic C–H bend']],
 H:[[.5,1.9,'烷基|Alkyl'],[1.6,2.8,'烯丙位、苄位或羰基邻位|Allylic, benzylic or α to C=O'],[2.5,4.6,'邻近 N、O 或卤素|Near N, O or halogen'],[4.5,6.7,'烯氢|Vinylic'],[6,8.6,'芳氢|Aromatic'],[9,10.5,'醛氢|Aldehyde'],[10,13,'羧酸氢|Carboxylic acid']],
 C:[[0,55,'饱和碳|Saturated carbon'],[40,90,'连接杂原子的碳|Heteroatom-bearing carbon'],[65,95,'炔碳|Alkyne'],[100,160,'烯烃或芳香碳|Alkene or arene'],[160,185,'酸、酯或酰胺|Acid, ester or amide'],[185,220,'醛或酮|Aldehyde or ketone']],
 MS:[[14.6,15.4,'CH₃⁺'],[28.6,29.4,'C₂H₅⁺ / CHO⁺'],[30.6,31.4,'CH₂OH⁺ / CH₃O⁺'],[42.6,43.4,'C₃H₇⁺ / CH₃CO⁺'],[56.6,57.4,'C₄H₉⁺ / C₃H₅O⁺'],[76.6,77.4,'C₆H₅⁺'],[90.6,91.4,'C₇H₇⁺']],
 UV:[[190,400,'紫外吸收|UV absorption'],[400,780,'可见光吸收|Visible absorption']],
 Raman:[[2800,3100,'C–H'],[2220,2260,'C≡N'],[2100,2260,'C≡C'],[1650,1800,'C=O'],[1600,1680,'C=C'],[990,1010,'芳环呼吸|Aromatic ring breathing']]
}
const trans=s=>s.includes('|')?tr(s):s
const explain=(k,x)=>regions[k].filter(([a,b])=>x>=a&&x<=b).map(r=>trans(r[2])).join(' · ')||'—'
const el=(k,v,t='number')=>field(k,v,t)
const pair=(...a)=>'<div class="pair">'+a.join('')+'</div>'
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>'
const note=s=>'<small>'+s+'</small>'

const max=a=>a.reduce((v,x)=>Math.max(x,v),-Infinity),min=a=>-max(a.map(v=>-v))
const check=(ok,msg)=>{if(!ok)throw Error(msg||L('请核对输入','Check input'))}
const mass={C:12,H:1.00782503223,N:14.00307400443,O:15.99491461957,F:18.998403163,Cl:34.96885268,Br:78.9183376,I:126.9044719,S:31.972071174}
function parse(f){
 let c={},s=f.trim()
 while(s){let m=s.match(/^([A-Z][a-z]?)([1-9]\d*)?/);check(m&&Object.hasOwn(mass,m[1]),'C H N O F Cl Br I S')
 let [,k,n]=m;c[k]=(c[k]||0)+ +(n||1);check(c[k]<=999);s=s.slice(m[0].length)}
 let {C=0,H=0,N=0,F=0,Cl=0,Br=0,I=0}=c
 check(Object.keys(c).length)
 return {c,dbe:1+C+(N-H-F-Cl-Br-I)/2,m:Object.entries(c).reduce((a,[k,n])=>a+mass[k]*n,0)}
}
let current='IR',specs={},other=null
const fresh=k=>({kind:k,raw:'',data:[],marks:[],box:[],dir:k==='IR'?'down':'up',input:'trace',cut:6,smooth:0,base:'none',gap:0,left:'',right:'',width:0})
const get=()=>specs[current]??=fresh(current)
function detect(s){
 let a=s.data,n=a.length,sign=s.dir==='down'?-1:1,raw=a.map(r=>r[1]*sign)
 check(n>0&&n<=200000)
 let lo=min(raw),hi=max(raw),y=raw.slice(),b=+s.smooth
 if(s.input==='trace'){
 check(n>=3&&hi>lo&&a.slice(1).every((p,i)=>(p[0]-a[i][0])*(a[n-1][0]-a[0][0])>0),L('连续谱至少三点，X 须严格递增或递减，Y 不能恒定。','Trace requires ≥3 points, strictly monotonic X and varying Y.'))
 if(s.base==='line')y=y.map((v,i)=>v-raw[0]-(raw[n-1]-raw[0])*(a[i][0]-a[0][0])/(a[n-1][0]-a[0][0]))
 if(b)y=y.map((_,i)=>jStat.mean(y.slice(Math.max(0,i-b),i+b+1)))
 lo=min(y);hi=max(y)
 }
 let hits=[],threshold=(hi-lo)*s.cut/100
 function add(i,l=i,r=i,p=0){
 let area=0,h=y[i]-p,half=p+h/2,u=i,v=i
 while(u>l&&y[u]>half)u--;while(v<r&&y[v]>half)v++
 for(let j=l+1;j<=r;j++)area+=Math.abs(a[j][0]-a[j-1][0])*(Math.max(0,y[j]-p)+Math.max(0,y[j-1]-p))/2
 hits.push({x:a[i][0],y:a[i][1],height:h,width:r>l?Math.abs(a[v][0]-a[u][0]):'',area:r>l?area:'',label:'',dx:0,dy:0})
 }
 if(s.input==='list'){check(n<=1500,L('峰表最多 1500 行，大文件请选择连续谱。','Peak list limit 1,500. Choose Trace for larger files.'));for(let i=0;i<n;i++)add(i)}
 else{
 let peaks=[]
 for(let i=1;i<n-1;i++)if(y[i]>y[i-1]&&y[i]>=y[i+1]){
 let end=i;while(end<n-1&&y[end+1]===y[i])end++
 if(end<n-1)peaks.push((i+end)>>1);i=end}
 let span=Math.min(2000,Math.max(10,Math.ceil(n/10)))
 for(let i of peaks){
 let l=i,r=i
 for(let j=i-1;j>=0&&j>=i-span&&y[j]<=y[i];j--)if(y[j]<y[l])l=j
 for(let j=i+1;j<n&&j<=i+span&&y[j]<=y[i];j++)if(y[j]<y[r])r=j
 let p=Math.max(y[l],y[r]);if(y[i]-p>=threshold&&y[i]>p)add(i,l,r,p)
 }
 hits.sort((a,b)=>b.height-a.height)
 let keep=[];for(let p of hits){if(!keep.some(q=>Math.abs(q.x-p.x)<s.gap))keep.push(p);if(keep.length===300)break}hits=keep.sort((p,q)=>(p.x-q.x)*Math.sign(a[n-1][0]-a[0][0]))
 }
 if(s.img&&hits.length>=9){
 let z=hits.slice().sort((a,b)=>a.x-b.x),dx=z.slice(1).map((p,i)=>p.x-z[i].x),med=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)],step=med(dx)
 let baseline=med(z.map(p=>p.y)),flat=z.filter(p=>Math.abs(p.y-baseline)<Math.max(1e-10,(hi-lo)*.08)).length
 if(step>0&&dx.filter(v=>Math.abs(v-step)<step*.18).length>.72*dx.length&&flat>.65*z.length)throw Error(L('检测到等间距刻度，已拦截疑似误峰。请框选坐标轴内侧，或直接查看印刷峰值。','Regular tick pattern rejected. Select inside the axes or review printed values.'))
 }
 s.marks=hits
}
const label=(s,p)=>p.label||((s.timePlot||axisUnit(s)==='px'||s.img&&axisUnit(s)!==unit(s.kind))?'—':explain(s.kind,p.x))
function rows(s){
 let high=max(s.marks.map(p=>p.y))
 return [['#',axisUnit(s),s.img?'Y ('+(s.yCal?s.yUnit||'?':'%')+')':'Y','ΔX½ ≈','Area ≈','Assignment',''],...s.marks.map((p,i)=>[i+1,p.x,p.y,p.width,p.area,label(s,p),p.y===high?({MS:'Base peak (observed)',UV:'λmax (observed)'})[s.kind]||'':''])]
}
const axisUnit=s=>s.img&&(s.left===''||s.right==='')?'px':s.img?s.xUnit||'?':unit(s.kind)
const accepts='.csv,.tsv,.txt,.dat,.xy,.asc,.xlsx,.xls,.pdf,image/png,image/jpeg,image/webp'
function columns(raw){
 const lines=raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/).map(x=>x.trimEnd()).filter(x=>x.trim()&&!/^\s*[#%]/.test(x))
 check(lines.length<=200500,L('最多 20 万个数据点','Up to 200,000 data points'))
 return lines.map(line=>{
 let l=line.replace(/[−–]/g,'-').replace(/，/g,',').replace(/"/g,'')
 let cells=l.includes('\t')?l.split('\t'):l.includes(';')?l.split(';'):l.trim().split(/\s+/).length>=2&&!/,\s|\s,/.test(l)&&!l.split(/\s+/).some(x=>x.split(',').length>2)?l.trim().split(/\s+/):l.split(',')
 return cells.map(v=>v.trim().replace(/^([+-]?\d+),(\d+([eE][+-]?\d+)?)$/,'$1.$2').replace(/%$/,''))
 })
}
function numeric(v){return v!=null&&v!==''&&Number.isFinite(Number(v))}
function readXY(s){
 let rows=columns(s.raw),counts=[],out=[],skipped=0
 for(let row of rows)row.forEach((v,i)=>{if(i<256&&numeric(v))counts[i]=(counts[i]||0)+1})
 let available=Object.keys(counts).map(Number).filter(i=>counts[i]>=Math.min(2,Math.max(...Object.values(counts))))
 let x=s.colX??available[0],y=s.colY??available[1]
 s.available=available;s.xIndex=x;s.yIndex=y
 if(available.length===1){y=available[0];x=-1;s.xIndex=x;s.yIndex=y}
 for(let row of rows){
 if((x===-1||numeric(row[x]))&&numeric(row[y]))out.push([x===-1?out.length:+row[x],+row[y]])
 else skipped++
 }
 s.skipped=skipped
 check(out.length&&x!==y,L('未找到有效 XY 数据。请检查列号，或导入 CSV、TXT、Excel、图片或 PDF。','No valid XY pairs. Check column selection or import CSV, TXT, Excel, an image or PDF.'))
 check(out.length<=200000,L('最多 20 万个数据点','Up to 200,000 points'))
 return out
}
function frames(d,w,h,f=1){
 let horizontal=[]
 for(let y=0;y<h;y++){
 let start=0,end=-5,best=0,line
 for(let x=0;x<w;x++){
 let i=(y*w+x)*4
 if(d[i]+d[i+1]+d[i+2]>650||Math.abs(d[i]-d[i+2])>68)continue
 if(x-end>3)start=x
 end=x
 if(x-start>best){best=x-start;line={y,l:start,r:x}}
 }
 if(best>w*.28)horizontal.push(line)
 }
 let out=[]
 for(let a of horizontal){
 for(let b of horizontal){
 if(b.y-a.y<Math.max(24,w*.035)||Math.abs(a.l-b.l)>w*.025||Math.abs(a.r-b.r)>w*.025)continue
 function edge(x){
 let count=0
 for(let y=a.y;y<=b.y;y++){
 for(let j=Math.max(0,x-3);j<=Math.min(w-1,x+3);j++){
 let i=(y*w+j)*4
 if(d[i]+d[i+1]+d[i+2]<661){count++;break}
 }}
 return count/(b.y-a.y+1)
 }
 if(edge(a.l)<.62||edge(a.r)<.62)continue
 if(!out.some(([[l,y],[r,t]])=>a.y/f<y-3&&b.y/f>t+3)){let last=b;for(let h2 of horizontal)if(h2.y>b.y&&h2.y-b.y<(b.y-a.y)*.13&&Math.abs(a.r-h2.r)<w*.025&&Math.abs(a.l-h2.l)<w*.025&&edge(a.r)>.7)last=h2;out.push([[a.l/f,last.y/f],[a.r/f,a.y/f]])}
 break
 }}
 return out.slice(0,12)
}
function panels(img){
 let c=document.createElement('canvas'),f=Math.min(1,2300/Math.max(img.width,img.height)),w=c.width=Math.round(img.width*f),h=c.height=Math.round(img.height*f),g=c.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h)
 let found=frames(g.getImageData(0,0,w,h).data,w,h,f)
 return found.length?found:[[[0,img.height],[img.width,0]]]
}
function profile(s,d,w,h){
 let mask=new Uint8Array(w*h),pts=[],rules=[]
 for(let y=2;y<h-2;y++){
 let n=0
 for(let x=2;x<w-2;x++){
 let p=y*w+x,i=p*4
 if(s.color?Math.hypot(s.color[0]-d[i],s.color[1]-d[i+1],s.color[2]-d[i+2])<85:d[i]+d[i+1]+d[i+2]<625){mask[p]=1;n++}
 }
 if(n>w*.82)rules.push(y)
 if(n>w*.95&&(y<4||y>h-5))mask.fill(0,y*w,(y+1)*w)
 }
 if(!s.color&&rules.length){
 // Ignore axis spines and their outward ticks if a selection includes the margins.
 for(let y of rules){
 if(y<h*.09)mask.fill(0,0,(y+1)*w)
 if(y>h*.84&&y<h-4&&rules.every(z=>z<=y+2)){
 let ticks=0,prior=false
 for(let x=1;x<w-1;x++){
 let on=mask[(y+3)*w+x]&&mask[(y+4)*w+x]
 if(on&&!prior)ticks++;prior=on
 }
 if(ticks>=7)mask.fill(0,y*w)
 }
 }
 }
 if(s.kind!=='MS'&&w*h<=14000000){
 let q=new Int32Array(w*h),keep=new Uint8Array(w*h),retained=0
 for(let i=0;i<mask.length;i++)if(mask[i]===1){
 let n=1,lo=w,hi=0;q[0]=i;mask[i]=2
 for(let j=0;j<n;j++){
 let p=q[j],x=p%w;lo=Math.min(x,lo);hi=Math.max(x,hi)
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
 let b=p+dy*w+dx;if(mask[b]===1){mask[b]=2;q[n++]=b}
 }}
 if(hi-lo>=Math.max(12,w*.048)){for(let j=0;j<n;j++)keep[q[j]]=1;retained+=hi-lo}
 }
 if(retained>w*.35)mask=keep
 }
 for(let x=2;x<w-2;x++){
 let v=-1
 for(let j=2;j<h-2;j++){let y=s.dir==='up'?j:h-1-j;if(mask[y*w+x]){v=y;break}}
 if(v===-1&&s.kind!=='MS')continue
 let [l,r]=endpoints(s)
 pts.push([l+x/w*(r-l),s.yCal?s.yCal[0]+(v===-1?0:1-v/h)*(s.yCal[1]-s.yCal[0]):v===-1?0:(1-v/h)*100])
 }
 return pts
}
function endpoints(s){return s.left===''&&s.right===''?[0,Math.round(s.box[1][0])-Math.round(s.box[0][0])]:[+s.left,+s.right]}
function trace(s){
 check(s.box.length===2,L('请先点击左下角，再点击右上角。','Click bottom left, then top right.'))
 let [[l,b],[r,t]]=s.box.map(v=>v.map(Math.round))
 check(r-l>6&&b-t>6,L('选区过小，请重新框选。','Selection too small. Reset bounds.'))
 check((s.left===''&&s.right==='')||(s.left!==''&&s.right!==''&&+s.left!==+s.right),L('两端都留空可用像素识峰，或填两个不同的刻度。','Leave both ends empty for pixels or enter two distinct values.'))
 let c=document.createElement('canvas'),w=c.width=r-l,h=c.height=b-t,g=c.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(s.img,-l,-t)
 let pts=profile(s,g.getImageData(0,0,w,h).data,w,h)
 check(pts.length>=3,L('没有足够曲线像素，请调整选区或取色。','Too few pixels. Adjust the region or sample a color.'))
 s.data=pts;s.input='trace'
}

async function loadPic(f,pg){
 let img
 if(/\.pdf$/i.test(f.name)){
 let mod=await import(window.lfReader);mod.GlobalWorkerOptions.workerSrc=window.lfWorker
 let doc=await mod.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
 try{let p=await doc.getPage(pg),view=p.getViewport({scale:Math.min(3,3500/Math.max(...p.view.map(Math.abs)))});img=document.createElement('canvas');img.width=view.width;img.height=view.height;await p.render({canvasContext:img.getContext('2d'),viewport:view}).promise}finally{await doc.destroy()}
 }else{img=new Image();let url=URL.createObjectURL(f);try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}}
 check(img.width*img.height<45000000)
 return img
}
function drawSpec(s){
 let c=$('ocFig'),g=c.getContext('2d'),img=s.img,k=s.kind,a=s.data
 c.hidden=!img&&!a.length;$('ocEmpty').hidden=!c.hidden
 if(c.hidden)return
 let W=c.width=img?img.width:2400,H=c.height=img?img.height:1140,fs=Math.max(11,Math.round(W/74))
 g.fillStyle='white';g.fillRect(0,0,W,H);g.lineWidth=W/900;g.font='500 '+fs+'px Arial';g.textAlign='center'
 let l=180,r=W-100,b=H-130,t=130,x1,x2,y1,y2
 if(img){
 g.drawImage(img,0,0)
 if(s.box.length<2||!s.ready&&!s.printOnly){g.strokeStyle='#ed672f';if(s.box.length===2){let [[x,y],[u,v]]=s.box;g.strokeRect(x,y,u-x,v-y)}for(let [x,y] of s.box){g.fillStyle='#ed672f';g.fillRect(x-5,y-5,10,10)}return}
 ;[[l,b],[r,t]]=s.box;[x1,x2]=endpoints(s);[y1,y2]=s.yCal||[0,100]
 }else{
 let xx=a.map(v=>v[0]),yy=a.map(v=>v[1])
 if(other?.kind===k){xx.push(...other.data.slice(0,50000).map(v=>v[0]));yy.push(...other.data.slice(0,50000).map(v=>v[1]))}
 x1=min(xx);x2=max(xx);if(x2===x1){x1--;x2++}if(['IR','H','C'].includes(k))[x1,x2]=[x2,x1]
 y1=s.input==='list'?Math.min(0,min(yy)):min(yy);y2=max(yy);if(y1===y2)y2++
 }
 const X=x=>l+(r-l)*(x-x1)/(x2-x1),Y=y=>b-(b-t)*(y-y1)/(y2-y1)
 s.scale=(x,y)=>[x1+(x-l)*(x2-x1)/(r-l),y1+(b-y)*(y2-y1)/(b-t)]
 if(!img){
 g.fillStyle='#294062';g.fillText(kinds[k]+'  ·  '+(s.xIndex===-1?'#':unit(k)),W/2,H-24)
 for(let i=0;i<=8;i++){let x=x1+i*(x2-x1)/8;g.fillText(num(x),X(x),b+fs*1.7)}
 g.textAlign='right'
 for(let i=0;i<=5;i++){let y=y1+i*(y2-y1)/5;g.fillText(num(y),l-16,Y(y)+8);g.strokeStyle='#dbe4ef';g.beginPath();g.moveTo(l,Y(y));g.lineTo(r,Y(y));g.stroke()}
 function line(data,color,sticks){g.strokeStyle=color;g.lineWidth=3;if(data.length===1){g.fillStyle=color;g.fillRect(X(data[0][0])-6,Y(data[0][1])-6,12,12)}g.beginPath();for(let [x,y] of data){if(sticks)g.moveTo(X(x),Y(y1));g.lineTo(X(x),Y(y))}g.stroke()}
 if(other?.kind===k)line(other.data,'#e09934',other.input==='list')
 line(a,'#204b96',s.input==='list');g.textAlign='center'
 }
 g.font='bold '+fs+'px Arial'
 if(img&&s.printOnly){
 let p=s.ocr?.printed[s.focusLabel]
 if(p&&Number.isFinite(p.x)){
 g.strokeStyle='#057367';g.lineWidth=Math.max(2,(r-l)/400);let m=(r-l)/70
 g.strokeRect(p.x-m,p.y-2.4*m,2*m,4.8*m)
 }
 return
 }
 s.marks.forEach((p,i)=>{
 let x=X(p.x),y=Y(p.y),str=(i+1)+' · '+(p.label||(s.bonds&&!s.timePlot&&axisUnit(s)===unit(s.kind)&&k!=='LC'?num(p.x)+' '+explain(k,p.x).split(' · ')[0].slice(0,18):num(p.x))),w=g.measureText(str).width+fs*.8
 let u=Math.min(W-w/2,Math.max(w/2,x+p.dx)),v=Math.min((img?b:H)-fs,Math.max((img?t:0)+fs,y+(s.dir==='down'?1:-1)*(1.7+i%2*1.6)*fs+p.dy))
 p.pos=[x,y,u,v,w];g.strokeStyle='#cf3d46';g.lineWidth=fs/11;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.beginPath();g.arc(x,y,fs*.28,0,7);g.stroke()
 g.fillStyle='#fff8edee';g.fillRect(u-w/2,v-fs*.7,w,fs*1.4);g.fillStyle='#ad2434';g.fillText(str,u,v+fs*.32)
 })
}
handlers.spectra=()=>{
 let s=get(),k=current,img=s.img
 $('workspaceActions').innerHTML='<small>Peak review · v3</small>'+choice('kind',Object.entries(kinds).map(([id,title])=>[id,id==='LC'?L('色谱图','Chromatogram')+' · HPLC / GC':title]),k)
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+lab(L('输入','Source'),choice('ocSrc',[['trace',L('连续谱','Trace')],['list',L('峰表','Peak list')],['img',L('原图或 PDF','Image or PDF')]],img?'img':s.input))+
 (img||s.source==='img'?lab(L('PDF 页码','PDF page'),el('ocPage',s.pg||1))+file('ocIn',accepts)+(s.boxes?.length>1?lab(L('选择单张图','Select one plot'),choice('ocFrame',s.boxes.map((_,i)=>[String(i),L('图','Plot')+' '+(i+1)]),String(s.frame))):'')+note(L('自动读取线性刻度，检查橙框。重框时依次点击绘图区左下、右上，避开文字和轴线。两端留空可按像素识峰。输入线性刻度后重新识峰。纵轴为相对高度。','Auto-reading linear axes. Verify orange bounds. Reset and click bottom left then top right inside axes. Exclude text. Leave both ends empty for pixels or enter linear values and rerun. Y is relative.'))+pair(lab(L('左端','Left'),el('ocL',s.left)),lab(L('右端','Right'),el('ocR',s.right)))+(img?pair(lab(L('下端','Bottom'),el('oy0',s.yCal?.[0]??'')),lab(L('上端','Top'),el('oy1',s.yCal?.[1]??'')))+pair(lab(L('横轴单位','X unit'),field('oxUnit',s.xUnit||'')),lab(L('纵轴单位','Y unit'),field('oyUnit',s.yUnit||'')))+B('ocrScan',L('重读刻度与峰值','Read labels again')):'')+actions(B('ocReset',L('重新框选','Reset bounds')),B('ocColor',L('曲线取色','Pick color'))):
 file('ocIn',accepts)+note('CSV · TXT · Excel · PNG · JPG · PDF')+'<div id="ocCols"></div>'+lab(unit(k)+' , Y',area('ocRaw',s.raw,L('每行一对数值','One X,Y pair per line'))))+
 (s.input==='list'&&!img?note(L('逐行保留全部输入峰，峰高用正值。','All rows retained. Use positive intensities.')):lab(L('峰方向','Direction'),choice('ocDir',[['up',L('向上','Up')],['down',L('向下','Down')]],s.dir))+pair(lab(L('突出度 %','Prominence %'),el('ocCut',s.cut)),lab(L('最小间隔','Min gap')+' <span id="ocUnit">'+axisUnit(s)+'</span>',el('ocGap',s.gap)))+lab(L('平滑窗口','Smoothing'),choice('ocSmooth',[['0','—'],['1','3'],['2','5'],['4','9']],String(s.smooth)))+lab(L('基线','Baseline'),choice('ocBase',[['none','—'],['line',L('端点直线','Endpoint line')]],s.base)))+
 actions(B('ocRun',L('识别峰','Find peaks'),true,'scan-line'),B('ocClear',L('清空本谱','Clear')))+note(L('重新分析将替换手动标记。连续谱最多保留 300 个峰。','Reanalysis replaces edits. Traces retain up to 300 peaks.'))+'</div><div class="panel"><div id="ocrState" role="status"></div><div id="ocInfo" role="status"></div><p id="ocError" role="alert"></p><div id="ocEmpty" class="emptyPlot">'+I('chart-spline')+L('导入你的光谱','Import your spectrum')+'</div><canvas id="ocFig" style="width:100%;touch-action:none"></canvas><div id="printed"></div><div id="ocResults"></div></div></div>'
 $('ocSrc').value=img||s.source==='img'?'img':s.input
 const refresh=()=>{handlers.spectra();draw()}
const error=e=>{let b=$('ocError');if(b)b.textContent=e.message||String(e)}
 const status=t=>{$('ocInfo').textContent=t}
 const invalid=()=>{s.marks=[];s.ready=false;s.data=[];results();status('');$('ocError').textContent=''}
 $('kind').onchange=e=>{
 let next=e.target.value
 if(img&&!specs[next]?.img&&!specs[next]?.raw){specs[next]={...fresh(next),img,source:'img',box:s.box,boxes:s.boxes,frame:s.frame,pg:s.pg}}
 current=next;refresh()}
 $('ocSrc').onchange=e=>{
 clearTimeout(pending);let v=e.target.value
 if(v==='img'){s.savedRaw=s.raw;s.source='img';s.input='trace'}
 else{if(img)s.lastPic={img,box:s.box,boxes:s.boxes,frame:s.frame,left:s.left,right:s.right,color:s.color}
 s.img=null;s.source=v;s.input=v;s.raw=s.savedRaw??s.raw;delete s.savedRaw}
 if(v==='img'&&s.lastPic)Object.assign(s,s.lastPic)
 s.ready=false;s.data=[];s.marks=[];refresh()
 }
 $('ocClear').onclick=()=>{specs[k]=fresh(k);other=null;refresh()}
 if($('ocFrame'))$('ocFrame').onchange=e=>{clearOCR();s.frame=+e.target.value;s.box=s.boxes[s.frame];s.left=s.right='';s.color=null;invalid();refresh()}
 let pending
 if($('ocRaw'))$('ocRaw').oninput=e=>{
 s.raw=e.target.value;s.savedRaw=undefined;s.colX=s.colY=undefined;invalid()
 clearTimeout(pending);pending=setTimeout(()=>{if($('ocFig')===c&&s.raw.trim())analyze()},220)}
 for(let [id,key] of Object.entries({ocL:'left',ocR:'right',ocDir:'dir',ocCut:'cut',ocGap:'gap',ocSmooth:'smooth',ocBase:'base',ocPage:'pg'}))if($(id))$(id).oninput=e=>{s[key]=e.target.value;if(key==='left'||key==='right'){revision++;invalid()}}
 $('ocIn').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{
 clearTimeout(pending);status(L('读取中…','Reading…'))
 if(/\.(png|jpe?g|webp|pdf)$/i.test(f.name)){
 let pic=await loadPic(f,+s.pg||1),boxes=panels(pic)
 Object.assign(s,{printOnly:false,focusLabel:-1,ocr:null,xUnit:'',yUnit:'',yCal:null,timePlot:false,axes:null,img:pic,source:'img',input:'trace',boxes,frame:0,box:boxes[0],left:'',right:'',color:null,savedRaw:s.raw})
 }else{
 let raw=/\.xlsx?$/i.test(f.name)?await sheet(f):await f.text()
 if(s.img)s.lastPic={img:s.img,box:s.box,boxes:s.boxes,frame:s.frame,left:s.left,right:s.right,color:s.color}
 Object.assign(s,{ocr:null,xUnit:'',yUnit:'',yCal:null,timePlot:false,img:null,raw,source:s.input,colX:undefined,colY:undefined,savedRaw:undefined})
 }
 s.marks=[];s.data=[];s.ready=false
 if(page==='spectra'&&current===k&&$('ocFig')===c)refresh()
 }catch(e){status('');error(e)}finally{e.target.value=''}}
 async function sheet(f){let w=XLSX.read(await f.arrayBuffer());for(let name of w.SheetNames){let rows=XLSX.utils.sheet_to_json(w.Sheets[name],{header:1,defval:'',blankrows:false});if(rows.some(row=>row.some(numeric)))return rows.map(r=>r.join('\t')).join('\n')}throw Error(L('未找到数值表','No numeric worksheet'))}
 function selectCols(){
 let div=$('ocCols')
 if(!div||!s.available)return
 let opts=s.available.map(i=>[String(i),L('列','Column')+' '+(i+1)])
 div.innerHTML=opts.length>=2?pair(lab('X',choice('cx',opts,String(s.xIndex))),lab('Y',choice('cy',opts,String(s.yIndex)))):''
 if(opts.length>=2)for(let [id,key] of [['cx','colX'],['cy','colY']])$(id).onchange=e=>{s[key]=+e.target.value;analyze()}
 }
 function analyze(){
 clearTimeout(pending);s.ready=false;s.marks=[];s.data=[]
 try{
 check(img||s.source!=='img',L('请先导入图片或 PDF。','Import an image or PDF first.'))
 $('ocError').textContent='';status('')
 if(img)trace(s);else{try{s.data=readXY(s)}finally{selectCols()}}
 let preview=s.data.length+L(' 个点',' points')+(s.skipped&&!img?L('，跳过标题或无效行 ',' · skipped headers or invalid rows ')+s.skipped:'')
 if(axisUnit(s)==='px')preview+=L(' · 横轴未标定，仅显示像素位置。',' · Uncalibrated X, pixel positions only.')
 status(preview)
 if(!img&&s.xIndex===-1){status(preview+L(' · 单列数据仅按行号预览。请提供 X 和 Y 两列以识峰。',' · Single column preview by row. Supply X and Y for peak detection.'));return}
 check(+s.cut>=0&&+s.cut<=100&&+s.gap>=0,L('突出度需在 0–100 之间，间隔不能为负。','Prominence must be 0–100 and gap nonnegative.'))
 if(s.input==='trace'){
 let a=s.data
 if(a.length<3||a.every(p=>p[1]===a[0][1])){status(preview+L(' · 仅预览。连续谱至少要三个点且 Y 有变化。',' · Preview only. Need three or more points and varying Y.'));return}
 if(!a.slice(1).every((p,i)=>(p[0]-a[i][0])*(a.at(-1)[0]-a[0][0])>0)){
 let unique=new Set(a.map(p=>p[0]))
 if(unique.size<3||unique.size<a.length*.75){status(preview+L(' · 横轴重复过多，请选择正确列或拆分多条曲线。',' · Repeated X values. Select columns or separate traces.'));return}
 let reverse=a.at(-1)[0]<a[0][0]
 a=a.slice().sort((p,q)=>reverse?q[0]-p[0]:p[0]-q[0])
 s.data=a.filter((p,i)=>!i||p[0]!==a[i-1][0])
 preview+=L(' · 已按 X 排序，同一 X 保留首行。',' · Sorted by X, first row retained per X.')
 }
 }
 detect(s);s.ready=true
 status(preview+(s.marks.length?'':L(' · 未检出峰，试试切换峰方向或降低突出度。',' · No peaks found. Switch direction or lower prominence.')))
 }catch(e){error(e)}finally{results()}
 }
 $('ocRun').onclick=()=>{s.printOnly=false;analyze()}

 let c=$('ocFig'),drag,pick=false
let revision=0
 function measured(){
 let y0=+$('oy0').value,y1=+$('oy1').value
 s.yCal=$('oy0').value!==''&&$('oy1').value!==''&&y0!==y1?[y0,y1]:null
 s.xUnit=$('oxUnit').value.trim();s.yUnit=$('oyUnit').value.trim()
 }
 function reportOCR(){
 let v=s.ocr
 if(!v)return
 $('ocrState').textContent='X · '+(v.X?.[2]||0)+' / Y · '+(v.Y?.[2]||0)+' '+L('个刻度用于标定。请核对单位与小数点。','ticks used. Verify units and decimal points.')
 if(v.inferred)$('ocrState').textContent=L('本图横轴被遮挡，已用相邻图刻度和印刷峰位核对后推算。','X inferred from aligned plot ticks and verified against printed positions.')
 if(!v.Y)$('ocrState').textContent+=L(' 纵轴读数不足，峰高仅为相对值。',' Insufficient Y ticks. Heights are relative.')
 if(v.chromatogram)$('ocrState').textContent+=L(' 色谱图 · 向上峰。',' Chromatogram · upward peaks.')
 if(v.shared)$('ocrState').textContent+=L(' 横轴单位沿用同图相近刻度，需确认。',' X unit inferred from a similar axis in this image. Check it.');let list=$('printed')
 list.innerHTML='<details open><summary>'+L('原图印刷峰值','Printed peak values')+' · '+v.printed.length+'</summary>'+note(L('来自文字识别，与曲线估算分开。? 表示读数不确定。可编辑或删除，留空忽略。','OCR only, separate from trace estimates. Check values marked ?. Edit or clear to omit.'))+'<div class="ocrChips">'+v.printed.map((p,i)=>'<label>'+(i+1)+(p.conf<60?' ?':'')+field('opv'+i,p.text)+'</label>').join('')+'</div>'+actions(B('ocrCopy','CSV'),B('ocrXls','Excel'),B('ocrAdd',L('手动补录','Add value')) )+'</details>'
 v.printed.forEach((p,i)=>$('opv'+i).onfocus=()=>{s.focusLabel=i;s.printOnly=true;results()})
 v.printed.forEach((p,i)=>$('opv'+i).oninput=e=>{p.text=e.target.value.trim();p.edited=true})
 $('ocrAdd').onclick=()=>{v.printed.push({text:'',edited:true,conf:100});reportOCR();$('opv'+(v.printed.length-1)).focus()}
 for(let [id,ext] of [['ocrCopy','csv'],['ocrXls','xlsx']])$(id).onclick=()=>{
 let data=v.printed.filter(p=>p.text!==''&&numeric(p.text)).map(p=>[p.text,p.edited?'Manual':p.conf<60?'OCR - check':'OCR'])
 exportTable([['Printed X ('+(s.xUnit||'?')+')','Source'],...data],ext,'Printed-peaks')
 }
 }
 async function readLabels(){
 if(!img||s.box.length!==2)return
 let ticket=++revision,box=s.box
 $('ocrState').textContent=L('正在读取刻度、单位和峰值…','Reading axes, units and printed values…')
 $('ocrScan').disabled=$('ocRun').disabled=true
 try{
 let words=await Vision.read(img,box),v=Vision.interpret(words,box)
 if(ticket!==revision||$('ocFig')!==c||box!==s.box)return
 if(!v.X&&v.anchorCount>=3&&s.boxes?.length>1){
 let peer=s.boxes.find(a=>a!==box&&Math.abs(a[0][0]-box[0][0])+Math.abs(a[1][0]-box[1][0])<(box[1][0]-box[0][0])*.04)
 if(peer){
 $('ocrState').textContent=L('本图刻度不清，正在用相邻图与印刷峰值交叉核对…','Checking obscured ticks against the adjacent plot and printed values…')
 let ref=Vision.interpret(await Vision.read(img,peer),peer)
 if(ref.xu)v=Vision.interpret(words,box,ref)
 }
 }
 if(ticket!==revision||$('ocFig')!==c||box!==s.box)return
 if(!v.xu&&v.X&&s.axes?.xu&&Math.abs(s.axes.X[1]-v.X[1])<Math.abs(v.X[1]-v.X[0])*.01&&Math.abs(s.axes.X[0]-v.X[0])<Math.abs(v.X[1]-v.X[0])*.01){v.xu=s.axes.xu;v.shared=true}
 if(v.xu&&v.X)s.axes={xu:v.xu,X:v.X}
 s.ocr=v;s.printOnly=v.printed.length>0;s.focusLabel=-1; $('ocRun').innerHTML=s.printOnly?L('另算曲线峰','Estimate trace peaks'):L('识别峰','Find peaks')
 if(v.X){$('ocL').value=s.left=String(v.X[0]);$('ocR').value=s.right=String(v.X[1])}
 if(v.Y){$('oy0').value=v.Y[0];$('oy1').value=v.Y[1]}
 $('oxUnit').value=v.xu;$('oyUnit').value=v.yu
 if(v.chromatogram||k==='LC'||/^(min|sec|s|ms|h)$/i.test(v.xu)){
 $('ocDir').value=s.dir='up';s.timePlot=true
 }
 measured();reportOCR()
 if(s.printOnly){s.ready=false;s.marks=[];s.data=[];results();status(L('优先显示原图文字。选中读数可定位，点击识别峰可另算曲线。','Printed values shown first. Select a value to locate it or run Find peaks for a separate estimate.'))}
 else if(v.X||s.timePlot)analyze()
 else status(L('无法可靠标定，请检查选区和峰方向后再识峰。','Check bounds and direction before peak detection.'))
 }catch(e){if($('ocFig')===c)$('ocrState').textContent=L('未能读取刻度，可手动标定。','OCR unavailable. Manual calibration is available.')+' '+e.message}
 finally{if($('ocFig')===c)$('ocrScan').disabled=$('ocRun').disabled=false}
 }
 function clearOCR(){
 revision++;s.printOnly=false;s.focusLabel=-1;s.ocr=null;s.yCal=null;s.xUnit=s.yUnit='';s.timePlot=false;$('ocRun').innerHTML=L('识别峰','Find peaks')
 $('oy0').value=$('oy1').value=$('oxUnit').value=$('oyUnit').value='';$('printed').innerHTML=$('ocrState').textContent='';$('ocrScan').disabled=$('ocRun').disabled=false
 }
 if(img){
 $('ocrScan').onclick=readLabels
 for(let id of ['oy0','oy1','oxUnit','oyUnit'])$(id).oninput=()=>{revision++;measured();invalid()}
 if(s.ocr){reportOCR();if(s.ocr.printed.length)$('ocRun').innerHTML=L('另算曲线峰','Estimate trace peaks')}else if(s.box.length===2)readLabels()
 }

 if($('ocReset')){
 $('ocReset').onclick=()=>{clearOCR();s.box=[];s.left=s.right=$('ocL').value=$('ocR').value='';pick=false;s.color=null;invalid()}
 $('ocColor').onclick=()=>{pick=true;$('ocError').textContent=L('点击曲线内部','Click a curve pixel')}
 }
 const point=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{
 let [x,y]=point(e)
 if(pick){pick=false;invalid();s.color=Array.from(c.getContext('2d').getImageData(x,y,1,1).data).slice(0,3);$('ocError').textContent='RGB '+s.color;return}
 if(img&&s.box.length<2){s.box.push([x,y]);if(s.box.length===2){let [[a,b]]=s.box;s.box=[[Math.min(x,a),Math.max(y,b)],[Math.max(x,a),Math.min(y,b)]];readLabels()}drawSpec(s);status(s.box.length===1?L('再点对角','Click the opposite corner'):L('框选完成，点击识别峰。','Bounds set. Click Find peaks.'));return}
 if(!s.ready||s.printOnly)return
 if(img&&(x<s.box[0][0]||x>s.box[1][0]||y<s.box[1][1]||y>s.box[0][1])&&!s.marks.some(({pos:[a,b,u,v,w]})=>Math.abs(u-x)<w/2&&Math.abs(v-y)<Math.max(10,c.width/74)))return
 let p=s.marks.find(({pos:[a,b,u,v,w]})=>Math.abs(u-x)<w/2&&Math.abs(v-y)<Math.max(10,c.width/74))
 if(p){drag={x,y,p,dx:p.dx,dy:p.dy};c.setPointerCapture(e.pointerId);return}
 let [xx,yy]=s.scale(x,y);s.marks.push({x:xx,y:yy,width:'',area:'',label:'',dx:0,dy:0});results()
 }
 c.onpointermove=e=>{if(!drag)return;let [x,y]=point(e);drag.p.dx=drag.dx+x-drag.x;drag.p.dy=drag.dy+y-drag.y;drawSpec(s)}
 c.onpointerup=c.onpointercancel=()=>drag=null
 function results(){
 if($('ocUnit'))$('ocUnit').textContent=axisUnit(s);drawSpec(s);let out=$('ocResults');out.innerHTML='';if(!s.ready){if(s.printOnly){out.innerHTML=actions(B('printPNG','PNG'),B('printPDF','PDF'));$('printPNG').onclick=()=>c.toBlob(b=>download(b,'Labels.png'));$('printPDF').onclick=()=>pdf(c,'Labels')}return}
 let data=rows(s)
 out.innerHTML=actions(s.ocr?.printed.length?B('switchTrace',s.printOnly?L('查看曲线估算','Show estimates'):L('隐藏估算标记','Hide estimates')):'',(!s.timePlot&&k!=='LC'&&axisUnit(s)===unit(k)?B('ocBonds',L('归属标签','Assignments')):''),B('ocPng','PNG'),B('ocPdf','PDF'),B('ocCsv','CSV'),B('ocXl','Excel'),s.timePlot||k==='LC'||axisUnit(s)!==unit(k)?'':'<a class="btn primary" href="#identify">'+L('联合分析','Compare spectra')+'</a>')+
 note(L('点击图中位置加峰，拖动文字。点击表格行编辑或删除。半高宽与局部面积仅为估计，重叠峰可能重复积分。','Click to add peaks. Drag labels. Select a row to edit or remove. Widths and local areas are approximate and overlapping regions can be counted twice.'))+
 '<h3>'+s.marks.length+' '+L('个曲线估算峰','estimated trace peaks')+'</h3><div id="peakRows">'+table(data)+'</div><div id="ocEdit"></div>'+
 note(L('范围匹配仅供参考。溶剂、杂质与基线可能产生额外峰。未标定的 Y 为相对值。','Tentative ranges only. Solvent, impurities and background can contribute peaks. Uncalibrated Y is relative.'))+
 (!img?actions(B('ocHold',L('固定本谱以叠加对比','Pin trace for comparison')),B('ocOff',L('取消叠加','Unpin')))+note(L('蓝色为当前数据，橙色为同类固定数据，单位需一致。','Blue is current. Orange is pinned in the same mode. Use matching units.')):'')
 if($('switchTrace'))$('switchTrace').onclick=()=>{s.printOnly=!s.printOnly;s.focusLabel=-1;results()}
 if($('ocBonds'))$('ocBonds').onclick=()=>{s.bonds=!s.bonds;drawSpec(s)}
 if(!s.timePlot&&axisUnit(s)===unit(k)&&(k==='H'||k==='MS')){
 let a=s.marks.slice().sort((p,q)=>p.x-q.x),info=[]
 if(k==='H'){
 for(let i=0;i<a.length-1;){
 let step=a[i+1].x-a[i].x,j=i+1
 if(step<=0||step>.06){i++;continue}
 while(j+1<a.length&&j-i<6&&Math.abs(a[j+1].x-a[j].x-step)<step*.12)j++
 info.push([num(a[i].x)+' – '+num(a[j].x),['','d','t','q','quint','sext','sept'][j-i],num(step)])
 i=j+1}
 }else{
 for(let p of a)if(p.y>0){
 let q=a.find(v=>Math.abs(v.x-p.x-2)<.15)
 if(q&&q.y>0){let r=q.y/p.y;if(r>.22&&r<.46||r>.78&&r<1.23)info.push([p.x,q.x,r<.5?'Cl ?':'Br ?'])}
 }
 }
 if(info.length)out.insertAdjacentHTML('beforeend',note(k==='H'?L('相邻线间隔 ≤0.06 ppm，近似等距推测裂分，需手动核对。','Tentative multiplets from similar line spacing ≤0.06 ppm. Verify manually.'):L('仅为单电荷 M+2 强度提示。','Tentative singly charged M+2 patterns only.'))+table([k==='H'?['ppm','Pattern','Δ ppm']:['m/z','+2','Possible'],...info]))
 }
 $('ocPng').onclick=()=>c.toBlob(b=>download(b,k+'.png'));$('ocPdf').onclick=()=>pdf(c,k)
 $('ocCsv').onclick=()=>exportTable(data,'csv',k);$('ocXl').onclick=()=>exportTable(data,'xlsx',k)
 if(!img){$('ocHold').onclick=()=>{other={kind:k,data:s.data,input:s.input};drawSpec(s)};$('ocOff').onclick=()=>{other=null;drawSpec(s)}}
 $('peakRows').onclick=e=>{
 let i=e.target.closest('tr')?.rowIndex-1,p=s.marks[i];if(!p)return
 $('ocEdit').innerHTML=pair(lab(axisUnit(s),el('ocX',p.x)),lab('Y',el('ocY',p.y)))+lab('#'+(i+1)+' Label',field('ocLabel',p.label))+actions(B('ocOk',L('应用','Apply'),true),B('ocDel',L('删除','Delete')))
 $('ocDel').onclick=()=>{s.marks.splice(i,1);results()}
 $('ocOk').onclick=()=>{if(!$('ocX').value||!$('ocY').value)return;let x=+$('ocX').value,y=+$('ocY').value;if(p.x!==x||p.y!==y)p.width=p.area='';Object.assign(p,{x,y,label:$('ocLabel').value});results()}
 $('ocLabel').focus()
 }
 }
 if(!img&&s.source!=='img'&&s.raw.trim()&&!s.ready)analyze()
 else{if(!img&&s.source!=='img'&&s.available)selectCols();results();if(s.ready)status(s.data.length+L(' 个点',' points')+' · '+axisUnit(s));if(img&&!s.ready&&!s.ocr)status((s.boxes?.length>1?L('检测到多张图，请逐张选择。','Multiple plots detected. Select one at a time.')+' ':'')+(k==='IR'?L('如果横轴是时间，请切换到色谱图（向上峰）。','Time axis? Choose Chromatogram for upward peaks.'):L('核对橙框后点击识别峰。','Check bounds and click Find peaks.')))}
}
const lib=[
['乙醇|Ethanol','C2H6O','CCO','3200-3650 1000-1150','1-1.5 3.3-4','15-21 54-63'],
['二甲醚|Dimethyl ether','C2H6O','COC','1050-1200','3-3.6','54-64'],
['丙酮|Acetone','C3H6O','CC(=O)C','1695-1730','1.9-2.4','25-35 200-215'],
['丙醛|Propanal','C3H6O','CCC=O','1710-1750 2690-2840','9-10.4 2.1-2.7 0.8-1.4','195-210 35-55 5-15'],
['乙酸|Acetic acid','C2H4O2','CC(=O)O','1690-1730 2500-3150','1.8-2.4 10-13','15-26 170-185'],
['甲酸甲酯|Methyl formate','C2H4O2','COC=O','1720-1760 1050-1300','3.5-4 7.8-8.6','49-56 158-166'],
['乙酸乙酯|Ethyl acetate','C4H8O2','CCOC(=O)C','1730-1760 1190-1300','1-1.5 1.8-2.3 3.9-4.4','12-17 18-24 57-65 168-175'],
['丙酸甲酯|Methyl propionate','C4H8O2','CCC(=O)OC','1730-1760 1100-1300','0.9-1.3 2.1-2.6 3.5-3.9','7-12 24-32 49-55 170-178'],
['叔丁醇|tert-Butanol','C4H10O','CC(C)(C)O','3200-3650 1100-1250','1-1.5','28-35 65-78'],
['乙醚|Diethyl ether','C4H10O','CCOCC','1060-1180','1-1.5 3.2-3.8','12-18 62-70'],
['苯|Benzene','C6H6','c1ccccc1','3000-3100 1450-1610','7-7.6','125-132'],
['甲苯|Toluene','C7H8','Cc1ccccc1','3000-3100 1450-1610','2.1-2.6 6.9-7.6','18-25 122-132 134-142'],
['苯酚|Phenol','C6H6O','Oc1ccccc1','3200-3650 1450-1610','6.4-7.5','110-132 150-162'],
['苯甲酸|Benzoic acid','C7H6O2','O=C(O)c1ccccc1','1670-1720 2500-3150 1450-1610','7.2-8.4 10-13','125-137 165-177'],
['苯甲醛|Benzaldehyde','C7H6O','O=Cc1ccccc1','1680-1725 2690-2840','7.2-8.2 9.6-10.4','125-140 185-199'],
['异丙醇|Isopropanol','C3H8O','CC(O)C','3200-3650 1040-1180','1-1.5 3.7-4.4','21-29 60-70'],
['正丙醇|1-Propanol','C3H8O','CCCO','3200-3650 1000-1120','0.7-1.1 1.3-1.9 3.3-3.9','8-13 20-29 59-67'],
['环己酮|Cyclohexanone','C6H10O','O=C1CCCCC1','1695-1730 2850-3000','1.4-2.1 2.1-2.6','20-32 38-46 205-220']
]
function structure(smiles){
 let c=$('mol');c.replaceChildren()
 try{check(smiles&&smiles.length<400)
 SmilesDrawer.parse(smiles,t=>new SmilesDrawer.SvgDrawer({width:450,height:255}).draw(t,c,'light'),()=>{$('molMsg').textContent='Invalid SMILES'})
 }catch(e){$('molMsg').textContent=e.message}
}
let form='',mw='',tol='0.25',ion=false
function candidates(){
 let f=form.trim()?parse(form):null
 check(mw===''||+mw>0);check(tol!==''&&+tol>=0)
 let modes=['IR','H','C','MS'].filter(k=>specs[k]?.marks.length&&!specs[k].timePlot&&axisUnit(specs[k])===unit(k)&&(k!=='MS'||ion))
 check(f||mw||modes.length,L('提供分子式、中性质量或已标记光谱。','Supply formula, neutral mass or assigned spectra.'))
 let out=[]
 for(let [n,formula,sm,...patterns] of lib){
 let p=parse(formula);if(f&&Object.keys({...f.c,...p.c}).some(k=>p.c[k]!==f.c[k])||mw&&Math.abs(p.m-mw)>+tol)continue
 let hit=[],missing=[],score=0
 for(let k of modes){
 let tests=k==='MS'?[[Math.round(p.m)-.45,Math.round(p.m)+.45]]:patterns[['IR','H','C'].indexOf(k)].split(' ').map(t=>t.split('-').map(Number))
 let found=0
 for(let [a,b] of tests){
 let v=specs[k].marks.find(m=>m.x>=a&&m.x<=b)
 if(v){found++;hit.push(kinds[k]+' '+num(v.x))}
 else missing.push(kinds[k]+' '+(k==='MS'?Math.round(p.m):a+'–'+b))
 }
 score+=found/tests.length
 }
 if(score||mw||f)out.push({n,formula,sm,m:p.m,hit,missing,rank:score})
 }
 return out.sort((a,b)=>b.rank-a.rank)
}
handlers.identify=()=>{
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+lab(L('分子式，可选','Formula, optional'),field('cf',form))+pair(lab(L('中性单同位素质量','Neutral exact mass'),el('cm',mw)),lab('± Da',el('ct',tol)))+
 '<label><input type="checkbox" id="ci" '+(ion?'checked':'')+'>'+L('MS 包含单电荷 EI 分子离子，按整数质量对照','Compare nominal EI molecular ion (z = 1)')+'</label>'+
 ['IR','H','C','MS'].map(k=>'<p><a href="#spectra" id="go'+k+'">'+kinds[k]+' · '+(specs[k]?.marks.length||0)+' '+L('个峰','peaks')+' ↗</a></p>').join('')+B('findMol',L('比对候选物','Compare candidates'),true)+
 note(L('按每类光谱命中的特征区间比例等权排序。仅用峰位，不计强度、裂分或多余峰。质谱仅在勾选后使用。','Ranks by mean coverage of selected ranges per spectrum. Intensities, splitting and extra peaks are ignored. MS is opt-in.'))+
 '</div><div class="panel"><b>'+L('教学候选库 · 18 种常见化合物','Teaching library · 18 compounds')+'</b>'+
 note(L('示意区间，非实测谱库。未匹配可能来自样品、溶剂或仪器差异。不能确认唯一结构，请对照实测标准谱。','Illustrative ranges, not measured spectra. Missing signals can reflect sample, solvent or instrument differences. Verify against reference spectra.'))+
 '<div id="matches"></div><div id="inspect"></div></div></div>'
 for(let k of ['IR','H','C','MS'])$('go'+k).onclick=()=>{current=k}
 $('cf').oninput=e=>form=e.target.value;$('cm').oninput=e=>mw=e.target.value;$('ct').oninput=e=>tol=e.target.value;$('ci').onchange=e=>ion=e.target.checked
 $('findMol').onclick=()=>{
 $('inspect').innerHTML=''
 try{
 let results=candidates()
 $('matches').innerHTML=actions(...results.map((v,i)=>B('cand'+i,tr(v.n)+(v.hit.length+v.missing.length?' · '+v.hit.length+'/'+(v.hit.length+v.missing.length):''))))||''
 if(!results.length)$('matches').textContent=L('库中无匹配','No library match')
 results.forEach((v,i)=>$('cand'+i).onclick=()=>{
 $('inspect').innerHTML='<h2>'+tr(v.n)+'</h2>'+v.formula+' · '+v.m.toFixed(5)+' Da · DBE '+parse(v.formula).dbe+'<div><svg width="450" height="255" id="mol" style="background:white;max-width:100%"></svg><p id="molMsg"></p></div><code>'+esc(v.sm)+'</code><h3>'+L('匹配峰位','Matched positions')+'</h3>'+(v.hit.join(' · ')||'—')+'<h3>'+L('未匹配区间','Missing ranges')+'</h3>'+(v.missing.join(' · ')||'—')+note(L('还需核对其他异构体、积分和溶剂峰。','Check other isomers, integrals and solvent peaks.'))
 structure(v.sm)
 })
 if(results.length)$('cand0').click()
 }catch(e){$('matches').textContent=e.message}
 }
}
handlers.ochem=()=>{
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+lab(L('分子式','Formula'),field('ff',form))+B('calcF','DBE · Exact mass',true)+
 '<hr>'+pair(lab('Da',el('massF',mw)),lab('± ppm',el('ppmF',10)))+B('searchF',L('查找 CHNO 分子式','Find CHNO formulas'))+note('C 1–40 · H 0–82 · N 0–8 · O 0–12')+
 '<hr>'+lab('SMILES',field('smilesF'))+B('drawF',L('绘制结构','Draw structure'))+
 '<hr>'+lab(L('等价相邻氢数','Equivalent neighboring H'),el('neighbors',2))+B('splitF',L('一阶裂分','First-order splitting'))+
 '</div><div class="panel"><div id="fOut"></div><h3>'+L('光谱速查','Reference ranges')+'</h3>'+choice('regionKind',Object.entries(kinds),current)+'<div id="regionTable"></div>'+note(L('范围仅供学习，氢谱中的交换性氢位置变化很大。R/S 需结合立体结构，普通非手性光谱无法区分一对对映体。','Approximate ranges. Exchangeable protons vary widely. Check stereochemistry separately. Achiral spectra alone cannot distinguish enantiomers.'))+
 '<details><summary>'+L('立体化学 · CIP 顺序','Stereochemistry · CIP order')+'</summary>'+note(L('先按 CIP 标出优先级 1 至 4，分别输入最低优先级朝向及 1→2→3 方向。','Assign priorities first. Select the direction of group 4 and the order of 1→2→3.'))+choice('st4',[['away',L('向后','Away')],['front',L('向前','Toward')]])+choice('st3',[['cw',L('顺时针','Clockwise')],['ccw',L('逆时针','Counterclockwise')]])+B('stGo','R / S')+'<strong id="stRes"></strong></details></div></div>'
 $('stGo').onclick=()=>$('stRes').textContent=($('st4').value==='away')===($('st3').value==='cw')?' R':' S'
 $('regionKind').onchange=()=>{let k=$('regionKind').value;$('regionTable').innerHTML=table([[unit(k),L('可能归属','Possible assignment')],...regions[k].map(([a,b,t])=>[a+'–'+b,trans(t)])])};$('regionKind').onchange()
 let out=$('fOut')
 const run=(id,fn)=>$(id).onclick=()=>{try{out.innerHTML=fn()}catch(e){out.textContent=e.message}}
 run('calcF',()=>{
 let {c,m,dbe}=parse($('ff').value);form=$('ff').value
 let iso=[1,...Array(8).fill(0)],ab={C:[.9893,.0107],H:[.999885,.000115],N:[.99636,.00364],O:[.99757,.00038,.00205],Cl:[.7576,0,.2424],Br:[.5069,0,.4931],S:[.9499,.0075,.0425,0,.0001]}
 for(let k in c)for(let j=0;j<c[k];j++)if(ab[k])iso=iso.map((_,i)=>ab[k].reduce((a,b,t)=>a+b*(iso[i-t]||0),0))
 return '<h2>'+m.toFixed(6)+' Da · DBE '+dbe+'</h2>'+note(L('中性分子近似同位素分布，M 至 M+8，以窗口内最高峰为 100。DBE 假定常见价态。','Neutral molecule. Approximate nominal isotopes relative to the highest peak in M…M+8. DBE assumes usual valences.'))+table([['M','%'],...iso.map((v,i)=>['M+'+i,v/max(iso)*100])])
 })
 run('searchF',()=>{
 let m=+$('massF').value,t=+$('ppmF').value;check(m>0&&t>0&&t<=100);mw=String(m)
 let hits=[]
 for(let C=1;C<=40;C++)for(let N=0;N<=8;N++)for(let O=0;O<=12;O++){
 let h=Math.round((m-C*12-N*mass.N-O*mass.O)/mass.H)
 if(h<0||h>82||h>2*C+2+N||(N-h)%2)continue
 let f=[['C',C],['H',h],['N',N],['O',O]].map(([k,v])=>!v?'':k+(v===1?'':v)).join(''),p=parse(f),e=(p.m-m)/m*1e6
 if(Math.abs(e)<=t)hits.push([f,p.m.toFixed(6),e,p.dbe])
 }
 return hits.length?table([['CHNO','Da','ppm','DBE'],...hits.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]))]):L('范围内无结果','No match in bounds')
 })
 $('drawF').onclick=()=>{out.innerHTML='<svg width="450" height="255" id="mol" style="max-width:100%;background:white"></svg><p id="molMsg"></p>';structure($('smilesF').value.trim())}
 run('splitF',()=>{let n=+$('neighbors').value;check(Number.isInteger(n)&&n>=0&&n<=12);let a=[1];for(let i=1;i<=n;i++)a.push(Math.round(a[i-1]*(n-i+1)/i));return '<h2>'+(n+1)+' · '+a.join(' : ')+'</h2>'+note(L('假定等价邻氢且耦合常数相同。','Assumes equivalent neighbors with identical J.'))})
}
})()


