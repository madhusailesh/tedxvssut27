export default function Loader() {
  return (
    <div
      className="min-h-[calc(100svh-4rem)] w-full bg-black text-white flex flex-col items-center justify-center px-4"
      role="status"
      aria-label="Loading"
    >
      <style>{`
        @keyframes tedxPulse {
          0%, 100% { opacity: 0.45; transform: scale(0.96); }
          50% { opacity: 1; transform: scale(1.04); }
        }
        @keyframes tedxSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Soft Ambient Red Glow */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-full bg-red-600/20 blur-xl"
          style={{ animation: "tedxPulse 2s ease-in-out infinite" }}
        />

        {/* Smooth Outer Ring */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-full border-2 border-zinc-800 border-t-red-600"
          style={{ animation: "tedxSpin 0.9s cubic-bezier(0.5, 0.1, 0.5, 0.9) infinite" }}
        />

        {/* Center X */}
        <span
          className="text-2xl font-black text-red-600 tracking-tighter select-none"
          style={{ animation: "tedxPulse 2s ease-in-out infinite" }}
        >
          X
        </span>
      </div>

      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.28em] text-zinc-500">
        Loading
      </p>
    </div>
  );
}