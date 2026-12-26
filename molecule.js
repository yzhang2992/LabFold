(()=>{
const {handlers,B,lab,area,choice,field,file,download}=Studio
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>'
const names=[['ethanol','CCO'],['methanol','CO'],['propan-2-one','CC(=O)C'],['propanal','CCC=O'],['ethanoic acid','CC(=O)O'],['benzene','c1ccccc1'],['phenol','Oc1ccccc1'],['benzoic acid','O=C(O)c1ccccc1'],['ethyl acetate','CCOC(=O)C'],['2-hydroxybenzoic acid','O=C(O)c1ccccc1O'],['cyclohexane','C1CCCCC1'],['propan-2-ol','CC(O)C'],['propan-1-ol','CCCO'],['2-acetyloxybenzoic acid','CC(=O)Oc1ccccc1C(=O)O']]
;['meth','eth','prop','but','pent','hex','hept','oct','non','dec','undec','dodec'].forEach((n,i)=>names.push([n+'ane','C'.repeat(i+1)]))
let smiles='',name='',img,atoms=[],bonds=[],first=-1,undo=[],message='',view='name',pending=0
function lineCode(points,edges){
 if(!points.length)return ''
 let adj=points.map(()=>[]),seen=new Set(),suffix=points.map(()=>''),tree=points.map(()=>[]),rings=0,order=['','','=','#'],roots=[]
 for(let [a,b,n] of edges){adj[a].push([b,n]);adj[b].push([a,n])}
 function walk(i,parent){
 seen.add(i)
 for(let [j,n] of adj[i]){
 if(j===parent)continue
 if(!seen.has(j)){tree[i].push([j,n]);walk(j,i)}
 else if(!tree[i].some(a=>a[0]===j)&&!tree[j].some(a=>a[0]===i)&&i<j){
 rings++;let id=(rings>9?'%':'')+rings;suffix[i]+=order[n]+id;suffix[j]+=id
 }
 }}
 function build(i){return points[i].el+suffix[i]+tree[i].map(([j,n],p)=>{let x=order[n]+build(j);return p<tree[i].length-1?'('+x+')':x}).join('')}
 let ids=points.map((_,i)=>i).sort((i,j)=>adj[i].length-adj[j].length)
 for(let i of ids)if(!seen.has(i)){roots.push(i);walk(i,-1)}
 return roots.map(build).join('.')
}
function extract(d,w,h){
 let pixels=[],mask=new Uint8Array(w*h)
 for(let i=0;i<mask.length;i++)if(d[4*i]+d[4*i+1]+d[4*i+2]<510&&d[4*i+3]>128)mask[i]=1
 let cloud=[]
 for(let i=0;i<mask.length;i++)if(mask[i]===1){
 let stack=[i],xs=[],ys=[];mask[i]=2
 for(let j=0;j<stack.length;j++){
 let pos=stack[j];xs.push(pos%w);ys.push(Math.floor(pos/w))
 for(let delta of [-1,1,w,-w,w-1,w+1,1-w,-1-w])if(mask[pos+delta]===1){mask[pos+delta]=2;stack.push(pos+delta)}
 }
 if(xs.length>6){
 let l=xs.reduce((a,b)=>Math.min(a,b)),r=xs.reduce((a,b)=>Math.max(a,b)),t=ys.reduce((a,b)=>Math.min(a,b)),b=ys.reduce((a,b)=>Math.max(a,b))
 cloud.push({l,r,t,b,stack,span:Math.max(r-l,b-t)})}
 }
 if(!cloud.length)return [[],[]]
 let size=Math.max(...cloud.map(a=>a.span)),minLen=Math.max(12,size*.105),lines=[],labels=[]
 for(let v of cloud){
 if(v.span<minLen||v.span<size*.22&&v.r-v.l>v.span*.6&&v.b-v.t>v.span*.6&&v.stack.length>v.span*v.span*.16){
 if(v.span>size*.028)labels.push(v)
 continue}
 for(let i of v.stack)pixels.push([i%w,Math.floor(i/w)])
 }
 if(pixels.length>65000)return [[],[]]
 let N=90,angles=Array.from({length:N},(_,i)=>[Math.cos(i*Math.PI/N),Math.sin(i*Math.PI/N)])
 for(let rep=0;rep<65&&pixels.length>8;rep++){
 let best=0,A,B,R,bin=Math.max(2,Math.round(size/125)),maxR=w+h
 for(let [a,b] of angles){
 let hits=new Uint32Array(2*maxR+4)
 for(let [x,y] of pixels){
 let r=Math.round((x*a+y*b)/bin),n=++hits[maxR+r]
 if(n>best){best=n;A=a;B=b;R=r*bin}
 }}
 let parts=pixels.filter(([x,y])=>Math.abs(A*x+B*y-R)<bin*1.5).map(([x,y])=>-B*x+A*y).sort((a,b)=>a-b)
 if(!parts.length)break
 let spans=[]
 for(let u of parts){if(!spans.length||u-spans.at(-1)[1]>bin*2)spans.push([u,u]);else spans.at(-1)[1]=u}
 for(let [lo,hi] of spans)if(hi-lo>minLen)lines.push({a:A,b:B,r:R,x1:A*R-B*lo,y1:B*R+A*lo,x2:A*R-B*hi,y2:B*R+A*hi,len:hi-lo})
 pixels=pixels.filter(([x,y])=>Math.abs(A*x+B*y-R)>=bin*1.5)
 }
 lines.sort((a,b)=>b.len-a.len)
 let accepted=[]
 for(let v of lines){
 let near=accepted.find(u=>Math.abs(u.a*v.b-u.b*v.a)<.13&&Math.hypot(u.x1+u.x2-v.x1-v.x2,u.y1+u.y2-v.y1-v.y2)<u.len*.55)
 if(near){if(Math.abs(near.a*v.x1+near.b*v.y1-near.r)>Math.max(4,near.len*.075))near.n=Math.min(3,near.n+1)}
 else if(v.len>lines[0].len*.36)accepted.push({...v,n:1})
 }
 let pts=[],edges=[],radius=(accepted[0]?.len||size)*.235
 function point(x,y){
 let i=pts.findIndex(p=>Math.hypot(p.x-x,p.y-y)<radius)
 if(i<0){i=pts.length;pts.push({x,y,el:'C'})}
 return i
 }
 for(let v of accepted){
 let i=point(v.x1,v.y1),j=point(v.x2,v.y2)
 if(i!==j&&!edges.some(([a,b])=>a===i&&b===j||b===i&&a===j))edges.push([i,j,v.n])
 }
 for(let v of labels){
 let x=(v.l+v.r)/2,y=(v.t+v.b)/2,p=pts.find(a=>Math.hypot(a.x-x,a.y-y)<radius*1.6)
 if(!p)continue
 let colors=v.stack.reduce((s,i)=>s+d[i*4]-d[i*4+2],0)/v.stack.length
 if(Math.abs(colors)>35)p.el=colors>0?'O':'N'
 }
 return [pts,edges]
}
handlers.molecule=()=>{
 let run=++pending
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+lab(L('输入','Input'),choice('molMode',[['name',L('化学名称','IUPAC name')],['sm','SMILES'],['pic',L('结构图片','Structure image')]],view))+
 (view==='name'?lab('IUPAC',area('iupac',name,'2-methylpropan-1-ol'))+file('chemFile','.txt')+actions(B('localChem',L('本地词表','Local list')),B('netChem',L('联网查结构','Online structure'),true)):view==='pic'?file('chemFile','image/png,image/jpeg,image/webp')+'<p>'+L('仅限单个清晰的黑白键线式。自动描线默认碳，红蓝标记只推测 O 或 N。需核对杂原子、键级和环，无法判断立体化学。','For one clean skeletal diagram. Lines default to carbon, red/blue suggest O or N. Check atoms, bonds and rings. No stereochemistry detection.')+'</p>'+lab(L('修改模式','Edit mode'),choice('editMode',[['bond',L('点击两个原子或空白点连键','Click two atoms or positions')],['atom',L('点选或添加原子','Set or add atom')],['erase',L('点原子或键删除','Erase atom or bond')]]))+lab(L('原子','Atom'),choice('element',['C','O','N','S','P','F','Cl','Br','I']))+lab(L('键级','Bond order'),choice('bondOrder',['1','2','3']))+actions(B('chemUndo',L('撤销','Undo')),B('chemReset',L('清空描线','Clear lines')),B('vector',L('重新识别','Trace again'))):file('chemFile','.txt,.smi'))+
 lab('SMILES',area('smField',smiles,'CCO'))+actions(B('showChem',L('本地绘制','Draw locally')),view==='name'?'':B('netChem',L('联网查 IUPAC 名称','Online IUPAC name'),true))+
 '<small>'+L('联网按钮会将所填名称或 SMILES 发送至 PubChem。图片仅在本地读取。','Online buttons send the entered name or SMILES to PubChem. Images stay local.')+'</small><p id="chemMsg" role="status"></p></div><div class="panel">'+
 (view==='pic'?'<canvas id="chemEdit"></canvas>':'')+'<div id="molResult"></div><svg id="structureSVG" width="540" height="325"></svg>'+actions(B('molSVG','SVG'),B('molPNG','PNG'),B('molSMI','SMILES'))+'</div></div>'
 let info=$('chemMsg'),svg=$('structureSVG'),canvas=$('chemEdit')
 const msg=t=>info.textContent=t
 $('molMode').onchange=e=>{view=e.target.value;handlers.molecule();draw()}
 function render(text=''){
 svg.replaceChildren();$('molResult').textContent=text
 if(!smiles)return
 try{
 if(smiles.length>450||!/^[A-Za-z0-9@+\-.?!()[\]{}\/\\=#$:%*]+$/.test(smiles))throw Error()
 SmilesDrawer.parse(smiles,t=>new SmilesDrawer.SvgDrawer({width:540,height:325}).draw(t,svg,'light'),()=>{throw Error()})
 }catch{msg(L('请检查 SMILES 或修正描线。','Check SMILES or correct the trace.'))}
 }
 function setSM(v){smiles=v;$('smField').value=v}
 $('smField').oninput=e=>{smiles=e.target.value.trim();svg.replaceChildren();$('molResult').textContent=''}
 $('showChem').onclick=()=>{msg('');render(names.find(a=>a[1]===smiles)?.[0]||'')}
 if($('iupac')){
 $('iupac').oninput=e=>{name=e.target.value.trim();setSM('');render()}
 $('localChem').onclick=()=>{let v=names.find(a=>a[0]===name.toLowerCase());if(!v)return msg(L('本地词表未收录，可联网查询。','Not in local list. Try online lookup.'));msg('');setSM(v[1]);render(v[0])}
 }
 $('netChem').onclick=async e=>{
 let kind=view==='name'?'name':'smiles',q=kind==='name'?name:smiles
 if(!q||q.length>450)return msg(L('请检查输入','Check input'))
 e.target.disabled=true;msg(L('正在查询…','Searching…'))
 try{
 let root='https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/',path=kind==='name'?'name/'+encodeURIComponent(q):'smiles',tail=kind==='name'?'':'?smiles='+encodeURIComponent(q)
 let r=await fetch(root+path+'/property/IUPACName,SMILES,MolecularFormula/JSON'+tail,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(17000)})
 if(!r.ok)throw Error()
 let v=(await r.json()).PropertyTable.Properties[0]
 if(run!==pending||page!=='molecule'||q!==(kind==='name'?name:smiles))return
 let code=v.SMILES||v.IsomericSMILES
 if(kind==='name'&&!code)throw Error()
 if(kind==='name')setSM(code)
 msg('PubChem · CID '+v.CID);render((v.IUPACName||L('没有可用名称','No IUPAC name'))+' · '+v.MolecularFormula)
 }catch{msg(L('没有匹配或网络不可用，请检查输入。','No match or network unavailable. Check your input.'))}finally{e.target.disabled=false}
 }
 const svgBlob=()=>new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'})
 $('molSVG').onclick=()=>{if(svg.childElementCount)download(svgBlob(),'structure.svg')}
 $('molPNG').onclick=async()=>{if(!svg.childElementCount)return;let a=new Image();a.src=URL.createObjectURL(svgBlob());try{await a.decode();let c=document.createElement('canvas');c.width=2160;c.height=1300;c.getContext('2d').drawImage(a,0,0,c.width,c.height);c.toBlob(b=>download(b,'structure.png'))}finally{URL.revokeObjectURL(a.src)}}
 $('molSMI').onclick=()=>{if(smiles)download(new Blob([smiles+'\n']),'structure.smi')}
 $('chemFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{
 if(view!=='pic'){let raw=(await f.text()).trim().split(/\r?\n/)[0];if(view==='name'){name=raw;$('iupac').value=name;setSM('');$('localChem').click()}else{setSM(raw.split(/\s+/)[0]);$('showChem').click()}return}
 let pic=new Image();pic.src=URL.createObjectURL(f);try{await pic.decode()}finally{URL.revokeObjectURL(pic.src)}
 if(run!==pending)return
 img=pic;undo=[];auto()
 }catch{msg(L('文件读取失败','Cannot read file'))}finally{e.target.value=''}
 }
 function redraw(){
 let g=canvas.getContext('2d')
 let scale=img?Math.min(750/img.width,550/img.height):1
 canvas.width=img?img.width*scale:650;canvas.height=img?img.height*scale:380
 g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height)
 if(img){g.globalAlpha=.44;g.drawImage(img,0,0,canvas.width,canvas.height);g.globalAlpha=1}
 g.lineWidth=2;g.strokeStyle='#1866cc'
 for(let [i,j,n] of bonds){
 let p=atoms[i],q=atoms[j],a=Math.atan2(q.y-p.y,q.x-p.x)
 for(let l=0;l<n;l++){let u=(l-(n-1)/2)*5,x=u*Math.sin(a),y=-u*Math.cos(a);g.beginPath();g.moveTo(p.x+x,p.y+y);g.lineTo(q.x+x,q.y+y);g.stroke()}
 }
 atoms.forEach((p,i)=>{g.beginPath();g.fillStyle=i===first?'#ef6737':'#14385e';g.arc(p.x,p.y,10,0,7);g.fill();g.fillStyle='white';g.font='bold 12px Arial';g.textAlign='center';g.fillText(p.el,p.x,p.y+4)})
 }
 function sync(){first=-1;redraw();setSM(lineCode(atoms,bonds));msg(atoms.length+L(' 个原子，请核对结构',' atoms. Review structure.'));render()}
 function save(){undo.push(JSON.stringify([atoms,bonds]));if(undo.length>60)undo.shift()}
 function auto(){
 if(!img)return
 redraw();let w=canvas.width,h=canvas.height,g=canvas.getContext('2d');g.drawImage(img,0,0,w,h)
 ;[atoms,bonds]=extract(g.getImageData(0,0,w,h).data,w,h);sync()
 }
 if(canvas){
 $('vector').onclick=()=>{save();auto()}
 $('chemUndo').onclick=()=>{if(undo.length){[atoms,bonds]=JSON.parse(undo.pop());sync()}}
 $('chemReset').onclick=()=>{save();atoms=[];bonds=[];sync()}
 $('editMode').onchange=()=>{first=-1;redraw()}
 canvas.onpointerdown=e=>{
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,mode=$('editMode').value,el=$('element').value,n=+$('bondOrder').value
 let i=atoms.findIndex(p=>Math.hypot(x-p.x,y-p.y)<16)
 save()
 if(mode==='erase'){
 if(i!==-1){atoms.splice(i,1);bonds=bonds.filter(([a,b])=>a!==i&&b!==i).map(([a,b,n])=>[a-(a>i),b-(b>i),n])}
 else{let j=bonds.findIndex(([a,b])=>{let p=atoms[a],q=atoms[b];return Math.hypot(x-p.x,y-p.y)+Math.hypot(x-q.x,y-q.y)<Math.hypot(p.x-q.x,p.y-q.y)+3});if(j>=0)bonds.splice(j,1)}
 }else{
 if(i<0){if(atoms.length>=150)return;i=atoms.length;atoms.push({x,y,el})}
 if(mode==='atom')atoms[i].el=el
 else if(first<0){first=i;redraw();return}
 else if(first!==i){let v=bonds.find(([a,b])=>a===first&&b===i||a===i&&b===first);if(v)v[2]=n;else bonds.push([first,i,n])}
 }
 sync()
 }
 redraw()
 }
 render()
}
})()
