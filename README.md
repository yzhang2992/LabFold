# LabFold · 科学计算工具箱 · Scientific Toolkit

[打开网站 · Open LabFold](https://yzhang2992.github.io/LabFold/) · [单位换算 · Unit converter](https://yzhang2992.github.io/LabFold/#tool-195) · [凝胶标注 · Gel annotation](https://yzhang2992.github.io/LabFold/#gel) · [中文](#中文) · [English](#english)

## 中文

LabFold 是面向生命科学、统计学和数据科学课程的中英双语工具箱。你可以用中文或英文搜索公式，切换输入和输出单位，或将表格数据导入支持批量分析的工具。点击网站右上角的 **EN** 即可切换到英文。

### 标准曲线与批量反算

[标准曲线](https://yzhang2992.github.io/LabFold/#curve)使用带截距的线性最小二乘法。标准点按浓度、读数两列输入，重复测量分行填写。样品区可以每行只填一个读数，或依次输入样品名、读数和稀释倍数。可直接从 Excel 复制，也可分别导入 CSV 或 Excel 首张表。请先统一浓度单位，单位栏只设置图表与结果的标签。

拟合 y = mx + b 后，稀释后浓度为 (y − b) / m，原样浓度再乘以稀释倍数。超出标准范围的结果会标为外推。检查数据是否适用线性模型，不能仅凭 R² 判断。可导出 2400 × 1600 PNG 及含原始数据、残差和计算结果的 Excel 文件。

### 凝胶图像标注

打开[凝胶标注](https://yzhang2992.github.io/LabFold/#gel)，选择 PNG、JPG 或 WebP 文件。照片只在当前标签页内处理。刷新后会清除图片和标注。

识别器根据局部亮度差异生成候选标记，泳道从左到右编号，每个泳道中的条带从上到下编号。自动初稿未经真实凝胶数据集验证。请对照原图检查弱带、拖尾和相邻条带，手动补充或删除标记。拖动框体移动，拖动边缘调整尺寸，选中后可改名和换色。PNG 导出保留原图和标注，所有标记均在原图范围内。放大倍率不会提高原图的实际分辨能力。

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

LabFold is a bilingual toolkit for life science, statistics, and data science courses. Search in English or Chinese, select input and output units, or import spreadsheet columns into tools that support batch analysis. Use the language button in the upper-right corner to switch languages.

### Standard curve and batch calculations

[Standard curve](https://yzhang2992.github.io/LabFold/#curve) fits a line with an intercept by ordinary least squares. Enter concentration and response in two columns, one row per observation. For unknowns, enter one response per row or a sample name, response and dilution factor. Paste from Excel or import the first worksheet or CSV separately for each section. Convert concentrations to a consistent unit first. The unit field only controls labels.

For y = mx + b, the diluted concentration is (y − b) / m. Multiply by the dilution factor for the original sample concentration. Predictions outside the standard range are flagged. Check linearity separately from R². Export a 2400 × 1600 PNG or an Excel workbook with the data, residuals and results.

### Gel image annotation

Open [Gel annotation](https://yzhang2992.github.io/LabFold/#gel) and choose a PNG, JPG or WebP image. The image stays in the current browser tab. Reloading clears the image and annotations.

Local contrast detection proposes lanes from left to right and bands from top to bottom within each lane. The detector has not been validated on a real gel dataset. Check the draft against the original, especially faint, smeared or adjacent marks. Drag boxes to reposition them or drag edges to resize. Select a mark to change its label or color, add missing marks, or delete incorrect ones. PNG exports include only the original frame and annotations. Upscaling does not restore missing detail.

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
