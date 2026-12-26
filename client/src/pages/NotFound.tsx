import { PageShell } from "@/components/store/StoreChrome";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <PageShell
      title="Page not found"
      intro="The page you're looking for has moved or never existed."
    >
      <div className="container">
        <div className="empty-state">
          <h3>404</h3>
          <p>Let's get you back to the edit.</p>
          <Link href="/shop" className="button button-dark">
            Shop the edit <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
