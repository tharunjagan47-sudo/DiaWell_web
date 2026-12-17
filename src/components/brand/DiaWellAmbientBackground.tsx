/**
 * Global Half-Screen Ambient Gradient Background.
 * Mirrors the Android app's DiaWellAmbientBackground signature aesthetic:
 * - Emerald/Teal top-left radial bloom
 * - Sky/Indigo/Royal Purple top-right radial bloom
 * - Broad horizontal top-half glow with subtle fluid drift
 * - Smooth atmospheric vertical fade into --dw-bg-canvas around mid-viewport
 */
export function DiaWellAmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none print:hidden"
    >
      {/* Ambient layer opacity matches Android glowAlpha (0.26 in light mode, 1.0 in dark mode) */}
      <div className="relative h-[58vh] min-h-[380px] w-full opacity-[0.28] transition-opacity duration-300 dark:opacity-100">
        {/* 1. Broad Top-Half Ambient Horizontal Glow */}
        <div
          className="dw-ambient-drift-a absolute -inset-x-[12%] top-0 h-[85%]"
          style={{
            background:
              'linear-gradient(90deg, rgba(4,120,87,0.68) 0%, rgba(14,116,144,0.52) 34%, rgba(30,58,138,0.48) 68%, rgba(88,28,135,0.52) 100%)',
          }}
        />

        {/* 2. High-saturation Top-Left Radial Bloom (Emerald & Vibrant Teal) */}
        <div
          className="dw-ambient-drift-a absolute -top-[28%] -left-[16%] h-[115%] w-[82%] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 38% 38%, rgba(16,185,129,0.74) 0%, rgba(13,148,136,0.52) 34%, rgba(6,78,59,0.22) 64%, transparent 82%)',
          }}
        />

        {/* 3. High-saturation Top-Right Radial Bloom (Sky, Indigo & Royal Purple) */}
        <div
          className="dw-ambient-drift-b absolute -top-[24%] -right-[16%] h-[115%] w-[84%] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 60% 38%, rgba(56,189,248,0.36) 0%, rgba(99,102,241,0.52) 28%, rgba(124,58,237,0.58) 54%, rgba(59,7,100,0.22) 74%, transparent 88%)',
          }}
        />

        {/* 4. Subtle central floating aura node */}
        <div
          className="dw-ambient-pulse absolute top-[4%] left-[18%] h-[78%] w-[64%] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(6,95,70,0.38) 0%, rgba(30,27,75,0.28) 52%, transparent 80%)',
          }}
        />

        {/* 5. Smooth atmospheric diffusion fading seamlessly into theme canvas around mid-screen */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, transparent 24%, color-mix(in srgb, var(--dw-bg-canvas) 38%, transparent) 52%, color-mix(in srgb, var(--dw-bg-canvas) 86%, transparent) 78%, var(--dw-bg-canvas) 100%)',
          }}
        />
      </div>
    </div>
  )
}
