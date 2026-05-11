export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-8 w-8 rounded-lg bg-gradient-hero shadow-glow">
        <div className="absolute inset-1 rounded-md bg-background flex items-center justify-center">
          <span className="text-sm font-black text-gradient" style={{ fontFamily: "Space Grotesk" }}>U</span>
        </div>
      </div>
      <span className="text-xl font-black tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
        URFAVE
      </span>
    </div>
  );
}
