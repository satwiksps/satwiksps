import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="file not-found">
        <h1>Page not found</h1>
        <Link href="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Go home
        </Link>
      </section>
    </main>
  );
}
