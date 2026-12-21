import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center ">
      <h1 className="text-3xl font-semibold tracking-tight">404</h1>
      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for could not be found.
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Back to Home
      </Link>
    </div>
  );
}
