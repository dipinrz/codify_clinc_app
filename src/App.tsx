import { useBooking } from './useBooking'
import { css } from './css'
import PatientApp from './views/PatientApp'
import DoctorApp from './views/DoctorApp'
import AdminApp from './views/AdminApp'

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

function roleBg(role: string) {
  if (role === 'doctor') return { bg: '#e3f6ef', fg: '#0c7a64' }
  if (role === 'admin') return { bg: '#fff4e2', fg: '#b8741a' }
  return { bg: '#eef4ff', fg: '#1b4fd1' }
}

function LoginScreen({ v }: { v: ReturnType<typeof useBooking> }) {
  return (
    <div style={css('height:100vh; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg,#f0f4ff 0%,#e8f0fe 100%);')}>
      <div style={css('width:100%; max-width:400px; background:#fff; border-radius:24px; box-shadow:0 24px 64px -16px rgba(15,28,45,0.18); padding:40px 36px; display:flex; flex-direction:column; gap:24px;')}>
        <div style={css('display:flex; align-items:center; gap:12px;')}>
          <div style={css('width:42px; height:42px; border-radius:12px; background:#0f9d8f; display:flex; align-items:center; justify-content:center;')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </div>
          <div>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:18px; letter-spacing:-0.02em; color:#0d1521;")}>Care<span style={css('color:#0f9d8f;')}>@</span>Home</div>
            <div style={css('font-size:12px; color:#8b94a1;')}>Doctor Consultation Booking</div>
          </div>
        </div>

        <div>
          <div style={css('font-size:20px; font-weight:700; color:#0d1521; margin-bottom:4px;')}>Sign in</div>
          <div style={css('font-size:13.5px; color:#6b7585;')}>Use one of the seeded accounts below</div>
        </div>

        <div style={css('display:flex; flex-direction:column; gap:6px;')}>
          {[
            { label: 'Patient', email: 'patient@clinic.com', pwd: 'Patient@123', color: '#e8f0fe', fg: '#1b4fd1' },
            { label: 'Doctor',  email: 'doctor@clinic.com',  pwd: 'Doctor@123',  color: '#e3f6ef', fg: '#0c7a64' },
            { label: 'Admin',   email: 'admin@clinic.com',   pwd: 'Admin@123',   color: '#fff4e2', fg: '#b8741a' },
          ].map((acc) => (
            <button
              key={acc.label}
              onClick={() => {
                const emailEl = document.getElementById('login-email') as HTMLInputElement | null
                const pwdEl   = document.getElementById('login-password') as HTMLInputElement | null
                if (emailEl) { emailEl.value = acc.email; emailEl.dispatchEvent(new Event('input', { bubbles: true })) }
                if (pwdEl)   { pwdEl.value   = acc.pwd;   pwdEl.dispatchEvent(new Event('input', { bubbles: true })) }
              }}
              style={css(`display:flex; align-items:center; justify-content:space-between; padding:9px 14px; border-radius:10px; border:1.5px solid ${acc.color}; background:${acc.color}; cursor:pointer; font-size:12.5px; font-weight:600; color:${acc.fg};`)}
            >
              <span>{acc.label}</span>
              <span style={css('font-weight:400; opacity:0.85;')}>{acc.email}</span>
            </button>
          ))}
        </div>

        <div style={css('display:flex; flex-direction:column; gap:14px;')}>
          <div>
            <label style={css('font-size:13px; font-weight:600; color:#374151; display:block; margin-bottom:6px;')}>Email</label>
            <input
              id="login-email"
              type="email"
              value={v.loginEmail}
              onChange={v.setLoginEmail}
              placeholder="email@example.com"
              style={css('width:100%; padding:12px 14px; border-radius:12px; border:1.5px solid #e2e7ee; font-size:14px; color:#0d1521; outline:none; box-sizing:border-box;')}
            />
          </div>
          <div>
            <label style={css('font-size:13px; font-weight:600; color:#374151; display:block; margin-bottom:6px;')}>Password</label>
            <input
              id="login-password"
              type="password"
              value={v.loginPassword}
              onChange={v.setLoginPassword}
              onKeyDown={(e) => e.key === 'Enter' && v.login()}
              placeholder="••••••••"
              style={css('width:100%; padding:12px 14px; border-radius:12px; border:1.5px solid #e2e7ee; font-size:14px; color:#0d1521; outline:none; box-sizing:border-box;')}
            />
          </div>
          {v.loginError && (
            <div style={css('padding:10px 14px; border-radius:10px; background:#fdeceb; color:#c43d37; font-size:13px; font-weight:500;')}>
              {v.loginError}
            </div>
          )}
          <button
            onClick={v.login}
            disabled={v.loginLoading}
            style={css('width:100%; padding:14px; border-radius:13px; border:none; background:' + (v.loginLoading ? '#85a8f0' : '#2f6df0') + '; color:#fff; font-size:15px; font-weight:700; cursor:' + (v.loginLoading ? 'not-allowed' : 'pointer') + ';')}
          >
            {v.loginLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Topbar({ v }: { v: ReturnType<typeof useBooking> }) {
  const name = v.auth?.user.fullName ?? ''
  const role = v.auth?.user.role ?? 'patient'
  const ini  = initials(name)
  const badge = roleBg(role)

  return (
    <div style={css('flex-shrink:0; height:58px; background:#fff; border-bottom:1px solid #e2e7ee; display:flex; align-items:center; justify-content:space-between; padding:0 24px; z-index:10;')}>
      {/* Brand */}
      <div style={css('display:flex; align-items:center; gap:10px;')}>
        <div style={css('width:32px; height:32px; border-radius:9px; background:#0f9d8f; display:flex; align-items:center; justify-content:center; flex-shrink:0;')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </div>
        <div style={css('display:flex; flex-direction:column; line-height:1.15;')}>
          <span style={css("font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:15px; letter-spacing:-0.02em; color:#0d1521;")}>Care<span style={css('color:#0f9d8f;')}>@</span>Home</span>
          <span style={css('font-size:10.5px; color:#8b94a1; letter-spacing:0.02em;')}>Consultation Booking</span>
        </div>
      </div>

      {/* User */}
      <div style={css('display:flex; align-items:center; gap:12px;')}>
        <div style={css('display:flex; align-items:center; gap:10px;')}>
          <div style={css('width:34px; height:34px; border-radius:50%; background:#0d1521; display:flex; align-items:center; justify-content:center; flex-shrink:0;')}>
            <span style={css("font-family:'Space Grotesk',sans-serif; font-size:12px; font-weight:700; color:#fff;")}>{ini}</span>
          </div>
          <div style={css('display:flex; flex-direction:column; align-items:flex-start; line-height:1.25;')}>
            <span style={css('font-size:13.5px; font-weight:600; color:#0d1521;')}>{name}</span>
            <span style={css('font-size:11px; font-weight:600; padding:1px 7px; border-radius:20px; background:' + badge.bg + '; color:' + badge.fg + '; text-transform:capitalize;')}>{role}</span>
          </div>
        </div>
        <div style={css('width:1px; height:24px; background:#e2e7ee;')}></div>
        <button
          onClick={v.logout}
          style={css('display:flex; align-items:center; gap:6px; padding:7px 13px; border-radius:9px; border:1px solid #e2e7ee; background:#fff; font-size:12.5px; font-weight:600; color:#5b6573; cursor:pointer;')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const v = useBooking()

  if (!v.isLoggedIn) return <LoginScreen v={v} />

  const isDashboard = v.isDoctor || v.isAdmin

  return (
    <div style={css('height:100vh; display:flex; flex-direction:column; overflow:hidden;')}>
      <Topbar v={v} />

      {/* ── LOADING ── */}
      {v.loading && (
        <div style={css('flex:1; display:flex; align-items:center; justify-content:center;')}>
          <div style={css('display:flex; align-items:center; gap:10px; color:#6b7585; font-size:14px;')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
                <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="1s" repeatCount="indefinite" />
              </path>
            </svg>
            Loading…
          </div>
        </div>
      )}

      {/* ── PATIENT: scrollable website layout ── */}
      {!v.loading && v.isPatient && (
        <div style={css('flex:1; overflow-y:auto; background:#f0f3f8;')}>
          <div style={css('max-width:1100px; margin:0 auto; padding:40px 32px 72px;')}>
            <PatientApp v={v} />
          </div>
        </div>
      )}

      {/* ── DOCTOR / ADMIN: full-height panel layout ── */}
      {!v.loading && isDashboard && (
        <div style={css('flex:1; overflow:hidden; display:flex;')}>
          {v.isDoctor && <DoctorApp v={v} />}
          {v.isAdmin  && <AdminApp  v={v} />}
        </div>
      )}

      {/* ── TOAST ── */}
      {v.hasToast && (
        <div style={css('position:fixed; bottom:28px; left:50%; transform:translateX(-50%); z-index:90; background:#0d1521; color:#fff; padding:13px 20px; border-radius:14px; font-size:13.5px; font-weight:500; display:flex; align-items:center; gap:10px; box-shadow:0 20px 40px -16px rgba(15,28,45,0.6); animation:fadeUp 0.3s ease;')}>
          <span style={css('width:22px; height:22px; border-radius:50%; background:#1ec48b; display:flex; align-items:center; justify-content:center;')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6"/></svg>
          </span>
          {v.toastMsg}
        </div>
      )}
    </div>
  )
}
