/* Milanjyoti Ray — Content-Driven Motion Graphics & Interactive Digit Lab
   1. Hero waterline telemetry + raga acoustic wave
   2. Scroll-scrubbed 4-chapter Practice Canvas (CrashLab telemetry -> MNIST centroid -> TF-IDF/Agent vectors -> Raga resonance)
   3. Live interactive MNIST-style drawing pad with real center-of-mass preprocessing & cosine similarity readout */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  /* ---------------------------------------------------------------
     1. HERO WATERLINE WAVE (Flight altitude + acoustic guitar string)
     --------------------------------------------------------------- */
  const heroWave = document.getElementById('hero-wave');
  if (heroWave) {
    const ctx = heroWave.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = heroWave.clientWidth;
      h = heroWave.clientHeight;
      heroWave.width = Math.max(1, Math.floor(w * dpr));
      heroWave.height = Math.max(1, Math.floor(h * dpr));
    };

    const drawHeroWave = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const midY = h * 0.5;
      const scrollRatio = clamp(window.scrollY / Math.max(window.innerHeight, 1));
      const amp = (window.__ragaPlaying ? 22 : 11) * (1 + scrollRatio * 0.4);

      // Subtle horizon baseline
      ctx.strokeStyle = 'rgba(160, 134, 114, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Primary harmonic / flight-trace wave
      ctx.strokeStyle = 'rgba(160, 134, 114, 0.95)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const nx = x / Math.max(w, 1);
        const env = Math.sin(nx * Math.PI);
        const y = midY
          + Math.sin(nx * 14 + t * 1.1) * amp * env
          + Math.sin(nx * 29 - t * 0.7) * (amp * 0.28) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary counter-phase telemetry echo
      ctx.strokeStyle = 'rgba(242, 242, 242, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const nx = x / Math.max(w, 1);
        const env = Math.sin(nx * Math.PI);
        const y = midY
          - Math.sin(nx * 9 + t * 0.85 + 0.9) * (amp * 0.65) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

    // Render crisp altitude/telemetry ticks along the horizon
      ctx.strokeStyle = 'rgba(160, 134, 114, 0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 12; i++) {
        const tx = (w / 12) * i;
        ctx.beginPath();
        ctx.moveTo(tx, midY - 4);
        ctx.lineTo(tx, midY + 4);
        ctx.stroke();
      }

      if (!reduced) {
        t += window.__ragaPlaying ? 0.032 : 0.015;
        requestAnimationFrame(drawHeroWave);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    drawHeroWave();
  }

  /* ---------------------------------------------------------------
     2. SCROLL-SCRUBBED 4-CHAPTER PRACTICE MOTION GRAPHICS STAGE
     --------------------------------------------------------------- */
  const scene = document.getElementById('motion-lab');
  const canvas = document.getElementById('practice-canvas');
  const counterEl = document.getElementById('motion-counter');
  const chapters = [...document.querySelectorAll('.motion-chapter')];
  const jumpBtns = [...document.querySelectorAll('.chapter-btn')];

  if (scene && canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let targetP = 0;
    let smoothP = 0;
    let time = 0;
    let activeChapter = -1;

    // Precompute deterministic 12x12 lattice for digit "7" & vector nodes
    const digit7 = [
      [1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1],
      [0,0,0,0,0,0,0,1,1,0],
      [0,0,0,0,0,0,1,1,0,0],
      [0,0,0,0,0,1,1,0,0,0],
      [0,0,0,0,1,1,0,0,0,0],
      [0,0,0,1,1,0,0,0,0,0],
      [0,0,0,1,1,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0],
      [0,0,1,0,0,0,0,0,0,0]
    ];

    const vectorNodes = [
      { x: -0.34, y: -0.18, label: 'Query', main: true },
      { x: -0.05, y: -0.28, label: 'LLM Reason', main: true },
      { x: 0.28, y: -0.16, label: 'Web Search', main: false },
      { x: 0.34, y: 0.18, label: 'Code Sandbox', main: false },
      { x: -0.02, y: 0.22, label: 'TF-IDF Match', main: true },
      { x: -0.32, y: 0.14, label: 'Cosine 0.91', main: false },
      { x: 0.12, y: -0.02, label: 'Synthesis', main: true }
    ];

    const vectorEdges = [
      [0, 1], [1, 2], [1, 3], [1, 6], [0, 4], [4, 5], [4, 6], [2, 6], [3, 6], [5, 0]
    ];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = scene.querySelector('.motion-stage').clientWidth;
      h = scene.querySelector('.motion-stage').clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };

    const activateScene = () => {
      if (reduced) {
        scene.classList.remove('is-live');
        scene.classList.add('is-rest');
      } else {
        scene.classList.add('is-live');
        scene.classList.remove('is-rest');
      }
      resize();
    };

    const setChapterUI = (idx) => {
      if (idx === activeChapter) return;
      activeChapter = idx;
      if (counterEl) counterEl.textContent = `${idx + 1} of 4`;
      chapters.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      jumpBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.setAttribute('aria-selected', String(i === idx));
      });
    };

    // Click chapter jump buttons to scroll directly to that chapter
    jumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jump || 0);
        if (reduced) {
          setChapterUI(idx);
          return;
        }
        const total = Math.max(1, scene.offsetHeight - window.innerHeight);
        const dest = scene.offsetTop + total * (idx / 3.2 + 0.04);
        window.scrollTo({ top: dest, behavior: 'smooth' });
      });
    });

    const drawTelemetry = (alpha, pLocal) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const cx = w * (w < 768 ? 0.5 : 0.62);
      const cy = h * (w < 768 ? 0.42 : 0.48);
      const span = Math.min(w * 0.58, 620);

      // Artificial horizon ring (CrashLab attitude indicator)
      const r = Math.min(w, h) * (w < 768 ? 0.28 : 0.25);
      const roll = Math.sin(time * 0.5 + pLocal * 2.4) * 0.16;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      ctx.strokeStyle = 'rgba(160, 134, 114, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Pitch ladder ticks
      for (let i = -3; i <= 3; i++) {
        const ty = i * (r * 0.24);
        const tw = i === 0 ? r * 0.95 : r * 0.36;
        ctx.strokeStyle = i === 0 ? 'rgba(160, 134, 114, 0.9)' : 'rgba(242, 242, 242, 0.26)';
        ctx.beginPath();
        ctx.moveTo(-tw, ty);
        ctx.lineTo(tw, ty);
        ctx.stroke();
      }
      ctx.restore();

      // Flight descent black-box trace across the screen
      const startX = cx - span * 0.6;
      const traceY = cy + r * 0.2;
      ctx.strokeStyle = 'rgba(242, 242, 242, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const maxX = startX + span * 1.2 * (0.35 + pLocal * 0.65);
      for (let x = startX; x <= maxX; x += 6) {
        const nx = (x - startX) / (span * 1.2);
        const descent = nx * nx * 58 - 28;
        const vib = Math.sin(nx * 32 - time * 2.6) * (6 + nx * 12);
        const y = traceY + descent + vib;
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Live tracking marker
      ctx.fillStyle = '#a08672';
      const headNx = 0.35 + pLocal * 0.65;
      const headX = startX + span * 1.2 * headNx;
      const headY = traceY + headNx * headNx * 58 - 28 + Math.sin(headNx * 32 - time * 2.6) * (6 + headNx * 12);
      ctx.beginPath();
      ctx.arc(headX, headY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle numeric telemetry readout
      ctx.fillStyle = 'rgba(242, 242, 242, 0.7)';
      ctx.font = '400 13px Newsreader, Georgia, serif';
      const alt = Math.round(lerp(36000, 14200, pLocal));
      const pitch = (Math.sin(time * 0.5 + pLocal * 2.4) * -4.2).toFixed(1);
      ctx.fillText(`ALT ${alt} ft   PITCH ${pitch}°`, cx - r, cy - r - 18);

      ctx.restore();
    };

    const drawVisionMatrix = (alpha, pLocal) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const cx = w * (w < 768 ? 0.5 : 0.64);
      const cy = h * (w < 768 ? 0.41 : 0.49);
      const cell = Math.min(Math.floor(Math.min(w, h) * 0.036), 28);
      const cols = digit7[0].length;
      const rows = digit7.length;
      const ox = cx - (cols * cell) / 2;
      const oy = cy - (rows * cell) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const on = digit7[r][c] === 1;
          const x = ox + c * cell;
          const y = oy + r * cell;
          const pulse = 0.5 + 0.5 * Math.sin(time * 2 + r * 0.4 + c * 0.25);
          if (on) {
            ctx.fillStyle = `rgba(160, 134, 114, ${lerp(0.62, 0.98, pulse * pLocal + 0.35)})`;
            ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
          } else {
            ctx.fillStyle = 'rgba(242, 242, 242, 0.06)';
            ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
          }
        }
      }

      // Center-of-mass crosshair sliding cleanly to the true centroid
      const targetX = ox + cols * cell * 0.51;
      const targetY = oy + rows * cell * 0.42;
      const mx = lerp(ox, targetX, smoothstep(0, 0.7, pLocal));
      const my = lerp(oy + rows * cell, targetY, smoothstep(0, 0.7, pLocal));

      ctx.strokeStyle = 'rgba(242, 242, 242, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx - 18, my);
      ctx.lineTo(mx + 18, my);
      ctx.moveTo(mx, my - 18);
      ctx.lineTo(mx, my + 18);
      ctx.stroke();

      ctx.fillStyle = 'rgba(242, 242, 242, 0.78)';
      ctx.font = '400 13px Newsreader, Georgia, serif';
      ctx.fillText('28×28 centroid lock  ·  p(7) = 0.98', ox, oy - 18);

      ctx.restore();
    };

    const drawVectorConstellation = (alpha, pLocal) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const cx = w * (w < 768 ? 0.5 : 0.64);
      const cy = h * (w < 768 ? 0.42 : 0.48);
      const spreadX = Math.min(w * 0.56, 620);
      const spreadY = Math.min(h * 0.46, 380);

      // Compute node positions with calm orbital drift
      const pts = vectorNodes.map((n, i) => ({
        x: cx + n.x * spreadX + Math.sin(time * 0.6 + i * 1.4) * 10,
        y: cy + n.y * spreadY + Math.cos(time * 0.5 + i * 1.1) * 10,
        label: n.label,
        main: n.main
      }));

      // Edges
      vectorEdges.forEach(([a, b], idx) => {
        const edgeP = clamp(pLocal * 1.4 - idx * 0.06);
        const pa = pts[a];
        const pb = pts[b];
        ctx.strokeStyle = 'rgba(160, 134, 114, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(lerp(pa.x, pb.x, edgeP), lerp(pa.y, pb.y, edgeP));
        ctx.stroke();

        // Moving signal pulse along each active edge
        const q = ((time * 0.32 + idx * 0.17) % 1);
        const sx = lerp(pa.x, pb.x, q);
        const sy = lerp(pa.y, pb.y, q);
        ctx.fillStyle = 'rgba(242, 242, 242, 0.78)';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Nodes & labels
      ctx.font = '400 13px Newsreader, Georgia, serif';
      pts.forEach((pt) => {
        ctx.fillStyle = pt.main ? '#a08672' : '#f2f2f2';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.main ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(242, 242, 242, 0.85)';
        ctx.fillText(pt.label, pt.x + 11, pt.y + 4);
      });

      ctx.restore();
    };

    const drawResonance = (alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const cx = w * (w < 768 ? 0.5 : 0.64);
      const cy = h * (w < 768 ? 0.42 : 0.49);
      const span = Math.min(w * 0.62, 680);

      // Six classical raga strings resonating with standing harmonic nodes
      for (let s = 0; s < 6; s++) {
        const yBase = cy + (s - 2.5) * 34;
        const amp = (window.__ragaPlaying ? 20 : 11) * (1 - Math.abs(s - 2.5) * 0.16);
        ctx.strokeStyle = s % 2 === 0 ? 'rgba(160, 134, 114, 0.85)' : 'rgba(242, 242, 242, 0.35)';
        ctx.lineWidth = s % 2 === 0 ? 1.5 : 1;
        ctx.beginPath();
        for (let x = 0; x <= span; x += 6) {
          const nx = x / span;
          const env = Math.sin(nx * Math.PI);
          const wave = Math.sin(nx * (s + 2) * Math.PI) * Math.sin(time * (1.2 + s * 0.18)) * amp * env;
          const px = cx - span / 2 + x;
          if (x === 0) ctx.moveTo(px, yBase + wave);
          else ctx.lineTo(px, yBase + wave);
        }
        ctx.stroke();
      }

      ctx.restore();
    };

    const renderFrame = () => {
      if (!reduced) {
        const rect = scene.getBoundingClientRect();
        const scrollable = Math.max(1, scene.offsetHeight - window.innerHeight);
        targetP = clamp(-rect.top / scrollable);
        smoothP = lerp(smoothP, targetP, 0.12);
      } else {
        smoothP = 0.2;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural backdrop tone shifts by chapter
      const p = smoothP;
      const a0 = 1 - smoothstep(0.20, 0.32, p);
      const a1 = smoothstep(0.19, 0.30, p) * (1 - smoothstep(0.49, 0.60, p));
      const a2 = smoothstep(0.47, 0.58, p) * (1 - smoothstep(0.75, 0.86, p));
      const a3 = smoothstep(0.74, 0.86, p);

      drawTelemetry(a0, clamp(p / 0.3));
      drawVisionMatrix(a1, clamp((p - 0.2) / 0.35));
      drawVectorConstellation(a2, clamp((p - 0.48) / 0.32));
      drawResonance(a3);

      const ch = p < 0.26 ? 0 : p < 0.54 ? 1 : p < 0.80 ? 2 : 3;
      setChapterUI(ch);

      time += window.__ragaPlaying ? 0.028 : 0.016;
      if (!reduced) requestAnimationFrame(renderFrame);
    };

    activateScene();
    window.addEventListener('resize', activateScene, { passive: true });
    renderFrame();
  }

  /* ---------------------------------------------------------------
     3. LIVE INTERACTIVE MNIST DIGIT & CENTER-OF-MASS LAB
     --------------------------------------------------------------- */
  const pad = document.getElementById('digit-pad');
  const matrixCanvas = document.getElementById('digit-matrix');
  const centroidOut = document.getElementById('centroid-readout');
  const topMatchOut = document.getElementById('top-match');
  const probList = document.getElementById('prob-list');
  const clearBtn = document.getElementById('pad-clear');
  const sampleBtn = document.getElementById('pad-sample');

  if (pad && matrixCanvas && probList) {
    const pCtx = pad.getContext('2d');
    const mCtx = matrixCanvas.getContext('2d');

    // Build probability bar DOM once
    const rowEls = [];
    for (let d = 0; d < 10; d++) {
      const li = document.createElement('li');
      li.className = 'prob-row';
      li.innerHTML = `<span>${d}</span><span class="prob-track"><span class="prob-fill"></span></span><span class="prob-pct">0%</span>`;
      probList.appendChild(li);
      rowEls.push({
        li,
        fill: li.querySelector('.prob-fill'),
        pct: li.querySelector('.prob-pct')
      });
    }

    // Generate clean 28x28 reference glyph vectors for cosine similarity
    const makeTemplate = (digit) => {
      const off = document.createElement('canvas');
      off.width = 28;
      off.height = 28;
      const c = off.getContext('2d');
      c.fillStyle = '#000';
      c.fillRect(0, 0, 28, 28);
      c.fillStyle = '#fff';
      c.font = '600 22px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(digit), 14, 15);
      const data = c.getImageData(0, 0, 28, 28).data;
      const vec = new Float32Array(784);
      for (let i = 0; i < 784; i++) vec[i] = data[i * 4] / 255;
      return centerAndNormalize(vec);
    };

    const centerAndNormalize = (vec) => {
      let sum = 0;
      let sx = 0;
      let sy = 0;
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const v = vec[y * 28 + x];
          sum += v;
          sx += x * v;
          sy += y * v;
        }
      }
      if (sum < 0.01) return { vec: new Float32Array(784), cx: 0.5, cy: 0.5, empty: true };
      const cx = sx / sum;
      const cy = sy / sum;
      const shiftX = Math.round(13.5 - cx);
      const shiftY = Math.round(13.5 - cy);

      const shifted = new Float32Array(784);
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const nx = x - shiftX;
          const ny = y - shiftY;
          if (nx >= 0 && nx < 28 && ny >= 0 && ny < 28) {
            shifted[y * 28 + x] = vec[ny * 28 + nx];
          }
        }
      }
      return { vec: shifted, cx: cx / 27, cy: cy / 27, empty: false };
    };

    const cosine = (a, b) => {
      let dot = 0;
      let na = 0;
      let nb = 0;
      for (let i = 0; i < 784; i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
      }
      if (na === 0 || nb === 0) return 0;
      return dot / (Math.sqrt(na) * Math.sqrt(nb));
    };

    const templates = Array.from({ length: 10 }, (_, d) => makeTemplate(d).vec);

    const clearPad = () => {
      pCtx.fillStyle = '#0b0b0b';
      pCtx.fillRect(0, 0, pad.width, pad.height);
    };

    const evaluate = () => {
      // Downsample 280x280 pad to 28x28
      const down = document.createElement('canvas');
      down.width = 28;
      down.height = 28;
      const dCtx = down.getContext('2d');
      dCtx.drawImage(pad, 0, 0, 28, 28);
      const img = dCtx.getImageData(0, 0, 28, 28).data;
      const raw = new Float32Array(784);
      for (let i = 0; i < 784; i++) raw[i] = Math.max(0, (img[i * 4] - 12) / 243);

      const res = centerAndNormalize(raw);
      if (centroidOut) {
        centroidOut.textContent = `Centroid: ${res.cx.toFixed(2)}, ${res.cy.toFixed(2)}`;
      }

      // Draw centered 28x28 matrix
      mCtx.fillStyle = '#0b0b0b';
      mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
      const cell = matrixCanvas.width / 28;
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const v = res.vec[y * 28 + x];
          if (v > 0.03) {
            mCtx.fillStyle = `rgba(242, 242, 242, ${clamp(v * 1.15)})`;
            mCtx.fillRect(x * cell, y * cell, cell - 0.5, cell - 0.5);
          }
        }
      }

      // Center crosshair on normalized output
      if (!res.empty) {
        mCtx.strokeStyle = 'rgba(160, 134, 114, 0.75)';
        mCtx.lineWidth = 1;
        mCtx.beginPath();
        mCtx.moveTo(matrixCanvas.width / 2 - 10, matrixCanvas.height / 2);
        mCtx.lineTo(matrixCanvas.width / 2 + 10, matrixCanvas.height / 2);
        mCtx.moveTo(matrixCanvas.width / 2, matrixCanvas.height / 2 - 10);
        mCtx.lineTo(matrixCanvas.width / 2, matrixCanvas.height / 2 + 10);
        mCtx.stroke();
      }

      if (res.empty) {
        if (topMatchOut) topMatchOut.textContent = 'Draw a digit';
        rowEls.forEach((r) => {
          r.li.classList.remove('is-top');
          r.fill.style.transform = 'scaleX(0)';
          r.pct.textContent = '0%';
        });
        return;
      }

      const rawScores = templates.map((tpl) => cosine(res.vec, tpl));
      // Softmax sharpening for clean readable probabilities
      const exps = rawScores.map((s) => Math.exp(s * 7.5));
      const sumExp = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sumExp);

      let best = 0;
      for (let i = 1; i < 10; i++) if (probs[i] > probs[best]) best = i;

      if (topMatchOut) topMatchOut.textContent = `Estimated: ${best}`;
      rowEls.forEach((r, i) => {
        r.li.classList.toggle('is-top', i === best);
        r.fill.style.transform = `scaleX(${probs[i].toFixed(3)})`;
        r.pct.textContent = `${Math.round(probs[i] * 100)}%`;
      });
    };

    const drawSampleDigit = (digit) => {
      clearPad();
      pCtx.strokeStyle = '#f2f2f2';
      pCtx.lineWidth = 22;
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      pCtx.beginPath();

      const paths = {
        7: [[72, 64], [208, 64], [122, 224]],
        3: [[90, 74], [182, 64], [190, 112], [132, 138], [194, 168], [184, 218], [86, 208]],
        8: [[140, 134], [96, 102], [106, 62], [174, 62], [186, 102], [140, 134], [88, 178], [102, 222], [178, 222], [192, 178], [140, 134]],
        2: [[84, 88], [128, 56], [190, 68], [190, 118], [84, 220], [202, 220]],
        5: [[194, 62], [96, 62], [92, 134], [166, 132], [194, 166], [176, 218], [88, 214]]
      };
      const pts = paths[digit] || paths[7];
      pCtx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) pCtx.lineTo(pts[i][0], pts[i][1]);
      pCtx.stroke();
      evaluate();
    };

    const sampleOrder = [7, 3, 2, 8, 5];
    let sampleIdx = 0;

    let drawing = false;
    let lastX = 0;
    let lastY = 0;

    const getPos = (e) => {
      const rect = pad.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * pad.width,
        y: ((e.clientY - rect.top) / rect.height) * pad.height
      };
    };

    pad.addEventListener('pointerdown', (e) => {
      drawing = true;
      pad.setPointerCapture(e.pointerId);
      const pos = getPos(e);
      lastX = pos.x;
      lastY = pos.y;
      pCtx.fillStyle = '#f2f2f2';
      pCtx.beginPath();
      pCtx.arc(pos.x, pos.y, 11, 0, Math.PI * 2);
      pCtx.fill();
      evaluate();
    });

    pad.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const pos = getPos(e);
      pCtx.strokeStyle = '#f2f2f2';
      pCtx.lineWidth = 22;
      pCtx.lineCap = 'round';
      pCtx.beginPath();
      pCtx.moveTo(lastX, lastY);
      pCtx.lineTo(pos.x, pos.y);
      pCtx.stroke();
      lastX = pos.x;
      lastY = pos.y;
      evaluate();
    });

    const endDraw = () => { drawing = false; };
    pad.addEventListener('pointerup', endDraw);
    pad.addEventListener('pointercancel', endDraw);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearPad();
        evaluate();
      });
    }

    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        sampleIdx = (sampleIdx + 1) % sampleOrder.length;
        drawSampleDigit(sampleOrder[sampleIdx]);
      });
    }

    // Initialize with a crisp sample digit 7
    drawSampleDigit(7);
  }
})();
