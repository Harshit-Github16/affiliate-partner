import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#142423] px-4 text-center text-white">
      <h1 className="text-3xl font-semibold tracking-tight text-white">404</h1>
      <p className="mt-2 text-sm text-white/65">
        The page you are looking for could not be found.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex items-center rounded-xl border border-[#3a4241] bg-[#273332] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3a4241]"
      >
        Back to Home
      </Link>
    </div>
  );
}
