
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      setSuccess(
        data.message || 'Registration successful. Your account is awaiting admin approval.'
      );

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#17262E] text-white flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl min-h-[700px] grid md:grid-cols-2 overflow-hidden rounded-2xl border border-[#365563]/70 bg-[#111E22] shadow-2xl">

        {/* Brand Panel */}
        <section className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-[#233A44] to-[#17262E]">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00DF72] flex items-center justify-center text-[#111E22] font-extrabold text-xl">
                S
              </div>
              <span className="text-2xl font-bold">
                Stock<span className="text-[#00DF72]">Square</span>
              </span>
            </div>

            <div className="mt-28">
              <p className="text-sm uppercase tracking-[0.25em] text-[#00DF72] font-semibold">
                Join StockSquare
              </p>

              <h1 className="mt-5 text-4xl font-bold leading-tight">
                One workspace.
                <br />
                <span className="text-[#00DF72]">
                  Better stock management.
                </span>
              </h1>

              <p className="mt-6 max-w-md text-[#AAB8BC] leading-7">
                Join your team to manage inventory, create orders and
                keep daily operations organized.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#365563] bg-[#111E22]/50 p-5">
            <p className="text-sm text-[#00DF72] font-semibold">
              ACCOUNT APPROVAL
            </p>
            <p className="mt-2 text-sm text-[#AAB8BC] leading-6">
              New staff accounts require administrator approval before
              access is granted.
            </p>
          </div>
        </section>

        {/* Registration Form */}
        <section className="flex items-center justify-center p-6 sm:p-10 md:p-12">
          <div className="w-full max-w-md">

            <div className="md:hidden mb-8 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00DF72] flex items-center justify-center text-[#111E22] font-extrabold text-xl">
                S
              </div>
              <span className="text-xl font-bold">
                Stock<span className="text-[#00DF72]">Square</span>
              </span>
            </div>

            <p className="text-sm font-semibold text-[#00DF72]">
              CREATE ACCOUNT
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              Join your workspace
            </h2>

            <p className="mt-3 text-sm text-[#AAB8BC]">
              Enter your details to request staff access.
            </p>

            {error && (
              <div role="alert" className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {success && (
              <div role="status" className="mt-5 rounded-lg border border-[#00DF72]/40 bg-[#00DF72]/10 p-4 text-sm text-[#00DF72]">
                {success}
                <p className="mt-2 text-[#AAB8BC]">
                  You can sign in after your administrator approves your account.
                </p>
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-7 space-y-4">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                  className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirm Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-xs font-semibold text-[#00DF72]"
                  >
                    {showPassword ? 'Hide passwords' : 'Show passwords'}
                  </button>
                </div>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  className="w-full rounded-lg border border-[#365563] bg-[#17262E] px-4 py-3 outline-none transition focus:border-[#00DF72] focus:ring-2 focus:ring-[#00DF72]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#00DF72] px-4 py-3 font-bold text-[#111E22] transition hover:bg-[#00C965] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#AAB8BC]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#00DF72] hover:underline">
                Sign in
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-[#82949A]">
              StockSquare · Inventory & Order Management
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
