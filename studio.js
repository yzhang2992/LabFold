const Studio=(()=>{
const groups=[
 ['analysis','数据与统计|Data & statistics','chart-no-axes-combined','清洗、检验、建模|Clean, test, model',['stats','clean','models','curve','table']],
 ['graph','科研绘图|Scientific graphs','chart-spline','图表、拟合与误差棒|Charts, fits & error bars',['graph','kinetics']],
 ['images','实验图像|Image tools','images','凝胶、组图、取点|Gels, panels & digitizing',['gel','panels','digitize']],
 ['organic','有机化学|Organic chemistry','atom','识峰、联合分析与结构|Peaks, comparison & structures',['spectra','identify','molecule','ochem']],
 ['physical','物理与生物物理|Physical sciences','orbit','力学、扩散与热力学|Mechanics, diffusion & energetics',['physics','biophysics','physchem']],
 ['calc','科学计算|Calculators','calculator','学科工具和公式|Tools & formulas',['calc','chem','equations','book']],
 ['study','写作与学习|Academic tools','graduation-cap','引用、报告与成绩|Citations, reports & grades',['cite','report','grades','code']],
 ['projects','我的空间|Workspace','folder-open','项目、记录与计时|Projects, notes & timers',['projects','notes','timer','fav','history']]
]
const routes={
molecule:['结构与命名|Structures & names','IUPAC SMILES molecule image chemical name picture 化学命名 结构式 图转结构'],
physics:['物理学|Physics','general physics electricity mechanics optics 物理 力学 电磁 光学'],
biophysics:['生物物理|Biophysics','biophys membrane diffusion thermal 生物物理学 膜电位'],
physchem:['物理生物化学|Physical biochemistry','biochem phys biophysical chemistry physical chemistry 物理化学 热力学 动力学'],
spectra:['光谱分析|Spectra','organic chemistry ochem IR FTIR H NMR 13C MS Raman UV vis peak 有机化学 光谱 识峰 红外 核磁 质谱 拉曼'],
identify:['候选物对照|Candidates','unknown compound identifier structure 未知化合物 联合分析'],
ochem:['有机化学工具|Ochem toolkit','DBE isotope exact mass formula SMILES splitting stereochemistry reference 裂分 分子式 同位素 立体化学'],
stats:['统计分析|Statistics','t-test ANOVA SEM SD CI Welch paired Tukey significance normality test selector 显著性 检验 标准差 误差 样本 Results interpreter'],
clean:['数据处理|Data cleaning','EDA pivot merge split excel csv json missing blank duplicate filter 数据清洗 缺失 数据透视 合并'],
models:['模型分析|Models','PCA k-means ROC confusion matrix regression cross-validation feature importance 分类 聚类 回归 混淆矩阵'],
graph:['科研绘图|Graph maker','scatter line bar grouped histogram violin heatmap qq volcano residual forest 3D plot error bars SD SEM significance 箱线图 误差棒 柱状图 散点图 热力图'],
kinetics:['生化曲线|Biochem plots','Michaelis Menten Lineweaver Burk Hill enzyme kinetics titration binding Henderson spectrophotometry chromatography 酶动力学 光谱 滴定'],
curve:['标准曲线|Standard curve','校准 calibration inverse prediction'],
table:['科研表格|Tables','latex table lab report Excel 表格'],
gel:['凝胶标注|Gel','gel lane electrophoresis band 泳道 条带 电泳'],
panels:['图片排版|Figure panels','scale bar microscopy image poster legend 拼图 显微镜 比例尺 海报'],
digitize:['图表取点|Digitizer','extract graph data coordinates 坐标 提取'],
calc:['学科计算器|Calculators','unit converter conversion solution 单位换算'],
chem:['元素与分子|Chemistry','periodic table chemical formula molecular weight amino acid protein 元素周期表 化学式 分子量 氨基酸'],
equations:['方程与公式|Equations','equation solver latex editor significant figures uncertainty propagation 解方程 有效数字 误差传播'],
cite:['文献引用|Citations','APA Harvard Vancouver DOI BibTeX reference literature 参考文献'],
report:['报告整理|Report builder','caption poster review matrix word count scientific table lab report 图注 文献综述 字数 实验报告'],
grades:['成绩与作业|Grades','GPA deadline tracker final exam 期末 成绩 作业'],
code:['编程工具|Code','Python R SQL regex sandbox programming 正则表达式'],
projects:['我的项目|Projects','projects saved'],
notes:['实验笔记|Notebook','lab notebook 笔记'],
timer:['计时器|Timers','time countdown 倒计时'],
fav:['收藏|Saved','favorites'],
history:['历史|History','history'],
book:['公式手册|Formulas','formula library']}
const tabs={},state={},handlers={}
const B=(id,title,primary=false,ic='')=>'<button type="button" class="btn '+(primary?'primary':'')+'" id="'+id+'">'+(ic?I(ic):'')+title+'</button>'
const choice=(id,options,value='')=>'<select id="'+id+'">'+options.map(v=>{let [k,label]=Array.isArray(v)?v:[v,v];return '<option '+(value===k?'selected':'')+' value="'+esc(k)+'">'+esc(label)+'</option>'}).join('')+'</select>'
const field=(id,v='',type='text',ph='')=>'<input type="'+type+'" id="'+id+'" value="'+esc(v)+'" placeholder="'+esc(ph)+'" autocomplete="off">'
const area=(id,v='',ph='')=>'<textarea spellcheck="false" id="'+id+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>'
const lab=(label,html)=>'<label>'+label+html+'</label>'
const file=(id,accept,multi=false)=>'<label class="cvLoad btn">'+I('upload')+L('导入','Import')+'<input id="'+id+'" type="file" accept="'+accept+'" '+(multi?'multiple':'')+'></label>'
const err=msg=>{throw Error(msg)},num=x=>Number.isFinite(x)?String(+x.toPrecision(6)):'—'
const download=(blob,name)=>{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
const label=k=>tr(routes[k][0])
const table=rows=>'<div class="scrollTable"><table>'+rows.slice(0,501).map((r,i)=>'<tr>'+r.map(c=>'<td>'+esc(typeof c==='number'?num(c):c??'')+'</td>').join('')+'</tr>').join('')+'</table></div>'+(rows.length>501?'<small>'+L('预览前 500 行','Previewing first 500 rows')+'</small>':'')
function exportTable(rows,ext,name='LabFold'){
 if(!rows?.length)return
 if(ext==='json')return download(new Blob([JSON.stringify(rows,null,2)]),name+'.json')
 const w=XLSX.utils.book_new()
 const cells=rows.map(r=>r.map(c=>ext==='csv'&&typeof c==='string'&&/^[=+@-]/.test(c)?"'"+c:c))
 XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(cells),'LabFold');XLSX.writeFile(w,name+'.'+ext)
}
function pdf(c,name){let p=new jspdf.jsPDF({orientation:c.width>c.height?'landscape':'portrait',unit:'pt',format:[c.width/2,c.height/2]});p.addImage(c,'PNG',0,0,c.width/2,c.height/2);p.save(name+'.pdf')}
const group=k=>groups.find(g=>g[4].includes(k))
const link=(key,content)=>'<a href="#'+key+'" class="'+(page===key?'active':'')+'">'+content+'</a>'
function navigation(){
 $('nav').innerHTML=['home','calc','projects'].map((id,i)=>'<a href="#'+id+'" class="'+(page===id?'on':'')+'">'+I(['layout-grid','calculator','folder-open'][i])+[L('首页','Home'),L('工具库','Library'),L('我的空间','Workspace')][i]+'</a>').join('')+'<a href="#tool-'+converterId+'">'+I('replace')+L('单位','Units')+'</a>'
}
function start(){
 $('area').innerHTML='<div class="quick">'+['gel','curve','graph','stats','panels','tool-'+converterId].map((k,i)=>link(k,I(['scan-line','chart-spline','chart-column','sigma','layers','replace'][i])+(routes[k]?label(k):L('单位换算','Units')))).join('')+'</div><div class="hubgrid">'+groups.map(([id,title,icon,sub,keys],i)=>'<section class="hub h'+i+'"><a href="#'+keys[0]+'" class="hubtitle"><span>'+I(icon)+'</span><div><strong>'+tr(title)+'</strong><small>'+tr(sub)+'</small></div></a><div class="hubitems">'+keys.map(k=>link(k,label(k))).join('')+'</div></section>').join('')+'</div>'
 draw()
}
function search(term){
 let results=Object.entries(routes).filter(([k,[a,b]])=>term.split(/\s+/).every(s=>(k+' '+a+' '+b).toLowerCase().includes(s)))
 if(results.length)$('area').insertAdjacentHTML('afterbegin','<div class="quick">'+results.map(([k])=>link(k,label(k))).join('')+'</div>')
}
function shell(){
 let g=group(page)
 document.body.dataset.view=page
 $('subnav').innerHTML=!g?'':'<div class="subtabs">'+g[4].map(k=>link(k,label(k))).join('')+'</div>'
 $('subnav').hidden=!g
 if(!g)return false
 if(handlers[page]){
 $('area').innerHTML='<section class="studio"><div class="studioTitle"><h1>'+label(page)+'</h1><div id="workspaceActions"></div></div><div id="studioBody"></div></section>'
 handlers[page]();draw();return true
 }
 return false
}
function openProject(id){
 let p=saved('projects').find(v=>v.id===id)
 if(!p)return
 Object.assign(state,p.data);location.hash=p.route
}
function saveProject(data,route=page){
 let name=prompt(L('项目名称，数据保存在本浏览器','Project name. Saved in this browser'),label(route))
 if(!name?.trim())return
 try{save('projects',[{name:name.trim(),route,data,id:Date.now()},...saved('projects')]);alert(L('已保存至我的空间','Saved in Workspace'))}catch{alert(L('浏览器存储不足，请导出文件','Browser storage full. Export a file instead.'))}
}
handlers.projects=()=>{
 const p=saved('projects');$('studioBody').innerHTML='<div class="box">'+L('保存的数据和笔记仅在此浏览器可用。共用设备上请删除个人项目。','Projects and notes stay in this browser. Remove personal items on shared devices.')+'</div><div class="hubgrid">'+p.map(v=>'<section class="hub"><strong>'+esc(v.name)+'</strong><small>'+label(v.route)+' · '+new Date(v.id).toLocaleDateString(en?'en-US':'zh-CN')+'</small><div class="actions">'+B('op'+v.id,L('打开','Open'))+B('rm'+v.id,L('删除','Remove'))+'</div></section>').join('')+'</div>'+(!p.length?'<p>'+L('在数据、绘图或报告页面保存第一个项目。','Save your first project from a data, plot or report page.')+'</p>':'')
 p.forEach(v=>{$('op'+v.id).onclick=()=>openProject(v.id);$('rm'+v.id).onclick=()=>{if(confirm(L('删除此项目？','Delete project?'))){save('projects',p.filter(x=>x.id!==v.id));handlers.projects()}}})
}
return {routes,handlers,navigation,start,search,shell,state,saveProject,B,choice,lab,area,field,file,num,err,table,exportTable,pdf,download}
})()
