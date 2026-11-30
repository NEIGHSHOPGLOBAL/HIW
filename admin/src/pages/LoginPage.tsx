import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../auth';

export default function LoginPage() {
  const { login, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      /* error already surfaced via auth context */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <div className="brandmark" style={{ width: 36, height: 36 }}><span style={{ fontSize: 20 }}>H</span></div>
          <div>
            <strong style={{ display: 'block', fontSize: 13 }}>Home Interiors World</strong>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>Admin Panel</span>
          </div>
        </div>
        <h1>Sign in</h1>
        <p className="sub">Internal tool — admin accounts only.</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={onSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="login-submit" type="submit" disabled={submitting}>
            {submitting ? <Loader2 size={16} className="spin" /> : 'Sign in'}
          </button>
        </form>

        <div className="login-hint">
          Demo logins (seeded via <code>npm run seed</code>):<br />
          super_admin — arjun@homeinteriorsworld.com / SuperAdmin123!<br />
          moderator — meera@homeinteriorsworld.com / Moderator123!<br />
          support — devika@homeinteriorsworld.com / Support123!
        </div>
      </div>
    </div>
  );
}
