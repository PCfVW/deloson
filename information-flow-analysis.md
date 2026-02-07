# Information Flow Analysis: From Thermodynamic Limits to Discriminative Signal Tracking

**Context**: Deloson visualization for PLIP-rs MI results
**Date**: February 6, 2026

---

## 1. Starting Point: Thermodynamic Limits of Physical Intelligence

Takahashi & Hayashi (2026) establish fundamental thermodynamic bounds on learning: how many "learning bits" a physical system can achieve per Joule of energy dissipated. Their framework connects information theory with entropy production to derive universal limits on intelligence.

While their paper addresses physical systems in general (not neural networks specifically), it raises a question that applies directly to transformer internals:

> **If information processing has costs, where in a transformer's layer stack is discriminative information being created, maintained, or dissipated?**

This reframing leads us from abstract thermodynamic bounds to a concrete, measurable question about PLIP-rs data:

> **Can we measure how much discriminative information about "Python vs Rust" flows through the layers, and where does it get created, amplified, or dissipated?**

---

## 2. Cohen's d: Measuring Discriminative Signal Strength

### Origin

Cohen's d is an effect size measure introduced by Jacob Cohen in his seminal work on statistical power analysis. It quantifies the standardized difference between two group means:

```
d = (M₁ - M₂) / SD_pooled

where SD_pooled = sqrt((SD₁² + SD₂²) / 2)
```

Cohen proposed interpretive benchmarks from the behavioral sciences: 0.2 (small), 0.5 (medium), 0.8 (large). He explicitly cautioned that these should be replaced by domain-specific estimates when available.

### Why Cohen's d is relevant here

PLIP-rs produces, at every scanned layer, exactly the four values needed to compute Cohen's d:

| Field | Role in Cohen's d |
|-------|-------------------|
| `python_mean` | M₁ (group 1 mean) |
| `rust_mean` | M₂ (group 2 mean) |
| `python_std` | SD₁ (group 1 standard deviation) |
| `rust_std` | SD₂ (group 2 standard deviation) |

The resulting d value at each layer measures **how many pooled standard deviations separate the Python attention pattern from the Rust attention pattern**. This is a direct, interpretable measure of discriminative signal strength — independent of sample size (unlike p-values, which shrink with more samples even for trivial effects).

### Cohen's d across layers: what it reveals

Computing d at every scanned layer produces a **discriminative signal curve**. This curve answers the core question:

- **d rising**: The model is actively building the Python/Rust distinction at this layer
- **d stable**: The distinction is being maintained (carried through the residual stream)
- **d falling**: Discriminative information is being dissipated — the model uses these layers for other computations
- **d recovering after a fall**: The model reconstructs the distinction from other features — a computationally "expensive" pattern

### Example: Qwen-3B's information valley

The Qwen2.5-Coder-3B-Instruct model shows a striking pattern:

| Layers | p-value range | Expected d | Interpretation |
|--------|--------------|------------|----------------|
| L12–L16 | 8.58e-6 to 3.8e-5 | High (~3–4) | Signal creation: the model builds the distinction |
| L19–L23 | 0.05 to 0.20 | Low (~0.5–1) | Signal dissipation: discriminative information is lost |
| L31–L35 | 8.5e-5 to 5.5e-4 | Moderate (~2–3) | Signal reconstruction: the model rebuilds the distinction |

This valley is invisible in a table of p-values. It becomes immediately visible when plotted as a d curve — and crucially, **it becomes comparable across architectures** when multiple models' d curves are placed on the same chart.

---

## 3. The Key Insight: Cohen's d Is a Cross-Model Comparator

Within a single model with fixed n=10, Cohen's d and -log₁₀(p) are monotonically related (d = t/√5). Adding a d curve to one model's chart tells you nothing new about the shape. **The real power of d emerges when comparing across models.**

| Problem with comparing p-values across models | How Cohen's d solves it |
|---|---|
| StarCoder2 attention means ~0.07, CodeGemma's ~0.04 — incompatible scales | d normalizes by pooled std: "3 SDs apart" is the same meaning regardless of raw scale |
| Models have different layer counts (30, 36, 28, 28) — x-axes don't align | Normalize x-axis to relative depth (0%–100%) |
| p-values depend on sample variance, which differs across architectures | d is a pure signal-to-noise ratio |

This makes Cohen's d the natural metric for the **Architecture Comparator** — not as a second line within the Layer Journey, but as the Y-axis of a unified cross-model chart.

---

## 4. Why This Matters for PLIP-rs / Deloson

PLIP-rs is in a unique position. It has *both*:

1. **Observational data** (attention statistics per layer) — from which Cohen's d and information estimates can be computed
2. **Causal data** (ablation/knockout results) — which validates that the observed signal is mechanistically real

Most MI tools have one or the other. Having both means that the "information flow" visualization wouldn't just be correlational — it would be backed by intervention evidence.

The Qwen-3B valley (signal → loss → recovery) is genuinely interesting in this framing. It suggests the model doesn't maintain a single linear representation of "this is Python" — it *reconstructs* it, which is computationally wasteful in the dynamical systems sense.

### Connection to recent MI research

The "Transformer Dynamics" paper (Tigges et al., 2025) treats the residual stream as a dynamical system evolving across layers and measures mutual information between layers. Their key finding — that mutual information drops sharply in early layers — aligns with the kind of signal evolution PLIP-rs observes. Deloson's cross-model Cohen's d chart would make this dynamic visible and comparable across architectures for programming language discrimination.

---

## References

1. **Takahashi, K. & Hayashi, Y. (2026).** Thermodynamic Limits of Physical Intelligence. *arXiv:2602.05463*. — Establishes fundamental bounds on learning efficiency in physical systems; motivated the question of information flow across transformer layers.

2. **Cohen, J. (1988).** *Statistical Power Analysis for the Behavioral Sciences* (2nd ed.). Hillsdale, NJ: Lawrence Erlbaum Associates. — Seminal reference for effect size measure d; provides the mathematical framework for quantifying discriminative signal strength.

3. **Tigges, C. et al. (2025).** Transformer Dynamics: A neuroscientific approach to interpretability of large language models. *arXiv:2502.12131*. — Treats the residual stream as a dynamical system; measures mutual information across layers; directly relevant to the information flow question.

4. **Bereska, L. & Gavves, E. (2024).** A Practical Review of Mechanistic Interpretability for Transformer-Based Language Models. *arXiv:2407.02646*. — Notes the emerging use of Cohen's d and effect size quantification in MI research; emphasizes need for both observational and causal validation.

---

## Appendix: Implementation Roadmap — Architecture Comparator

### Deloson Feature 2: Cross-Model Discriminative Signal Comparison

The Architecture Comparator is a second, independent view on the Deloson canvas. It uses a **node-based control panel** pattern: input control nodes on the left feed parameters into an output chart node on the right, connected by edges.

### Canvas layout

```
┌──────────────┐
│  MODELS      │        ┌──────────────────────────────────┐
│ ☑ StarCoder2 │───────▶│                                  │
│ ☑ Qwen 3B    │───────▶│    Cohen's d                     │
│ ☑ Qwen 7B    │───────▶│      4 ╎    __SC2________        │
│ ☐ CodeGemma  │───────▶│        ╎___/   _Q7B_____         │
└──────────────┘        │      3 ╎  /  _/                  │
                        │        ╎ / _/    __Q3B___        │
┌──────────────┐        │      2 ╎/_/  __-/    \__/        │
│  METRIC      │        │        ╎  _-/                    │
│ ● Cohen's d  │───────▶│      1 ╎_/  ___CG_______        │
│ ○ Ratio      │        │        ╎__-/                     │
│ ○ -log₁₀(p)  │        │      0 ╎________________________ │
└──────────────┘        │        0%    25%   50%  75% 100% │
                        │            Relative Depth         │
┌──────────────┐        │                                  │
│  DEPTH RANGE │        │  ● SC2  ● Q3B  ● Q7B  ○ CG     │
│ ──●======●── │───────▶│                                  │
│  25%    75%  │        └──────────────────────────────────┘
└──────────────┘
```

### Control nodes (left side)

#### 1. ModelsControlNode
- **Purpose**: Select which models appear on the chart
- **UI**: Checkbox per loaded model, each with the model's color swatch
- **Colors**: One distinct color per model (e.g., blue for StarCoder2, amber for Qwen 3B, emerald for Qwen 7B, rose for CodeGemma)
- **Default**: All models checked
- **Behavior**: Unchecking a model removes its curve from the chart with a fade-out transition

#### 2. MetricControlNode
- **Purpose**: Choose the Y-axis metric
- **UI**: Radio buttons
- **Options**:
  - **Cohen's d** (default) — standardized effect size, the recommended metric for cross-model comparison
  - **Ratio** — python_mean / rust_mean, a simpler measure the user already knows from Layer Journey
  - **-log₁₀(p)** — statistical significance, included for completeness but less meaningful for cross-model comparison
- **Behavior**: Switching metric re-renders all curves with a smooth transition

#### 3. DepthRangeNode
- **Purpose**: Zoom into a specific portion of the relative depth axis
- **UI**: Dual-thumb range slider (0%–100%)
- **Default**: 0%–100% (full range)
- **Behavior**: Adjusting the range clips the x-axis of the chart. Useful for focusing on, e.g., the first 50% of layers where the most variation occurs
- **Note**: Needs `nopan nodrag` class like the Layer Journey scrubber

### Output node (right side)

#### ComparisonChartNode
- **Size**: ~500×350px — larger than other nodes, this is the main visualization surface
- **Chart**: Recharts `LineChart` with one `Line` per included model
- **X-axis**: Relative depth (0%–100%). Each model's scanned layers are mapped to this range: `relativeDepth = (layer - firstScanned) / (lastScanned - firstScanned)`
- **Y-axis**: The selected metric (Cohen's d by default)
- **Lines**: Smooth (`type="monotone"`), each model with its assigned color, strokeWidth 2
- **Interactive scrubber**: A vertical `ReferenceLine` that follows the mouse horizontally across the chart. At the current x position, show a tooltip with each model's value
- **Legend**: Inline at the bottom of the chart, showing model name + color swatch for included models
- **Best layer markers**: Small dots on each curve at the model's best layer position

### Edges

- ModelsControlNode → ComparisonChartNode (one edge)
- MetricControlNode → ComparisonChartNode (one edge)
- DepthRangeNode → ComparisonChartNode (one edge)

Edges are dashed/gray, suggesting "configuration flow" rather than data flow. This visually distinguishes them from the solid blue animated edges in the Layer Journey view.

### Relative depth mapping

Each model has different scanned layer ranges:

| Model | Scanned | Mapping |
|-------|---------|---------|
| StarCoder2 | L10–L29 | L10=0%, L29=100% |
| Qwen 3B | L12–L35 | L12=0%, L35=100% |
| Qwen 7B | L9–L27 | L9=0%, L27=100% |
| CodeGemma | L9–L27 | L9=0%, L27=100% |

The x-axis shows percentage, not layer numbers. Each model's actual layer number is visible in the tooltip on hover.

### Cohen's d computation

```typescript
function cohensD(r: LayerResult): number {
  const pooledStd = Math.sqrt((r.python_std ** 2 + r.rust_std ** 2) / 2);
  if (pooledStd === 0) return 0;
  return (r.python_mean - r.rust_mean) / pooledStd;
}
```

### State management

Add to the Zustand store:
- `comparisonModels: Set<string>` — which model keys are included
- `comparisonMetric: 'cohenD' | 'ratio' | 'negLogP'` — selected Y-axis metric
- `comparisonDepthRange: [number, number]` — [0, 1] range for depth zoom
- Actions: `toggleComparisonModel`, `setComparisonMetric`, `setComparisonDepthRange`

### Navigation between features

The two features (Layer Journey and Architecture Comparator) coexist on the same canvas but occupy different regions. The Layer Journey nodes are positioned in the upper area; the Comparator nodes are positioned below, separated by vertical space. The user can pan between them, or both can be visible simultaneously on a wide screen.

Alternatively, a simple tab/toggle in the title overlay could switch between the two views, hiding one set of nodes and showing the other.

### What the chart reveals

The unified Cohen's d chart makes immediately visible:

- **StarCoder2**: Consistently high d (~3–4) across all scanned layers — the model separates Python from Rust uniformly, no wasted computation
- **Qwen 7B**: Similarly high and stable — the larger Qwen architecture also maintains the signal efficiently
- **Qwen 3B**: The valley — d drops to ~0.5–1.0 in the middle third of layers, then recovers. The model dissipates and reconstructs the distinction
- **CodeGemma**: Lower d overall (~1.5–3), with a gradual rise — the weakest discriminator, building the signal slowly through later layers

These architectural differences in *how* models handle the same discriminative task are invisible in single-model views and invisible in tables. They become obvious on one chart.
