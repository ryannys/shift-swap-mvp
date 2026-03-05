"use client";

export default function WaveBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-black" />
      <div className="animate-wave absolute -top-20 -left-20 w-[600px] h-[350px] rounded-full opacity-20"
        style={{ background: "radial-gradient(ellipse at center, rgba(59,130,246,0.4) 0%, transparent 70%)", filter: "blur(80px)" }}
      />
      <div className="animate-wave-slow absolute top-0 right-0 w-[400px] h-[250px] rounded-full opacity-15"
        style={{ background: "radial-gradient(ellipse at center, rgba(37,99,235,0.3) 0%, transparent 70%)", filter: "blur(60px)" }}
      />
    </div>
  );
}
