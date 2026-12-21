export default function AuthLayout({ children }) {
  return (
    <div className="gp-auth-surface relative min-h-screen w-full overflow-hidden" data-page-enter>
      {/* Full-width subtle brand wordmark backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span data-float className="w-full whitespace-nowrap text-center text-[13.5vw] font-bold leading-none tracking-[-0.03em] text-slate-950/[0.055]">
          GrowPartner
        </span>
      </div>

      <div className="relative z-10 flex min-h-screen w-full items-center justify-center px-4 py-12">
        {children}
      </div>
    </div>
  );
}
