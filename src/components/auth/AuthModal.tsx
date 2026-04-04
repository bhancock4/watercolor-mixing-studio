import { useState, type FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function AuthModal() {
  const { showAuthModal, closeAuthModal, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(email, password);

    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else if (mode === 'signup') {
      setSignUpSuccess(true);
    }
  };

  const switchMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError('');
    setSignUpSuccess(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-warm-white rounded-2xl shadow-[0_8px_40px_rgba(61,34,88,0.25)] w-full max-w-md mx-4 overflow-hidden">
        {/* Purple header */}
        <div className="relative bg-gradient-to-r from-purple-dark via-purple-deep to-purple-dark px-8 py-6">
          <div className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(201,152,46,0.6) 30%, rgba(240,217,122,0.8) 50%, rgba(201,152,46,0.6) 70%, transparent 95%)' }}
          />
          <h2 className="text-xl font-display font-medium text-white/95 tracking-wide">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-[12px] text-white/40 font-sans mt-1">
            {mode === 'signin'
              ? 'Sign in to sync your palette across devices'
              : 'Save your colors and palettes to the cloud'}
          </p>
          <button
            onClick={closeAuthModal}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/10 transition-all cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div className="px-8 py-6">
          {signUpSuccess ? (
            <div className="text-center py-4">
              <div className="text-3xl mb-3">&#10003;</div>
              <h3 className="text-lg font-display font-semibold text-purple mb-2">Check your email</h3>
              <p className="text-sm text-text-muted font-sans">
                We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.
              </p>
              <button
                onClick={() => { setMode('signin'); setSignUpSuccess(false); }}
                className="mt-4 text-sm text-purple hover:text-purple-deep font-sans cursor-pointer"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
                  placeholder={mode === 'signup' ? 'At least 6 characters' : ''}
                />
              </div>

              {error && (
                <div className="text-sm text-red-600 font-sans bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl font-sans text-sm font-medium cursor-pointer transition-all duration-200 bg-gradient-to-r from-purple to-purple-deep text-white shadow-[0_2px_12px_rgba(124,77,171,0.3)] hover:shadow-[0_4px_20px_rgba(124,77,171,0.4)] hover:translate-y-[-1px] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          )}

          {!signUpSuccess && (
            <div className="mt-5 pt-4 border-t border-border text-center">
              <span className="text-[12px] text-text-muted font-sans">
                {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
              </span>
              <button
                onClick={switchMode}
                className="text-[12px] text-purple hover:text-purple-deep font-sans font-medium cursor-pointer"
              >
                {mode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
