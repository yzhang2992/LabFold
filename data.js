(()=>{
const {handlers,state,B,field,area,choice,file,lab,num,err,table,exportTable,saveProject,pdf,download}=Studio
const mat=()=>state.matrix??={raw:'',title:'',x:'',y:'',xlab:'',ylab:'',axis:'linear',graph:'scatter',xlabel:'',fit:'none',error:'none'}
const T=(s)=>s.includes('|')?tr(s):s
const F=(x)=>x!==''&&x!=null&&Number.isFinite(+x)
const mean=x=>jStat.mean(x),sd=x=>jStat.stdev(x,true),sum=x=>jStat.sum(x),idx=n=>Array.from({length:n},(_,i)=>i)
const requireData=b=>b||err(L('请检查列数、有效数字、配对关系和数据量。','Check columns, numeric values, pairing and sample sizes.'))
function parseTable(raw){
 if(!raw.trim())return []
 let r=raw.trimEnd().split(/\r?\n/).filter(v=>v.trim()).map(l=>l.includes('\t')?l.split('\t'):l.includes(',')||l.includes('，')?l.split(/[,，]/):l.trim().split(/\s+/))
 let width=Math.max(...r.map(l=>l.length))
 if(width>300||r.length>30000)err(L('最多 300 列、30000 行','Maximum 300 columns and 30,000 rows'))
 if(r[0].some(F))r.unshift(idx(width).map(i=>'C'+(i+1)))
 return r.map((row,j)=>idx(width).map(i=>{let s=(row[i]??'').trim();return !j?s||'C'+(i+1):s}))
}
function checkedRows(){
 let [head,...r]=parseTable(mat().raw);requireData(head&&r.length)
 let cols=head.map((_,i)=>r.map(v=>v[i]).filter(F).map(Number))
 let a=+$('first').value,b=+$('second').value
 let pairs=r.filter(row=>F(row[a])&&F(row[b])).map(row=>[+row[a],+row[b]])
 return {head,r,cols,a,b,pairs,x:pairs.map(v=>v[0]),y:pairs.map(v=>v[1])}
}
const pText=p=>p<.0001?'<0.0001':num(p)
function summary(x){
 let n=x.length,m=mean(x),s=n>1?sd(x):NaN,se=s/Math.sqrt(n),d=n>1?jStat.studentt.inv(.975,n-1)*se:NaN
 return [n,m,jStat.median(x),s,se,m-d,m+d,Math.min(...x),Math.max(...x),s/Math.abs(m)*100,s*s]
}
function test(x,y,type='welch'){
 requireData(x.length>1&&y.length>1)
 let n=x.length,m=y.length,delta=mean(x)-mean(y),a=sd(x)**2/n,b=sd(y)**2/m
 let se=Math.sqrt(a+b),df=(a+b)**2/(a*a/(n-1)+b*b/(m-1)),d=delta/Math.sqrt(((n-1)*n*a+(m-1)*m*b)/(n+m-2))
 if(type==='paired'){requireData(n===m);let diff=x.map((v,i)=>v-y[i]);se=sd(diff)/Math.sqrt(n);df=n-1;d=delta/sd(diff)}
 requireData(se>0)
 let t=delta/se,p=2*jStat.studentt.cdf(-Math.abs(t),df),h=jStat.studentt.inv(.975,df)*se
 return {t,df,p,d,delta,low:delta-h,high:delta+h}
}
function anova(groups){
 requireData(groups.length>1&&groups.every(x=>x.length>=2))
 let grand=mean(groups.flat()),ssb=sum(groups.map(x=>x.length*(mean(x)-grand)**2)),ssw=sum(groups.map(x=>(x.length-1)*sd(x)**2)),df=groups.length-1,dw=groups.flat().length-groups.length
 requireData(ssw>0)
 let f=ssb/df/(ssw/dw)
 return {f,df,dw,p:1-jStat.centralF.cdf(f,df,dw),eta:ssb/(ssb+ssw),mse:ssw/dw}
}
function stars(p){return !Number.isFinite(p)?'—':p<.0001?'****':p<.001?'***':p<.01?'**':p<.05?'*':'ns'}
function stats(d,type){
 const {head,cols,a,b,pairs}=d
 let names=head.filter((v,i)=>cols[i].length),gs=cols.filter(x=>x.length)
 requireData(gs.length)
 let rows=[['Group','n','Mean','Median','SD','SEM','95% low','95% high','Min','Max','CV %','Variance'],...gs.map((v,i)=>[names[i],...summary(v)])]
 if(type==='summary')return rows
 if(type==='normal'){
  return [['Group','n','Jarque–Bera','p (approx.)'],...gs.map((g,i)=>{requireData(g.length>=8&&sd(g)>0);let z=g.length/6*(jStat.skewness(g)**2+jStat.kurtosis(g)**2/4);return [names[i],g.length,z,Math.exp(-z/2)]})]
 }
 if(type==='anova'||type==='variance'){
  let {f,df,dw,p,eta,mse}=anova(type==='anova'?gs:gs.map(x=>{let m=jStat.median(x);return x.map(v=>Math.abs(v-m))}))
  rows.push([],['Test','F','df1','df2','p','η²','α = 0.05'],[type==='anova'?'One-way ANOVA':'Brown–Forsythe',f,df,dw,p,eta,stars(p)])
  if(type==='anova'){
   requireData(gs.length<=25)
   rows.push([],['Tukey–Kramer','vs','Mean Δ','q','Adjusted p','α = 0.05'])
   for(let i=0;i<gs.length;i++)for(let j=i+1;j<gs.length;j++){
    let delta=mean(gs[i])-mean(gs[j]),q=Math.abs(delta)/Math.sqrt(.5*mse*(1/gs[i].length+1/gs[j].length))
    let p=1-jStat.tukey.cdf(q,gs.length,dw);rows.push([names[i],names[j],delta,q,p,stars(p)])
   }
  }
  return rows
 }
 requireData(a!==b)
 if(type==='corr'){
  requireData(pairs.length>2&&sd(d.x)>0&&sd(d.y)>0)
  return [['X','Y','n','Pearson r','Spearman ρ'],[head[a],head[b],pairs.length,jStat.corrcoeff(d.x,d.y),jStat.spearmancoeff(d.x,d.y)]]
 }
 let r=test(type==='paired'?d.x:cols[a],type==='paired'?d.y:cols[b],type)
 rows.push([],['Test','t','df','p (2-sided)','Cohen d','Δ','95% low','95% high'],[type,r.t,r.df,r.p,r.d,r.delta,r.low,r.high],[],[(type==='paired'?'Paired':'Welch')+' t-test: '+head[a]+' vs '+head[b]+', t('+num(r.df)+') = '+num(r.t)+', p '+(r.p<.0001?'':'= ')+pText(r.p)+'. '+(r.p<.05?'The difference was significant':'No significant difference was detected')+' at α = 0.05.'])
 return rows
}
function clean(d,type){
 const {r,head,cols,a,b}=d
 let out=r.map(v=>v.slice()),val=$('param').value
 if(type==='profile')return [['Rows',r.length,'Duplicate rows',r.length-new Set(r.map(v=>JSON.stringify(v))).size],['Field','Numeric','Missing','Distinct','Mean','SD'],...cols.map((c,i)=>[head[i],c.length,r.filter(v=>!v[i]).length,new Set(r.map(v=>v[i])).size,c.length?mean(c):'',c.length>1?sd(c):''])]
 if(type==='dedup')out=Array.from(new Map(r.map(v=>[JSON.stringify(v),v])).values())
 if(type==='complete')out=r.filter(v=>v.every(x=>x!==''))
 if(type==='filter')out=r.filter(v=>v[a].toLowerCase().includes(val.toLowerCase()))
 if(type==='pivot'){
  let keys=[...new Set(r.map(v=>v[a]))]
  return [[head[a],'n','Sum','Mean'],...keys.map(k=>{let x=r.filter(v=>v[a]===k&&F(v[b])).map(v=>+v[b]);return [k,x.length,sum(x),x.length?mean(x):'']})]
 }
 if(type==='split'){
  let p=+val||.8;requireData(p>0&&p<1)
  let order=idx(r.length);for(let i=order.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  return [[...head,'Split'],...order.map((v,i)=>[...r[v],i<r.length*p?'Train':'Test'])]
 }
 if(['mean','median','number','log','z','blank','outlier','scale','minmax'].includes(type)){
  let arr=cols[a];requireData(arr.length>0);let m=mean(arr),s=sd(arr),mi=Math.min(...arr),ma=Math.max(...arr),med=jStat.median(arr),l=q(arr,.25),h=q(arr,.75)
  if(type==='z'||type==='minmax')requireData(mi<ma)
  if(type==='scale'||type==='blank')requireData(F(val))
  out=out.map(v=>{let x=+v[a],y=F(v[a])?({number:x,log:x>0?Math.log10(x):'',z:(x-m)/s,minmax:(x-mi)/(ma-mi),blank:x-Number(val),scale:x*Number(val),outlier:x<l-1.5*(h-l)||x>h+1.5*(h-l)?'Outlier':'OK'})[type]??x:!v[a]&&['mean','median'].includes(type)?(type==='mean'?m:med):'';return [...v,y]})
  return [[...head,head[a]+' · '+type],...out]
 }
 return [head,...out]
}
function linear(x,y,kind='linear'){
 requireData(x.length>=2&&x.length===y.length)
 if(kind==='log')requireData(x.every(v=>v>0))
 if(kind==='exp')requireData(y.every(v=>v>0))
 let xx=kind==='log'?x.map(Math.log):x,yy=kind==='exp'?y.map(Math.log):y
 let m=mean(xx),a=mean(yy),v=sum(xx.map(b=>(b-m)**2))
 requireData(v>0)
 let slope=sum(xx.map((b,i)=>(b-m)*(yy[i]-a)))/v,c=a-slope*m
 let fn=t=>kind==='exp'?Math.exp(c+slope*t):c+slope*(kind==='log'?Math.log(t):t)
 let eq=kind==='exp'?'exp('+num(c)+' + '+num(slope)+'x)':num(c)+' + '+num(slope)+(kind==='log'?' ln(x)':'x')
 if(kind==='poly'){
  let mx=x.map(v=>[1,v,v*v]),mt=math.transpose(mx),[p,b,z]=math.lusolve(math.multiply(mt,mx),math.multiply(mt,y)).flat()
  fn=t=>p+b*t+z*t*t;eq=num(p)+' + '+num(b)+'x + '+num(z)+'x²'
 }
 if(kind==='mm'){
  requireData(x.every(v=>v>=0)&&Math.max(...x)>0&&y.some(v=>v>0))
  const loss=k=>{let f=x.map(t=>t/(k+t)),v=sum(f.map((v,i)=>v*y[i]))/sum(f.map(v=>v*v));return [sum(f.map((z,i)=>(z*v-y[i])**2)),v]}
  let l=Math.log(Math.min(...x.filter(v=>v>0)))-10,h=Math.log(Math.max(...x))+10
  for(let k=0;k<90;k++){let a=(2*l+h)/3,b=(l+2*h)/3;if(loss(Math.exp(a))[0]<loss(Math.exp(b))[0])h=b;else l=a}
  let km=Math.exp((l+h)/2),vm=loss(km)[1];requireData(vm>0);fn=t=>vm*t/(km+t);eq='Vmax = '+num(vm)+' · Km = '+num(km)
 }
 let sse=sum(x.map((v,i)=>(y[i]-fn(v))**2)),ym=mean(y),total=sum(y.map(v=>(v-ym)**2))
 return {fn,eq,r2:total?1-sse/total:NaN,rmse:Math.sqrt(sse/x.length)}
}
function models(d,type){
 const {x,y,cols,head,a,b}=d
 requireData(x.length>=3&&a!==b)
 if(type==='importance'){
  let ids=head.map((_,i)=>i).filter(i=>i!==b&&cols[i].length===d.r.length)
  requireData(ids.length>0&&ids.length<=40&&cols[b].length===d.r.length&&y.length>ids.length+1)
  function z(i){let m=mean(cols[i]),v=sd(cols[i]);requireData(v>0);return cols[i].map(x=>(x-m)/v)}
  let m=ids.map(z),A=math.multiply(m,math.transpose(m));requireData(Math.abs(math.det(A))>1e-10)
  let beta=math.lusolve(A,math.multiply(m,z(b))).flat()
  return [['Feature','Standardized β','|β|'],...ids.map((j,i)=>[head[j],beta[i],Math.abs(beta[i])]).sort((a,b)=>b[2]-a[2])]
 }
 if(type==='feature')requireData(cols[b].length===d.r.length);if(type==='feature')return [['Feature','Pearson r vs '+head[b]],...head.flatMap((n,i)=>i===b||cols[i].length!==d.r.length?[]:[[n,jStat.corrcoeff(cols[i],cols[b])]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))]
 if(type==='class'){
  let k=Number($('param').value||.5);requireData(Number.isFinite(k)&&x.every(v=>[0,1].includes(v)))
  let tp=0,tn=0,fp=0,fn=0
  x.forEach((v,i)=>{if(v){if(y[i]>=k)tp++;else fn++}else if(y[i]>=k)fp++;else tn++})
  return [['Actual / predicted','1','0'],['1',tp,fn],['0',fp,tn],['Accuracy',(tp+tn)/x.length],['Precision',tp/(tp+fp)],['Recall',tp/(tp+fn)],['F1',2*tp/(2*tp+fp+fn)]]
 }
 if(type==='clusters'){
  let k=+($('param').value||2);requireData(Number.isInteger(k)&&k>1&&k<=Math.min(20,x.length))
  let pts=d.pairs,c=pts.slice().sort((a,b)=>a[0]-b[0]).filter((_,i)=>i%Math.floor(x.length/k)===0).slice(0,k),ids=[]
  for(let j=0;j<60;j++){
   ids=pts.map(p=>{let ds=c.map(q=>(p[0]-q[0])**2+(p[1]-q[1])**2);return ds.indexOf(Math.min(...ds))})
   c=c.map((p,i)=>{let g=pts.filter((_,l)=>ids[l]===i);return g.length?[0,1].map(t=>mean(g.map(q=>q[t]))):p})
  }
  return [[head[a],head[b],'Cluster'],...pts.map((p,i)=>[...p,ids[i]+1])]
 }
 if(type==='cv'){
  let k=+($('param').value||5);requireData(Number.isInteger(k)&&k>=2&&k<=Math.min(x.length,100))
  let rows=idx(k).map(j=>{let f=linear(x.filter((_,i)=>i%k!==j),y.filter((_,i)=>i%k!==j));return [j+1,Math.sqrt(mean(x.flatMap((v,i)=>i%k===j?[(y[i]-f.fn(v))**2]:[])))]})
  return [['Fold','Linear RMSE'],...rows,['Mean',mean(rows.map(v=>v[1]))]]
 }
 return [['Model','Equation','R²','RMSE'],...['linear','poly','log','exp'].map(k=>{try{let f=linear(x,y,k);return [k,f.eq,f.r2,f.rmse]}catch{return [k,'N/A']}})]
}

const types={
 stats:'summary:描述统计|Descriptive statistics;paired:配对 t 检验|Paired t-test;welch:独立样本|Welch t-test;normal:正态性|Jarque–Bera;variance:方差齐性|Brown–Forsythe;anova:单因素方差分析|ANOVA + Tukey–Kramer;corr:相关分析|Correlation',
 clean:'profile:数据概览|Profile;view:查看与合并|View & merge;dedup:去重|Remove duplicates;complete:删除缺失行|Drop incomplete rows;mean:均值填补|Mean imputation;median:中位数填补|Median imputation;filter:包含文本|Filter by text;pivot:分组汇总|Pivot;split:训练集比例|Train fraction;blank:扣除空白|Blank correction;outlier:异常值|IQR outliers;number:转数字|To numeric;scale:乘常数|Multiply;log:常用对数|Log10;z:标准化|Z-score;minmax:归一化|Min-max',
 models:'compare:回归比较|Compare regressions;cv:交叉验证|K-fold CV;importance:线性模型特征重要性|Linear feature importance;feature:特征相关排序|Feature correlation ranking;class:混淆矩阵|Confusion matrix;clusters:聚类|K-means',
 graph:'scatter:散点图|Scatter;line:折线图|Line;bar:柱状图|Bar;group:分组柱状图|Grouped bars;box:箱线图|Box;violin:小提琴图|Violin;hist:直方图|Histogram;heat:热力图|Heatmap;cor:相关矩阵|Correlation;forest:森林图|Forest;volcano:火山图|Volcano;pca:主成分|PCA;resid:残差|Residuals;qq:正态分位图|Q-Q;roc:受试者曲线|ROC;3d:三维散点|3D scatter;clusters:聚类|K-means',
 kinetics:'mm:酶动力学|Michaelis–Menten;lb:双倒数|Lineweaver–Burk;hill:希尔图|Hill;binding:结合曲线|Binding;titrate:滴定曲线|Titration;hh:缓冲曲线|Henderson–Hasselbalch;beer:吸收定律|Beer–Lambert;chrom:色谱|Chromatogram;spectrum:光谱|Spectrum;thermal:热转变曲线|Thermal transition',
 table:'raw:科研三线表|Scientific table;summary:均值与标准差|Summary;purify:蛋白纯化|Purification;matrix:文献矩阵|Literature matrix'
}
const options=s=>s.split(';').map(v=>{let [k,t]=v.split(':');return [k,T(t)]})
const selectBox=(id,n,o,s)=>lab(n,choice(id,typeof o==='string'?options(o):o,s))
function chart(d,kind){
 const {r,cols,head,a,b}=d;let {x,y}=d, traces=[],annotations=[],summary='',tags=cols.flatMap((v,i)=>v.length?[head[i]]:[]),gs=cols.filter(v=>v.length),s=mat(),xname=s.xlab||head[a],yname=s.ylab||head[b]
 const colorSets={blue:['#2762cd','#ff8c38','#149c86','#936bd2','#c05979'],safe:['#0072B2','#E69F00','#009E73','#CC79A7','#D55E00'],mono:['#272b32','#606872','#9099a6','#b9c2cf'],paper:['#3c5488','#e64b35','#00a087','#4dbbd5','#f39b7f']}
 let colors=colorSets[s.palette||'blue'],fit=['thermal','hh'].includes(kind)?'none':s.fit
 const dots=(x,y,name,more={})=>({type:'scatter',mode:'markers',marker:{size:9},x,y,name,...more})
 requireData(gs.length>0)
 if(['bar','box','hist','violin'].includes(kind)){
  xname=s.xlab||'';yname=s.ylab||(kind==='hist'?'Count':'')
  if(kind==='bar'){
   let ms=gs.map(mean),err=gs.map(g=>{let a=summaryValues(g);return s.error==='sd'?a[3]:s.error==='sem'?a[4]:a[6]-a[1]})
   if(s.error!=='none')requireData(gs.every(g=>g.length>=2))
   traces=[{type:'bar',x:tags,y:ms,marker:{color:tags.map((_,i)=>colors[i%colors.length])},error_y:{type:'data',array:err,visible:s.error!=='none'}}]
   if($('sig').checked){
    requireData(gs.length===2)
    let p=test(gs[0],gs[1]).p;summary='Welch p = '+pText(p)
    annotations.push({text:stars(p)+' · '+summary,showarrow:false,xref:'paper',yref:'paper',x:.5,y:1.09})
   }
  }else traces=gs.map((g,i)=>kind==='hist'?{type:'histogram',x:g,name:tags[i],opacity:.75}:{type:kind,y:g,name:tags[i],boxpoints:'all',points:'all',box:{visible:true}})
 }else if(kind==='group'){
  traces=head.slice(1).map((n,i)=>({type:'bar',x:r.map(v=>v[0]),y:r.map(v=>F(v[i+1])?+v[i+1]:null),name:n}));xname=s.xlab||head[0];yname=s.ylab||''
 }else if(kind==='heat'||kind==='cor'){
  let cor=kind==='cor';requireData(gs.every(g=>g.length===r.length))
  traces=[{type:'heatmap',z:cor?gs.map(g=>gs.map(h=>jStat.corrcoeff(g,h))):math.transpose(gs),x:tags,y:cor?tags:idx(r.length).map(i=>i+1),colorscale:'RdBu',zmid:0}]
  xname=s.xlab;yname=s.ylab
 }else if(kind==='forest'){
  requireData(head.length>=4&&r.every(v=>v.slice(1,4).every(F)&&+v[2]<=+v[1]&&+v[3]>=+v[1]))
  traces=[dots(r.map(v=>+v[1]),r.map(v=>v[0]),'Estimate',{error_x:{type:'data',symmetric:false,array:r.map(v=>v[3]-v[1]),arrayminus:r.map(v=>v[1]-v[2])}})]
  xname=s.xlab||head[1];yname=s.ylab||''
 }else if(kind==='pca'){
  requireData(gs.length>=2&&gs.length<=60&&r.length>=3&&gs.every(g=>g.length===r.length))
  let z=math.transpose(gs.map(g=>{let m=mean(g);return g.map(v=>v-m)})),e=math.eigs(math.multiply(math.transpose(z),z)).eigenvectors.reverse()
  let tot=sum(e.map(v=>v.value));requireData(tot>0)
  traces=[dots(math.multiply(z,e[0].vector),math.multiply(z,e[1].vector),'PCA',{text:idx(z.length).map(i=>'#'+(i+1))})]
  xname='PC1 ('+num(100*e[0].value/tot)+'%)';yname='PC2 ('+num(100*e[1].value/tot)+'%)'
 }else if(kind==='qq'){
  y=cols[a].slice().sort((u,v)=>u-v);requireData(y.length>1);x=y.map((v,i)=>jStat.normal.inv((i+.5)/y.length,0,1));traces=[dots(x,y,'Q-Q')];xname='Normal quantile';yname=head[a]
 }else if(kind==='clusters'){
  let rows=models(d,kind).slice(1);traces=[...new Set(rows.map(v=>v[2]))].map(c=>{let p=rows.filter(v=>v[2]===c);return dots(p.map(v=>v[0]),p.map(v=>v[1]),'#'+c)})
 }else if(kind==='3d'){
  requireData(gs.length>=3&&gs.slice(0,3).every(g=>g.length===r.length));traces=[{type:'scatter3d',x:gs[0],y:gs[1],z:gs[2],mode:'markers',marker:{size:5}}]
 }else if(kind==='roc'){
  requireData(x.every(v=>v===0||v===1)&&sum(x)>0&&sum(x)<x.length)
  let sorted=d.pairs.slice().sort((a,b)=>b[1]-a[1]),tp=0,fp=0,P=sum(x),N=x.length-P,auc=0,xx=[0],yy=[0]
  sorted.forEach(([v,score],i)=>{if(v)tp++;else fp++;if(sorted[i+1]?.[1]===score)return;auc+=(fp/N-xx.at(-1))*(tp/P+yy.at(-1))/2;xx.push(fp/N);yy.push(tp/P)})
  summary='AUC = '+num(auc);traces=[dots(xx,yy,summary,{mode:'lines'})];xname='FPR';yname='TPR'
 }else{
  if(kind==='hh'){x=cols[a];y=x.slice()}requireData(x.length>=2&&(a!==b||kind==='hh'))
  if(kind==='volcano'){requireData(y.every(v=>v>0&&v<=1));y=y.map(v=>-Math.log10(v));yname='−log₁₀(p)';xname='log₂ FC'}
  if(kind==='lb'){requireData(x.concat(y).every(v=>v>0));x=x.map(v=>1/v);y=y.map(v=>1/v);xname='1 / [S]';yname='1 / v';fit='linear'}
  if(kind==='hill'){requireData(x.every(v=>v>0)&&y.every(v=>v>0&&v<1));x=x.map(Math.log10);y=y.map(v=>Math.log10(v/(1-v)));xname='log₁₀ L';yname='log₁₀ (θ/(1−θ))';fit='linear'}
  if(kind==='hh'){requireData(x.every(v=>v>0)&&F($('param').value));y=x.map(v=>+$('param').value+Math.log10(v));xname='[A⁻]/[HA]';yname='pH';fit='none'}
  if(['binding','mm'].includes(kind))fit='mm'
  if(kind==='beer')fit='linear'
  if(kind==='resid'){let m=linear(x,y);y=y.map((v,i)=>v-m.fn(x[i]));yname='Residual';fit='none'}
  traces=[dots(x,y,head[b],{mode:['line','spectrum','chrom','titrate','thermal','hh'].includes(kind)?'lines+markers':'markers'})]
  if(fit!=='none'){
   let f=linear(x,y,fit),lo=Math.min(...x),hi=Math.max(...x),xx=idx(101).map(i=>lo+(hi-lo)*i/100)
   summary=f.eq+' · R² = '+num(f.r2);traces.push(dots(xx,xx.map(f.fn),fit,{mode:'lines'}))
  }
 }
 const ax=(name,id)=>{
  let type=$(id+'axis').value,axis={title:{text:esc(name)},type,automargin:true,gridcolor:'#dfe5ed'}
  let lo=$(id+'min').value,hi=$(id+'max').value
  if(lo!==''||hi!==''){requireData(F(lo)&&F(hi)&&+lo<+hi&&(type!=='log'||+lo>0));axis.range=type==='log'?[Math.log10(+lo),Math.log10(+hi)]:[+lo,+hi]}
  if(+$(id+'tick').value>0)axis.dtick=+$(id+'tick').value
  return axis
 }
 const layout={title:{text:esc(s.title),font:{size:19}},xaxis:ax(xname,'x'),yaxis:ax(yname,'y'),colorway:colors,font:{family:s.font||'Arial',size:14,color:'#203149'},annotations,barmode:'group',showlegend:traces.length>1,legend:{orientation:'h',y:-.23},margin:{l:65,r:40,b:85,t:85},paper_bgcolor:$('trans').checked?'rgba(0,0,0,0)':'white',plot_bgcolor:'rgba(0,0,0,0)',height:470,scene:{xaxis:{title:{text:tags[0]}},yaxis:{title:{text:tags[1]}},zaxis:{title:{text:tags[2]}}}}
 return {traces,layout,summary}
}
const summaryValues=summary
function scientific(t,r){
 if(t==='summary')return stats(r,t)
 if(t==='purify'){
  let {r:rows}=r;requireData(rows.every(v=>v.length>=4&&v.slice(1,4).every(F)&&+v[1]>0&&+v[2]>0&&+v[3]>=0)&&+rows[0][3]>0)
  return [['Step','Volume','Protein/mL','U/mL','Total protein','Total U','U/mg','Fold','Yield %'],...rows.map(([n,v,p,u])=>[n,v,p,u,v*p,u*v,u/p,u/p/(rows[0][3]/rows[0][2]),100*u*v/(rows[0][1]*rows[0][3])])]
 }
 return [r.head,...r.r]
}

function pageData(){
 const s=mat(),plot=['graph','kinetics'].includes(page),mode=page+'Type'
 let rows=[],lastPlot=null
 const go=(k)=>'<a class="btn" href="#'+k+'">'+tr(Studio.routes[k][0])+'</a>'
 $('workspaceActions').innerHTML=B('saveP',L('保存项目','Save project'),false,'save')
 $('saveP').onclick=()=>saveProject({matrix:s})
 $('studioBody').innerHTML='<div class="workgrid"><div class="panel">'+selectBox('action',L('方法','Method'),types[page],s[mode])+'<p id="hint"></p><div class="row">'+file('importData','.xls,.xlsx,.csv,.json,.tsv',true)+B('clearRaw',L('清空','Clear'))+'</div>'+lab(L('粘贴数据，首行为列名','Paste data with column headers'),area('raw',s.raw))+'<small id="shape"></small><div class="pair">'+lab('X / A','<select id="first"></select>')+lab('Y / B','<select id="second"></select>')+'</div><label id="parameter"><span></span>'+field('param',s[page+'Param']||'')+'</label>'+
 (plot?lab(L('标题','Title'),field('title',s.title))+'<div class="pair">'+lab('X',field('xlab',s.xlab))+lab('Y',field('ylab',s.ylab))+'</div><div class="pair">'+selectBox('fit',L('趋势线','Trend'),'none:无|None;linear:线性|Linear;poly:二次|Quadratic;exp:指数|Exponential;log:对数|Logarithmic',s.fit)+selectBox('error',L('柱图误差棒','Bar errors'),'none:无|None;sd:SD;sem:SEM;ci:95% CI',s.error)+'</div><label class="tick"><input type="checkbox" id="sig">'+L('两组柱图显示 Welch 检验','Welch test on two bars')+'</label><details><summary>'+L('样式和坐标轴','Style & axes')+'</summary>'+selectBox('palette',L('配色','Palette'),'blue:LabFold;safe:色盲友好|Colorblind friendly;paper:期刊|Journal;mono:黑白|Monochrome',s.palette)+selectBox('font',L('字体','Font'),['Arial','Times New Roman','Georgia','Verdana'],s.font)+['x','y'].map(k=>'<div class="pair">'+selectBox(k+'axis',k.toUpperCase(),[['-', 'Auto'],['linear','Linear'],['log','Log']],s[k+'axis'])+lab('Δ',field(k+'tick',s[k+'tick'],'number'))+lab('Min',field(k+'min',s[k+'min'],'number'))+lab('Max',field(k+'max',s[k+'max'],'number'))+'</div>').join('')+'<label class="tick"><input id="trans" type="checkbox">'+L('透明背景','Transparent')+'</label></details>':'')+
 B('runData',plot?L('生成图表','Plot'):L('运行','Run'),true,'play')+'</div><div class="panel"><div class="actions">'+['stats','graph','clean','models','table'].filter(k=>page!==k).map(go).join('')+'</div><div id="status" role="status"></div><div id="rendered"></div><div id="exports"></div><div id="under"></div></div></div>'
 const preview=()=>{let data=parseTable(s.raw);$('shape').textContent=data.length?(data.length-1)+' × '+data[0].length:'CSV · XLSX · TSV · JSON'
 for(let id of ['first','second']){
 let i=id==='first'?0:1
 $(id).innerHTML=(data[0]||[]).map((v,j)=>'<option value="'+j+'">'+esc(v)+'</option>').join('')
 $(id).selectedIndex=Math.min(s[id]??i,(data[0]?.length||0)-1)
 }
 return data}
 function invalidate(){rows=[];lastPlot=null;$('exports').innerHTML='';$('rendered').innerHTML='';$('status').textContent=''}
 function fail(e){$('status').textContent=e.message||String(e);$('status').className='error'}
 function input(){
 invalidate()
 try{let data=preview()
 $('rendered').innerHTML=data.length?table(data):'<div class="emptyPlot">'+I(plot?'chart-spline':'table-2')+'<strong>'+L('导入文件或粘贴数据','Import or paste your data')+'</strong><small>'+L('各工作区共用当前数据，切换页面无需重复导入。','Your table follows you between analysis tools.')+'</small></div>'
 draw()}catch(e){fail(e)}
 }
 function hint(){
 let t=$('action').value
 s[mode]=t
 let hints={importance:'Y 为目标变量，完整数值列为自变量。共线性会影响排名。|Y is the target. Complete numeric columns are predictors. Collinearity affects ranks.',bar:'每列一组重复测量，显示各组均值。|Each column holds replicates. Bars show means.',group:'第一列为类别，其余列为系列。|First column categories, remaining columns series.',forest:'名称、估计值、下限、上限。|Name, estimate, lower bound, upper bound.',volcano:'X 为 log₂ FC，Y 为原始 p 值。|X is log₂ FC. Y is raw p.',roc:'X 为 0 或 1，Y 为预测分数。|X is binary truth. Y is score.',purify:'步骤、体积 mL、蛋白 mg/mL、活性 U/mL。|Step, volume (mL), protein (mg/mL), activity (U/mL).',hill:'X 为配体浓度，Y 为占有率 0–1。|Ligand concentration vs fractional occupancy.',hh:'X 是碱酸比，填写 pKa。|X is base/acid ratio. Enter pKa.',binding:'拟合单一位点饱和曲线，Vmax 和 Km 对应 Bmax 和 Kd。|One-site binding. Read Vmax as Bmax and Km as Kd.',normal:'每列至少 8 个观测，小样本近似不稳。|At least 8 observations per group. Approximation is weak for small samples.',paired:'按行配对，只使用完整的数值对。|Matched by row. Only complete pairs are included.',class:'X 为 0/1 真值，Y 为预测分数。|X is 0/1 truth, Y is score.',feature:'按与目标 Y 的绝对相关系数排序。|Ranks features by absolute correlation with Y.',anova:'各列为独立组，假设等方差与近似正态。|Independent groups in columns. Assumes normality and equal variances.',matrix:'作者、年份、研究问题、方法、结果、局限。|Authors, year, question, methods, findings, limitations.'}
 $('hint').textContent=tr(hints[t]||({stats:'每列一组，独立检验使用各列有效值。|One group per column. Non-numeric cells excluded.',clean:'可同时导入多个表头相同的文件，按行合并。|Import several files with matching headers to stack rows.',table:'首行填写列名，支持中英文文本。|Include column names on the first row.'})[page]||'选择数值列。只使用完整的数值对。|Select numeric columns. Only complete pairs are used.')
 const prompts={hh:'pKa',class:'阈值|Threshold (0.5)',split:'训练比例|Train fraction (0.8)',filter:'筛选文字|Filter text',scale:'乘数|Multiplier',blank:'空白值|Blank',clusters:'K (2)',cv:'K (5)'}
 $('parameter').hidden=!prompts[t];$('parameter').querySelector('span').textContent=T(prompts[t]||'')
 if(plot){$('sig').parentElement.hidden=t!=='bar';$('error').parentElement.hidden=t!=='bar';$('fit').parentElement.hidden=!['scatter','line','spectrum','titrate','chrom','volcano'].includes(t)}
 }
 function exportRows(){
 $('exports').innerHTML='<div class="actions">'+['xlsx','csv','json'].map(e=>B('out'+e,e.toUpperCase())).join('')+B('latex','LaTeX')+B('copyRows',L('复制','Copy'))+B('reuse',L('用作输入','Reuse'))+B('printTable','PDF')+'</div>'
 for(let k of ['xlsx','csv','json'])$('out'+k).onclick=()=>exportTable(rows,k)
 $('copyRows').onclick=()=>clip(rows.map(r=>r.join('\t')).join('\n'))
 $('reuse').onclick=()=>{s.raw=rows.map(r=>r.join('\t')).join('\n');$('raw').value=s.raw;input()}
 $('printTable').onclick=()=>window.print()
 $('latex').onclick=()=>clip('\\begin{tabular}{'+'l'.repeat(Math.max(...rows.map(r=>r.length)))+'}\n'+rows.map(r=>r.map(c=>String(c).replace(/[%&_$#{}]/g,'\\$&')).join(' & ')+' \\\\').join('\n')+'\n\\end{tabular}')
 }
 async function run(){
 invalidate();$('status').className='resultText'
 try{
 let d=checkedRows(),type=$('action').value
 if(plot){
 let view=chart(d,type);$('status').textContent=view.summary
 await Plotly.newPlot('rendered',view.traces,view.layout,{responsive:true,displaylogo:false,displayModeBar:'hover',editable:false})
 lastPlot=view
 $('exports').innerHTML='<div class="actions">'+choice('dpi',['300','600','1200'])+'<small>DPI × 5 in</small>'+['PNG','SVG','PDF'].map(k=>B('plot'+k,k)).join('')+'</div>'
 for(let f of ['PNG','SVG','PDF'])$('plot'+f).onclick=async()=>{
 try{
 let scale=f==='SVG'?1:+$('dpi').value/200
 let url=await Plotly.toImage('rendered',{format:f==='SVG'?'svg':'png',width:1000,height:720,scale})
 if(f==='PDF'){
  let img=new Image();img.src=url;await img.decode();let p=new jspdf.jsPDF({orientation:'landscape',unit:'in',format:[5,3.6]});p.addImage(img,'PNG',0,0,5,3.6);p.save('LabFold.pdf')
 }else{let a=document.createElement('a');a.href=url;a.download='LabFold.'+f.toLowerCase();a.click()}
 }catch(e){fail(e)}
 }
 }else{
 rows=page==='stats'?stats(d,type):page==='models'?models(d,type):page==='clean'?clean(d,type):scientific(type,d)
 $('rendered').innerHTML=table(rows);exportRows()
 }
 }catch(e){fail(e)}
 }
 $('action').onchange=()=>{hint();input()}
 $('raw').oninput=e=>{s.raw=e.target.value;input()}
 $('clearRaw').onclick=()=>{s.raw=$('raw').value='';input()}
 for(let id of ['first','second','param','title','xlab','ylab','fit','error','font','palette','xmin','xmax','ymin','ymax','xaxis','yaxis','xtick','ytick','sig','trans']){
 let el=$(id);if(!el)continue
 let key=id==='param'?page+'Param':id
 if(el.type==='checkbox')el.checked=!!s[key]
 el.oninput=()=>{s[key]=el.type==='checkbox'?el.checked:el.value;invalidate()}
 }
 $('importData').onchange=async e=>{
 try{
 let rows=[]
 for(let f of e.target.files){
 let sheet
 if(f.name.toLowerCase().endsWith('.json')){let data=JSON.parse(await f.text());sheet=Array.isArray(data[0])?data:XLSX.utils.sheet_to_json(XLSX.utils.json_to_sheet(data),{header:1,defval:''})}
 else{let wb=XLSX.read(await f.arrayBuffer());sheet=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',blankrows:false})}
 if(rows.length){requireData(JSON.stringify(rows[0])===JSON.stringify(sheet[0]));sheet.shift()}rows.push(...sheet)
 }
 s.raw=rows.map(r=>r.join('\t')).join('\n');$('raw').value=s.raw;input()
 }catch(e){fail(e)}
 }
 $('runData').onclick=run
 if(page==='stats'){
 $('under').innerHTML='<details open><summary>'+L('帮我选检验','Choose a test')+'</summary>'+choice('chooseTest',options('summary:描述样本|Describe samples;paired:同一对象前后测|Paired measurements;welch:两组独立均值|Independent groups;anova:多组独立均值且等方差|Multiple equal-variance groups;corr:两个数值变量关联|Two numeric variables'))+'<p>'+L('先确认设计和分布假设，再执行所选检验。','Confirm design and assumptions before running the test.')+'</p></details>'
 $('chooseTest').onchange=e=>{$('action').value=e.target.value;hint();input()}
 }
 hint();input()
}
for(let k in types)handlers[k]=pageData
})()
