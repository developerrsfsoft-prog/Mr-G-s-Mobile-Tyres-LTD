import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarCheck } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';

export function NotFoundPage() {
  return (
    <>
      <SEOHead title="Page Not Found" noIndex />
      <section className="container-site py-28 text-center">
        <p className="font-display text-7xl font-extrabold text-brand-red">404</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase text-brand-charcoal">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-dark">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link to="/book" className="btn-primary">
            <CalendarCheck className="h-4 w-4" />
            <span>Book a Tyre Service</span>
          </Link>
        </div>
      </section>
    </>
  );
}
