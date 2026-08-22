import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

export default function LandingPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:py-24">
      <Logo size={56} />
      <h1 className="mt-6 text-3xl font-bold text-neutral-900 sm:text-4xl">
        Reconnect with your <span className="text-brand-600">hometown</span>
      </h1>
      <p className="mt-4 max-w-xl text-neutral-600">
        A focused space for people from the same city or village to stay connected, share
        updates, organize events, and keep local culture alive — wherever life takes you.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/register"
          className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-medium text-white hover:bg-brand-700"
        >
          Get started
        </Link>
        <Link
          to="/login"
          className="rounded-lg border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
