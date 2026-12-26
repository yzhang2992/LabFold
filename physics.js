(()=>{
const tabs=['physics','biophysics','physchem'],names=['物理学|Physics','生物物理|Biophysics','物理生物化学|Physical biochemistry']
cats.push(...names)
for(const [title,map] of [
['速度|Speed',{'m/s':1,'km/h':1/3.6,'cm/s':.01,'mm/s':.001,'μm/s':1e-6,'nm/s':1e-9}],
['加速度|Acceleration',{'m/s²':1,'cm/s²':.01,'g₀':9.80665}],
['力|Force',{N:1,kN:1000,mN:.001,μN:1e-6,nN:1e-9,pN:1e-12}],
['力矩|Torque',{'N·m':1,'N·cm':.01,'pN·nm (τ)':1e-21}],
['动量|Momentum',{'kg·m/s':1,'g·m/s':.001,'N·s':1}],
['功率|Power',{W:1,kW:1000,mW:.001,μW:1e-6,nW:1e-9}],
['刚度与表面张力|Stiffness & surface tension',{'N/m':1,'mN/m':.001,'pN/nm':.001,'pN/μm':1e-6}],
['动力黏度|Dynamic viscosity',{'Pa·s':1,'mPa·s':.001,cP:.001,P:.1}],
['电流|Current',{A:1,mA:.001,μA:1e-6,nA:1e-9,pA:1e-12}],
['电荷|Charge',{C:1,mC:.001,μC:1e-6,nC:1e-9,pC:1e-12}],
['电阻|Resistance',{'Ω':1,'kΩ':1000,'MΩ':1e6,'GΩ':1e9}],
['电导|Conductance',{S:1,mS:.001,μS:1e-6,nS:1e-9,pS:1e-12}],
['电容|Capacitance',{F:1,mF:.001,μF:1e-6,nF:1e-9,pF:1e-12}],
['磁感应强度|Magnetic flux density',{T:1,mT:.001,μT:1e-6,G:1e-4}],
['电场|Electric field',{'V/m':1,'V/cm':100,'kV/m':1000,'mV/nm':1e6}],
['面电容|Specific capacitance',{'F/m²':1,'μF/cm²':.01}],
['熵与热容|Entropy & heat capacity',{'J/K':1,'kJ/K':1000,'cal/K':4.184}],
['波数|Wavenumber',{'cm⁻¹':1,'1/m':.01,'1/mm':10}],
['转动惯量|Moment of inertia',{'kg·m²':1,'g·cm²':1e-7}],
['角速度|Angular speed',{'rad/s':1,'°/s':Math.PI/180,'rev/min':Math.PI/30}],
['辐照度|Irradiance',{'W/m²':1,'mW/cm²':10,'W/cm²':1e4}],
['电感|Inductance',{H:1,mH:.001,μH:1e-6}],
['沉降系数|Sedimentation coefficient',{'s (sed)':1,Svedberg:1e-13}]
])units(title,map)
function extend(key,map){let g=unitIndex.get(key);Object.assign(g.factors,map);for(let k in map){g.keys.push(k);unitIndex.set(k,g)}}
extend('mL/min',{'m³/s':6e7,'L/s':60000});extend('J',{'pN·nm':1e-21,'aJ':1e-18,'μJ':1e-6,'nJ':1e-9,'Wh':3600,'kWh':3600000})
extend('Hz',{THz:1e12});extend('g/L',{'kg/m³':1});extend('Pa',{GPa:1e9});extend('s',{ps:1e-12,fs:1e-15})
const aperture=db.find(t=>t.e==='Numerical aperture')
aperture.valid=({n,theta})=>n>0&&theta>=0&&theta<=90
aperture.hint='theta 为收集光锥半角，0 至 90 度。/Collection half-angle from 0 to 90 degrees.'
db.find(t=>t.e==='Rayleigh resolution').valid=({wavelength,NA})=>wavelength>0&&NA>0
const blocks=[[],[],[]]
function block(i,name,icon,lines,links=[]){
 const items=[]
 for(let line of lines.trim().split('\n')){
 let [n,e,f,u,args,hint='']=line.split('|')
 let checks=[]
 let a=args.split(' ').map(s=>{let [k,v,b]=s.split(':');checks.push(k[0]);return [k.replace(/^[+~!]/,''),v,b]})
 items.push(db.length)
 db.push({c:i+9,n,e,f,a,u,base:u,hint,ic:icon,topic:name,valid:scope=>(e!=='Lifetime FRET efficiency'||scope.tauDA<=scope.tauD)&&a.every(([k],j)=>checks[j]==='+'?scope[k]>0:checks[j]==='~'?scope[k]>=0:checks[j]==='!'?scope[k]!==0:true)})
 }
 for(let title of links){let id=db.findIndex(v=>v.e===title);if(id>=0)items.push(id)}
 blocks[i].push({name,items,icon})
}
block(0,'力学与运动|Mechanics','move-right',`
匀加速末速度|Final velocity|v0+a*t|m/s|v0:2:m/s a:3:m/s² ~t:4:s
匀加速位移|Displacement|v0*t+a*t^2/2|m|v0:2:m/s a:3:m/s² ~t:4:s
平抛下落时间|Free fall time|sqrt(2*h/g)|s|~h:10:m +g:9.80665:m/s²|初始竖直速度为零，忽略空气阻力。/Zero initial vertical velocity, no drag.
抛射水平射程|Projectile range|v^2*sin(2*theta)/g|m|~v:20:m/s theta:0.7853981634:rad +g:9.80665:m/s²|起落等高，无阻力。/Level ground without drag.
牛顿第二定律|Newton’s second law|m*a|N|+m:2:kg a:3:m/s²
万有引力|Gravitational attraction|6.67430e-11*m1*m2/r^2|N|+m1:10:kg +m2:20:kg +r:2:m
向心力|Centripetal force|m*v^2/r|N|+m:2:kg v:4:m/s +r:2:m
动量|Linear momentum|m*v|kg·m/s|+m:2:kg v:4:m/s
冲量|Impulse|F*t|N·s|F:10:N ~t:0.2:s
恒力做功|Work by a constant force|F*d*cos(theta)|J|F:12:N ~d:4:m theta:0:rad
动能|Kinetic energy|m*v^2/2|J|+m:2:kg v:5:m/s
重力势能变化|Gravitational potential change|m*g*dh|J|+m:2:kg +g:9.80665:m/s² dh:3:m
平均功率|Average power|work/t|W|work:100:J +t:5:s
力矩|Torque|r*F*sin(theta)|N·m|~r:0.3:m F:5:N theta:1.57079632679:rad
转动动能|Rotational energy|I*omega^2/2|J|+I:2:kg·m² omega:3:rad/s
弹簧回复力|Hooke restoring force|-k*x|N|+k:50:N/m x:0.03:m
弹性势能|Spring energy|k*x^2/2|J|+k:50:N/m x:0.03:m
弹簧振子周期|Spring period|2*pi*sqrt(m/k)|s|+m:2:kg +k:50:N/m
单摆周期|Pendulum period|2*pi*sqrt(length/g)|s|+length:1:m +g:9.80665:m/s²|小角度近似。/Small oscillations.`)
block(0,'流体与热学|Fluids & heat','waves',`
压强|Pressure|F/area|Pa|F:10:N +area:0.05:m²
液柱压差|Hydrostatic pressure|rho*g*h|Pa|+rho:1000:kg/m³ +g:9.80665:m/s² h:2:m
浮力|Buoyancy|rho*g*V|N|+rho:1000:kg/m³ +g:9.80665:m/s² ~V:0.001:m³
动压|Dynamic pressure|rho*v^2/2|Pa|+rho:1000:kg/m³ v:2:m/s
雷诺数|Reynolds number|rho*v*length/eta||+rho:1000:kg/m³ ~v:0.01:m/s +length:0.002:m +eta:0.001:Pa·s
圆管层流|Hagen–Poiseuille flow|pi*r^4*dP/(8*eta*length)|m³/s|+r:0.0001:m dP:50:Pa +eta:0.001:Pa·s +length:0.1:m|牛顿流体，刚性圆管，充分发展层流。/Fully developed Newtonian flow in a rigid tube.
等温可逆膨胀功|Isothermal work by ideal gas|n*8.314462618*T*log(V2/V1)|J|+n:1:mol +T:298:K +V1:1:L +V2:2:L
可逆等温熵变|Isothermal entropy change|Qrev/T|J/K|Qrev:500:J +T:298:K
黑体辐射功率|Blackbody emission|5.670374419e-8*area*T^4|W|+area:1:m² +T:300:K`,['Density','Ideal gas law','Calorimetry','Internal energy'])
block(0,'电磁与电路|Electricity & magnetism','zap',`
欧姆定律|Ohm’s law|I*R|V|I:0.02:A +R:220:Ω
直流电功率|DC electric power|V*I|W|V:12:V I:0.5:A
库仑力|Coulomb force|8.9875517923e9*q1*q2/r^2|N|q1:1e-9:C q2:2e-9:C +r:0.05:m|真空中正值为排斥。/In vacuum, positive means repulsion.
均匀电场|Uniform electric field|V/d|V/m|V:5:V +d:0.01:m
电容电荷|Capacitor charge|cap*V|C|+cap:1e-6:F V:5:V
电容储能|Capacitor energy|cap*V^2/2|J|+cap:1e-6:F V:5:V
并联电阻|Two parallel resistors|R1*R2/(R1+R2)|Ω|+R1:100:Ω +R2:200:Ω
电阻电容时间常数|RC time constant|R*cap|s|+R:1000:Ω +cap:1e-6:F
电容放电|RC discharge|V0*exp(-t/(R*cap))|V|V0:5:V ~t:0.001:s +R:1000:Ω +cap:1e-6:F
磁场力大小|Magnetic force magnitude|abs(q*v*B*sin(theta))|N|q:1.602176634e-19:C v:1000:m/s B:0.5:T theta:1.57079632679:rad
谐振频率|LC resonance|1/(2*pi*sqrt(ind*cap))|Hz|+ind:0.001:H +cap:1e-6:F`)
block(0,'波动、光学与近代物理|Waves, optics & modern physics','sun',`
波速|Wave speed|freq*lambda|m/s|+freq:440:Hz +lambda:0.78:m
频率与周期|Frequency from period|1/period|Hz|+period:0.002:s
折射角|Snell refraction angle|asin(n1*sin(theta)/n2)|rad|+n1:1 +n2:1.5 theta:0.5:rad
薄透镜像距|Thin lens image distance|f*d/(d-f)|m|!f:0.1:m !d:0.3:m|实物和实像取正，发散透镜焦距为负。/Real objects and images positive. Diverging lenses have negative focal length.
双缝条纹间距|Double-slit spacing|lambda*distance/d|m|+lambda:5.5e-7:m +distance:1:m +d:0.0002:m
声强级|Sound intensity level|10*log10(I/Iref)|dB|+I:0.0001:W/m² +Iref:1e-12:W/m²
德布罗意波长|de Broglie wavelength|6.62607015e-34/p|m|+p:1e-24:kg·m/s
质能关系|Rest energy|m*299792458^2|J|~m:1e-6:kg
放射性衰变|Radioactive decay|N0*2^(-t/half)||~N0:1000 ~t:20:s +half:10:s`,['Photon energy'])
block(1,'扩散与分子运动|Diffusion & molecular motion','waypoints',`
斯托克斯–爱因斯坦扩散|Stokes–Einstein diffusion|1.380649e-23*T/(6*pi*eta*r)|m²/s|+T:298.15:K +eta:0.001:Pa·s +r:3e-9:m|稀溶液，无滑移球体。r 为水动力半径。/Dilute solution, no-slip sphere of hydrodynamic radius r.
斯托克斯阻力|Stokes drag|6*pi*eta*r*v|N|+eta:0.001:Pa·s +r:1e-6:m ~v:1e-5:m/s|低雷诺数下的球体。/Sphere at low Reynolds number.
一维扩散位移|1D RMS displacement|sqrt(2*D*t)|m|~D:1e-10:m²/s ~t:1:s
二维扩散位移|2D RMS displacement|sqrt(4*D*t)|m|~D:1e-10:m²/s ~t:1:s
三维扩散位移|3D RMS displacement|sqrt(6*D*t)|m|~D:1e-10:m²/s ~t:1:s
球体旋转相关时间|Rotational correlation time|4*pi*eta*r^3/(3*1.380649e-23*T)|s|+eta:0.001:Pa·s +r:3e-9:m +T:298:K|球形粒子的二阶取向相关时间。/Second-rank orientational correlation for a sphere.
热能尺度|Thermal energy kBT|1.380649e-23*T|J|+T:298.15:K
玻尔兹曼布居比|Boltzmann population ratio|exp(-dE/(1.380649e-23*T))||dE:4.1e-21:J +T:298:K|两态简并度相同，dE = E₂ − E₁。/Equal degeneracies, ΔE = E₂ − E₁.
佩克莱数|Péclet number|v*length/D||~v:1e-5:m/s +length:1e-5:m +D:1e-10:m²/s`,['Fick diffusion','Relative centrifugal force'])
block(1,'膜与生物力学|Membranes & biomechanics','activity',`
离子平衡电位|Ion Nernst potential|8.314462618*T*log(Cout/Cin)/(z*96485.33212)|V|+T:310.15:K !z:1 +Cout:5:mM +Cin:140:mM|内相对外。z 带符号，以浓度近似活度。/Inside relative to outside. Use signed valence and ideal activities.
离子电化学势差|Electrochemical potential change|8.314462618*T*log(Cin/Cout)+z*96485.33212*Vm|J/mol|+T:310:K +Cin:140:mM +Cout:5:mM !z:1 Vm:-0.07:V|从外到内，Vm 为内减外。/Outside to inside, Vm = inside minus outside.
膜电流|Ionic current|conductance*(Vm-Eion)|A|~conductance:1e-9:S Vm:-0.06:V Eion:-0.09:V|向外电流为正。/Outward current is positive.
膜电容|Membrane capacitance|specific*area|F|+specific:0.01:F/m² +area:1e-9:m²
被动跨膜通量|Passive permeability flux|P*(Cout-Cin)|mol/(m²·s)|~P:1e-6:m/s ~Cout:10:mol/m³ ~Cin:2:mol/m³|中性溶质，向内为正。/Neutral solute, inward flux positive.
球形膜压差|Laplace pressure|2*tension/r|Pa|~tension:0.001:N/m +r:5e-6:m|单个球形界面。/Single spherical interface.
杨氏模量|Young’s modulus|F*length/(area*extension)|Pa|+F:1e-9:N +length:1e-5:m +area:1e-12:m² +extension:1e-7:m|线性弹性，单轴拉伸。/Linear elastic uniaxial tension.
光镊热涨落标定|Optical trap stiffness|1.380649e-23*T/rms^2|N/m|+T:298:K +rms:1e-8:m|单轴平衡涨落的均方根位移。/Equilibrium RMS displacement about the mean on one axis.`,['Osmotic pressure','RC time constant'])
block(1,'显微与荧光|Microscopy & fluorescence','microscope',`
样品面像素尺寸|Sample pixel size|pitch/mag|μm|+pitch:6.5:μm +mag:60
荧光寿命|Fluorescence lifetime|1/(kr+knr)|s|~kr:1e8:1/s ~knr:2e8:1/s
荧光量子产率|Fluorescence quantum yield|kr/(kr+knr)|1|~kr:1e8:1/s ~knr:2e8:1/s
荧光各向异性|Fluorescence anisotropy|(parallel-G*perp)/(parallel+2*G*perp)||~parallel:120 ~perp:80 +G:1
寿命法能量转移|Lifetime FRET efficiency|1-tauDA/tauD|1|~tauDA:2:ns +tauD:4:ns|假设寿命缩短只来自能量转移。/Assumes lifetime shortening is due to energy transfer alone.`,['Total magnification','Numerical aperture','Rayleigh resolution','FRET efficiency','Signal-to-noise ratio'])
block(2,'热力学与平衡|Thermodynamics & equilibrium','thermometer',`
范特霍夫温度外推|van ’t Hoff equilibrium shift|K1*exp(-dH/8.314462618*(1/T2-1/T1))||+K1:2 dH:-20000:J/mol +T1:298:K +T2:310:K|假设温区内反应焓不变。/Assumes constant reaction enthalpy.
平衡常数反算|Equilibrium from standard free energy|exp(-dG/(8.314462618*T))||dG:-5000:J/mol +T:298:K|标准自由能，K 无量纲。/Standard free energy and dimensionless K.
基尔霍夫焓校正|Kirchhoff enthalpy correction|dH1+dCp*(T2-T1)|J/mol|dH1:20000:J/mol dCp:100:J/(mol·K) +T1:298:K +T2:310:K|假设热容差恒定。/Constant heat capacity difference.
两态解折叠自由能|Two-state unfolding free energy|dHm*(1-T/Tm)+dCp*(T-Tm-T*log(T/Tm))|J/mol|+dHm:200000:J/mol +T:298:K +Tm:330:K dCp:4000:J/(mol·K)|可逆两态模型，热容差恒定。/Reversible two-state model with constant ΔCp.
折叠态比例|Folded fraction|1/(1+exp(-dGu/(8.314462618*T)))|1|dGu:5000:J/mol +T:298:K|dGu 为展开态减折叠态。/ΔGu = G unfolded minus G folded.
离子强度屏蔽长度|Debye length in water|0.304/sqrt(I)|nm|+I:0.15:M|约 25°C 稀水溶液近似，I 为离子强度。/Dilute aqueous approximation at 25°C, I is ionic strength.`,['Gibbs free energy','Reaction free energy','Standard free energy','Equilibrium constant','Ionic strength','Nernst equation','Redox energy'])
block(2,'结合与反应动力学|Binding & kinetics','timer',`
结合解离常数|Kinetic dissociation constant|koff/kon|M|+koff:0.01:1/s +kon:1e6:1/(M·s)|一步可逆一比一结合。/One-step reversible 1:1 binding.
表观结合速率|Observed association rate|kon*ligand+koff|1/s|+kon:1e6:1/(M·s) ~ligand:1e-6:M ~koff:0.01:1/s|游离配体近似恒定。/Free ligand concentration effectively constant.
平均驻留时间|Mean residence time|1/koff|s|+koff:0.01:1/s
结合复合物浓度|Bound complex concentration|2*P*L/(P+L+Kd+sqrt((P-L)^2+2*Kd*(P+L)+Kd^2))|μM|~P:2:μM ~L:3:μM +Kd:0.5:μM|一比一结合，P、L 为总浓度。/1:1 binding with total concentrations P and L.
艾林速率常数|Eyring rate constant|1.380649e-23*T/6.62607015e-34*exp(-barrier/(8.314462618*T))|1/s|+T:298:K barrier:60000:J/mol|一级反应，传输系数取 1，输入活化自由能。/First order with transmission coefficient 1. Enter activation free energy.
双温法活化能|Two-temperature activation energy|8.314462618*log(k2/k1)/(1/T1-1/T2)|J/mol|+k1:0.1:1/s +k2:0.25:1/s +T1:298:K +T2:310:K|假设指前因子恒定。/Constant pre-exponential factor.`,['Binding free energy','Ligand occupancy','Hill equation','Arrhenius equation','First-order half-life','Michaelis–Menten','Catalytic efficiency'])
block(2,'光谱与分离|Spectroscopy & separation','scan-line',`
波长转波数|Wavelength to wavenumber|1/lambda|cm⁻¹|+lambda:0.00005:cm
摩尔光子能量|Molar photon energy|0.119626565638697/lambda|J/mol|+lambda:5e-7:m|真空波长。/Vacuum wavelength.
斯托克斯位移|Stokes shift|1/excitation-1/emission|cm⁻¹|+excitation:0.000048:cm +emission:0.000052:cm
沉降系数|Sedimentation coefficient|v/(omega^2*r)|s (sed)|v:1e-6:m/s +omega:5000:rad/s +r:0.1:m|v 是径向速度，1 Svedberg = 10⁻¹³ s。/Radial speed v. One Svedberg equals 10⁻¹³ s.`,['Beer–Lambert Law','Transmittance','NMR chemical shift','Chromatographic resolution','Theoretical plates'])
tabs.forEach((key,i)=>{Studio.handlers[key]=()=>{
 let filter=Studio.state[key+'Query']||''
 $('workspaceActions').innerHTML='<a class="btn" href="#tool-'+converterId+'">'+I('replace')+L('单位换算','Units')+'</a>'
 $('studioBody').innerHTML='<div class="panel">'+Studio.field('phySearch',filter,'search',L('搜索本学科公式','Search this subject'))+'<div id="phyList"></div></div>'
 function update(){
 let q=$('phySearch').value.toLowerCase().trim();Studio.state[key+'Query']=q
 $('phyList').innerHTML=blocks[i].map(({name,items,icon},j)=>{
 let ids=items.filter(k=>[db[k].e,db[k].n,name,db[k].f,db[k].u].join(' ').toLowerCase().includes(q))
 return !ids.length?'':'<details class="phy" '+(q||j===0?'open':'')+'><summary>'+I(icon)+tr(name)+' · '+ids.length+'</summary><div class="phyGrid">'+ids.map(k=>'<button onclick="openTool('+k+')"><span>'+esc(L(db[k].n,db[k].e))+'</span><small>'+esc(display(db[k]))+'</small></button>').join('')+'</div></details>'
 }).join('')||L('未找到匹配公式','No matching formula')
 draw()
 }
 $('phySearch').oninput=update;update()
}})
})()
