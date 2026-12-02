(() => {
  "use strict";

  const EPSILON = 1e-6;
  const FLOOR = 0.05;
  const ANCHOR_WEIGHT = 0.6;
  const FIXED_WEIGHT = 0.4;
  const facts = [
    { id: "F01", topic: "hiking", text: "周末参加近郊徒步" },
    { id: "F02", topic: "hiking", text: "选购轻量徒步鞋" },
    { id: "F03", topic: "photo", text: "比较便携相机" },
    { id: "F04", topic: "photo", text: "购买旅行镜头" },
    { id: "F05", topic: "coffee", text: "工作日自己制作手冲咖啡" },
    { id: "F06", topic: "coffee", text: "记录手冲配方" },
    { id: "F07", topic: "hiking", text: "报名周末徒步活动" },
    { id: "F08", topic: "photo", text: "为旅行选购相机背包" },
    { id: "F09", topic: "coffee", text: "定期购买手冲咖啡豆" },
    { id: "F10", topic: "hiking", text: "查询新的徒步路线" },
    { id: "F11", topic: "photo", text: "查看旅行摄影教程" },
    { id: "F12", topic: "coffee", text: "复用已有手冲配方" },
  ];
  const topics = {
    hiking: { name: "周末徒步", dimension: "interest_knowledge" },
    photo: { name: "旅行摄影器材", dimension: "task_consumption" },
    coffee: { name: "工作日手冲习惯", dimension: "scene_routine" },
  };
  const factById = Object.fromEntries(facts.map((fact) => [fact.id, fact]));
  const inputSizes = [6, 8, 10, 12];
  const plans = [
    [4, 6, 4, 9],
    [5, 7, 8, 10],
    [3, 5, 7, 8],
    [6, 7, 9, 11],
    [4, 6, 5, 7],
    [5, 5, 8, 9],
    [3, 4, 6, 7],
    [6, 8, 4, 8],
  ];
  const cases = plans.map((counts, candidate) =>
    counts.map((count, t) => {
      const selected = facts.slice(0, count);
      const invalid =
        (t === 2 && [0, 4, 7].includes(candidate)) ||
        (t === 3 && candidate === 4);
      const objects = Object.entries(topics).flatMap(([topic, info]) => {
        const evidence = selected
          .filter((fact) => fact.topic === topic)
          .map((fact) => fact.id);
        return evidence.length
          ? [
              {
                id: topic,
                name: info.name,
                dimension: invalid ? "entity_relation" : info.dimension,
                evidence,
              },
            ]
          : [];
      });
      if (invalid && candidate !== 4)
        objects.push({
          ...objects[0],
          id: "duplicate-hiking",
          evidence: [...objects[0].evidence],
        });
      return { objects, invalid };
    }),
  );

  function mergeMemory(previous, action) {
    const merged = new Map(
      previous.map((object) => [
        object.id,
        { ...object, evidence: [...object.evidence] },
      ]),
    );
    action.removed.forEach((id) => merged.delete(id));
    [...action.updated, ...action.added].forEach((object) =>
      merged.set(object.id, { ...object, evidence: [...object.evidence] }),
    );
    return [...merged.values()];
  }

  function memoryAction(previous, desired) {
    const before = new Map(previous.map((object) => [object.id, object]));
    const after = new Map(desired.map((object) => [object.id, object]));
    return {
      removed: previous
        .filter((object) => !after.has(object.id))
        .map((object) => object.id),
      added: desired.filter((object) => !before.has(object.id)),
      updated: desired.filter(
        (object) =>
          before.has(object.id) &&
          JSON.stringify(before.get(object.id)) !== JSON.stringify(object),
      ),
    };
  }

  function scoreMemory(objects, input) {
    const available = new Set(input.map((fact) => fact.id));
    const checked = objects.map((object) => {
      const expected =
        topics[object.id === "duplicate-hiking" ? "hiking" : object.id];
      const errors = [];
      if (!object.evidence.length) errors.push("缺少 evidence");
      if (object.evidence.some((id) => !factById[id]))
        errors.push("不存在的 fact ID");
      if (!expected || object.dimension !== expected.dimension)
        errors.push("维度错配");
      if (
        object.evidence.some(
          (id) =>
            factById[id] &&
            factById[id].topic !==
              (object.id === "duplicate-hiking" ? "hiking" : object.id),
        )
      )
        errors.push("证据主题错配");
      return { ...object, errors, valid: errors.length === 0 };
    });
    const duplicatePairs = [];
    for (let i = 0; i < checked.length; i++) {
      for (let j = i + 1; j < checked.length; j++) {
        const left = new Set(checked[i].evidence);
        const right = new Set(checked[j].evidence);
        if (
          left.size &&
          left.size === right.size &&
          [...left].every((id) => right.has(id))
        ) {
          duplicatePairs.push([checked[i].id, checked[j].id]);
          if (!checked[j].errors.includes("重复对象"))
            checked[j].errors.push("重复对象");
          checked[j].valid = false;
        }
      }
    }
    const cleanCount = checked.filter((object) => object.valid).length;
    const coveredIds = [
      ...new Set(
        checked
          .filter((object) => object.valid)
          .flatMap((object) => object.evidence)
          .filter((id) => available.has(id)),
      ),
    ];
    const anchor = input.length ? coveredIds.length / input.length : 0;
    const fixed = objects.length ? cleanCount / objects.length : 0;
    const badRatio = objects.length
      ? (objects.length - cleanCount) / objects.length
      : 0;
    const pairCount = (objects.length * (objects.length - 1)) / 2;
    const duplicateRatio = pairCount ? duplicatePairs.length / pairCount : 0;
    const structural = 0.6 * badRatio;
    const duplicate = 0.4 * duplicateRatio;
    const q = ANCHOR_WEIGHT * anchor + FIXED_WEIGHT * fixed;
    const p = structural + duplicate;
    return {
      anchor,
      fixed,
      q,
      p,
      reward: q - p,
      coveredIds,
      cleanCount,
      objectCount: objects.length,
      badRatio,
      duplicateRatio,
      duplicatePairs,
      structural,
      duplicate,
      checked,
    };
  }

  function normalize(values, floor = 0) {
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const std = Math.sqrt(
      values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
        values.length,
    );
    return {
      mean,
      std,
      gated: std <= floor,
      z: values.map((value) =>
        std <= floor ? 0 : (value - mean) / (std + EPSILON),
      ),
    };
  }

  function calculateDemo(gammaP = 1) {
    const trajectories = cases.map((candidate) => {
      let memory = [];
      const turns = candidate.map((item, t) => {
        const input = facts.slice(0, inputSizes[t]);
        const previous = memory;
        const action = memoryAction(previous, item.objects);
        memory = mergeMemory(previous, action);
        const score = scoreMemory(memory, input);
        const oldScore = scoreMemory(previous, input);
        const oldP =
          t === 0
            ? 0
            : scoreMemory(previous, facts.slice(0, inputSizes[t - 1])).p;
        return {
          ...score,
          input,
          previous,
          objects: memory,
          action,
          oldScore,
          oldAnchor: oldScore.anchor,
          oldFixed: oldScore.fixed,
          oldAtT: oldScore.q,
          oldP,
          dq: score.q - oldScore.q,
          dp: score.p - oldP,
          invalid: item.invalid,
          noChange:
            action.added.length +
              action.updated.length +
              action.removed.length ===
            0,
        };
      });
      return { turns };
    });
    const finalQ = normalize(
      trajectories.map((trajectory) => trajectory.turns[3].q),
    );
    const finalP = normalize(
      trajectories.map((trajectory) => trajectory.turns[3].p),
    );
    const turnStats = Array.from({ length: 4 }, (_, t) => ({
      q: normalize(
        trajectories.map((trajectory) => trajectory.turns[t].dq),
        FLOOR,
      ),
      p: normalize(
        trajectories.map((trajectory) => trajectory.turns[t].dp),
        FLOOR,
      ),
    }));
    trajectories.forEach((trajectory, i) => {
      trajectory.base = finalQ.z[i] - finalP.z[i];
      trajectory.turns.forEach((turn, t) => {
        turn.zq = turnStats[t].q.z[i];
        turn.zp = turnStats[t].p.z[i];
        turn.advantage = trajectory.base + turn.zq - gammaP * turn.zp;
      });
    });
    return { trajectories, finalQ, finalP, turnStats, gammaP };
  }

  if (typeof module !== "undefined" && module.exports)
    module.exports = {
      normalize,
      calculateDemo,
      scoreMemory,
      mergeMemory,
      facts,
      cases,
    };
  if (typeof document === "undefined") return;

  const $ = (id) => document.getElementById(id);
  const model = calculateDemo();
  const x = [100, 300, 500, 700];
  const f = (number, digits = 3) => Number(number).toFixed(digits);
  const signed = (number) => `${number < 0 ? "−" : "+"}${f(Math.abs(number))}`;
  const sceneList = [
    { kind: "rollout", turn: 0, label: "T0 评分", title: "从空记忆开始建库" },
    {
      kind: "rollout",
      turn: 1,
      label: "T1 评分",
      title: "新事实到达，更新记忆",
    },
    { kind: "cf", turn: 1, label: "T1 差分", title: "同一输入，重评旧记忆" },
    {
      kind: "rollout",
      turn: 2,
      label: "T2 评分",
      title: "质量与违规，分开记账",
    },
    { kind: "cf", turn: 2, label: "T2 差分", title: "只保留本轮真实增量" },
    { kind: "rollout", turn: 3, label: "T3 评分", title: "收集最后一轮的分数" },
    { kind: "cf", turn: 3, label: "T3 差分", title: "修复的价值，也应被看见" },
    { kind: "base", turn: 3, label: "base", title: "这条轨迹，整体好不好？" },
    { kind: "credit", turn: 3, label: "A₃", title: "把信用归还给 Turn 3" },
    { kind: "credit", turn: 2, label: "A₂", title: "不是每一轮都应被奖励" },
    { kind: "credit", turn: 1, label: "A₁", title: "同一轮，横向比较候选" },
    { kind: "credit", turn: 0, label: "A₀", title: "建库轮也有自己的优势" },
    { kind: "replay", turn: 0, label: "Replay", title: "用逐轮优势，更新策略" },
  ];
  const state = {
    scene: 0,
    selected: 0,
    arrived: true,
    playing: false,
    elapsed: 0,
    hold: 0,
    frame: null,
    lastTime: null,
    autoStarted: false,
    interacted: false,
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const travel = $("travel-path");
  const lit = $("travel-lit");
  const particle = $("particle");
  const motionToggle = $("motion-toggle");
  motionToggle.checked = !reducedMotion.matches;
  const motionEnabled = () => motionToggle.checked && !reducedMotion.matches;
  const speed = () => Number($("speed-select").value);
  const credits = ["A₀", "A₁", "A₂", "A₃"];
  const inputs = [
    "初始 L1 · 6 条",
    "新增 L1 · 2 条",
    "新增 L1 · 2 条",
    "新增 L1 · 2 条",
  ];
  const titles = [
    "Build memory",
    "Update memory",
    "Update memory",
    "Refine memory",
  ];

  $("signal-branches").innerHTML = x
    .map(
      (position) =>
        `<path class="node-branch" d="M${position} 109V143M${position} 410V430"/>`,
    )
    .join("");
  $("turn-nodes").innerHTML = x
    .map(
      (
        position,
        t,
      ) => `<g class="turn-node" id="turn-${t}" transform="translate(${position} 0)" tabindex="0" role="button" aria-label="查看 Turn ${t} 的计算">
    <text text-anchor="middle" y="65" class="svg-input">${inputs[t]}</text>
    <circle class="node-port" cy="109" r="5"/>
    <g class="node-body"><rect class="node-card" x="-70" y="143" width="140" height="94" rx="7"/>
      <text class="svg-node-turn" x="-55" y="166">TURN 0${t}</text>
      <text class="svg-node-title" x="-55" y="191">${titles[t]}</text>
      <text class="svg-node-description" x="-55" y="211">${t ? "old L2 → merge" : "empty L2 → build"}</text>
      <text class="svg-node-description" x="-55" y="226">→ new L2 snapshot</text>
    </g>
    <text class="svg-score-label" x="-55" y="257">QUALITY</text><text class="svg-q" id="q-${t}" x="-55" y="275">q —</text>
    <text class="svg-score-label" x="17" y="257">PENALTY</text><text class="svg-p" id="p-${t}" x="17" y="275">p —</text>
    <text class="svg-reward" id="r-${t}" text-anchor="middle" y="296">r = q − p · waiting</text>
    <g class="cf-note" id="cf-${t}"><rect x="-60" y="309" width="120" height="40" rx="5"/><text x="0" y="324" text-anchor="middle">旧 L2 · 本轮输入</text><text id="old-${t}" x="0" y="340" text-anchor="middle">q_old —</text></g>
    <rect x="-70" y="380" width="140" height="30" rx="15" class="credit-pill"/><text id="a-${t}" class="svg-credit" text-anchor="middle" y="399">${credits[t]} · waiting</text><circle class="credit-port" cy="430" r="4"/>
  </g>`,
    )
    .join("");

  $("scene-navigation").innerHTML = sceneList
    .map(
      (scene, index) =>
        `<button type="button" data-scene="${index}" aria-label="步骤 ${index + 1}：${scene.title}">${scene.label}</button>`,
    )
    .join("");

  function cancelFrame() {
    if (state.frame !== null) window.cancelAnimationFrame(state.frame);
    state.frame = null;
    state.lastTime = null;
  }

  function pathForScene(scene) {
    const t = scene.turn;
    if (scene.kind === "rollout")
      return `M${t === 0 ? 24 : x[t - 1]} 109H${x[t]}`;
    if (scene.kind === "cf")
      return `M${x[t]} 109H${x[t] + 86}V329H${x[t] + 62}`;
    if (scene.kind === "base") return "M700 109H815";
    if (scene.kind === "credit")
      return t === 3
        ? "M845 139V399Q845 430 814 430H700"
        : `M${x[t + 1]} 430H${x[t]}`;
    return "M100 430H24V109H815";
  }

  function placeParticle(progress) {
    const length = travel.getTotalLength();
    const point = travel.getPointAtLength(
      length * Math.max(0, Math.min(1, progress)),
    );
    particle.setAttribute("transform", `translate(${point.x} ${point.y})`);
    particle.style.display = motionEnabled() ? "" : "none";
    lit.style.strokeDasharray = `${length}`;
    lit.style.strokeDashoffset = `${length * (1 - progress)}`;
  }

  function scoreStep(label, math, value, axis, note = "") {
    return `<div class="calc-step"><div class="calc-label">${label}</div><div class="calc-math">${math}</div><div class="calc-value calc-${axis}">${value}</div>${note ? `<small>${note}</small>` : ""}</div>`;
  }

  function objectMarkup(score, action, before = false) {
    if (!score.checked.length)
      return '<p class="empty-memory">空 L2 · 尚未建库</p>';
    return score.checked
      .map((object) => {
        const modified = before
          ? false
          : [...action.updated, ...action.added].some(
              (item) => item.id === object.id,
            );
        return `<li class="memory-object ${object.valid ? "valid-object" : "invalid-object"} ${modified ? "changed-object" : ""}"><div><b>${object.name}</b><span>${object.valid ? "校验通过" : object.errors.join(" / ")}</span></div><code>${object.dimension}</code><small>evidence: ${object.evidence.join(", ")}${modified ? " · 本轮写入" : ""}</small></li>`;
      })
      .join("");
  }

  function changeMarkup(turn) {
    const before = new Map(turn.previous.map((object) => [object.id, object]));
    const lines = [];
    turn.action.added.forEach((object) =>
      lines.push(
        `新增「${object.name}」：${object.evidence.join(", ")}${object.id.startsWith("duplicate") ? "（重复引用）" : ""}`,
      ),
    );
    turn.action.removed.forEach((id) =>
      lines.push(`删除「${before.get(id).name}」对象`),
    );
    turn.action.updated.forEach((object) => {
      const old = before.get(object.id);
      if (old.dimension !== object.dimension)
        lines.push(
          `「${object.name}」维度：${old.dimension} → ${object.dimension}`,
        );
      const added = object.evidence.filter((id) => !old.evidence.includes(id));
      const removed = old.evidence.filter(
        (id) => !object.evidence.includes(id),
      );
      if (added.length)
        lines.push(`「${object.name}」新增引用 ${added.join(", ")}`);
      if (removed.length)
        lines.push(`「${object.name}」删除引用 ${removed.join(", ")}`);
    });
    return `<ul class="change-list">${lines.length ? lines.map((line) => `<li>${line}</li>`).join("") : "<li>无改动：旧、新 L2 完全相同。同输入差分为 0。</li>"}</ul>`;
  }

  function valueChange(label, before, after, axis, help) {
    return `<div class="value-change value-${axis}"><small>${label}</small><div><span>${f(before)}</span><i>→</i><strong>${f(after)}</strong></div><small>${help}</small></div>`;
  }

  function renderFocus() {
    const scene = sceneList[state.scene];
    const trajectory = model.trajectories[state.selected];
    const turn = trajectory.turns[scene.turn];
    const target =
      scene.kind === "base"
        ? "base"
        : scene.kind === "credit"
          ? credits[scene.turn]
          : scene.kind === "replay"
            ? "参数梯度"
            : scene.kind === "cf"
              ? `Δq${scene.turn} / Δp${scene.turn}`
              : `q${scene.turn} / p${scene.turn} / r${scene.turn}`;
    const focus = $("node-focus");
    focus.classList.toggle("in-transit", !state.arrived);
    focus.classList.toggle("arrived", state.arrived);
    $("stop-label").textContent =
      scene.kind === "base"
        ? "GROUP BASELINE · 终态比较"
        : scene.kind === "replay"
          ? "REPLAY · 策略更新"
          : `TURN ${scene.turn} · ${scene.kind === "cf" ? "同输入重评" : scene.kind === "credit" ? "优势合成" : "生成与评分"}`;
    $("stop-status").textContent = state.arrived
      ? "已到站 · 正在讲解"
      : "缩小总览 · 光点前往此站";
    $("focus-badge").textContent =
      scene.kind === "base"
        ? "BASE"
        : scene.kind === "replay"
          ? "REPLAY"
          : `TURN ${scene.turn}`;
    $("focus-title").textContent = state.arrived
      ? "节点放大详解"
      : "即将到达的节点";
    $("focus-write").textContent =
      `${state.arrived ? "本节点写入" : "到站将写入"} ${target}`;
    if (!state.arrived) {
      $("focus-content").innerHTML =
        `<div class="focus-pending"><span>跟随光点 →</span>抵达后展开本轮输入、具体改动与数值。<br>本节点将更新 <b>${target}</b>，其他已评分轮次不会重算。</div>`;
      return;
    }
    if (scene.kind === "base") {
      $("focus-content").innerHTML =
        `<p class="focus-summary">不改动任何 L2，只比较候选终态。为当前候选写入轨迹基线。</p><div class="write-equation">base = ${f(model.finalQ.z[state.selected])} − (${f(model.finalP.z[state.selected])}) = <strong>${signed(trajectory.base)}</strong></div><p class="focus-caveat">基线描述整体相对位置，不是当前对象的正确性得分。它将在各轮共享。</p>`;
      return;
    }
    if (scene.kind === "replay") {
      $("focus-content").innerHTML =
        `<p class="focus-summary">所有评分和优势已固定，此阶段不再改写 q / p / A。</p><div class="replay-values">${trajectory.turns.map((item, t) => `<span>Turn ${t}<b>${credits[t]} ${signed(item.advantage)}</b></span>`).join("")}</div><p class="focus-caveat">逐轮重新前向与反向，累积参数梯度；最后一次 optimizer step。</p>`;
      return;
    }
    const prior = scene.turn
      ? trajectory.turns[scene.turn - 1]
      : { q: 0, p: 0, reward: 0 };
    const newFacts = turn.input.slice(
      scene.turn ? inputSizes[scene.turn - 1] : 0,
    );
    let content = `<div class="focus-input"><span>本轮新增输入</span>${newFacts.map((fact) => `<p><code>${fact.id}</code> ${fact.text}</p>`).join("")}<small>累计 ${turn.input.length} 条事实 · 全部候选使用相同输入</small></div>`;
    if (scene.kind === "cf") {
      content += `<div class="same-input-compare"><div class="same-input-source">同一份 L1ₜ · ${turn.input.length} 条事实</div><div class="compare-scores"><div><small>↓ 重评旧 L2 · 不重新生成</small><strong>q_old@t = ${f(turn.oldAtT)}</strong><span>${turn.oldScore.coveredIds.length}/${turn.input.length} 合规覆盖，${turn.oldScore.cleanCount}/${turn.oldScore.objectCount || 0} 合规对象</span></div><div><small>↓ 评价更新后的新 L2</small><strong>q_new = ${f(turn.q)}</strong><span>${turn.coveredIds.length}/${turn.input.length} 合规覆盖，${turn.cleanCount}/${turn.objectCount} 合规对象</span></div></div><p>Δq = ${f(turn.q)} − ${f(turn.oldAtT)} = <b>${signed(turn.dq)}</b>；Δp = ${f(turn.p)} − ${f(turn.oldP)} = <b>${signed(turn.dp)}</b></p></div>`;
      content += `<p class="focus-caveat">本节点只重评、相减，不更改记忆。变化锚点分母统一；固定对象校验分不随新输入变化。</p>`;
    } else if (scene.kind === "credit") {
      content += `<div class="credit-breakdown"><span>本轮原始净增量 <b>${signed(turn.dq - turn.dp)}</b></span><span>标准化局部信用 <b>${signed(turn.zq - turn.zp)}</b></span><span>轨迹基线 <b>${signed(trajectory.base)}</b></span><strong class="${turn.advantage < 0 ? "credit-negative" : "credit-positive"}">${credits[scene.turn]} = ${signed(turn.advantage)} · ${turn.advantage < 0 ? "抑制本轮动作" : "增强本轮动作"}</strong></div><p class="focus-caveat">A 是相对训练权重，不是“输出正确率”或绝对奖励。公式未做人为裁剪。本算例全部明显错误输出均得到负 A。</p>`;
    } else {
      content += `<div class="value-changes">${valueChange("质量 q", prior.q, turn.q, "q", "新快照绝对质量")}${valueChange("惩罚 p", prior.p, turn.p, "p", "越高违规越多")}${valueChange("净奖励 r = q − p", prior.reward, turn.reward, "r", "不是 advantage A")}</div>`;
      content += `<div class="score-verdict ${turn.invalid ? "verdict-bad" : "verdict-good"}">${turn.invalid ? `明显错误：${turn.objectCount - turn.cleanCount}/${turn.objectCount} 个对象违规；错误对象不计合规覆盖，q = ${f(turn.q)}，r = ${signed(turn.reward)}。` : turn.noChange ? "本轮没有更新记忆；评分下降来自输入分母变化，下一步同输入差分为 0。" : `${turn.cleanCount}/${turn.objectCount} 对象校验通过；合规覆盖 ${turn.coveredIds.length}/${turn.input.length}，剩余未覆盖事实不加分。`}</div>`;
    }
    content += `<div class="memory-comparison"><div><h4>更新前 · 旧 L2</h4><ul>${objectMarkup(turn.oldScore, turn.action, true)}</ul></div><div><h4>更新后 · 新 L2 ${turn.invalid ? "<span>含错误</span>" : ""}</h4><ul>${objectMarkup(turn, turn.action)}</ul></div></div><details class="case-changes" open><summary>具体改动 · 新增 ${turn.action.added.length} / 更新 ${turn.action.updated.length} / 删除 ${turn.action.removed.length}</summary>${changeMarkup(turn)}</details>`;
    $("focus-content").innerHTML = content;
  }

  function renderCalculation() {
    const scene = sceneList[state.scene];
    const trajectory = model.trajectories[state.selected];
    const turn = trajectory.turns[scene.turn];
    $("calculation-kicker").textContent =
      `${String(state.scene + 1).padStart(2, "0")} / ${scene.kind === "base" ? "GROUP BASELINE" : scene.kind === "replay" ? "POLICY UPDATE" : `TURN ${scene.turn}`}`;
    $("calculation-title").textContent = scene.title;
    const descriptions = {
      rollout:
        "本轮先生成动作，再由确定性 merge 形成新 L2；质量 q 与惩罚 p 分开评分，rollout 不保留梯度。",
      cf: "同一份当前输入评分旧、新 L2。变化锚点通道做反事实差分，固定 L2 通道做原始差分；惩罚也做原始差分。",
      base: "8 条候选全部完成后，终态质量与惩罚分别做组内 z-score，再相减。基线在这条轨迹内共享。",
      credit:
        "比较同一 turn 的 8 个差分，分轴标准化，再与轨迹基线合成。γq = γp = 1；信用返回并非递推。",
      replay:
        "重新逐轮 encode → forward → loss → backward。参数梯度跨 turn 累积，最后一次 optimizer step；不是沿轨迹反传计算图。",
    };
    $("calculation-description").textContent = descriptions[scene.kind];
    if (!state.arrived) {
      $("calculation-content").innerHTML =
        '<div class="arrival-wait"><strong>· · ·</strong>信号正在流线中传递<br>到达节点后展开计算</div>';
      $("calculation-note").textContent =
        "光点的位置代表信号传递进度；计算发生在抵达节点之后。";
      return;
    }
    let content = "";
    let note = "";
    if (scene.kind === "rollout") {
      content =
        scoreStep(
          "01 / QUALITY · q",
          `0.6 × (${turn.coveredIds.length}/${turn.input.length})<br>+ 0.4 × (${turn.cleanCount}/${turn.objectCount})`,
          `q = ${f(turn.q)}`,
          "q",
          "合规覆盖率 + 合规对象比例；错误对象不加分",
        ) +
        scoreStep(
          "02 / PENALTY · p",
          `0.6 × ${f(turn.badRatio)}<br>+ 0.4 × ${f(turn.duplicateRatio)}`,
          `p = ${f(turn.p)}`,
          "p",
          `违规对象 ${turn.objectCount - turn.cleanCount}/${turn.objectCount}；重复对象对 ${turn.duplicatePairs.length}/${(turn.objectCount * (turn.objectCount - 1)) / 2}`,
        ) +
        scoreStep(
          "03 / RAW NET REWARD · r",
          `${f(turn.q)} − ${f(turn.p)}`,
          `r = ${signed(turn.reward)}`,
          turn.reward < 0 ? "p" : "q",
          "这是快照净奖励，不是标准化训练优势 A",
        );
      note =
        "演示 rubric：q=0.6×合规事实覆盖率+0.4×合规对象比例；p=0.6×违规比例+0.4×完全重复对象对比例。系数仅用于教学，不等于论文完整 reward 权重。";
    } else if (scene.kind === "cf") {
      const oldQ = trajectory.turns[scene.turn - 1].q;
      content =
        scoreStep(
          "01 / OLD L2 AT CURRENT INPUT",
          `0.6 × ${f(turn.oldAnchor, 2)}<br>+ 0.4 × ${f(turn.oldFixed, 2)}`,
          `= ${f(turn.oldAtT)}`,
          "q",
          "旧 L2 不重新生成，只在本轮输入下重评",
        ) +
        scoreStep(
          "02 / QUALITY DIFFERENCE",
          `${f(turn.q)} − ${f(turn.oldAtT)}`,
          `Δq = ${signed(turn.dq)}`,
          "q",
        ) +
        scoreStep(
          "03 / PENALTY DIFFERENCE",
          `${f(turn.p)} − ${f(turn.oldP)}`,
          `Δp = ${signed(turn.dp)}`,
          "p",
        ) +
        `<div class="calc-conclusion">原始质量差分 ${signed(turn.q - oldQ)}；同输入差分 ${signed(turn.dq)}。两者差别来自变化的输入锚点。</div>`;
      note =
        "Δq = 0.6 × (新锚点分 − 旧快照本轮锚点分) + 0.4 × (新固定分 − 旧固定分)。p 只使用原始一阶差分。";
    } else if (scene.kind === "base") {
      const i = state.selected;
      content =
        scoreStep(
          "01 / FINAL QUALITY Z",
          `(${f(turn.q)} − ${f(model.finalQ.mean)})<br>÷ (${f(model.finalQ.std)} + ε)`,
          `zq = ${signed(model.finalQ.z[i])}`,
          "q",
        ) +
        scoreStep(
          "02 / FINAL PENALTY Z",
          `(${f(turn.p)} − ${f(model.finalP.mean)})<br>÷ (${f(model.finalP.std)} + ε)`,
          `zp = ${signed(model.finalP.z[i])}`,
          "p",
        ) +
        scoreStep(
          "03 / TRAJECTORY BASELINE",
          `${f(model.finalQ.z[i])}<br>− (${f(model.finalP.z[i])})`,
          `base = ${signed(trajectory.base)}`,
          "a",
        );
      note =
        "ε = 10⁻⁶；σ 使用总体标准差。本算例所有候选非空。论文的空轨迹排除、赋值与熔断规则不在本动画中模拟。";
    } else if (scene.kind === "credit") {
      const stats = model.turnStats[scene.turn];
      content =
        scoreStep(
          "01 / TURN-LEVEL QUALITY Z",
          `(${f(turn.dq)} − ${f(stats.q.mean)})<br>÷ (${f(stats.q.std)} + ε)`,
          `z(Δq) = ${signed(turn.zq)}`,
          "q",
          stats.q.gated
            ? "std ≤ 0.05，此轴置零"
            : "同 turn 的 8 条候选；不是沿时间标准化",
        ) +
        scoreStep(
          "02 / TURN-LEVEL PENALTY Z",
          `(${f(turn.dp)} − ${f(stats.p.mean)})<br>÷ (${f(stats.p.std)} + ε)`,
          `z(Δp) = ${signed(turn.zp)}`,
          "p",
          stats.p.gated ? "std ≤ 0.05，此轴置零" : "惩罚变化单独标准化",
        ) +
        `<div class="calc-step full"><div class="calc-label">03 / ASSIGN ADVANTAGE</div><div class="calc-math">${f(trajectory.base)} + (${f(turn.zq)})<br>− (${f(turn.zp)})</div><div class="calc-value calc-a">${credits[scene.turn]} = ${signed(turn.advantage)}</div><small>GRPO 对照：本轮仅共享 base = ${signed(trajectory.base)}</small></div>`;
      note =
        "显示值保留三位小数，实际计算使用未舍入值。正优势增强该轮动作，负优势抑制；标准化后的符号不等同于原始 Δq−Δp 的符号。";
    } else {
      content = `<div class="calc-step full"><div class="calc-label">01 / REPLAY EACH TURN</div>${trajectory.turns.map((item, t) => `<div class="calc-row"><span>Turn ${t} · ${credits[t]}</span><b>${signed(item.advantage)}</b></div>`).join("")}</div><div class="calc-step full"><div class="calc-label">02 / ACCUMULATE GRADIENTS</div><div class="calc-math">Σₜ Aₜ ∇ log π(aₜ | sₜ)</div><small>策略梯度方向示意；实际训练使用带 clipping / KL 等项的损失。</small></div><div class="calc-step full"><div class="calc-label">03 / ONE OPTIMIZER STEP</div><div class="calc-math">每轮 backward<br>最后一轮 step 一次</div></div>`;
      note =
        "这是真正的训练反传阶段。先前的反向光点只表示信用回到各轮，不是 GAE，也不是 Aₜ 依赖 Aₜ₊₁。";
    }
    $("calculation-content").innerHTML = content;
    $("calculation-note").textContent = note;
  }

  function knownTurnCount() {
    const scene = sceneList[state.scene];
    if (["base", "credit", "replay"].includes(scene.kind)) return 4;
    return scene.turn + (scene.kind === "rollout" && !state.arrived ? 0 : 1);
  }

  function renderMatrix() {
    const scene = sceneList[state.scene];
    const known = knownTurnCount();
    let html =
      '<span class="matrix-label">turn ↓</span>' +
      model.trajectories
        .map(
          (_, i) =>
            `<span class="matrix-label">${String(i + 1).padStart(2, "0")}${i === state.selected ? " ●" : ""}</span>`,
        )
        .join("");
    for (let t = 0; t < 4; t++) {
      html += `<span class="matrix-label">T${t}</span>`;
      model.trajectories.forEach((trajectory, i) => {
        const turn = trajectory.turns[t];
        const isCredit = scene.kind === "credit";
        const knownCell = t < known;
        const value = !knownCell
          ? "—"
          : isCredit
            ? signed(turn.dq)
            : f(turn.q, 2);
        const classes = [
          "matrix-cell",
          i === state.selected ? "selected" : "",
          t === scene.turn ? "active-row" : "",
          !knownCell ? "unknown" : "",
        ].join(" ");
        html += `<span class="${classes}" title="候选 ${i + 1} · Turn ${t}${knownCell ? ` · q=${f(turn.q)} · p=${f(turn.p)}${isCredit ? ` · Δq=${f(turn.dq)} · Δp=${f(turn.dp)}` : ""}` : " · 尚未评分"}">${value}</span>`;
      });
    }
    $("candidate-matrix").innerHTML = html;
    $("matrix-note").textContent =
      scene.kind === "base"
        ? "当前显示 q；高亮终态 T3。base 对比所有候选的终态 q/p，各轴分开标准化。"
        : scene.kind === "credit"
          ? `当前显示 Δq；高亮 T${scene.turn}。质量与惩罚的差分各用这一行的 8 个值标准化。悬停可查看 Δp。`
          : scene.kind === "replay"
            ? "当前显示已收集的 q；各轮优势已完成，接下来进入有梯度 replay。"
            : "当前显示已收集的 q；候选共享输入，不共享各自的记忆快照。悬停可查看 p。";
  }

  function renderScene() {
    const scene = sceneList[state.scene];
    const trajectory = model.trajectories[state.selected];
    const known = knownTurnCount();
    const kindLabels = {
      rollout: "FORWARD ROLLOUT",
      cf: "COUNTERFACTUAL DIFFERENCE",
      base: "TRAJECTORY BASELINE",
      credit: "RETURN & ASSIGN CREDIT",
      replay: "REPLAY · POLICY UPDATE",
    };
    document.querySelector(".explorer").dataset.phase = scene.kind;
    $("phase-label").textContent = kindLabels[scene.kind];
    $("scene-index").textContent = String(state.scene + 1).padStart(2, "0");
    $("candidate-name").textContent = `候选 ${state.selected + 1} / 8`;
    $("travel-status").textContent = state.arrived
      ? "● 节点计算完成"
      : "→ 信号传递中";
    $("base-node").classList.toggle("active", scene.kind === "base");
    x.forEach((_, t) => {
      const node = $(`turn-${t}`);
      node.classList.toggle(
        "active",
        scene.turn === t && scene.kind !== "base",
      );
      node.classList.toggle("completed", t < known);
      const active =
        scene.turn === t && !["base", "replay"].includes(scene.kind);
      node.classList.toggle("focused", active && state.arrived);
      node.classList.toggle(
        "dimmed",
        !active && state.arrived && scene.kind !== "replay",
      );
      node.classList.toggle(
        "updated",
        active && state.arrived && scene.kind === "rollout",
      );
      node.classList.toggle(
        "error-case",
        t < known && trajectory.turns[t].invalid,
      );
      const credited =
        scene.kind === "replay" ||
        (scene.kind === "credit" &&
          (t > scene.turn || (t === scene.turn && state.arrived)));
      node.classList.toggle("credited", credited);
      node.setAttribute("aria-pressed", String(active));
      $(`q-${t}`).textContent =
        t < known ? `q ${f(trajectory.turns[t].q, 2)}` : "q —";
      $(`p-${t}`).textContent =
        t < known ? `p ${f(trajectory.turns[t].p, 2)}` : "p —";
      $(`r-${t}`).textContent =
        t < known
          ? `r = ${signed(trajectory.turns[t].reward)}`
          : "r = q − p · waiting";
      $(`a-${t}`).textContent = credited
        ? `${credits[t]} ${signed(trajectory.turns[t].advantage)}`
        : `${credits[t]} · waiting`;
      $(`cf-${t}`).classList.toggle(
        "shown",
        scene.kind === "cf" && scene.turn === t,
      );
      $(`old-${t}`).textContent = state.arrived
        ? `q_old = ${f(trajectory.turns[t].oldAtT)}`
        : "重评中 · 不改写记忆";
    });
    document.querySelectorAll("[data-scene]").forEach((button) => {
      const index = Number(button.dataset.scene);
      button.classList.toggle("active", index === state.scene);
      button.classList.toggle("passed", index < state.scene);
      button.setAttribute(
        "aria-current",
        index === state.scene ? "step" : "false",
      );
    });
    $("previous-button").disabled = state.scene === 0;
    $("next-button").disabled = state.scene === sceneList.length - 1;
    $("progress-fill").style.width =
      `${((state.scene + (state.arrived ? 1 : 0)) / sceneList.length) * 100}%`;
    renderMatrix();
    renderCalculation();
    renderFocus();
    window.KuaFuI18n?.apply(document.querySelector(".explorer"));
  }

  function updatePlayButton() {
    $("play-button").innerHTML = state.playing
      ? "Ⅱ <span>暂停</span>"
      : `▶ <span>${state.scene === 12 && state.arrived ? "重新播放" : "播放流程"}</span>`;
    $("play-button").setAttribute(
      "aria-label",
      state.playing ? "暂停流程" : "播放流程",
    );
    $("play-button").setAttribute("aria-pressed", String(state.playing));
    window.KuaFuI18n?.apply(document.querySelector(".explorer-controls"));
  }

  function markArrival() {
    state.arrived = true;
    state.hold = 0;
    renderScene();
    $("announcement").textContent =
      `${sceneList[state.scene].title}。节点计算完成。`;
    window.KuaFuI18n?.apply($("announcement"));
  }

  function animate(time) {
    state.frame = null;
    const delta =
      state.lastTime === null ? 0 : Math.min(time - state.lastTime, 80);
    state.lastTime = time;
    if (!state.arrived) {
      state.elapsed += delta * speed();
      const duration = sceneList[state.scene].kind === "cf" ? 1100 : 850;
      const progress = Math.min(1, state.elapsed / duration);
      placeParticle(progress);
      $("progress-fill").style.width =
        `${((state.scene + progress * 0.55) / sceneList.length) * 100}%`;
      if (progress === 1) markArrival();
    } else {
      placeParticle(1);
      $("particle-halo").setAttribute(
        "opacity",
        String(0.55 + Math.sin(time / 230) * 0.18),
      );
      if (state.playing) {
        state.hold += delta * speed();
        const holdDuration =
          sceneList[state.scene].kind === "base" ? 3800 : 4500;
        const departing =
          state.scene < sceneList.length - 1 &&
          state.hold >= holdDuration - 650;
        $("node-focus").classList.toggle("departing", departing);
        if (departing) {
          document
            .querySelectorAll(".turn-node.focused")
            .forEach((node) => node.classList.remove("focused"));
          $("stop-status").textContent =
            window.KuaFuI18n?.translate("讲解结束 · 缩小后前往下一站") ??
            "讲解结束 · 缩小后前往下一站";
        }
        if (state.hold >= holdDuration) {
          if (state.scene === sceneList.length - 1) {
            state.playing = false;
            updatePlayButton();
          } else {
            goToScene(state.scene + 1);
            return;
          }
        }
      }
    }
    if (!state.arrived || state.playing)
      state.frame = window.requestAnimationFrame(animate);
    else state.lastTime = null;
  }

  function startFrame() {
    if (state.frame === null && !document.hidden)
      state.frame = window.requestAnimationFrame(animate);
  }

  function goToScene(index, animateTransition = true) {
    cancelFrame();
    state.scene = Math.max(0, Math.min(sceneList.length - 1, index));
    state.elapsed = 0;
    state.hold = 0;
    $("node-focus").classList.remove("departing");
    $("focus-content").scrollTop = 0;
    state.arrived = !animateTransition || !motionEnabled();
    const path = pathForScene(sceneList[state.scene]);
    travel.setAttribute("d", path);
    lit.setAttribute("d", path);
    lit.setAttribute(
      "stroke",
      sceneList[state.scene].kind === "credit" ? "#b2c5e1" : "#f0cf8a",
    );
    renderScene();
    placeParticle(state.arrived ? 1 : 0);
    updatePlayButton();
    if (!state.arrived || state.playing) startFrame();
    const activeButton = document.querySelector("[data-scene].active");
    if (state.interacted && activeButton) {
      const parent = activeButton.parentElement;
      if (
        activeButton.offsetLeft < parent.scrollLeft ||
        activeButton.offsetLeft + activeButton.offsetWidth >
          parent.scrollLeft + parent.clientWidth
      )
        parent.scrollLeft = activeButton.offsetLeft - parent.clientWidth / 2;
    }
  }

  function manualScene(index) {
    state.interacted = true;
    state.playing = false;
    goToScene(index);
  }

  $("play-button").addEventListener("click", () => {
    state.interacted = true;
    state.playing = !state.playing;
    if (state.playing) {
      if (state.scene === 12 && state.arrived) goToScene(0);
      else startFrame();
    } else cancelFrame();
    updatePlayButton();
  });
  $("previous-button").addEventListener("click", () =>
    manualScene(state.scene - 1),
  );
  $("next-button").addEventListener("click", () =>
    manualScene(state.scene + 1),
  );
  $("restart-button").addEventListener("click", () => {
    state.interacted = true;
    state.playing = true;
    goToScene(0);
  });
  $("scene-navigation").addEventListener("click", (event) => {
    const button = event.target.closest("[data-scene]");
    if (button) manualScene(Number(button.dataset.scene));
  });
  function selectTurn(event) {
    const node = event.target.closest(".turn-node");
    if (!node) return;
    const t = Number(node.id.split("-")[1]);
    const inCreditPhase = state.scene >= 8;
    manualScene(
      sceneList.findIndex(
        (scene) =>
          scene.turn === t &&
          scene.kind === (inCreditPhase ? "credit" : "rollout"),
      ),
    );
  }
  $("turn-nodes").addEventListener("click", selectTurn);
  $("turn-nodes").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectTurn(event);
    }
  });
  $("candidate-select").addEventListener("change", (event) => {
    state.interacted = true;
    state.selected = Number(event.target.value);
    renderScene();
  });
  motionToggle.addEventListener("change", () => {
    state.interacted = true;
    if (!motionEnabled() && !state.arrived) {
      markArrival();
      placeParticle(1);
      if (!state.playing) cancelFrame();
    } else placeParticle(state.arrived ? 1 : state.elapsed / 1700);
  });
  reducedMotion.addEventListener("change", () => {
    motionToggle.checked = !reducedMotion.matches;
    if (reducedMotion.matches) {
      state.playing = false;
      cancelFrame();
      goToScene(state.scene, false);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelFrame();
    else if (state.playing || !state.arrived) startFrame();
  });

  document.querySelectorAll("[data-shop]").forEach((button) =>
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-shop]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("selected", active);
        item.setAttribute("aria-pressed", String(active));
        $(`shop-${item.dataset.shop}`).hidden = !active;
      });
    }),
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting &&
            !state.interacted &&
            !reducedMotion.matches
          ) {
            if (!state.autoStarted) {
              state.autoStarted = true;
              state.playing = true;
              goToScene(0);
            } else if (
              !state.playing &&
              !(state.scene === sceneList.length - 1 && state.arrived)
            ) {
              state.playing = true;
              updatePlayButton();
              startFrame();
            }
          } else if (!entry.isIntersecting && state.playing) {
            state.playing = false;
            cancelFrame();
            updatePlayButton();
          }
        });
      },
      { threshold: 0, rootMargin: "-72px 0px -10% 0px" },
    );
    observer.observe($("method"));
    const navObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          document
            .querySelectorAll(".site-header nav a")
            .forEach((link) =>
              link.classList.toggle(
                "current",
                link.getAttribute("href") === `#${entry.target.id}`,
              ),
            );
        }),
      { rootMargin: "-10% 0px -55% 0px" },
    );
    ["overview", "method", "results", "evidence"].forEach((id) =>
      navObserver.observe($(id)),
    );
  }

  document.body.classList.add("js-ready");
  goToScene(0, false);
})();
