# LabFold · 科学计算工具箱 · Scientific Toolkit

[打开网站 · Open LabFold](https://yzhang2992.github.io/LabFold/) · [单位换算 · Unit converter](https://yzhang2992.github.io/LabFold/#tool-195) · [凝胶标注 · Gel annotation](https://yzhang2992.github.io/LabFold/#gel) · [中文](#中文) · [English](#english)

## 中文

[光谱识字](https://yzhang2992.github.io/LabFold/#spectra) 在本地读取线性刻度、单位和图中印刷峰值。刻度少、遮挡或小数点不清会产生误差，请对照原图检查。原图文字与曲线估算分别导出。[结构与命名](https://yzhang2992.github.io/LabFold/#molecule) 支持英文 IUPAC 名称、SMILES 和简单键线图描线。图像描线默认碳骨架，请修正原子、环与键级，不支持自动立体化学判定。仅点击联网按钮才会将名称或 SMILES 发往 PubChem。

[物理学](https://yzhang2992.github.io/LabFold/#physics)、[生物物理](https://yzhang2992.github.io/LabFold/#biophysics) 和 [物理生物化学](https://yzhang2992.github.io/LabFold/#physchem) 共用已有的单位换算、收藏和历史记录。选择输入单位后填写数值，计算器将其折算到公式单位。角度默认弧度。反求只尝试一个正根，注意检查模型假设。

[有机光谱](https://yzhang2992.github.io/LabFold/#spectra) 支持 IR、氢谱、碳谱、MS、UV–Vis、Raman。选择连续 XY、峰表或图片/PDF。HPLC 或 GC 请选择色谱图。多个绘图区可逐张选择。两端留空时仅按像素识峰，填写横轴线性刻度后重新识峰才能读取实际峰位，点击添加峰、拖动标签、点表格行编辑。连续谱使用局部突出度，积分可能重叠。切换谱种后可到候选物对照查看 18 种教学化合物的特征区间。仅供筛查，无法确认身份。当前光谱仅在页面内存中，刷新前请导出。

首页按八个分区组织，搜索可直达具体工具。数据与统计支持清洗、检验、建模和表格，一次导入即可切换到科研绘图。实验图像支持在原图标注、组图和按坐标轴取点。科学计算收纳学科计算器、化学与方程。写作与学习包含引用、报告、成绩和编程。我的空间集中管理项目、笔记、计时、收藏和历史。

[统计](https://yzhang2992.github.io/LabFold/#stats) · [绘图](https://yzhang2992.github.io/LabFold/#graph) · [图片排版](https://yzhang2992.github.io/LabFold/#panels) · [取点](https://yzhang2992.github.io/LabFold/#digitize)

数据表以首行为列名。合并时各表表头应相同。预览最多 500 行。显著性、拟合及特征排序需结合数据和模型假设核对。项目保存在当前浏览器，组图可导出含原图的 JSON 项目文件。倒计时需保持页面打开。主动查询 DOI 会将 DOI 发送给 Crossref。引用格式为草稿。Python 和 R 控制台需联网加载第三方运行环境，浏览器限制可能影响加载。请勿在其中输入敏感数据。

LabFold 是面向生命科学、统计学和数据科学课程的中英双语工具箱。你可以用中文或英文搜索公式，切换输入和输出单位，或将表格数据导入支持批量分析的工具。点击网站右上角的 **English** 即可切换到英文。

### 标准曲线与批量反算

[标准曲线](https://yzhang2992.github.io/LabFold/#curve)使用带截距的线性最小二乘法。标准点按浓度、读数两列输入，重复测量分行填写。样品区可以每行只填一个读数，或依次输入样品名、读数和稀释倍数。可直接从 Excel 复制，也可分别导入 CSV 或 Excel 首张表。请先统一浓度单位，单位栏只设置图表与结果的标签。

拟合 y = mx + b 后，稀释后浓度为 (y − b) / m，原样浓度再乘以稀释倍数。超出标准范围的结果会标为外推。检查数据是否适用线性模型，不能仅凭 R² 判断。可导出 2400 × 1600 PNG 及含原始数据、残差和计算结果的 Excel 文件。

### 凝胶图像标注

打开[凝胶标注](https://yzhang2992.github.io/LabFold/#gel)，按从左到右的顺序输入样品名和上样量，或从 Excel 粘贴两列。也可导入 CSV 或 Excel。空泳道请保留一行。选择未标注的 PNG、JPG 或 WebP 原图，页面会按泳道位置编号，并将每行数据对应到一个泳道。检测初稿未经真实凝胶数据集验证，请检查空道、弱带和相邻条带，手动修正错位。移动泳道后请再次核对样品顺序。

选中泳道或条带可修改标签和颜色。选中条带后，可把手填标签放在图的左侧或右侧。也可添加独立侧标，位置按距图顶的百分比填写。左右两侧的分子量及样品信息均由用户提供。图版布局为原图添加白色标签区，可调整名称角度并填写两行图注。原图布局不扩展画幅。刷新后图片和数据清除，请先导出 PNG。

### 试一试溶液稀释

打开[溶液稀释计算器](https://yzhang2992.github.io/LabFold/#tool-0)，输入下表中的数值并选择对应单位。

| 参数 | 数值 | 单位 |
| --- | ---: | --- |
| 原液浓度 C₁ | 1 | M |
| 原液体积 V₁ | 500 | μL |
| 目标浓度 C₂ | 100 | mM |

根据 **C₁V₁ = C₂V₂**，最终体积为 **5 mL**。把输出单位改成 μL，结果会显示 **5000 μL**。这里的 V₂ 是稀释后的总体积。

### 单位与求解

- **输入单位**改变数字的含义。把 1 M 切换成 mM，输入值会变成 1 mM。**输出单位**只改变同一结果的表示方式。
- **反求未知量**时，在「求解目标」中选择变量，在该变量旁指定答案单位，再为已知结果选择单位并输入数值。数值法只寻找一个正实根，请核对其物理意义。
- **独立换算器**支持质量、体积、浓度、能量等物理量。质量浓度与摩尔浓度互换需要溶质的摩尔质量。绝对温度和温差分别换算，例如 25 °C 对应 298.15 K，而升温 25 °C 对应升温 25 K。

### 数据分析与隐私

支持表格导入的工具会读取 CSV 或 Excel 第一张工作表的前几列，每列代表一组数据。结果可复制或导出为 CSV、Excel。标有「学习模板」的代码需要在相应的外部环境中运行。用于课程练习时，请核对单位、取值范围和统计假设。

计算和表格解析都在浏览器内完成。LabFold 没有账号系统、分析追踪或服务器端数据库。托管服务可能保留访问日志。收藏和最近 40 条历史记录保存在当前浏览器的 `localStorage` 中，可能包含输入数据。使用共用电脑后，请清空历史记录。分享工具链接不会附带输入数据。

### 本地运行与部署

1. 下载并解压源码，使用已启用 JavaScript 的浏览器打开 `index.html`。无需安装依赖或启动服务器。
2. 如需自行部署，将网站文件放在 GitHub 仓库的 `main` 分支根目录，确保 `index.html` 位于顶层。
3. 进入 **Settings → Pages**，选择 **Deploy from a branch**，设置 `main` 和 `/ (root)`，保存并等待发布完成。

## English

[Spectra](https://yzhang2992.github.io/LabFold/#spectra) reads linear axes, units and printed values locally. Check decimals and overlapping text against the image. OCR values and trace estimates have separate exports. [Structures and names](https://yzhang2992.github.io/LabFold/#molecule) accepts English names, SMILES and clean skeletal diagrams. Edit the draft carbon framework to verify atom types, rings and bond orders. No automatic stereochemistry. Online buttons send only the entered name or SMILES to [PubChem](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest).

[Physics](https://yzhang2992.github.io/LabFold/#physics), [Biophysics](https://yzhang2992.github.io/LabFold/#biophysics) and [Physical biochemistry](https://yzhang2992.github.io/LabFold/#physchem) share the unit converter, favorites and history. Set input units before entering values. Equations use radians. Inverse solving seeks one positive root. Check assumptions before interpreting results.

[Organic spectra](https://yzhang2992.github.io/LabFold/#spectra) covers IR, proton and carbon NMR, MS, UV–Vis and Raman. Choose an XY trace, peak list or image/PDF. Use Chromatogram for HPLC or GC. Select a single plot. Blank endpoints give pixel positions only. Enter linear X endpoints and rerun for calibrated values. Click to add peaks, drag labels and select table rows to edit. Peak picking uses local prominence. Areas can overlap. Switch modes to compare spectra against 18 illustrative compound profiles. These are teaching hypotheses only. Export before reloading the page.

Eight sections group related tools. Use search or open [Statistics](https://yzhang2992.github.io/LabFold/#stats), [Graph maker](https://yzhang2992.github.io/LabFold/#graph), [Figure panels](https://yzhang2992.github.io/LabFold/#panels) or [Digitizer](https://yzhang2992.github.io/LabFold/#digitize). Move a table between cleaning, statistics, modeling and plotting. Calculators, chemistry and equations share one section. Academic tools cover citations, reports, grades and code. Workspace groups projects, notes, timers, favorites and history.

Use column headers in row one. Stacked files must have matching headers. Previews show up to 500 rows. Check assumptions before interpreting tests, fitted curves or feature rankings. Projects stay in the current browser. Panel project JSON includes image data. Keep timers open. DOI lookup sends the requested DOI to Crossref. Check citation drafts manually. Optional online Python and R consoles load third-party runtimes and may be blocked by browser settings. Avoid entering sensitive data.

LabFold is a bilingual toolkit for life science, statistics, and data science courses. Search in English or Chinese, select input and output units, or import spreadsheet columns into tools that support batch analysis. Use the language button in the upper-right corner to switch languages.

### Standard curve and batch calculations

[Standard curve](https://yzhang2992.github.io/LabFold/#curve) fits a line with an intercept by ordinary least squares. Enter concentration and response in two columns, one row per observation. For unknowns, enter one response per row or a sample name, response and dilution factor. Paste from Excel or import the first worksheet or CSV separately for each section. Convert concentrations to a consistent unit first. The unit field only controls labels.

For y = mx + b, the diluted concentration is (y − b) / m. Multiply by the dilution factor for the original sample concentration. Predictions outside the standard range are flagged. Check linearity separately from R². Export a 2400 × 1600 PNG or an Excel workbook with the data, residuals and results.

### Gel image annotation

Open [Gel annotation](https://yzhang2992.github.io/LabFold/#gel) and enter sample names and loads from left to right. Paste two columns or import CSV or Excel. Keep a row for each empty lane. Open an unlabeled PNG, JPG or WebP image. Lane numbers follow horizontal position and sample rows stay in order. Review the draft for missing lanes, faint bands and incorrect assignments, especially after moving a lane. Detection has not been validated on a real gel dataset.

Select lanes and bands to edit labels or colors. A band label can sit alongside the band or in either margin. Add extra side labels by specifying a percentage from the top. Supply all molecular weights and sample identities yourself. Figure mode adds white space for angled names, loads, side labels and a two-line caption. Original frame mode keeps the source dimensions. Export a PNG before reloading, which clears the data and image.

### Try a dilution calculation

Open the [solution dilution calculator](https://yzhang2992.github.io/LabFold/#tool-0) and enter these values with their units.

| Parameter | Value | Unit |
| --- | ---: | --- |
| Stock concentration C₁ | 1 | M |
| Stock volume V₁ | 500 | μL |
| Target concentration C₂ | 100 | mM |

Using **C₁V₁ = C₂V₂**, the final volume is **5 mL**. Switch the output unit to μL to display **5000 μL**. V₂ represents the total volume after dilution.

### Units and solving for an unknown

- **Input units** change how the calculator interprets a number. Switching the input unit from M to mM leaves the number 1 in place, so the input becomes 1 mM. **Output units** change how the same result is displayed.
- **To solve for a variable**, choose it under **Solve for**. Select the answer unit beside that variable, then choose the known result’s unit and enter its value. The numerical solver looks for one positive real root. Check that it makes physical sense.
- **The standalone converter** covers mass, volume, concentration, energy, and other quantities. Converting between mass concentration and molarity requires the solute’s molar mass. Temperature and temperature differences have separate modes. For example, 25 °C equals 298.15 K, while a rise of 25 °C equals a rise of 25 K.

### Data analysis and privacy

Tools with file import read the first columns of a CSV file or the first Excel worksheet, using one column per series. Copy results or export them as CSV or Excel files. Code examples marked **Guide** require a separate runtime. For coursework, check units, input ranges, and statistical assumptions.

Calculations and spreadsheet parsing run in your browser. LabFold has no account system, analytics tracking, or server-side database. The hosting provider may retain access logs. Favorites and up to 40 history entries are stored in your browser’s `localStorage` and may include input data. Clear your history after using a shared computer. Shared tool links exclude your inputs.

### Run locally or deploy

1. Download and extract the source files. Open `index.html` in a browser with JavaScript enabled. No installation or local server is required.
2. To deploy your own copy, place the website files at the root of the `main` branch in a GitHub repository. Keep `index.html` at the top level.
3. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, save, and wait for deployment.

## 项目文件 · Project files

| 文件 / File | 用途 | Purpose |
| --- | --- | --- |
| [index.html](index.html) · [style.css](style.css) | 页面结构与样式 | Page layout and styling |
| [tools.js](tools.js) | 公式、统计分析与学习模板 | Formulas, statistical analysis, and guides |
| [curve.js](curve.js) | 标准曲线与批量反算 | Standard curve and inverse prediction |
| [gel.js](gel.js) · [gel.css](gel.css) | 凝胶标注与 PNG 导出 | Gel annotation and PNG export |
| [units.js](units.js) | 单位表、选择器与换算器 | Unit definitions, selectors, and conversion |
| [app.js](app.js) | 界面交互、反求与文件导入导出 | Interface, numerical solver, and file import/export |
| [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt) | 第三方库许可说明 | Licenses for math.js, jStat, Lucide, and SheetJS |


### 光谱参考 · Spectroscopy references

[IR](https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_%28OpenStax%29/12%253A_Structure_Determination_-_Mass_Spectrometry_and_Infrared_Spectroscopy/12.07%253A_Interpreting_Infrared_Spectra) · [NMR](https://www.columbia.edu/itc/chemistry/chem-c1403/lectures/Fall2005/C1403_Lecture25_IR%26NMR.pdf) · [Isotopes](https://pml.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=ascii) · [Raman](https://mcf.tamu.edu/wp-content/uploads/2016/06/Raman_bands.pdf) · [MS](https://alpha.chem.umb.edu/chemistry/ch351/files/Overheads/Mass_Spectrometry.pdf)


### Physical sciences · 参考资料

[NIST CODATA](https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf) · [IUPAC Stokes–Einstein](https://goldbook.iupac.org/terms/view/12260) · [van ’t Hoff](https://chem.libretexts.org/Courses/DePaul_University/Physical_Chemistry_for_Biological_Sciences/13%3A_Chemical_Equilibrium/13.07%3A_The_van_%27t_Hoff_Equation)
