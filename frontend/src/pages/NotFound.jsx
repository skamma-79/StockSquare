import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="min-h-screen bg-[#17262E] flex flex-col items-center justify-center text-white">
      <h1 className="text-6xl font-bold text-[#00DF72]">404</h1>

      <h2 className="mt-4 text-2xl font-semibold">Page Not Found</h2>

      <p className="mt-2 text-[#AAB8BC]">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-[#00DF72] px-6 py-3 font-semibold text-[#111E22]"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;