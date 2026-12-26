const db=[],cats=['常用工具|Popular','生物化学|Biochemistry','微生物学|Microbiology','分子与遗传|Genetics','统计学|Statistics','数据科学|Data science','生物信息|Bioinformatics','数学基础|Mathematics','生物统计|Biostatistics']
let cat,icon
function group(c,i,raw){cat=c;icon=i;for(let line of raw.trim().split('\n')){
let [n,e,f,args,u='',hint='',ic=i]=line.split('|')
db.push({c,n,e,f,u,hint,ic,a:args.split(' ').map(s=>s.split(':'))})}}
group(1,'flask-conical',`溶液稀释|Solution Dilution|C1*V1/C2|C1:10:mol/L V1:5:mL C2:2:mol/L|V₂ · mL|原液浓度与目标浓度使用相同单位，结果为最终体积。/Use matching concentration units. Returns final volume.
摩尔浓度|Molarity|m/(M*V)|m:5:g M:58.44:g/mol V:0.5:L|mol/L||atom
缓冲液 pH|Henderson–Hasselbalch|pKa+log10(A/HA)|pKa:4.76 A:0.2:mol/L HA:0.1:mol/L|pH|A 为共轭碱，HA 为弱酸。/A is the conjugate base and HA the weak acid.|droplets
酶反应速率|Michaelis–Menten|Vmax*S/(Km+S)|Vmax:100:μM/min S:3:mM Km:2:mM|μM/min||activity
吸光度|Beer–Lambert Law|eps*l*c|eps:15000:L/(mol·cm) l:1:cm c:0.00002:mol/L|A||sun
摩尔数|Moles|m/M|m:10:g M:58.44:g/mol|mol
分子数|Molecules|n*6.02214076e23|n:2:mol
质量摩尔浓度|Molality|n/kg|n:0.1:mol kg:0.5:kg|mol/kg
当量浓度|Normality|C*z|C:0.5:mol/L z:2|eq/L
质量百分比|Mass percent|100*m/total|m:5:g total:100:g|%
体积百分比|Volume percent|100*V/total|V:2:mL total:50:mL|%
质量体积百分比|Weight / Volume|100*m/V|m:5:g V:50:mL|% w/v
质量分数 ppm|Parts per million|1e6*m/total|m:0.003:g total:500:g|ppm
质量分数 ppb|Parts per billion|1e9*m/total|m:0.003:g total:500:g|ppb
混合浓度|Mixing Solutions|(C1*V1+C2*V2)/(V1+V2)|C1:1:M V1:10:mL C2:2:M V2:20:mL|M
密度|Density|m/V|m:10:g V:5:mL|g/mL
理想气体|Ideal gas law|n*8.314462618*T/V|n:1:mol T:298:K V:24:L|kPa
产率|Percentage yield|100*actual/theory|actual:4:g theory:5:g|%
纯度|Purity|100*m/total|m:98:g total:100:g|%
原子经济性|Atom economy|100*product/reactants|product:60:g reactants:80:g|%
pH 值|Hydrogen ion pH|-log10(H)|H:0.0001:M|pH
pOH 值|Hydroxide pOH|-log10(OH)|OH:0.001:M|pOH
解离常数|pKa|-log10(Ka)|Ka:0.000018
氢离子浓度|Hydrogen concentration|10^(-pH)|pH:7|M
弱酸 pH|Weak acid pH|-log10((sqrt(Ka^2+4*Ka*C)-Ka)/2)|Ka:0.000018 C:0.1:M|pH|一元弱酸，忽略水自解离。/Monoprotic acid ignoring water autoionization.
离子强度|Ionic strength|(c1*z1^2+c2*z2^2)/2|c1:0.1:M z1:2 c2:0.2:M z2:-1|M
等电点|Isoelectric point|(pK1+pK2)/2|pK1:2.34 pK2:9.6|pI|输入零净电荷两侧的 pKa。/Use the two pKa values bracketing the neutral form.
质子化比例|Protonated fraction|1/(1+10^(pH-pKa))|pH:7 pKa:6
平衡常数|Equilibrium constant|C^c/(A^a*B^b)|A:1 B:2 C:3 a:1 b:1 c:2||aA + bB ⇌ cC · 使用活度 / activities
热量|Calorimetry|m*Cp*dT|m:100:g Cp:4.184:J/(g·K) dT:5:K|J
吉布斯自由能|Gibbs free energy|dH-T*dS/1000|dH:-20:kJ/mol T:298:K dS:10:J/(mol·K)|kJ/mol
非标准自由能|Reaction free energy|G0+0.008314462618*T*log(Q)|G0:-5:kJ/mol T:298:K Q:2|kJ/mol
平衡自由能|Standard free energy|-0.008314462618*T*log(K)|T:298:K K:10|kJ/mol
渗透压|Osmotic pressure|i*C*0.082057*T|i:2 C:0.15:M T:300:K|atm
电化学自由能|Redox energy|-n*96.485*E|n:2 E:0.3:V|kJ/mol
能斯特方程|Nernst equation|E0-8.314*T*log(Q)/(n*96485)|E0:0.5:V T:298:K Q:10 n:2|V
一级半衰期|First-order half-life|log(2)/k|k:0.02:1/s|s
一级动力学|First-order kinetics|C0*exp(-k*t)|C0:10:M k:0.2:1/s t:5:s|M
零级动力学|Zero-order kinetics|C0-k*t|C0:10:M k:0.2:M/s t:5:s|M
二级动力学|Second-order kinetics|1/(1/C0+k*t)|C0:10:M k:0.2:1/(M·s) t:5:s|M
阿伦尼乌斯方程|Arrhenius equation|A*exp(-Ea/(8.314*T))|A:1e10 Ea:50000:J/mol T:298:K
转换数|Turnover number|Vmax/E|Vmax:15:μM/s E:0.2:μM|1/s
催化效率|Catalytic efficiency|kcat/Km|kcat:20:1/s Km:0.002:M|1/(M·s)
酶比活性|Specific activity|U/m|U:100:U m:20:mg|U/mg
总活性|Total activity|activity*V|activity:50:U/mL V:10:mL|U
纯化倍数|Purification fold|final/initial|final:50:U/mg initial:10:U/mg|×
回收率|Recovery|100*final/initial|final:70:U initial:100:U|%
配体占有率|Ligand occupancy|L/(Kd+L)|L:3:μM Kd:2:μM
希尔方程|Hill equation|L^h/(K^h+L^h)|L:3 K:2 h:2
竞争性抑制|Competitive inhibition|Vmax*S/(Km*(1+I/Ki)+S)|Vmax:100 S:2 Km:1 I:4 Ki:2
肽键数|Peptide bonds|n-chains|n:50 chains:1
多肽分子量|Peptide mass|total-18.015*(n-1)|total:1000:Da n:8|Da|单条线性肽，total 为游离氨基酸质量之和。/One linear peptide, total free amino acid mass.
透光率|Transmittance|100*10^(-A)|A:0.3|%
光子能量|Photon energy|1239.841984/wavelength|wavelength:500:nm|eV
信噪比|Signal-to-noise ratio|signal/noise|signal:120 noise:4
质荷比|Mass-to-charge ratio|m/abs(z)|m:1200:Da z:2|Th
质量误差|Mass error|1e6*(measured-ref)/ref|measured:500.002 ref:500|ppm
薄层色谱|TLC retention factor|spot/front|spot:3:cm front:8:cm|Rf
色谱分离度|Chromatographic resolution|2*(t2-t1)/(w1+w2)|t2:8:min t1:6:min w1:1:min w2:1:min
离心力换算|Relative centrifugal force|1.118e-5*r*rpm^2|r:10:cm rpm:3000|× g
电泳迁移率|Relative mobility|band/front|band:2:cm front:6:cm
呼吸商|Respiratory quotient|CO2/O2|CO2:6:mol O2:6:mol
ATP 总产量|ATP yield|ATP+GTP+2.5*NADH+1.5*FADH2|ATP:2 GTP:2 NADH:10 FADH2:2|ATP|采用 2.5 与 1.5 的 P/O 比。/Assumes P/O ratios of 2.5 and 1.5.
脂肪酸 β 氧化|Beta oxidation ATP|10*n/2+4*(n/2-1)-2|n:16|ATP|偶数碳饱和脂肪酸，扣除活化成本。/Even-chain saturated fatty acid including activation cost.
扩散通量|Fick diffusion|-D*(C2-C1)/x|D:1e-9:m²/s C2:1:mol/m³ C1:2:mol/m³ x:0.001:m|mol/(m²·s)`)
group(2,'microscope',`显微镜放大倍数|Total magnification|ocular*objective|ocular:10:× objective:40:×|×
实际尺寸|Actual size|image/mag|image:2000:μm mag:400:×|μm
数值孔径|Numerical aperture|n*sin(theta*pi/180)|n:1.5 theta:60:°
光学分辨率|Rayleigh resolution|0.61*wavelength/NA|wavelength:550:nm NA:1.25|nm
像素标定|Image scale|px*length/bar|px:55:px length:10:μm bar:100:px|μm
球形细胞体积|Cell volume|4*pi*r^3/3|r:2:μm|μm³
表面积体积比|Surface to volume|3/r|r:2:μm|μm⁻¹
相对丰度|Relative abundance|100*count/total|count:36 total:300|%
存活比例|Viability|100*live/(live+dead)|live:90 dead:10|%
空白校正|Blank correction|sample-blank|sample:0.72 blank:0.05|OD
检测限|Limit of detection|3.3*sd/slope|sd:0.01 slope:0.5|LOD
定量限|Limit of quantification|10*sd/slope|sd:0.01 slope:0.5|LOQ
去除效率|Removal efficiency|100*(initial-final)/initial|initial:120 final:30|%
碳氮比|Carbon nitrogen ratio|C/N|C:120:g N:10:g
物种均匀度|Pielou evenness|H/log(S)|H:1.2 S:5
Chao1 丰富度|Chao1 bias corrected|S+F1*(F1-1)/(2*(F2+1))|S:30 F1:6 F2:3`)
group(3,'dna',`基因表达倍数|Relative expression|2^(-((Ct1-Ref1)-(Ct0-Ref0)))|Ct1:22 Ref1:18 Ct0:24 Ref0:18|×|ΔΔCt 法，1 为实验组，0 为对照组，假设扩增效率均为 100%。/1 = treatment, 0 = control. Assumes 100% efficiency.
核酸纯度|A260 / A280|A260/A280|A260:0.9 A280:0.5
核酸浓度|dsDNA concentration|50*A260*factor|A260:0.3 factor:10|ng/μL|双链 DNA，折算至 1 cm 光程。/dsDNA at 1 cm equivalent path length.
RNA 浓度|RNA concentration|40*A260*factor|A260:0.3 factor:10|ng/μL
DNA 分子量|dsDNA molecular mass|660*bp|bp:1200|Da
DNA 轮廓长度|Contour length|0.34*bp|bp:1000|nm
DNA 拷贝数|DNA copies|ng*1e-9*6.02214076e23/(bp*660)|ng:10:ng bp:1000:bp|copies
ΔCt|Delta Ct|Ct-Ref|Ct:23 Ref:19
等位基因频率|Allele frequency|(2*AA+Aa)/(2*(AA+Aa+aa))|AA:25 Aa:50 aa:25
预期杂合度|Hardy–Weinberg|2*p*(1-p)|p:0.4
重组频率|Recombination frequency|100*rec/total|rec:22 total:200|%
近交系数|Inbreeding coefficient|1-Ho/He|Ho:0.3 He:0.5
广义遗传力|Broad heritability|Vg/Vp|Vg:4 Vp:10
狭义遗传力|Narrow heritability|Va/Vp|Va:3 Vp:10`)
group(4,'chart-no-axes-combined',`标准分数|Z-score|(x-mu)/sd|x:85 mu:75 sd:5
标准误|Standard error|sd/sqrt(n)|sd:12 n:36
变异系数|Coefficient of variation|100*sd/mu|sd:5 mu:80|%
误差百分比|Percent error|100*abs(x-ref)/abs(ref)|x:9.5 ref:10|%
置信区间半宽|Margin of error|z*sd/sqrt(n)|z:1.96 sd:10 n:100
比例样本量|Sample size|ceil(z^2*p*(1-p)/E^2)|z:1.96 p:0.5 E:0.05||正态近似，大总体。/Normal approximation for a large population.
贝叶斯定理|Bayes theorem|prior*like/(prior*like+(1-prior)*alt)|prior:0.1 like:0.9 alt:0.05||like = P(B given A), alt = P(B given ¬A)
排列数|Permutations|factorial(n)/factorial(n-k)|n:10 k:3
组合数|Combinations|combinations(n,k)|n:10 k:3
二项概率|Binomial PMF|combinations(n,k)*p^k*(1-p)^(n-k)|n:10 k:3 p:0.5
泊松概率|Poisson PMF|exp(-lambda)*lambda^k/factorial(k)|lambda:4 k:2
指数分布|Exponential CDF|1-exp(-lambda*x)|lambda:0.2 x:3
统计功效|Statistical power|1-beta|beta:0.2
标准化效应量|Cohen's d|(m1-m2)/sqrt(((n1-1)*s1^2+(n2-1)*s2^2)/(n1+n2-2))|m1:10 m2:8 n1:20 n2:20 s1:2 s2:3
调整决定系数|Adjusted R²|1-(1-R2)*(n-1)/(n-p-1)|R2:0.85 n:100 p:4
方差膨胀因子|VIF|1/(1-R2)|R2:0.7
赤池信息准则|AIC|2*k-2*LL|k:3 LL:-50
贝叶斯信息准则|BIC|k*log(n)-2*LL|k:3 n:100 LL:-50
多重比较校正|Bonferroni|min(1,p*m)|p:0.003 m:10`)
group(5,'binary',`极差归一化|Min-max scaling|(x-low)/(high-low)|x:6 low:2 high:12
逻辑函数|Sigmoid|1/(1+exp(-x))|x:2
修正线性单元|ReLU|max(0,x)|x:-2
双曲正切|Tanh|tanh(x)|x:0.4
梯度下降|Gradient descent|w-rate*grad|w:2 rate:0.1 grad:3
卷积输出尺寸|Convolution shape|floor((n+2*p-k)/s)+1|n:32 p:1 k:3 s:2
全连接层参数量|Dense parameters|(inputs+1)*outputs|inputs:128 outputs:64
二分类交叉熵|Binary cross entropy|-(y*log(p)+(1-y)*log(1-p))|y:1 p:0.8
基尼不纯度|Binary Gini impurity|2*p*(1-p)|p:0.4
信息增益|Information gain|H-w*H1-(1-w)*H2|H:1 w:0.4 H1:0.5 H2:0.8
增长率|Percentage change|100*(final-initial)/initial|final:120 initial:100|%
复合增长率|CAGR|100*((final/initial)^(1/n)-1)|final:200 initial:100 n:5|%
缺失率|Missing value percentage|100*missing/total|missing:4 total:200|%
词频逆文档频率|TF-IDF|tf*log(N/df)|tf:0.2 N:100 df:10
无向图密度|Graph density|2*edges/(nodes*(nodes-1))|edges:20 nodes:10
困惑度|Perplexity|exp(loss)|loss:2
并行加速比|Amdahl speedup|1/(1-p+p/n)|p:0.8 n:4`)
group(6,'waypoints',`表达量变化|Log₂ Fold Change|log2(treatment/control)|treatment:120 control:30|log₂ FC
测序深度|Sequencing depth|reads*length/genome|reads:10000 length:150 genome:50000|×
碱基质量|Phred score|-10*log10(p)|p:0.001
比对率|Mapping rate|100*mapped/total|mapped:950 total:1000|%
序列一致性|Sequence identity|100*matches/length|matches:98 length:100|%
每百万读数|CPM|1e6*count/total|count:50 total:2000000
标准化表达量|RPKM|1e9*count/(total*bp)|count:50 total:2000000 bp:1000
转录本丰度|TPM|1e6*RPK/sumRPK|RPK:50 sumRPK:100000
变异等位频率|Variant allele frequency|alt/depth|alt:20 depth:120
蛋白覆盖度|Protein coverage|100*covered/length|covered:200 length:350|%
非同义替换比|dN / dS|dN/dS|dN:0.05 dS:0.1
富集倍数|Fold enrichment|(hits/sample)/(term/total)|hits:8 sample:50 term:100 total:2000`)
group(7,'square-radical',`勾股定理|Pythagoras|sqrt(a^2+b^2)|a:3 b:4
等差数列求和|Arithmetic series|n*(2*a+(n-1)*d)/2|n:10 a:1 d:2
等比数列求和|Geometric series|a*(1-r^n)/(1-r)|a:1 r:2 n:6
对数换底|Logarithm|log(x)/log(b)|x:8 b:2
线性插值|Linear interpolation|y1+(x-x1)*(y2-y1)/(x2-x1)|x1:0 y1:1 x2:4 y2:9 x:2
独立误差相加|Error propagation|sqrt(s1^2+s2^2)|s1:0.2 s2:0.3
圆面积|Circle area|pi*r^2|r:3
科学计数法|Scientific notation|a*10^b|a:6.02 b:23`)
group(8,'heart-pulse',`相对风险|Relative risk|(a/(a+b))/(c/(c+d))|a:20 b:80 c:10 d:90||a,b 暴露组有、无事件数，c,d 为对照组。/a,b exposed events and non-events, c,d controls.
优势比|Odds ratio|a*d/(b*c)|a:20 b:80 c:10 d:90||2 × 2 表，按行输入。/Enter a 2 × 2 table row by row.
患病率|Prevalence|100*cases/population|cases:30 population:1000|%
发病密度|Incidence rate|cases/personYears|cases:25 personYears:500|/ person-year
风险差|Risk difference|risk1-risk0|risk1:0.2 risk0:0.1
阳性似然比|Positive likelihood ratio|sens/(1-spec)|sens:0.95 spec:0.9
阴性似然比|Negative likelihood ratio|(1-sens)/spec|sens:0.95 spec:0.9
约登指数|Youden index|sens+spec-1|sens:0.95 spec:0.9
异质性|Meta-analysis I²|100*max(0,(Q-df)/Q)|Q:12 df:6|%`)
const X='X:2,4,5,7,8,10',Y='Y:4,7,9,11,12,16',sum=x=>jStat.sum(x),avg=x=>jStat.mean(x),sd=x=>jStat.stdev(x,true),sq=x=>x*x,fmtCheck=(ok)=>{if(!ok)throw Error('input')},zip=(x,y,fn)=>{fmtCheck(x.length==y.length);return x.map((v,i)=>fn(v,y[i],i))},median=x=>jStat.median(x),q=(x,p)=>{let a=x.slice().sort((a,b)=>a-b),i=p*(x.length-1);return a[Math.floor(i)]*(1-i%1)+a[Math.ceil(i)]*(i%1)},tail=(t,d)=>2*jStat.studentt.cdf(-Math.abs(t),d)
function data(c,ic,n,e,f,params,fn,hint=''){db.push({c,ic,n,e,f,fn,hint,a:params.split(' ').map(v=>v.split(':'))})}
data(4,'chart-column','描述性统计','Descriptive Statistics','x̄ = Σxᵢ / n',X,x=>{let m=avg(x),s=sd(x),n=x.length;return {n,'均值 / Mean':m,'中位数 / Median':median(x),'众数 / Mode':jStat.mode(x),'标准差 / SD':s,'方差 / Variance':s*s,SE:s/Math.sqrt(n),Min:Math.min(...x),Max:Math.max(...x),Range:Math.max(...x)-Math.min(...x),Q1:q(x,.25),Q3:q(x,.75),IQR:q(x,.75)-q(x,.25),MAD:median(x.map(v=>Math.abs(v-median(x)))),Sum:sum(x),'偏度 / Skew':jStat.skewness(x),'超额峰度 / Kurtosis':jStat.kurtosis(x)}},'样本标准差与方差使用 n−1。/Sample SD and variance use n−1.')
data(4,'chart-spline','线性回归','Linear Regression · Standard Curve','y = b₀ + b₁x',X+' '+Y+' y0:10',(x,y,v)=>{let r=jStat.corrcoeff(x,y),b=r*sd(y)/sd(x),a=avg(y)-b*avg(x),err=zip(x,y,(u,v)=>v-a-b*u);return {'截距 / Intercept':a,'斜率 / Slope':b,r,'R²':r*r,'x (y₀)':(v-a)/b,SSE:sum(err.map(sq)),Residuals:err}},'标准曲线，输入 y0 反推 x。/Enter y0 for inverse prediction.')
data(4,'sigma','均值置信区间','Mean Confidence Interval','x̄ ± t* · s / √n',X+' level:0.95',(x,l)=>{fmtCheck(l>0&&l<1);let d=jStat.studentt.inv((1+l)/2,x.length-1)*sd(x)/Math.sqrt(x.length);return {Mean:avg(x),Lower:avg(x)-d,Upper:avg(x)+d}})
for(let [id,n,e] of [[0,'单样本','One-sample'],[1,'配对','Paired'],[2,'独立样本','Welch'],[3,'合并方差','Pooled']])data(4,'sigma',n+' t 检验',e+' t-test','t = Δ / SE',X+' '+(id?Y:'mu:5'),(x,y)=>{if(id==1)x=zip(x,y,(a,b)=>a-b);let n=x.length,m=y.length,d=n-1,t=(avg(x)-(id?0:y))*Math.sqrt(n)/sd(x);if(id>1){let a=sq(sd(x))/n,b=sq(sd(y))/m;d=id==2?sq(a+b)/(a*a/(n-1)+b*b/(m-1)):n+m-2;t=(avg(x)-avg(y))/Math.sqrt(id==2?a+b:((n-1)*n*a+(m-1)*m*b)/d*(1/n+1/m))}return {t,df:d,'p (双侧 / two-sided)':tail(t,d)}})
data(4,'sigma','单因素方差分析','One-way ANOVA','F = MSB / MSW',X+' '+Y+' Z:2,3,5,6',(...g)=>{let f=jStat.anovafscore(...g);return {F:f,p:1-jStat.centralF.cdf(f,2,g.flat().length-3)}})
data(4,'sigma','卡方拟合优度','Chi-square test','χ² = Σ (O−E)² / E','O:18,22,20 E:20,20,20',(x,y)=>{fmtCheck(Math.abs(sum(x)-sum(y))<1e-7&&y.every(a=>a>0));let v=sum(zip(x,y,(a,b)=>sq(a-b)/b));return {'χ²':v,df:x.length-1,p:1-jStat.chisquare.cdf(v,x.length-1)}})
data(4,'scatter-chart','相关系数','Correlation','r = cov(X,Y) / (sₓsᵧ)',X+' '+Y,(x,y)=>{zip(x,y,()=>0);return {Pearson:jStat.corrcoeff(x,y),Spearman:jStat.spearmancoeff(x,y),Covariance:jStat.covariance(x,y)}})
data(4,'sigma','加权平均数','Weighted mean','Σwx / Σw',X+' W:1,2,1,2,1,2',(x,w)=>({Mean:sum(zip(x,w,(a,b)=>a*b))/sum(w)}))
data(4,'sigma','多重检验校正','Benjamini–Hochberg FDR','qᵢ = minⱼ≥ᵢ (npⱼ/j, 1)','P:0.001,0.04,0.02,0.6',x=>{let a=x.map((p,i)=>[p,i]).sort((a,b)=>a[0]-b[0]),v=1,r=[];for(let j=x.length;j>0;j--)r[a[j-1][1]]=v=Math.min(v,a[j-1][0]*x.length/j);return {q:r}})
for(let [key,n,e,args] of [['normal','正态','Normal','mu:0 sd:1'],['studentt','学生 t','Student t','df:8'],['chisquare','卡方','Chi-square','df:5'],['centralF','F','F','df1:3 df2:8'],['gamma','伽马','Gamma','shape:2 scale:1'],['beta','贝塔','Beta','alpha:2 beta:3'],['weibull','威布尔','Weibull','scale:2 shape:1'],['lognormal','对数正态','Lognormal','mu:0 sigma:1'],['uniform','连续均匀','Uniform','low:0 high:2'],['cauchy','柯西','Cauchy','location:0 scale:1'],['exponential','指数','Exponential','rate:1'],['pareto','帕累托','Pareto','scale:0.2 shape:3']])data(4,'chart-area',n+'分布',e+' distribution','F(x) = P(X ≤ x)','x:0.5 p:0.95 '+args,(x,p,...a)=>{fmtCheck(p>0&&p<1);let d=jStat[key];return {PDF:d.pdf(x,...a),CDF:d.cdf(x,...a),'Quantile (p)':d.inv(p,...a)}})
data(5,'grid-2x2','混淆矩阵','Confusion Matrix','F₁ = 2TP / (2TP + FP + FN)','TP:80 TN:95 FP:5 FN:20',(a,b,c,d)=>({Accuracy:(a+b)/(a+b+c+d),Precision:a/(a+c),Recall:a/(a+d),Specificity:b/(b+c),F1:2*a/(2*a+c+d),FPR:c/(b+c),FNR:d/(a+d),NPV:b/(b+d),Balanced:(a/(a+d)+b/(b+c))/2,MCC:(a*b-c*d)/Math.sqrt((a+c)*(a+d)*(b+c)*(b+d))}))
data(5,'chart-line','回归模型评价','Regression Metrics','RMSE = √mean((y − ŷ)²)',X+' '+Y,(x,y)=>{let r=zip(x,y,(a,b)=>a-b);return {MAE:avg(r.map(Math.abs)),MSE:avg(r.map(sq)),RMSE:Math.sqrt(avg(r.map(sq))),MAPE:100*avg(r.map((v,i)=>Math.abs(v/x[i]))),'R²':1-sum(r.map(sq))/sum(x.map(a=>sq(a-avg(x))))}},'X 实际值，Y 预测值。/X observed, Y predicted.')
data(5,'ruler','距离与相似度','Vector Similarities','cos θ = X·Y / (‖X‖ ‖Y‖)',X+' '+Y,(x,y)=>{let d=zip(x,y,(a,b)=>Math.abs(a-b));return {Euclidean:Math.sqrt(sum(d.map(sq))),Manhattan:sum(d),Chebyshev:Math.max(...d),Cosine:sum(zip(x,y,(a,b)=>a*b))/Math.sqrt(sum(x.map(sq))*sum(y.map(sq))),Hamming:d.filter(Boolean).length,Canberra:sum(zip(x,y,(a,b)=>Math.abs(a-b)/(Math.abs(a)+Math.abs(b))||0)),BrayCurtis:sum(d)/sum(x.concat(y))}})
data(5,'sliders-horizontal','数据标准化','Feature scaling','z = (x − μ) / σ',X,x=>{let v=x.map(a=>Math.exp(a-Math.max(...x)));return {Z:x.map(a=>(a-avg(x))/jStat.stdev(x)),'Min-Max':x.map(a=>(a-Math.min(...x))/jStat.range(x)),Softmax:v.map(a=>a/sum(v)),Robust:x.map(a=>(a-median(x))/(q(x,.75)-q(x,.25))),L2:x.map(a=>a/Math.sqrt(sum(x.map(sq))))}})
data(2,'leaf','微生物多样性','Alpha Diversity','H = −Σ pᵢ ln pᵢ',X,x=>{fmtCheck(x.every(v=>v>=0)&&sum(x)>0);let p=x.filter(Boolean).map(a=>a/sum(x)),d=sum(p.map(sq)),h=-sum(p.map(v=>v*Math.log(v)));return {Richness:p.length,Shannon:h,'Simpson (1-D)':1-d,'Inverse Simpson':1/d,Evenness:h/Math.log(p.length),'Entropy (bits)':h/Math.LN2}})
data(2,'leaf','群落差异','Beta diversity','J = |A ∩ B| / |A ∪ B|',X+' '+Y,(x,y)=>({Jaccard:sum(zip(x,y,(a,b)=>+(a>0&&b>0)))/sum(zip(x,y,(a,b)=>+(a+b>0))),BrayCurtis:sum(zip(x,y,(a,b)=>Math.abs(a-b)))/sum(x.concat(y))}))
data(6,'dna','序列组成','DNA Composition','GC% = (G + C) / N × 100','DNA:AGCTCGGATC:text',s=>{s=s.toUpperCase().replace(/\s/g,'');fmtCheck(/^[ACTG]+$/.test(s));let [A,C,G,T]=[...'ACGT'].map(b=>s.split(b).length-1);return {Length:s.length,A,C,G,T,'GC %':100*(C+G)/s.length,'AT %':100*(A+T)/s.length,'H bonds (dsDNA)':2*(A+T)+3*(G+C)}})
data(6,'list-ordered','组装连续性','Assembly N50 / L50','Σ length ≥ 0.5 × total',X,x=>{let a=x.slice().sort((a,b)=>b-a),s=0,i=a.findIndex(v=>(s+=v)>=sum(x)/2);return {N50:a[i],L50:i+1,Total:sum(x)}})
data(7,'chart-area','曲线下面积','Trapezoidal AUC','Σ Δx · (yᵢ + yᵢ₊₁) / 2',X+' '+Y,(x,y)=>({AUC:sum(zip(x,y,(a,b,i)=>i?(a-x[i-1])*(b+y[i-1])/2:0))}))
data(7,'grid-3x3','矩阵运算','Matrix Algebra','det · A⁻¹ · Aᵀ · eigenvalues','A:[[1,2],[3,4]]:text',v=>{let a=JSON.parse(v);return {Det:math.det(a),Transpose:math.transpose(a),Inverse:math.det(a)?math.inv(a):'—',Eigenvalues:math.eigs(a).values.map(String)}})
data(7,'calculator','科学计算器','Scientific Calculator','sin · log · √ · π · ^','expression:sqrt(16)+sin(pi/2):text',s=>({Result:safeMath(s,{})}))
data(7,'replace','单位换算','Unit Converter','mg ↔ g · mL ↔ L · μM ↔ mM','value:250 from:mL:text to:L:text',(x,a,b)=>({[b]:math.unit(x,a.replace(/μ|µ/g,'u')).toNumber(b.replace(/μ|µ/g,'u'))}))
data(7,'function-square','函数求导','Differentiation','dy / dx','expression:x^3+2*x:text x:2',(s,x)=>{safeMath(s,{x});let d=math.derivative(s,'x');return {Derivative:d.toString(),Value:d.evaluate({x})}})
function safeMath(s,scope){fmtCheck(s.length<250);let n=math.parse(s);n.traverse(t=>fmtCheck(t.isConstantNode||t.isParenthesisNode||t.isOperatorNode&&['+','-','*','/','^','%'].includes(t.op)||t.isSymbolNode&&/^(x|pi|e|sqrt|abs|sin|cos|tan|asin|acos|atan|log|log2|log10|exp|round|floor|ceil|min|max)$/.test(t.name)||t.isFunctionNode&&t.fn.isSymbolNode));let v=n.evaluate(scope);fmtCheck(Number.isFinite(v));return v}
group(1,'flask-conical',`储备液称量|Stock solution mass|C*V*M|C:0.5:M V:0.2:L M:58.44:g/mol|g
连续稀释倍数|Serial dilution factor|factor^steps|factor:10 steps:3|×
溶剂补加体积|Diluent volume|V*(1-C2/C1)|V:100:mL C1:10:M C2:2:M|mL
物质的量比|Stoichiometric conversion|n*b/a|n:3:mol a:2 b:1|mol
限制试剂|Limiting reagent|min(A/a,B/b)|A:3:mol a:2 B:5:mol b:1|mol|aA + bB → P
解离百分比|Percent ionization|100*ion/total|ion:0.01:M total:0.1:M|%
缓冲容量|Buffer capacity|abs(dn/(V*dpH))|dn:0.001:mol V:0.5:L dpH:0.2
溶度积|Solubility product|A^a*B^b|A:0.01 B:0.02 a:1 b:2
分配系数|Partition coefficient|organic/water|organic:3:M water:0.5:M
结合自由能|Binding free energy|0.008314462618*T*log(Kd)|T:298:K Kd:1e-6:M|kJ/mol|标准浓度 1 M。/Standard concentration 1 M.
内能变化|Internal energy|q+w|q:120:J w:-40:J|J
平均反应速率|Average rate|(C2-C1)/(t2-t1)|C2:2:M C1:1:M t2:20:s t1:5:s|M/s
非竞争性抑制|Noncompetitive inhibition|Vmax*S/((Km+S)*(1+I/Ki))|Vmax:100 S:2 Km:1 I:4 Ki:2
反竞争性抑制|Uncompetitive inhibition|Vmax*S/(Km+S*(1+I/Ki))|Vmax:100 S:2 Km:1 I:4 Ki:2
混合抑制|Mixed inhibition|Vmax*S/(Km*(1+I/Ki)+S*(1+I/Kii))|Vmax:100 S:2 Km:1 I:4 Ki:2 Kii:5
色谱理论塔板|Theoretical plates|16*(t/w)^2|t:10:min w:1:min
塔板高度|Plate height|L/N|L:25:cm N:1600|cm
容量因子|Capacity factor|(t-t0)/t0|t:6:min t0:1:min
流速|Flow rate|V/t|V:5:mL t:10:min|mL/min
荧光共振能量转移|FRET efficiency|1/(1+(r/R0)^6)|r:4:nm R0:5:nm
化学位移|NMR chemical shift|delta/freq|delta:500:Hz freq:400:MHz|ppm
蛋白上样体积|Protein loading|m/C|m:20:μg C:2:μg/μL|μL
条带归一化|Western blot normalization|target/reference|target:230 reference:400
渗透浓度|Osmolarity|C*i|C:0.15:M i:2|Osm/L
不饱和度|Degree of unsaturation|(2*C+2+N-H-X)/2|C:6 N:0 H:6 X:0
糖苷键数量|Glycosidic bonds|n-1|n:15||单链无环。/One acyclic chain.`)
group(4,'sigma',`伯努利期望|Bernoulli expectation|p|p:0.3
几何分布|Geometric probability|(1-p)^(k-1)*p|p:0.4 k:3
负二项分布|Negative binomial PMF|combinations(k+r-1,k)*p^r*(1-p)^k|k:3 r:4 p:0.5||k 次失败后累计达到 r 次成功。/k failures before the rth success.
超几何分布|Hypergeometric PMF|combinations(K,k)*combinations(N-K,n-k)/combinations(N,n)|N:50 K:10 n:5 k:2
全概率公式|Total probability|p*a+(1-p)*b|p:0.3 a:0.2 b:0.5
有限总体修正|Finite population correction|sqrt((N-n)/(N-1))|N:1000 n:100
贝叶斯因子|Bayes factor|L1/L0|L1:0.3 L0:0.05
贝塔后验均值|Beta-binomial posterior|(alpha+k)/(alpha+beta+n)|alpha:1 beta:1 k:7 n:10
检验自由度|Contingency degrees of freedom|(rows-1)*(cols-1)|rows:3 cols:4
偏 η 平方|Partial eta squared|effect/(effect+error)|effect:20 error:80
组内相关系数|Intraclass correlation ICC(1,1)|(MSB-MSW)/(MSB+(k-1)*MSW)|MSB:8 MSW:2 k:3
设计效应|Design effect|1+(m-1)*ICC|m:20 ICC:0.05
线性预测|Linear prediction|a+b*x|a:1 b:2 x:4
逻辑回归预测|Logistic regression|1/(1+exp(-(a+b*x)))|a:-1 b:0.5 x:4
指数平滑|Exponential smoothing|alpha*x+(1-alpha)*prev|alpha:0.2 x:10 prev:8`)
group(5,'binary',`卷积层参数量|CNN parameters|(k^2*Cin+1)*Cout|k:3 Cin:3 Cout:64
注意力缩放|Scaled dot product|dot/sqrt(d)|dot:10 d:64
显存估算|Parameter memory|params*bytes/2^30|params:1e8 bytes:4|GiB
数据压缩比|Compression ratio|before/after|before:100 after:25
转化率|Conversion rate|100*converted/visits|converted:20 visits:500|%
留存率|Retention rate|100*retained/cohort|retained:80 cohort:120|%
关联规则提升度|Lift|AB/(A*B)|AB:0.2 A:0.4 B:0.3
关联规则置信度|Confidence|AB/A|AB:0.2 A:0.4
Fβ 分数|F-beta score|(1+beta^2)*P*R/(beta^2*P+R)|beta:2 P:0.8 R:0.7
轮廓系数|Silhouette coefficient|(b-a)/max(a,b)|a:2 b:5
神经元加权和|Weighted sum|w1*x1+w2*x2+b|w1:2 x1:0.4 w2:1 x2:0.3 b:0.5
动量更新|Momentum|mu*prev+grad|mu:0.9 prev:0.2 grad:0.4
网络度中心性|Degree centrality|degree/(n-1)|degree:5 n:20`)
group(8,'heart-pulse',`绝对风险降低|Absolute risk reduction|control-treatment|control:0.2 treatment:0.15
相对风险降低|Relative risk reduction|1-treatment/control|control:0.2 treatment:0.15
诊断优势比|Diagnostic odds ratio|sens*spec/((1-sens)*(1-spec))|sens:0.9 spec:0.85
标准化死亡比|Standardized mortality ratio|observed/expected|observed:60 expected:50
Cohen 一致性|Cohen kappa|(Po-Pe)/(1-Pe)|Po:0.8 Pe:0.4
风险比|Hazard ratio|exp(beta)|beta:0.2
逆方差权重|Inverse variance weighting|1/SE^2|SE:0.15
双重差分|Difference-in-differences|(a1-a0)-(b1-b0)|a1:15 a0:10 b1:12 b0:10`)
data(4,'sigma','单样本 Z 检验','Z-test','Z = (x̄ − μ) √n / σ',X+' mu:5 sigma:2',(x,m,s)=>{let z=(avg(x)-m)*Math.sqrt(x.length)/s;return {z,p:2*jStat.normal.cdf(-Math.abs(z),0,1)}})
data(4,'chart-line','时间序列分析','Moving average · ACF','rₖ = Σ (xₜ − μ)(xₜ₋ₖ − μ) / Σ (xₜ − μ)²',X+' k:2',(x,k)=>{fmtCheck(k>0&&Number.isInteger(k)&&k<x.length);let m=avg(x);return {Moving:x.slice(k-1).map((_,i)=>avg(x.slice(i,i+k))),Difference:x.slice(k).map((a,i)=>a-x[i]),ACF:sum(x.slice(k).map((a,i)=>(a-m)*(x[i]-m)))/sum(x.map(a=>sq(a-m)))}})
data(4,'chart-column','分位数与异常值','Quantiles and outliers','Q₁ − 1.5 IQR · Q₃ + 1.5 IQR',X+' p:0.9',(x,p)=>{fmtCheck(p>=0&&p<=1);let a=q(x,.25),b=q(x,.75),s=1.5*(b-a);return {Quantile:q(x,p),Lower:a-s,Upper:b+s,Outliers:x.filter(v=>v<a-s||v>b+s).join(', ')||'—'}})
data(8,'activity','生存函数','Kaplan–Meier','S(t) = ∏(1 − dᵢ / nᵢ)','N:20,15,10 D:2,3,1',(x,y)=>{let s=1,h=0;return {Survival:zip(x,y,(a,b)=>s*=1-b/a),NelsonAalen:zip(x,y,(a,b)=>h+=b/a)}},'按事件时间顺序输入在险人数和事件数。/Risk counts and event counts in time order.')
data(5,'chart-line','二分类评价','ROC-AUC · Brier score','AUC = P(score₊ > score₋) + ½ P(tie)','Y:1,0,1,0 Score:0.9,0.3,0.6,0.7',(x,y)=>{fmtCheck(x.every(a=>a==0||a==1)&&y.every(a=>a>=0&&a<=1));let p=y.filter((v,i)=>x[i]),n=y.filter((v,i)=>!x[i]);return {Brier:avg(zip(x,y,(a,b)=>sq(a-b))),AUC:avg(p.map(a=>avg(n.map(b=>a>b?1:a==b?.5:0))))}})
data(5,'chart-scatter','一维聚类','K-means (1D)','min Σ (xᵢ − μₖ)²',X+' k:2',(x,k)=>{fmtCheck(Number.isInteger(k)&&k>=1&&k<=new Set(x).size);let c=[...new Set(x)].slice(0,k),a;for(let i=0;i<100;i++){a=x.map(v=>{let d=c.map(w=>Math.abs(v-w));return d.indexOf(Math.min(...d))});let b=c.map((v,j)=>avg(x.filter((v,i)=>a[i]==j)));if(b.every((v,j)=>v==c[j]))break;c=b}return {Centers:c,Labels:a,Inertia:sum(x.map((v,i)=>sq(v-c[a[i]])))}})
data(5,'axis-3d','主成分分析','PCA','Σ = XᵀX / (n−1)','A:[[1,2],[2,4],[3,5],[4,8]]:text',s=>{let a=JSON.parse(s),m=math.mean(a,0),x=a.map(r=>math.subtract(r,m)),eig=math.eigs(math.divide(math.multiply(math.transpose(x),x),x.length-1)),v=eig.eigenvectors.reverse(),l=v.map(i=>i.value);return {Eigenvalues:l,Explained:l.map(a=>a/sum(l)),PC1:v[0].vector,Scores1:math.multiply(x,v[0].vector)}},'行是样本，列是变量，仅中心化。/Rows are samples. Centered without scaling.')
data(7,'function-square','数值积分','Simpson integration','∫ f(x) dx','expression:x^2:text a:0 b:3',(s,a,b)=>{safeMath(s,{x:a});let f=math.compile(s),h=(b-a)/1000,y=0;for(let i=0;i<=1000;i++)y+=f.evaluate({x:a+i*h})*(i==0||i==1000?1:i%2?4:2);return {Integral:y*h/3}})
data(7,'grid-3x3','线性方程组','Linear system','Ax = b','A:[[2,1],[3,4]]:text b:[5,10]:text',(a,b)=>({x:math.lusolve(JSON.parse(a),JSON.parse(b)).flat()}))
data(6,'waypoints','结构偏差','RMSD','√(Σ dᵢ² / n)',X,x=>({RMSD:Math.sqrt(avg(x.map(sq)))}),'输入已对齐坐标的成对距离。/Enter distances after alignment.')
data(5,'type','文本编辑距离','Levenshtein distance','insert · delete · replace','A:science:text B:sciences:text',(a,b)=>{fmtCheck(a.length*b.length<1e7);let v=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){let r=[i+1];for(let j=0;j<b.length;j++)r.push(Math.min(v[j]+(a[i]!=b[j]),r[j]+1,v[j+1]+1));v=r}return {Distance:v.at(-1)}})
function guide(c,n,e,f,code,hint){db.push({c,n,e,f,code,hint,ic:'book-open'})}
guide(4,'统计检验选择指南','Choosing a statistical test','数据类型 · 分组 · 配对 · 假设','连续变量 / Continuous outcomes\n• 单组对参考均值 → One-sample t-test\n• 同一对象前后测量 → Paired t-test\n• 两组独立样本 → Welch t-test\n• 三组或更多独立样本、等方差 → One-way ANOVA\n• 多次测量 → Repeated measures ANOVA or mixed model\n\n分类变量 / Categories\n• 拟合理论比例 → Chi-square goodness of fit\n• 独立列联表 → Chi-square or Fisher exact\n• 配对二元资料 → McNemar\n\n关联 / Association\n• 线性关系 → Pearson\n• 单调关系 → Spearman\n• 连续结果 → Linear regression\n• 二元结果 → Logistic regression','先确认独立性、抽样方式、异常值和分布假设。/Check sampling, independence, outliers and distributional assumptions.')
for(let row of `曼–惠特尼检验|Mann–Whitney U|mannwhitneyu(x,y)|独立两组，秩比较
符号秩检验|Wilcoxon signed rank|wilcoxon(x,y)|差值近似对称的配对数据
多组秩检验|Kruskal–Wallis|kruskal(x,y,z)|三组独立观测
重复测量秩检验|Friedman|friedmanchisquare(x,y,z)|三组配对观测
正态性检验|Shapiro–Wilk|shapiro(x)|单列连续样本
分布检验|Kolmogorov–Smirnov|ks_2samp(x,y)|比较两个独立样本分布
安德森检验|Anderson–Darling|anderson(x)|正态分布拟合
方差齐性|Levene|levene(x,y,z)|检验多组方差
肯德尔相关|Kendall tau|kendalltau(x,y)|等长配对观测
列联表检验|Chi-square independence|chi2_contingency([[12,8],[4,16]])|行列为不同分类
精确检验|Fisher exact|fisher_exact([[2,8],[9,1]])|输入频数
事后多重比较|Tukey HSD|tukey_hsd(x,y,z)|独立等方差组
均值自助法|Bootstrap CI|bootstrap((x,),np.mean,rng=42)|有放回重抽样
几何平均数|Geometric mean|gmean(x)|正数序列
调和平均数|Harmonic mean|hmean(x)|正数序列
截尾平均数|Trimmed mean|trim_mean(x,0.1)|两侧分别去除 10%
中位数检验|Mood median test|median_test(x,y,z)|比较各组中位数
点二列相关|Point biserial|pointbiserialr([0,0,0,1,1,1],y)|二元与连续变量
正态分布拟合|Maximum likelihood|norm.fit(x)|正态总体的均值和标准差`.split('\n')){let [n,e,call,h]=row.split('|');guide(4,n,e,'SciPy · '+h,'import numpy as np\nfrom scipy import stats\nx = np.array([2,4,5,7,8,10])\ny = np.array([4,7,9,11,12,16])\nz = np.array([1,3,6,9,10,14])\nprint(stats.'+call+')',h+'/Replace example arrays with your own observations.')}
for(let line of `linear_model|LinearRegression Ridge Lasso ElasticNet BayesianRidge HuberRegressor PoissonRegressor QuantileRegressor|多元线性回归 岭回归 套索回归 弹性网 贝叶斯岭回归 稳健回归 泊松回归 分位数回归|r
linear_model|LogisticRegression SGDClassifier|逻辑分类 随机梯度分类|c
neighbors|KNeighborsClassifier|近邻分类|c
naive_bayes|GaussianNB|高斯朴素贝叶斯|c
tree|DecisionTreeClassifier|决策树|c
ensemble|RandomForestClassifier GradientBoostingClassifier AdaBoostClassifier BaggingClassifier ExtraTreesClassifier|随机森林 梯度提升 自适应提升 装袋分类 极端随机树|c
svm|SVC SVR|支持向量分类 支持向量回归|c
neural_network|MLPClassifier|多层感知器|c
discriminant_analysis|LinearDiscriminantAnalysis QuadraticDiscriminantAnalysis|线性判别 二次判别|c
cluster|KMeans DBSCAN AgglomerativeClustering MeanShift SpectralClustering|多维聚类 密度聚类 层次聚类 均值漂移 谱聚类|u
mixture|GaussianMixture|高斯混合|u
ensemble|IsolationForest|孤立森林|u
neighbors|LocalOutlierFactor|局部离群因子|u
decomposition|PCA FactorAnalysis FastICA NMF TruncatedSVD|主成分分析建模 因子分析 独立成分分析 非负矩阵分解 截断奇异值分解|t
manifold|TSNE MDS|流形嵌入 多维尺度分析|t
preprocessing|StandardScaler MinMaxScaler RobustScaler Normalizer PolynomialFeatures PowerTransformer OneHotEncoder|标准化 极差缩放 稳健缩放 行归一化 多项式特征 幂变换 独热编码|t
impute|SimpleImputer KNNImputer|均值填补 近邻填补|t`.split('\n')){let [m,names,ns,mode]=line.split('|');names.split(' ').forEach((name,i)=>{let sup='rc'.includes(mode);guide(5,ns.split(' ')[i],name,'Python · sklearn.'+m,'from sklearn.'+m+' import '+name+'\n'+(sup?'from sklearn.model_selection import train_test_split\nfrom sklearn.datasets import load_iris\nX, y = load_iris(return_X_y=True)\n'+(mode=='r'||name=='SVR'?'y, X = X[:,0], X[:,1:]\n':'')+'Xtr, Xte, ytr, yte = train_test_split(X, y, random_state=42)\nmodel = '+name+'().fit(Xtr, ytr)\nprint(model.score(Xte, yte))':'from sklearn.datasets import load_iris\nX = load_iris().data\nmodel = '+name+'()\nprint(model.fit_'+(mode=='u'?'predict':'transform')+'(X))'),'示例使用鸢尾花数据集，需安装 scikit-learn。/Uses the iris dataset. Requires scikit-learn.')})}
for(let line of `4|时间序列预测|ARIMA|from statsmodels.tsa.arima.model import ARIMA; print(ARIMA(x,order=(1,0,0)).fit().forecast(3))
4|自相关函数|ACF and PACF|from statsmodels.tsa.stattools import acf, pacf; print(acf(x,nlags=2),pacf(x,nlags=2))
4|平稳性检验|Augmented Dickey Fuller|from statsmodels.tsa.stattools import adfuller; print(adfuller(x,maxlag=1))
4|傅里叶变换|Fourier transform|print(np.fft.rfft(x))
4|最小二乘法|OLS|import statsmodels.api as sm; print(sm.OLS(x,sm.add_constant(np.arange(len(x)))).fit().summary())
7|奇异值分解|SVD|print(np.linalg.svd(A))
7|正交分解|QR decomposition|print(np.linalg.qr(A))
7|矩阵秩|Matrix rank|print(np.linalg.matrix_rank(A))
7|伪逆|Pseudoinverse|print(np.linalg.pinv(A))
7|条件数|Condition number|print(np.linalg.cond(A))
7|乔列斯基分解|Cholesky|print(np.linalg.cholesky(A))
7|LU 分解|LU factorization|from scipy.linalg import lu; print(lu(A))
7|二分法|Bisection|from scipy.optimize import bisect; print(bisect(lambda v:v**2-2,0,2))
7|牛顿法|Newton–Raphson|from scipy.optimize import newton; print(newton(lambda v:v**2-2,1))
7|常微分方程|Runge–Kutta ODE|from scipy.integrate import solve_ivp; print(solve_ivp(lambda t,y:-y,[0,2],[1]).y)
7|蒙特卡洛模拟|Monte Carlo|rng=np.random.default_rng(42); print(4*np.mean(np.sum(rng.random((10000,2))**2,axis=1)<1))
5|交叉验证|Cross validation|from sklearn.model_selection import KFold; print(list(KFold(3).split(x)))
5|滚动均值|Rolling mean|import pandas as pd; print(pd.Series(x).rolling(3).mean())
5|词频矩阵|Bag of words|from sklearn.feature_extraction.text import CountVectorizer; print(CountVectorizer().fit_transform(['cell data','data science']).toarray())
5|图网络分析|Network centrality|import networkx as nx; G=nx.path_graph(5); print(nx.pagerank(G),nx.betweenness_centrality(G))
5|深度学习反向传播|Backpropagation|import torch; w=torch.tensor(2.,requires_grad=True); loss=(3*w-5)**2; loss.backward(); print(w.grad)
5|卷积与池化|CNN pooling|import torch; print(torch.nn.MaxPool2d(2)(torch.nn.Conv2d(1,8,3)(torch.ones(1,1,28,28))).shape)
5|多头注意力|Multi-head attention|import torch; v=torch.rand(2,5,16); print(torch.nn.MultiheadAttention(16,4,batch_first=True)(v,v,v)[0].shape)
5|数据库聚合|SQL group by|import sqlite3; db=sqlite3.connect(':memory:'); print(db.execute('SELECT column1, AVG(column2) FROM (VALUES (1,2),(1,4),(2,6)) GROUP BY column1').fetchall())
6|表达谱热图|Expression heatmap|import seaborn as sns; import matplotlib.pyplot as plt; sns.heatmap(A,annot=True); plt.show()
6|蛋白质组归一化|Proteomics normalization|print(np.log2(A/np.median(A,axis=0)))
2|群落相异矩阵|Ecological distance matrix|from scipy.spatial.distance import pdist,squareform; print(squareform(pdist(A,'braycurtis')))
1|非线性酶动力学拟合|Nonlinear kinetics|from scipy.optimize import curve_fit; print(curve_fit(lambda s,v,k:v*s/(k+s),x,[2,4,5,6,7,8,9,10],bounds=(0,np.inf))[0])`.split('\n')){let [c,n,e,s]=line.split('|');guide(+c,n,e,'Python · '+e,'import numpy as np\nx = np.array([1,3,4,7,8,10,14,18])\nA = np.array([[4.,1.],[1.,3.]])\n'+s.replaceAll('; ','\n'),'使用示例数据，需安装所导入的软件包。/Example data. Install the imported packages first.')}
