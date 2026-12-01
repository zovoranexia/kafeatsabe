import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="section grid min-h-[70vh] place-content-center text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-6xl font-semibold">Kafe Atsabe</h1>
      <p className="mt-4 text-espresso-soft">This page could not be found.</p>
      <Link href="/" className="btn btn-primary mx-auto mt-8">← Home</Link>
    </div>
  );
}
