import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center p-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <p className="eyebrow text-gold-soft">404</p>
        <Link href="/" className="btn-ghost">
          BUTIII
        </Link>
      </div>
    </main>
  );
}
