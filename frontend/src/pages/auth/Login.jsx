
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#17262E] text-white flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl min-h-[650px] grid md:grid-cols-2 overflow-hidden rounded-2xl border border-[#365563]/70 bg-[#111E22] shadow-2xl">

        {/* Brand Panel */}
        <section className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-[#233A44] to-[#17262E]">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00DF72] flex items-center justify-center text-[#111E22] font-extrabold text-xl">
                S
              </div>
              <span className="text-2xl font-bold tracking-wide">
                Stock<span className="text-[#00DF72]">Square</span>
              </span>
            </div>

            <div className="mt-28">
              <p className="text-sm uppercase tracking-[0.25em] text-[#00DF72] font-semibold">
                Inventory Management
              </p>

              <h1 className="mt-5 text-4xl font-bold leading-tight">
                Manage your stock.
                <br />
                <span className="text-[#00DF72]">
                  Move your business forward.
                </span>
              </h1>

              <p className="mt-6 max-w-md text-[#AAB8BC] leading-7">
                A centralized workspace to manage products, monitor inventory,
                process orders and keep your team connected.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#365563] bg-[#111E22]/50 p-4">
              <p className="text-sm text-[#AAB8BC]">Inventory</p>
              <p className="mt-2 font-semibold">Stock Control</p>
            </div>

            <div className="rounded-xl border border-[#365563] bg-[#111E22]/50 p-4">
              <p className="text-sm text-[#AAB8BC]">Operations</p>
              <p className="mt-2 font-semibold">Order Management</p>
            </div>
          </div>
        </section>

        {/* Login Form */}
        <section className="flex items-center justify-center p-6 sm:p-10 md:p-12">
          <div className="w-full max-w-md">

            <div className="md:hidden mb-10 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00DF72] flex items-center justify-center text-[#111E22] font-extrabold text-xl">
                S
              </div>
              <span className="text-xl font-bold">
                Stock<span className="text-[#00DF72]">Square</span>
              </span>
            </div>

            <p className="text-sm font-semibold text-[#00DF72]">
              WELCOME BACK
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#AAB8BC]">
              Enter your credentials to access your workspace.
            </p>

            {error && (
              <div role="alert" className="mt-6 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 text-white placeholder:text-[#82949A] outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 pr-20 text-white placeholder:text-[#82949A] outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#00DF72]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#00DF72] px-4 py-3 font-bold text-[#111E22] transition hover:bg-[#00C965] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#AAB8BC]">
              New staff member?{' '}
              <Link to="/register" className="font-semibold text-[#00DF72] hover:underline">
                Create an account
              </Link>
            </p>

            <p className="mt-12 text-center text-xs text-[#82949A]">
              StockSquare · Inventory & Order Management
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
