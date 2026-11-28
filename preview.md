---
title: Claude Dark 预览测试
class: "headnum"
---

# Claude Dark 主题测试

这一页用来检查屏幕上的深色阅读，以及导出 PDF 时是否回到浅色纸面。英文走 Lora 与 Georgia，中文走思源宋体；标题是无衬线，代码是 JetBrains Mono。

The measure, the type size, and the line height are separate settings. A paragraph should sit in a quiet column, with enough air between lines to read slowly. *Italic stays italic without changing hue.* **Bold lifts toward the heading color.** ~~Struck text recedes.~~ A marked phrase looks like this: <mark>warm clay, not a highlighter slash</mark>.

A link stays in the dusty blue, for example the [Markdown Preview Enhanced](https://shd101wyy.github.io/markdown-preview-enhanced/) documentation. Footnotes sit at the end.[^1]

## 列表、任务与定义

- 无序列表的圆点继承正文颜色
- 第二项包含嵌套
  1. 有序的第一层
  2. 有序的第二层
     - 再嵌回去

- [x] 已完成的任务使用陶土橙复选框
- [ ] 未完成的任务保持同一套控件颜色

术语
: 定义列表的术语用正体加粗，解释缩进在下面。

KaTeX
: 行内公式与下方的展示公式使用同一套正文颜色。

## 引用与提示

> 引用不再整段斜体。左侧只有一条细的陶土线，底是次级表面，不是一块亮色牌子。
>
> A second paragraph in the same quotation should keep the same quiet color.

> [!NOTE]
> 这是一条普通说明。图标和边线用辅助蓝，背景只铺一层很淡的颜色。

> [!TIP]
> 建议类提示用灰绿，不使用高饱和绿。

> [!WARNING]
> 警告用暖沙色，不使用荧光黄。

> [!DANGER]
> 危险用低饱和的陶土红，只留在这条提示里。

## 表格

| 元素 | 屏幕 | 打印 |
| --- | --- | --- |
| 背景 | `#262624` | 白底 |
| 标题 | `#FAF9F5` | 近黑 |
| 强调 | `#D97757` | 加深后的陶土色 |

右对齐和代码可以进单元格：

| 符号 | 含义 | 示例 |
| ---: | --- | --- |
| `` `code` `` | 行内代码 | `WNS +0.004` |
| $x_i$ | 行内公式 | $x_i = i^2$ |

## 代码

键盘按键是 <kbd>Ctrl</kbd> + <kbd>K</kbd>，行内代码是 `setup slack`。

```python
def slack(arrival, required):
    """Setup slack. Comments stay faint; strings stay sage."""
    return arrival - required

print(slack(10.004, 10))
```

```html
<section class="note">
  <h2>Warm ground</h2>
</section>
```

## 公式

行内：$E = mc^2$，以及 $\sum_{i=1}^{n} x_i$。

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \times \mathbf{B} &= \mu_0 \mathbf{J}
\end{aligned}
$$

$$
\mathbf{X} =
\begin{pmatrix}
1 & x_{11} & \cdots & x_{1p} \\
1 & x_{21} & \cdots & x_{2p} \\
\vdots & \vdots & & \vdots \\
1 & x_{n1} & \cdots & x_{np}
\end{pmatrix}
$$

$$
\begin{cases}
y_1 = \beta_0 + \beta_1 x_{11} + \cdots + \beta_p x_{1p} + \varepsilon_1, \\
y_2 = \beta_0 + \beta_1 x_{21} + \cdots + \beta_p x_{2p} + \varepsilon_2, \\
\vdots \\
y_n = \beta_0 + \beta_1 x_{n1} + \cdots + \beta_p x_{np} + \varepsilon_n.
\end{cases}
$$

## 图

![一条压得很低的曲线](preview-figure.svg)

```mermaid
flowchart LR
  A[阅读] --> B[深色预览]
  A --> C[浅色导出]
  B --> D[同一套 token]
  C --> D
```

---

### 更深的标题

#### 四级标题

##### 五级标题

###### 六级标题

以上六级标题都应是 `#FAF9F5`，而不是彩虹色。本页的 `headnum` 只从二级标题开始编号。

[^1]: 脚注使用次级文字色，回链使用陶土橙。它应该留在文末，而不是打断正文栏。
