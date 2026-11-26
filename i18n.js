(() => {
  "use strict";

  const english = {
    跳到方法演示: "Skip to the method demo",
    "KuaFu-Credit 首页": "KuaFu-Credit home",
    页面导航: "Page navigation",
    选择页面语言: "Select page language",
    论文: "Paper",
    待发布: "Coming soon",
    "arXiv 链接待发布": "arXiv link coming soon",
    "arXiv 待发布": "arXiv coming soon",
    阅读论文: "Read the paper",
    "论文作者，前四位为共同第一作者":
      "Authors; the first four contributed equally",
    共同第一作者: "Equal contribution",
    "* Equal contribution · 共同第一作者": "* Equal contribution",
    信用时光轴: "Credit Timeline",
    "Research project preview · arXiv 链接待发布":
      "Research project preview · arXiv link coming soon",
    "前向逐轮评分，信用返回各轮":
      "Forward scoring and credit assignment back to each turn",
    逐轮评分: "Score each turn",
    逐轮归因: "Assign credit",
    用户记忆增量评测: "Incremental user-memory evaluation",
    "+Cur 相对 SFT · 78.80% → 81.80%": "+Cur vs SFT · 78.80% → 81.80%",
    更细的信用分配粒度: "Finer-grained credit assignment",
    "轮次优势支持对象级 span credit 下钻":
      "Turn-level advantages support object-level span credit",
    "终身用户记忆不是一次性摘要。新事实不断到达，模型在旧记忆上增量更新；每一轮，都可能写对、遗漏，或引入违规。":
      "Lifelong user memory is not a one-shot summary. As new facts arrive, the model incrementally updates its existing memory. Each turn may preserve useful information, miss facts, or introduce violations.",
    "轨迹级奖励广播给所有轮次。某一轮做了什么、贡献多大，训练信号无法区分。":
      "A trajectory-level reward is broadcast to every turn. The training signal cannot distinguish what an individual turn changed or how much it contributed.",
    "输入事实集逐轮变化。记忆一字未改，评分却可能下降；原始差分混入了“考卷变化”。":
      "The input fact set changes from turn to turn. A score may drop even when memory stays unchanged; a raw difference can therefore mix real updates with a changing evaluation target.",
    "质量与惩罚揉成一个标量，容易掩盖真正的改进，甚至诱导“少写避罚”。":
      "Collapsing quality and penalties into one scalar can hide real improvements and even encourage writing less to avoid penalties.",
    "阅读研究摘要 ＋": "Read the abstract ＋",
    "KuaFu-Credit 将逐轮优势分解为轨迹级基线与质量、惩罚双轴的逐轮差分项。对随 L1 锚点变化的质量通道，用本轮输入重评旧 L2，只保留本轮可控增量；分轴标准化对齐不同信号的尺度，γp 课程逐步加强惩罚，缓解写空退化。用户记忆实验中，本体与课程变体相对 SFT 分别提升 1.8 与 3.0 个百分点，并在 WebShop 两个模型规模上获得一致的 SR 与连续分数收益。":
      "KuaFu-Credit decomposes each turn's advantage into a trajectory-level baseline and separate quality and penalty differences. For quality channels whose L1 anchors change, it re-evaluates the old L2 using the current input to isolate the controllable increment. Per-axis normalization aligns signal scales, while a γp curriculum gradually strengthens penalties to mitigate empty-memory collapse. The base method and curriculum variant improve incremental user-memory evaluation over SFT by 1.8 and 3.0 percentage points, respectively, and improve both success rate and continuous score on WebShop at two model scales.",
    "光点沿流线前进，到达节点后展开计算。先完成 rollout，再让信用回到每个 turn；返回顺序是讲解安排，不是优势递推。":
      "Follow the signal along the timeline. Each stop reveals its computation: complete the rollout first, then assign credit back to each turn. The return order is a storytelling device, not an advantage recurrence.",
    "合成示例 · 非实验日志": "Synthetic example · not a training log",
    "同一用户 ·": "Same user ·",
    候选: "Candidate",
    选择候选轨迹: "Select candidate trajectory",
    "已到站 · 展开讲解": "Arrived · inspect this node",
    前向评分与信用返回动画: "Forward scoring and credit assignment animation",
    "四轮记忆更新，质量和惩罚分开评分；同一输入重评旧记忆，终态分组内归一化后，逐轮合成优势。":
      "Four memory updates with separate quality and penalty scores. Re-evaluate old memory on the same input, normalize terminal scores across candidates, and compose each turn's advantage.",
    终态比较: "Terminal scores",
    "CSQ · 质量 q": "CSQ · Quality q",
    "CSP · 惩罚 p": "CSP · Penalty p",
    "Credit · 优势 A": "Credit · Advantage A",
    等待开始: "Ready to start",
    当前节点放大讲解: "Expanded explanation of the current node",
    节点放大详解: "Inside this node",
    同轮跨候选比较: "Compare candidates at the same turn",
    "列 = 8 条候选 · 行 = turn": "Columns: 8 candidates · rows: turns",
    "8 条候选轨迹的逐轮质量分":
      "Turn-level quality scores for eight candidate trajectories",
    "前向阶段：逐轮收集 q / p；尚未计算最终基线。":
      "Forward pass: collect q / p at each turn. The terminal baseline has not been computed yet.",
    当前节点计算详情: "Computation at the current node",
    "光点到达节点后，展开本轮质量与惩罚的计算。":
      "When the signal arrives, inspect this turn's quality and penalty computation.",
    "所有分数来自可复算的合成数据，不代表真实用户或模型输出。":
      "All scores come from a reproducible synthetic example, not real users or model outputs.",
    播放流程: "Play timeline",
    暂停流程: "Pause timeline",
    暂停: "Pause",
    重新播放: "Play again",
    上一步: "Previous step",
    下一步: "Next step",
    "↺ 重播": "↺ Replay",
    速度: "Speed",
    "0.7× 细读": "0.7× Detail",
    "1× 快速": "1× Fast",
    "1.6× 概览": "1.6× Overview",
    光点动效: "Animate signal",
    流程步骤: "Timeline steps",
    "交互动效需要 JavaScript。静态流程：① 各轮生成并 merge，分别记录 q/p。② 本轮输入重评旧 L2，对变化锚点质量通道做反事实差分。③ 全部候选完成后，终态质量/惩罚分别组内标准化得到 base。④ 各 turn 的差分按同轮跨候选分轴标准化，合成 Aₜ = base + γq z(Δqₜ) − γp z(Δpₜ)。⑤ replay 逐轮反传、累积梯度，最后一次 optimizer step。":
      "The animation requires JavaScript. Static workflow: (1) generate and merge at each turn, then record q/p separately; (2) re-score old L2 on the current input for counterfactual differences in changing-anchor quality channels; (3) normalize terminal quality and penalties across candidates to form base; (4) normalize each turn's differences separately across candidates and compose Aₜ = base + γq z(Δqₜ) − γp z(Δpₜ); (5) replay each turn, accumulate gradients, and take one optimizer step at the end.",
    "点击步骤可跳转；选中节点可回看对应 turn。默认快速播放约 70 秒；进入方法区自动播放，离开暂停，返回继续。可随时手动暂停细读或切换慢速；手动暂停后不会自动恢复。减少动态模式下默认不自动播放。":
      "Select a step or node to inspect it. The default walkthrough takes about 70 seconds: it starts when this section enters view, pauses when you leave, and resumes on return. Pause or slow it down to read details; a manual pause is never overridden. Reduced-motion mode disables autoplay by default.",
    轨迹整体方向: "Trajectory-level direction",
    本轮质量增量: "This turn's quality increment",
    本轮惩罚变化: "This turn's penalty change",
    "先用 SFT 学会逐轮理解，再通过双轴反事实差分 RL 学会信用分配。上方交互拆开讲计算，下方展示完整训练框架。":
      "SFT first aligns turn-by-turn understanding; dual-axis counterfactual-difference RL then learns finer credit assignment. The interactive timeline breaks down the calculations, while the diagram below shows the complete training framework.",
    "两阶段训练流程：SFT 任务对齐 → 双轴反事实差分 RL。图中 4 条候选为示意，训练实际使用 8 条候选。":
      "Two-stage training: SFT task alignment → dual-axis counterfactual-difference RL. Four candidates are drawn for illustration; training uses eight.",
    "两阶段训练框架：Teacher 逐轮监督与 Student SFT，然后进行双轴终态归一化、反事实差分、同轮标准化与信用回填的 RL":
      "Two-stage training: teacher turn-level supervision and student SFT, followed by RL with dual-axis terminal normalization, counterfactual differences, same-turn normalization, and credit assignment.",
    "查看大图 ↗": "Open full figure ↗",
    "用本轮 L1 分别评旧、新 L2。随输入变化的通道比较的是“本轮真正增加了什么”，而不是前后两份考卷。":
      "Evaluate old and new L2 against the same current L1. Changing-input channels then measure what this update actually added, rather than comparing scores from different evaluation targets.",
    "固定锚与纯 L2 质量分量仍用原始差分。":
      "Fixed-anchor and L2-only quality components retain raw differences.",
    "先分轴标准化，再合成优势。质量的增长不能凭原始量级，把结构违规的信号悄悄抹掉。":
      "Normalize each axis before composing the advantage. A large raw quality scale should not silently overwhelm the signal from structural violations.",
    "z 的统计对象是同一 turn 的多条候选。":
      "z-score statistics come from candidates at the same turn.",
    "早期弱化惩罚，给记忆构建留出探索窗口；随训练推进，逐步恢复惩罚权重，约束长程违规累积。":
      "Use weaker penalties early to allow memory-building exploration, then gradually restore their weight to constrain violations over longer trajectories.",
    "课程调节惩罚桥接权重，不是修改输入数据。":
      "The curriculum changes the penalty bridge weight, not the inputs.",
    "反事实为什么必要？": "Why use a counterfactual?",
    "一个不改记忆的例子 ＋": "An unchanged-memory example ＋",
    上一轮: "Previous turn",
    "5 条关键事实，覆盖了 4 条。": "Four of five key facts are covered.",
    "本轮 · 记忆未改": "Current turn · unchanged memory",
    "输入增至 8 条，旧记忆仍覆盖 4 条。":
      "The input grows to eight facts; old memory still covers four.",
    同一输入重评: "Re-score on the same input",
    "原始差分 −0.30；真实更新增量为零。":
      "Raw difference: −0.30. The actual update increment is zero.",
    "示例仅解释随输入变化的覆盖率，不等同于完整加权 key_ret_po 或质量总分。":
      "This illustrates changing-input coverage only, not the full weighted key_ret_po metric or total quality score.",
    "从用户记忆增量构建，到 WebShop 多轮决策。分别报告主任务、难度分段和跨域泛化，不混用比较对象。":
      "From incremental user memory to multi-turn WebShop decisions. Main-task performance, difficulty segments, and cross-domain generalization are reported separately, with their respective comparison baselines.",
    "双轴本体相对 SFT 提升 1.8 pp；课程变体进一步达到 3.0 pp。去掉双轴解耦，端到端成绩反而低于起点。":
      "The dual-axis method improves over SFT by 1.8 pp, and the curriculum variant reaches +3.0 pp. Removing axis decoupling instead puts end-to-end performance below the starting point.",
    各实验最佳增量评测成绩:
      "Best incremental-evaluation score in each experiment",
    "内部 benchmark：50 用户，每用户 10 条 GT 锚点；12 个检查项，Qwen3.8-27B judge。非统一最终 checkpoint 成绩。":
      "Internal benchmark: 50 users, 10 ground-truth anchors per user, and 12 checks evaluated by a Qwen3.8-27B judge. These are not scores from uniformly selected final checkpoints.",
    "五种信用分配机制按任务难度 T 分段的质量、关键保留、奖励与惩罚对比":
      "Quality, key-information retention, rewards, and penalties for five credit-assignment methods across task-length segments T.",
    "本体在 T=5–7 领先；更长任务上 +Cur 更有价值。优先关注质量与关键保留，不只看总奖励。":
      "The base method leads at T=5–7; +Cur becomes more useful on longer tasks. Focus on quality and key-information retention, not only total reward.",
    "WebShop 模型规模": "WebShop model scale",
    "WebShop 1.5B：KuaFu-Credit 的 SR 0.805、score 0.899，均高于 GiGPO、GRPO 和 ProxMO":
      "WebShop 1.5B: KuaFu-Credit achieves SR 0.805 and score 0.899, exceeding GiGPO, GRPO, and ProxMO.",
    "KuaFu-Credit：SR 80.5%，score 0.899；GiGPO：SR 77.3%，score 0.876。":
      "KuaFu-Credit: SR 80.5%, score 0.899; GiGPO: SR 77.3%, score 0.876.",
    "WebShop 7B：KuaFu-Credit SR 0.844、score 0.908；GiGPO 0.828、0.887；GRPO 0.797、0.842；ProxMO 0.789、0.859":
      "WebShop 7B SR / score: KuaFu-Credit 0.844 / 0.908; GiGPO 0.828 / 0.887; GRPO 0.797 / 0.842; ProxMO 0.789 / 0.859.",
    "KuaFu-Credit：SR 84.4%，score 0.908；GiGPO：SR 82.8%，score 0.887。ProxMO 已成功复现，四算法均展示。":
      "KuaFu-Credit: SR 84.4%, score 0.908; GiGPO: SR 82.8%, score 0.887. ProxMO was successfully reproduced; all four methods are shown.",
    "两种规模均共享基座和公共超参，400 steps，seed=0；只改变信用分配算法。未提供跨 seed 显著性证据。主任务难度分段与训练课程顺序关联，不是独立受控的难度因果实验。":
      "Both model scales share their base model and common hyperparameters, with 400 steps and seed=0; only credit assignment changes. Cross-seed significance evidence is not provided. Main-task difficulty segments are associated with curriculum order, not an independently controlled causal study of difficulty.",
    "性能之外，检查信号怎样分配。机制指标不是最终任务准确率，也不是独立的绝对真值。":
      "Beyond performance, inspect how credit is allocated. Mechanism diagnostics are neither final-task accuracy nor an independent absolute ground truth.",
    逐轮差分方向一致率: "Turn-level difference sign agreement",
    "854 个对齐观测中，KuaFu-Credit 有 5 轮方向不一致；GRPO 为 45.1%。":
      "Among 854 aligned observations, KuaFu-Credit has five sign disagreements; GRPO achieves 45.1% agreement.",
    "此口径使用 z 化前的差分方向，base=0，参照为 Δq−Δp；不能解读为最终优势 99.4% 准确。论文另报 z 化后口径 76.7%。":
      "This diagnostic uses pre-z-score differences with base=0 and reference Δq−Δp. It does not imply 99.4% accuracy for the final advantage. The paper separately reports 76.7% under the post-normalization definition.",
    五种机制的逐轮方向一致性热力图:
      "Turn-level sign-agreement heatmap for five methods",
    "同 step、同 turn 对齐的机制对照。":
      "Mechanism comparison aligned at the same step and turn.",
    "证据边界与方法细节 ＋": "Evidence boundaries and method details ＋",
    "反事实只对随 L1 锚点变化的通道生效；尚缺同一模式下 CF on/off 的独立消融。":
      "Counterfactual scoring applies only to channels with changing L1 anchors; an isolated CF on/off ablation under the same setting is still missing.",
    "全部 RL 实验的部分结构合规维度低于 SFT，仍需进一步约束。":
      "Some structural-compliance dimensions remain below SFT across the RL experiments and require further constraints.",
    "空轨迹不参与 base 的均值/方差统计；差分轴 std ≤ 0.05 时置零，避免放大噪声。":
      "Empty trajectories are excluded from baseline mean/variance statistics. Difference axes with std ≤ 0.05 are zeroed to avoid amplifying noise.",
    "本页为 8 候选 × 4 turns、6→8→10→12 条虚构事实的合成算例。分数由对象改动、证据引用、维度校验及重复检测计算：q=0.6×合规覆盖率+0.4×合规对象比例；p=0.6×违规比例+0.4×完全重复对象对比例。这是教学 rubric，不是论文完整指标与权重，也不是语义 judge。无空轨迹，不模拟空组熔断。":
      "This synthetic example has eight candidates, four turns, and 6→8→10→12 fictional input facts. Scores are computed from object updates, evidence references, dimension checks, and duplicate detection: q=0.6×valid coverage+0.4×valid-object ratio; p=0.6×violation ratio+0.4×identical-object-pair ratio. This teaching rubric is neither the paper's full metrics and weights nor a semantic judge. It contains no empty trajectories and does not simulate empty-group safeguards.",
    "对象级 span credit 支持进一步下钻，但本版动画只演示 turn 级信用分配。":
      "Object-level span credit offers finer attribution, but this animation demonstrates turn-level credit assignment only.",
    "完整方法与实验设置见论文 · arXiv 待发布":
      "Full method and experimental settings in the paper · arXiv coming soon",
    "再走一遍流程 ↑": "Explore the timeline again ↑",
    "正式 Paper、Code 与 Citation 将在发布信息确认后补充。":
      "Paper, code, and citation links will be added once publication details are confirmed.",
    "页面设计方案 ↗": "Page design notes ↗",
    "KuaFu-Credit：奖惩解耦的逐轮信用分配。交互演示前向评分、反事实差分、组内标准化与优势合成。":
      "KuaFu-Credit: reward-penalty-decoupled turn-level credit assignment. Explore forward scoring, counterfactual differences, group normalization, and advantage composition.",
    周末参加近郊徒步: "Goes hiking near the city on weekends",
    选购轻量徒步鞋: "Shops for lightweight hiking shoes",
    比较便携相机: "Compares compact cameras",
    购买旅行镜头: "Buys a lens for travel photography",
    工作日自己制作手冲咖啡: "Makes pour-over coffee on weekdays",
    记录手冲配方: "Records a pour-over recipe",
    报名周末徒步活动: "Signs up for a weekend hike",
    为旅行选购相机背包: "Shops for a camera backpack for travel",
    定期购买手冲咖啡豆: "Regularly buys beans for pour-over coffee",
    查询新的徒步路线: "Looks up new hiking routes",
    查看旅行摄影教程: "Reads travel-photography tutorials",
    复用已有手冲配方: "Reuses an existing pour-over recipe",
    周末徒步: "Weekend hiking",
    旅行摄影器材: "Travel photography gear",
    工作日手冲习惯: "Weekday pour-over routine",
    "缺少 evidence": "Missing evidence",
    "不存在的 fact ID": "Unknown fact ID",
    维度错配: "Wrong dimension",
    证据主题错配: "Evidence-topic mismatch",
    重复对象: "Duplicate object",
    从空记忆开始建库: "Build memory from an empty state",
    "新事实到达，更新记忆": "New facts arrive: update memory",
    "同一输入，重评旧记忆": "Same input: re-score old memory",
    "质量与违规，分开记账": "Record quality and violations separately",
    只保留本轮真实增量: "Isolate this turn's actual increment",
    收集最后一轮的分数: "Collect the final turn's scores",
    "修复的价值，也应被看见": "Give repairs their own credit",
    "这条轨迹，整体好不好？": "How good is the whole trajectory?",
    "把信用归还给 Turn 3": "Assign credit back to Turn 3",
    不是每一轮都应被奖励: "Not every turn deserves reinforcement",
    "同一轮，横向比较候选": "Compare candidates at the same turn",
    建库轮也有自己的优势: "The build turn has its own advantage",
    "用逐轮优势，更新策略": "Update the policy with turn-level advantages",
    "空 L2 · 尚未建库": "Empty L2 · memory not built yet",
    校验通过: "Valid",
    "无改动：旧、新 L2 完全相同。同输入差分为 0。":
      "No update: old and new L2 are identical. The same-input difference is zero.",
    参数梯度: "Parameter gradients",
    "GROUP BASELINE · 终态比较": "GROUP BASELINE · terminal comparison",
    "REPLAY · 策略更新": "REPLAY · policy update",
    "已到站 · 正在讲解": "Arrived · inspect this node",
    "缩小总览 · 光点前往此站": "Overview · signal approaching this node",
    即将到达的节点: "Next node",
    "不改动任何 L2，只比较候选终态。为当前候选写入轨迹基线。":
      "Keep every L2 unchanged and compare candidate terminal scores. Write the trajectory baseline for the selected candidate.",
    "基线描述整体相对位置，不是当前对象的正确性得分。它将在各轮共享。":
      "The baseline describes the trajectory's relative standing, not an object's correctness. It is shared across this trajectory's turns.",
    "所有评分和优势已固定，此阶段不再改写 q / p / A。":
      "Scores and advantages are fixed. This stage does not modify q / p / A.",
    "逐轮重新前向与反向，累积参数梯度；最后一次 optimizer step。":
      "Replay each turn's forward and backward pass, accumulate parameter gradients, and take one optimizer step at the end.",
    本轮新增输入: "New input this turn",
    "↓ 重评旧 L2 · 不重新生成": "↓ Re-score old L2 · no new generation",
    "↓ 评价更新后的新 L2": "↓ Score the updated L2",
    "本节点只重评、相减，不更改记忆。变化锚点分母统一；固定对象校验分不随新输入变化。":
      "This node only re-scores and subtracts; it does not update memory. Changing anchors share the same denominator, while fixed object-validity checks are unaffected by new input.",
    本轮原始净增量: "Raw net increment this turn",
    标准化局部信用: "Normalized local credit",
    轨迹基线: "Trajectory baseline",
    抑制本轮动作: "Discourage this turn's action",
    增强本轮动作: "Reinforce this turn's action",
    "A 是相对训练权重，不是“输出正确率”或绝对奖励。公式未做人为裁剪。本算例全部明显错误输出均得到负 A。":
      "A is a relative training weight, not output accuracy or absolute reward. The formula is not manually clipped. All obvious-error cases in this example receive negative A.",
    "质量 q": "Quality q",
    新快照绝对质量: "Absolute quality of the new snapshot",
    "惩罚 p": "Penalty p",
    越高违规越多: "Higher means more violations",
    "净奖励 r = q − p": "Net reward r = q − p",
    "不是 advantage A": "Not the advantage A",
    "本轮没有更新记忆；评分下降来自输入分母变化，下一步同输入差分为 0。":
      "Memory is unchanged. The score drop comes from the input denominator; the next same-input difference is zero.",
    "更新前 · 旧 L2": "Before · old L2",
    "更新后 · 新 L2": "After · new L2",
    含错误: "Contains errors",
    "本轮先生成动作，再由确定性 merge 形成新 L2；质量 q 与惩罚 p 分开评分，rollout 不保留梯度。":
      "Generate an action, then deterministically merge it into new L2. Score quality q and penalty p separately; the rollout retains no gradients.",
    "同一份当前输入评分旧、新 L2。变化锚点通道做反事实差分，固定 L2 通道做原始差分；惩罚也做原始差分。":
      "Score old and new L2 on the same current input. Use counterfactual differences for changing-anchor channels and raw differences for fixed L2 channels and penalties.",
    "8 条候选全部完成后，终态质量与惩罚分别做组内 z-score，再相减。基线在这条轨迹内共享。":
      "After all eight candidates finish, z-score terminal quality and penalties separately across the group, then subtract. This baseline is shared across the trajectory.",
    "比较同一 turn 的 8 个差分，分轴标准化，再与轨迹基线合成。γq = γp = 1；信用返回并非递推。":
      "Compare the eight differences at the same turn, normalize each axis, and combine with the trajectory baseline. γq = γp = 1; returning credit is not a recurrence.",
    "重新逐轮 encode → forward → loss → backward。参数梯度跨 turn 累积，最后一次 optimizer step；不是沿轨迹反传计算图。":
      "Replay encode → forward → loss → backward for each turn. Accumulate parameter gradients across turns and take one final optimizer step; do not backpropagate through a cross-turn rollout graph.",
    信号正在流线中传递: "The signal is traveling along the timeline",
    到达节点后展开计算: "Calculations appear on arrival",
    "光点的位置代表信号传递进度；计算发生在抵达节点之后。":
      "The light marks signal progress. The computation is shown after arrival.",
    "合规覆盖率 + 合规对象比例；错误对象不加分":
      "Valid coverage + valid-object ratio; invalid objects earn no quality credit",
    "这是快照净奖励，不是标准化训练优势 A":
      "Snapshot net reward, not the normalized training advantage A",
    "演示 rubric：q=0.6×合规事实覆盖率+0.4×合规对象比例；p=0.6×违规比例+0.4×完全重复对象对比例。系数仅用于教学，不等于论文完整 reward 权重。":
      "Demo rubric: q=0.6×valid-fact coverage+0.4×valid-object ratio; p=0.6×violation ratio+0.4×identical-object-pair ratio. These teaching coefficients are not the paper's full reward weights.",
    "旧 L2 不重新生成，只在本轮输入下重评":
      "Re-score old L2 on this input without generating it again",
    "Δq = 0.6 × (新锚点分 − 旧快照本轮锚点分) + 0.4 × (新固定分 − 旧固定分)。p 只使用原始一阶差分。":
      "Δq = 0.6 × (new anchor score − old snapshot's current-input anchor score) + 0.4 × (new fixed score − old fixed score). p uses raw first-order differences only.",
    "ε = 10⁻⁶；σ 使用总体标准差。本算例所有候选非空。论文的空轨迹排除、赋值与熔断规则不在本动画中模拟。":
      "ε = 10⁻⁶; σ is the population standard deviation. Every candidate here is nonempty. This animation does not simulate the paper's exclusion, assignment, or safeguard rules for empty trajectories.",
    "std ≤ 0.05，此轴置零": "std ≤ 0.05: zero this axis",
    "同 turn 的 8 条候选；不是沿时间标准化":
      "Eight candidates at the same turn; not normalization over time",
    惩罚变化单独标准化: "Normalize penalty differences separately",
    "显示值保留三位小数，实际计算使用未舍入值。正优势增强该轮动作，负优势抑制；标准化后的符号不等同于原始 Δq−Δp 的符号。":
      "Displayed values are rounded to three decimals; calculations use unrounded values. Positive advantages reinforce a turn's action, negative ones discourage it. The normalized sign need not match raw Δq−Δp.",
    "策略梯度方向示意；实际训练使用带 clipping / KL 等项的损失。":
      "Illustrative policy-gradient direction; actual training includes clipping / KL and other loss terms.",
    "每轮 backward": "Backward pass at each turn",
    "最后一轮 step 一次": "One optimizer step at the end",
    "这是真正的训练反传阶段。先前的反向光点只表示信用回到各轮，不是 GAE，也不是 Aₜ 依赖 Aₜ₊₁。":
      "This is the actual training-backpropagation stage. The earlier returning signal only assigned credit to turns; it was not GAE, nor a dependence of Aₜ on Aₜ₊₁.",
    "当前显示 q；高亮终态 T3。base 对比所有候选的终态 q/p，各轴分开标准化。":
      "Showing q, with terminal T3 highlighted. base compares all candidates' terminal q/p, normalizing each axis separately.",
    "当前显示已收集的 q；各轮优势已完成，接下来进入有梯度 replay。":
      "Showing collected q scores. All advantages are ready; gradient-enabled replay follows.",
    "当前显示已收集的 q；候选共享输入，不共享各自的记忆快照。悬停可查看 p。":
      "Showing collected q scores. Candidates share inputs, not memory snapshots. Hover to inspect p.",
    "● 节点计算完成": "● Node computation complete",
    "→ 信号传递中": "→ Signal traveling",
    "重评中 · 不改写记忆": "Re-scoring · no memory update",
    "讲解结束 · 缩小后前往下一站":
      "Explanation complete · zoom out and move on",
    "旧 L2 · 本轮输入": "Old L2 · same input",
  };

  const messages = [
    ["候选 {0} / 8", "Candidate {0} / 8"],
    ["候选 {0} · Turn {1}{2}", "Candidate {0} · Turn {1}{2}"],
    ["查看 Turn {0} 的计算", "Inspect the computation for Turn {0}"],
    ["步骤 {0}：{1}", "Step {0}: {1}"],
    ["T{0} 评分", "T{0} Score"],
    ["T{0} 差分", "T{0} Diff"],
    ["初始 L1 · {0} 条", "Initial L1 · {0} facts"],
    ["新增 L1 · {0} 条", "New L1 · {0} facts"],
    ["TURN {0} · 评分", "TURN {0} · scoring"],
    ["TURN {0} · 同输入重评", "TURN {0} · same-input scoring"],
    ["TURN {0} · 优势合成", "TURN {0} · advantage"],
    ["TURN {0} · 生成与评分", "TURN {0} · generation & scoring"],
    ["即将写入 {0}", "Will write {0}"],
    ["本节点写入 {0}", "This node writes {0}"],
    ["到站将写入 {0}", "On arrival: write {0}"],
    [
      "累计 {0} 条事实 · 全部候选使用相同输入",
      "{0} facts in total · same input for all candidates",
    ],
    ["同一份 L1ₜ · {0} 条事实", "Same L1ₜ · {0} facts"],
    ["{0} 合规覆盖，{1} 合规对象", "Valid coverage: {0}; valid objects: {1}"],
    ["新增「{0}」：{1}（重复引用）", "Add “{0}”: {1} (duplicate references)"],
    ["新增「{0}」：{1}", "Add “{0}”: {1}"],
    ["删除「{0}」对象", "Remove “{0}”"],
    ["「{0}」维度：{1} → {2}", "“{0}” dimension: {1} → {2}"],
    ["「{0}」新增引用 {1}", "“{0}”: add references {1}"],
    ["「{0}」删除引用 {1}", "“{0}”: remove references {1}"],
    ["evidence: {0} · 本轮写入", "evidence: {0} · written this turn"],
    [
      "具体改动 · 新增 {0} / 更新 {1} / 删除 {2}",
      "Changes · add {0} / update {1} / remove {2}",
    ],
    [
      "明显错误：{0} 个对象违规；错误对象不计合规覆盖，q = {1}，r = {2}。",
      "Obvious error: {0} objects violate the rubric. Invalid objects do not count toward coverage; q = {1}, r = {2}.",
    ],
    [
      "{0} 对象校验通过；合规覆盖 {1}，剩余未覆盖事实不加分。",
      "{0} objects pass validation; valid coverage is {1}. Uncovered facts earn no credit.",
    ],
    [
      "违规对象 {0}；重复对象对 {1}",
      "Invalid objects: {0}; duplicate object pairs: {1}",
    ],
    [
      "原始质量差分 {0}；同输入差分 {1}。两者差别来自变化的输入锚点。",
      "Raw quality difference: {0}; same-input difference: {1}. The gap comes from changing input anchors.",
    ],
    [
      "GRPO 对照：本轮仅共享 base = {0}",
      "GRPO comparison: this turn only shares base = {0}",
    ],
    [
      "当前显示 Δq；高亮 T{0}。质量与惩罚的差分各用这一行的 8 个值标准化。悬停可查看 Δp。",
      "Showing Δq, with T{0} highlighted. Each difference axis uses the eight values in this row. Hover to inspect Δp.",
    ],
    ["{0}。节点计算完成。", "{0}. Node computation complete."],
  ];

  const fragments = {
    "抵达后展开本轮输入、具体改动与数值。":
      "On arrival, inspect this turn's inputs, changes, and values.",
    本节点将更新: "This node updates",
    "，其他已评分轮次不会重算。":
      "; previously scored turns are not recomputed.",
    "跟随光点 →": "Follow the signal →",
    同输入重评: "Same-input scoring",
    " · 本轮写入": " · written this turn",
    " · 尚未评分": " · not scored yet",
    抑制本轮动作: "Discourage this turn's action",
    增强本轮动作: "Reinforce this turn's action",
    "（重复引用）": " (duplicate references)",
    "；Δp": "; Δp",
    " · waiting": " · waiting",
  };

  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = messages.map(([source, target]) => {
    const keys = [...source.matchAll(/\{(\d+)\}/g)].map((match) => match[1]);
    const expression = source
      .split(/\{\d+\}/)
      .map(escape)
      .join("(.*?)");
    return { regex: new RegExp(`^${expression}$`), keys, target };
  });
  const orderedFragments = Object.entries(fragments).sort(
    (a, b) => b[0].length - a[0].length,
  );
  const originals = new WeakMap();
  const attributes = new WeakMap();

  function translate(value, depth = 0) {
    const key = normalize(value);
    if (english[key] !== undefined) return english[key];
    if (depth < 4) {
      for (const pattern of patterns) {
        const match = key.match(pattern.regex);
        if (!match) continue;
        const variables = Object.fromEntries(
          pattern.keys.map((id, i) => [id, translate(match[i + 1], depth + 1)]),
        );
        return pattern.target.replace(/\{(\d+)\}/g, (_, id) => variables[id]);
      }
    }
    let result = value;
    for (const [source, target] of orderedFragments)
      result = result.split(source).join(target);
    if (/[\u4e00-\u9fff]/.test(result)) {
      for (const [source, target] of Object.entries(english)
        .filter(([source]) => source.length < 24)
        .sort((a, b) => b[0].length - a[0].length))
        result = result.split(source).join(target);
    }
    return result;
  }

  function translateTracked(current, record) {
    const source =
      record && current === record.output ? record.source : current;
    let output = translate(source);
    if (output !== source) {
      const leading = source.match(/^\s*/)[0];
      const trailing = source.match(/\s*$/)[0];
      output = leading + output.trim() + trailing;
    }
    return { source, output };
  }

  function apply(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement?.closest("script, style, noscript, [data-language]")
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue.trim()) continue;
      const record = translateTracked(node.nodeValue, originals.get(node));
      originals.set(node, record);
      if (node.nodeValue !== record.output) node.nodeValue = record.output;
    }
    const elements = root.querySelectorAll(
      "[aria-label], [title], [alt], meta[name='description']",
    );
    elements.forEach((element) => {
      const saved = attributes.get(element) || {};
      ["aria-label", "title", "alt", "content"].forEach((name) => {
        if (
          !element.hasAttribute(name) ||
          (name === "content" && element.tagName !== "META")
        )
          return;
        const record = translateTracked(
          element.getAttribute(name),
          saved[name],
        );
        saved[name] = record;
        if (element.getAttribute(name) !== record.output)
          element.setAttribute(name, record.output);
      });
      attributes.set(element, saved);
    });
  }

  window.KuaFuI18n = { apply, translate };
  document.documentElement.lang = "en";
  apply(document.documentElement);
})();
