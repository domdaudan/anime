// Chép từ xưởng podcast-hoat-hinh: shorts-engine/engine (commit de8cf44, 07/12/2026, MIT), chuyển TS → JS bằng esbuild, không sửa logic. Không sửa tay file này.
// engine/math.ts
var clamp01 = (x) => Math.max(0, Math.min(1, x));

// engine/camera/index.ts
var glide = (u) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
var kickOffset = (kicks, t, fps = 30) => {
  let a = 0;
  for (const [t0, g] of kicks) {
    const n = Math.floor((t - t0) * fps + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export {
  glide,
  kickOffset
};
