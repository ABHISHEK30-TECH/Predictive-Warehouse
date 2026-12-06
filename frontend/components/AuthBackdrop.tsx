// A decorative background layer for the sign-in and register pages.
// It sits behind the card and does not receive clicks.
export function AuthBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Soft glows in two corners */}
      <div className="absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-blue-600/25 blur-3xl" />
      <div className="absolute -bottom-48 -right-32 h-[30rem] w-[30rem] rounded-full bg-indigo-500/20 blur-3xl" />

      {/* A faint grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* A dark vignette, so the edges stay calm and the card stays the focus */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(2,6,23,0.65)_100%)]" />
    </div>
  );
}
