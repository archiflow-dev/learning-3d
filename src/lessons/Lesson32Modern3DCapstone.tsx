import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../App';

interface Lesson32Props {
  lang: Language;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onBackToPortal: () => void;
}

export const Lesson32Modern3DCapstone: React.FC<Lesson32Props> = ({
  lang,
  isCompleted,
  onToggleComplete,
  onBackToPortal
}) => {
  const isZh = lang === 'zh';
  const [activeTab, setActiveTab] = useState<1 | 2 | 3 | 4>(1);

  // Tab 1: 3D Gaussian Covariance Σ = R S S^T R^T & Jacobian J
  const [sx, setSx] = useState<number>(2.2);
  const [rotDeg, setRotDeg] = useState<number>(35);
  const [tz, setTz] = useState<number>(1.8);
  const mathCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2 Lab 1: Four 3D Representations (Mesh / Voxel / SDF / 3DGS)
  const [repMode, setRepMode] = useState<'mesh' | 'voxel' | 'sdf' | 'gs'>('sdf');
  const [rayAngle, setRayAngle] = useState<number>(18);
  const repCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2 Lab 2: 3DGS Alpha Compositor
  const [gsScale, setGsScale] = useState<number>(1.15);
  const [gsAlpha, setGsAlpha] = useState<number>(0.78);
  const [gsOrbit, setGsOrbit] = useState<number>(25);
  const splatCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 4 Game
  const [mission, setMission] = useState<1 | 2 | 3>(1);
  const [passed, setPassed] = useState<{ 1: boolean; 2: boolean; 3: boolean }>({ 1: false, 2: false, 3: false });
  const [m1Mode, setM1Mode] = useState<'raw_6dof' | 'rssrt'>('raw_6dof');
  const [m2Mode, setM2Mode] = useState<'unsorted' | 'radix_sorted'>('unsorted');
  const [m3Mode, setM3Mode] = useState<'fixed_step' | 'sphere_trace'>('fixed_step');
  const [gameFeedback, setGameFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const gameCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Draw Tab 1 Canvas
  useEffect(() => {
    if (activeTab !== 1) return;
    const canvas = mathCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 16);
    ctx.lineTo(W * 0.5, H - 16);
    ctx.stroke();

    const theta = (rotDeg * Math.PI) / 180;
    const sy = 0.7;

    // Left: 3D World Ellipsoid
    const lcx = W * 0.25;
    const lcy = H * 0.54;
    [1.6, 1.1, 0.6].forEach((m, idx) => {
      ctx.save();
      ctx.translate(lcx, lcy);
      ctx.rotate(-theta);
      ctx.beginPath();
      ctx.ellipse(0, 0, sx * 34 * m, sy * 34 * m, 0, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? 'rgba(99,102,241,0.16)' : idx === 1 ? 'rgba(99,102,241,0.3)' : 'rgba(129,140,248,0.5)';
      ctx.fill();
      ctx.strokeStyle = '#818cf8';
      ctx.stroke();
      ctx.restore();
    });

    // Right: Projected 2D Splat via Jacobian 1/tz
    const rcx = W * 0.75;
    const rcy = H * 0.54;
    const jScale = 1 / tz;
    [1.6, 1.1, 0.6].forEach((m, idx) => {
      ctx.save();
      ctx.translate(rcx, rcy);
      ctx.rotate(-theta);
      ctx.beginPath();
      ctx.ellipse(0, 0, sx * 52 * jScale * m, sy * 52 * jScale * m, 0, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? 'rgba(16,185,129,0.18)' : idx === 1 ? 'rgba(16,185,129,0.34)' : 'rgba(52,211,153,0.6)';
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.stroke();
      ctx.restore();
    });
  }, [activeTab, sx, rotDeg, tz]);

  // Draw Tab 2 Lab 1: Four 3D Representations
  useEffect(() => {
    if (activeTab !== 2) return;
    const canvas = repCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.58;
    const cy = H * 0.52;
    const R = 78;

    if (repMode === 'mesh') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 12; i++) {
        const a1 = (i / 12) * Math.PI * 2 + rayAngle * 0.02;
        const a2 = ((i + 1) / 12) * Math.PI * 2 + rayAngle * 0.02;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R);
        ctx.lineTo(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (repMode === 'voxel') {
      const cell = 18;
      for (let gy = cy - 90; gy <= cy + 90; gy += cell) {
        for (let gx = cx - 90; gx <= cx + 90; gx += cell) {
          const inside = Math.hypot(gx - cx, gy - cy) <= R;
          ctx.fillStyle = inside ? 'rgba(245,158,11,0.45)' : 'rgba(30,41,59,0.35)';
          ctx.fillRect(gx - 8, gy - 8, 16, 16);
        }
      }
    } else if (repMode === 'sdf') {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      const ox = 42;
      const oy = H * 0.54;
      const rad = (-rayAngle * Math.PI) / 180;
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      let t = 0;
      for (let s = 0; s < 6; s++) {
        const px = ox + dx * t;
        const py = oy + dy * t;
        const dist = Math.hypot(px - cx, py - cy) - R;
        if (dist < 2 || t > 380) break;
        ctx.strokeStyle = 'rgba(52,211,153,0.45)';
        ctx.beginPath();
        ctx.arc(px, py, dist, 0, Math.PI * 2);
        ctx.stroke();
        t += dist;
      }
      ctx.strokeStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + dx * t, oy + dy * t);
      ctx.stroke();
    } else {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + rayAngle * 0.02;
        const gx = cx + Math.cos(a) * R * 0.7;
        const gy = cy + Math.sin(a) * R * 0.7;
        ctx.fillStyle = 'rgba(16,185,129,0.45)';
        ctx.beginPath();
        ctx.ellipse(gx, gy, 28, 15, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [activeTab, repMode, rayAngle]);

  // Draw Tab 2 Lab 2: 3DGS Alpha Compositor
  useEffect(() => {
    if (activeTab !== 2) return;
    const canvas = splatCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const phi = (gsOrbit * Math.PI) / 180;
    const splats = [
      { x: -65, y: -12, z: -55, col: '244,63,94' },
      { x: 0, y: 10, z: 0, col: '16,185,129' },
      { x: 65, y: -8, z: 55, col: '56,189,248' }
    ]
      .map(sp => ({
        ...sp,
        xCam: sp.x * Math.cos(phi) - sp.z * Math.sin(phi),
        zCam: sp.x * Math.sin(phi) + sp.z * Math.cos(phi) + 210
      }))
      .sort((a, b) => b.zCam - a.zCam);

    splats.forEach(sp => {
      const p = 210 / sp.zCam;
      const sxPos = W * 0.5 + sp.xCam * p;
      const syPos = H * 0.52 + sp.y * p;
      ctx.fillStyle = `rgba(${sp.col},${gsAlpha})`;
      ctx.beginPath();
      ctx.ellipse(sxPos, syPos, 54 * gsScale * p, 28 * gsScale * p, phi * 0.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [activeTab, gsScale, gsAlpha, gsOrbit]);

  // Draw Tab 4 Game Canvas
  useEffect(() => {
    if (activeTab !== 4) return;
    const canvas = gameCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const ok =
      (mission === 1 && m1Mode === 'rssrt') ||
      (mission === 2 && m2Mode === 'radix_sorted') ||
      (mission === 3 && m3Mode === 'sphere_trace');

    ctx.fillStyle = ok ? '#34d399' : '#fb7185';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(
      ok ? 'CAPSTONE 3D FOUNDATION VERIFICATION PASS ✓' : 'COVARIANCE / DEPTH / SDF ARTIFACT DETECTED ✗',
      24,
      36
    );
  }, [activeTab, mission, m1Mode, m2Mode, m3Mode]);

  const verifyMission = () => {
    if (mission === 1) {
      if (m1Mode === 'rssrt') {
        setPassed(prev => ({ ...prev, 1: true }));
        setGameFeedback({
          ok: true,
          msg: isZh
            ? '✅ 关卡 1 通过！Σ = R(q)SSᵀR(q)ᵀ 保证 vᵀΣv = ||SᵀRᵀv||² ≥ 0 恒半正定，椭球绝不退化为双曲面！'
            : '✅ Mission 1 Passed! Factorizing Σ = R(q)SSᵀR(q)ᵀ guarantees positive semi-definiteness!'
        });
      } else {
        setGameFeedback({
          ok: false,
          msg: isZh
            ? '⚠️ 直接优化 6 自由度对称矩阵极易产生负特征值！请切换为 Σ = RSSᵀRᵀ 分解。'
            : '⚠️ Raw 6-DOF matrix optimization produces negative eigenvalues! Switch to Σ = RSSᵀRᵀ.'
        });
      }
    } else if (mission === 2) {
      if (m2Mode === 'radix_sorted') {
        setPassed(prev => ({ ...prev, 2: true }));
        setGameFeedback({
          ok: true,
          msg: isZh
            ? '✅ 关卡 2 通过！WebGPU 16×16 瓦片基数排序保证斑点严格由近及远累乘 T_i = ∏(1-α_j)！'
            : '✅ Mission 2 Passed! Tile-based Radix Sort enforces exact front-to-back transmittance!'
        });
      } else {
        setGameFeedback({
          ok: false,
          msg: isZh
            ? '⚠️ 未排序 α 混合会导致远景斑点错误盖住近景！请开启瓦片基数排序。'
            : '⚠️ Unsorted α-blending inverts depth occlusion! Enable Tile-Depth Radix Sort.'
        });
      }
    } else {
      if (m3Mode === 'sphere_trace') {
        setPassed(prev => ({ ...prev, 3: true }));
        setGameFeedback({
          ok: true,
          msg: isZh
            ? '✅ 关卡 3 通过！以符号距离 Δt = f_SDF(p) 推进的 Sphere Tracing 保证零穿模！恭喜圆满完成全部 32 课！🎉'
            : '✅ Mission 3 Passed! Exact SDF Sphere Tracing guarantees zero tunneling! Congratulations on completing all 32 Lessons! 🎉'
        });
      } else {
        setGameFeedback({
          ok: false,
          msg: isZh
            ? '⚠️ 固定大步长会穿透薄表面！请切换为 SDF Sphere Tracing。'
            : '⚠️ Fixed step size tunnels across thin surfaces! Switch to SDF Sphere Tracing.'
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
            <span>STAGE 6 · LESSON 32 · CAPSTONE FINALE</span>
            <span>·</span>
            <span>MODERN 3D FOUNDATION</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {isZh
              ? '现代 3D Foundation 终极贯通：glTF、WebGPU 与 3D Gaussian Splatting'
              : 'Modern 3D Foundation Capstone: glTF, WebGPU, SDF & 3D Gaussian Splatting'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {isZh
              ? '将全课程 32 讲的 3D 变换、四元数、透视雅可比、光栅化与球谐光照融会贯通，掌握 glTF/OpenUSD、WebGPU 与 3DGS'
              : 'Uniting all 32 lessons: 3D transforms, quaternions, perspective Jacobians, glTF/OpenUSD, WebGPU & 3D Gaussian Splatting'}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <a
            href="lessons/lesson-32.html"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition"
          >
            {isZh ? '↗ 独立全屏 HTML 实验室' : '↗ Standalone HTML Lab'}
          </a>
          <button
            onClick={onToggleComplete}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              isCompleted
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {isCompleted ? (isZh ? '✓ 已完成本课' : '✓ Completed') : isZh ? '○ 标记完成' : '○ Mark Complete'}
          </button>
          <button
            onClick={onBackToPortal}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 transition"
          >
            {isZh ? '← 返回目录' : '← Back'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800">
        {[
          { id: 1 as const, zh: '📐 1. 3Blue1Brown 3DGS 协方差与雅可比', en: '📐 1. 3Blue1Brown 3DGS Covariance & Jacobian' },
          { id: 2 as const, zh: '🔬 2. 双实验台 (四大表示法 + 3DGS 合成器)', en: '🔬 2. Dual Labs (4 Representations + 3DGS)' },
          { id: 3 as const, zh: '🎥 3. glTF / OpenUSD / WebGPU 与 32 课融通', en: '🎥 3. glTF / USD / WebGPU & 32-Lesson Map' },
          { id: 4 as const, zh: '🎮 4. 终极闯关：3D Foundation 总架构师 (3关)', en: '🎮 4. Finale Game: Chief 3D Architect (3 Missions)' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === t.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            {isZh ? t.zh : t.en}
          </button>
        ))}
      </div>

      {/* TAB 1 */}
      {activeTab === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="text-base font-bold text-indigo-300">
                {isZh
                  ? '1. 为什么 Σ = R(q)·S·Sᵀ·R(q)ᵀ 能保证协方差永远正定？'
                  : '1. Why Does Σ = R(q)·S·Sᵀ·R(q)ᵀ Guarantee PSD Covariance?'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isZh
                  ? '将第 3 课缩放矩阵 S 与第 4 课单位四元数旋转矩阵 R(q) 结合，把 3D 高斯椭球定义为单位球经 M=RS 的线性映像，则协方差 Σ = MMᵀ = RSSᵀRᵀ 对任意参数满足 vᵀΣv = ||SᵀRᵀv||² ≥ 0，在梯度下降中绝不出现负特征值！'
                  : 'Combining Lesson 3 scaling S and Lesson 4 quaternion rotation R(q) factors covariance as Σ = RSSᵀRᵀ, guaranteeing vᵀΣv = ||SᵀRᵀv||² ≥ 0 during optimization.'}
              </p>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h3 className="text-base font-bold text-emerald-300">
                {isZh
                  ? '2. 雅可比局部线性化投影 Σ\' = J·W·Σ·Wᵀ·Jᵀ'
                  : '2. Perspective Jacobian Projection Σ\' = J·W·Σ·Wᵀ·Jᵀ'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isZh
                  ? '透视投影除以深度 t_z 是非线性的。通过在椭球中心 t 处对透视映射求一阶雅可比导数矩阵 J，即可将 3D 协方差直接解析投影为 2D 屏幕高斯斑点 Σ\' = JWΣWᵀJᵀ，实现 200+ FPS 瓦片光栅化！'
                  : 'Taylor-expanding perspective projection at the ellipsoid center via Jacobian matrix J maps 3D covariance analytically to 2D screen covariance Σ\' = JWΣWᵀJᵀ.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <canvas
              ref={mathCanvasRef}
              width={540}
              height={280}
              className="w-full rounded-xl bg-slate-950 border border-slate-800"
            />
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-300">Scale s_x: {sx.toFixed(1)}</span>
                <input
                  type="range"
                  min={0.6}
                  max={2.8}
                  step={0.1}
                  value={sx}
                  onChange={e => setSx(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <span className="text-slate-300">Rotation θ: {rotDeg}°</span>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  step={1}
                  value={rotDeg}
                  onChange={e => setRotDeg(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </div>
              <div>
                <span className="text-slate-300">Depth t_z: {tz.toFixed(1)}m</span>
                <input
                  type="range"
                  min={1.0}
                  max={3.5}
                  step={0.1}
                  value={tz}
                  onChange={e => setTz(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2 */}
      {activeTab === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">
              {isZh ? '实验台 1：现代 3D 四大表示法同屏实验室' : 'Lab 1: Four 3D Representations Arena'}
            </h3>
            <canvas
              ref={repCanvasRef}
              width={480}
              height={250}
              className="w-full rounded-xl bg-slate-950 border border-slate-800"
            />
            <div className="grid grid-cols-4 gap-1.5 text-xs">
              {(['mesh', 'voxel', 'sdf', 'gs'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setRepMode(m)}
                  className={`py-1.5 rounded-lg font-bold border ${
                    repMode === m ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="text-xs">
              <span className="text-slate-300">Angle / SDF Ray: {rayAngle}°</span>
              <input
                type="range"
                min={-35}
                max={45}
                step={1}
                value={rayAngle}
                onChange={e => setRayAngle(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">
              {isZh ? '实验台 2：3D Gaussian Splatting 实时泼溅合成器' : 'Lab 2: Real-Time 3DGS Splatting Compositor'}
            </h3>
            <canvas
              ref={splatCanvasRef}
              width={480}
              height={250}
              className="w-full rounded-xl bg-slate-950 border border-slate-800"
            />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-300">Scale: {gsScale.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.05}
                  value={gsScale}
                  onChange={e => setGsScale(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <span className="text-slate-300">Alpha: {gsAlpha.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.2}
                  max={0.98}
                  step={0.02}
                  value={gsAlpha}
                  onChange={e => setGsAlpha(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <span className="text-slate-300">Orbit: {gsOrbit}°</span>
                <input
                  type="range"
                  min={-120}
                  max={120}
                  step={2}
                  value={gsOrbit}
                  onChange={e => setGsOrbit(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 */}
      {activeTab === 3 && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">
            {isZh
              ? 'glTF 2.0、OpenUSD、WebGPU 与全课程 32 讲融会贯通'
              : 'glTF 2.0, OpenUSD, WebGPU & The 32-Lesson Synthesis'}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isZh
              ? '本收官课将 Stage 1–6 的全部核心数学（四元数旋转、骨骼逆绑定矩阵、微表面 PBR、切线空间 TBN、透视雅可比与线性色彩管线）汇聚于现代工业标准 glTF 2.0、OpenUSD (LIVRPS)、WebGPU Compute 以及 3D Gaussian Splatting。'
              : 'This capstone unites all 6 Stages into modern industrial 3D standards: glTF 2.0, OpenUSD LIVRPS, WebGPU Compute, and 3D Gaussian Splatting.'}
          </p>
        </div>
      )}

      {/* TAB 4 */}
      {activeTab === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {isZh ? '🎮 现代 3D Foundation 总架构师' : '🎮 Chief 3D Foundation Architect'}
              </h3>
              <span className="text-xs font-mono text-emerald-400">
                {Object.values(passed).filter(Boolean).length} / 3
              </span>
            </div>

            <div className="flex gap-2">
              {([1, 2, 3] as const).map(m => (
                <button
                  key={m}
                  onClick={() => {
                    setMission(m);
                    setGameFeedback(null);
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                    mission === m
                      ? 'bg-indigo-600 text-white border-indigo-400'
                      : passed[m]
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {isZh ? `关卡 ${m}` : `Mission ${m}`} {passed[m] ? '✓' : ''}
                </button>
              ))}
            </div>

            {mission === 1 && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setM1Mode('raw_6dof')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m1Mode === 'raw_6dof' ? 'bg-rose-500/20 border-rose-500 text-rose-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  Raw 6-DOF Matrix Σ
                </button>
                <button
                  onClick={() => setM1Mode('rssrt')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m1Mode === 'rssrt' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  Σ = R(q)·S·Sᵀ·R(q)ᵀ
                </button>
              </div>
            )}

            {mission === 2 && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setM2Mode('unsorted')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m2Mode === 'unsorted' ? 'bg-rose-500/20 border-rose-500 text-rose-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  Unsorted Buffer
                </button>
                <button
                  onClick={() => setM2Mode('radix_sorted')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m2Mode === 'radix_sorted' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  Tile-Depth Radix Sort
                </button>
              </div>
            )}

            {mission === 3 && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setM3Mode('fixed_step')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m3Mode === 'fixed_step' ? 'bg-rose-500/20 border-rose-500 text-rose-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  Fixed Step Δt = 0.45
                </button>
                <button
                  onClick={() => setM3Mode('sphere_trace')}
                  className={`p-2.5 rounded-xl border font-mono ${
                    m3Mode === 'sphere_trace' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  SDF Sphere Tracing
                </button>
              </div>
            )}

            <button
              onClick={verifyMission}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              {isZh ? '⚡ 验证终极 3D Foundation 管线' : '⚡ Verify Capstone Pipeline'}
            </button>

            {gameFeedback && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  gameFeedback.ok
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                }`}
              >
                {gameFeedback.msg}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
            <canvas
              ref={gameCanvasRef}
              width={560}
              height={280}
              className="w-full rounded-xl bg-slate-950 border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};
