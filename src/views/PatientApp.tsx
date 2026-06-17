import { css } from '../css'
import type { Vals } from '../useBooking'

export default function PatientApp({ v }: { v: Vals }) {
  const isBookFlow = v.pSlots || v.pBooking || v.pPayment || v.pConfirmed

  return (
    <div style={css('width:100%; max-width:1100px;')}>

      {/* ─── SUB-NAV ─── */}
      <div style={css('display:flex; align-items:center; gap:2px; background:#fff; border:1px solid #e2e7ee; border-radius:13px; padding:5px; margin-bottom:32px; box-shadow:0 1px 6px rgba(15,28,45,0.05);')}>
        <button onClick={v.goHome} style={css('display:flex; align-items:center; gap:8px; padding:9px 18px; border-radius:9px; border:none; font-size:13.5px; font-weight:' + (v.pHome ? '600' : '500') + '; color:' + (v.pHome ? '#2f6df0' : '#5b6573') + '; background:' + (v.pHome ? '#eef4ff' : 'transparent') + '; cursor:pointer; white-space:nowrap;')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>
          Home
        </button>
        <button onClick={v.goSlots} style={css('display:flex; align-items:center; gap:8px; padding:9px 18px; border-radius:9px; border:none; font-size:13.5px; font-weight:' + (isBookFlow ? '600' : '500') + '; color:' + (isBookFlow ? '#2f6df0' : '#5b6573') + '; background:' + (isBookFlow ? '#eef4ff' : 'transparent') + '; cursor:pointer; white-space:nowrap;')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>
          Book Appointment
        </button>
        <button onClick={v.goAppts} style={css('display:flex; align-items:center; gap:8px; padding:9px 18px; border-radius:9px; border:none; font-size:13.5px; font-weight:' + (v.pAppts ? '600' : '500') + '; color:' + (v.pAppts ? '#2f6df0' : '#5b6573') + '; background:' + (v.pAppts ? '#eef4ff' : 'transparent') + '; cursor:pointer; white-space:nowrap;')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4h13M8 12h13M8 20h13M3 4h.01M3 12h.01M3 20h.01"/></svg>
          My Appointments
        </button>
        <button onClick={v.goRx} style={css('display:flex; align-items:center; gap:8px; padding:9px 18px; border-radius:9px; border:none; font-size:13.5px; font-weight:' + ((v.pRx || v.pRxDetail) ? '600' : '500') + '; color:' + ((v.pRx || v.pRxDetail) ? '#2f6df0' : '#5b6573') + '; background:' + ((v.pRx || v.pRxDetail) ? '#eef4ff' : 'transparent') + '; cursor:pointer; white-space:nowrap;')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
          Health Records
        </button>
      </div>

      {/* ─── HOME ─── */}
      {v.pHome && (
        <div style={css('display:grid; grid-template-columns:1.35fr 1fr; gap:24px; align-items:start;')}>
          {/* Left column */}
          <div style={css('display:flex; flex-direction:column; gap:20px;')}>
            <div>
              <div style={css('font-size:14px; color:#8b94a1; font-weight:500; margin-bottom:3px;')}>{v.greeting}</div>
              <div style={css("font-family:'Space Grotesk',sans-serif; font-size:30px; font-weight:700; letter-spacing:-0.03em; color:#0d1521;")}>{v.patientName}</div>
            </div>

            {/* Doctor card */}
            <div style={css('background:#0d1521; border-radius:20px; padding:24px; color:#fff; position:relative; overflow:hidden;')}>
              <div style={css('position:absolute; right:-30px; top:-30px; width:160px; height:160px; border-radius:50%; background:rgba(15,157,143,0.2); pointer-events:none;')}></div>
              <div style={css('position:absolute; right:30px; bottom:-60px; width:130px; height:130px; border-radius:50%; background:rgba(47,109,240,0.15); pointer-events:none;')}></div>
              <div style={css('position:relative; display:flex; gap:18px; align-items:center; margin-bottom:18px;')}>
                <div style={css("width:64px; height:64px; border-radius:18px; background:linear-gradient(140deg,#1f9d8f,#2f6df0); display:flex; align-items:center; justify-content:center; color:#fff; font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:22px; flex-shrink:0;")}>{v.doctorInitials}</div>
                <div>
                  <div style={css("font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:18px; margin-bottom:3px;")}>{v.doctorName}</div>
                  <div style={css('font-size:13px; color:#aeb8c6; margin-bottom:8px;')}>{v.doctorSpec}</div>
                  <div style={css('display:flex; align-items:center; gap:12px;')}>
                    <span style={css('display:inline-flex; align-items:center; gap:5px; font-size:12.5px; color:#fff; font-weight:600;')}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#ffd66b"><path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7z"/></svg>
                      4.9
                    </span>
                    <span style={css('font-size:12.5px; color:#aeb8c6;')}>820+ consultations</span>
                  </div>
                </div>
              </div>
              <div style={css('position:relative; display:flex; gap:10px;')}>
                <span style={css('flex:1; display:inline-flex; align-items:center; justify-content:center; gap:7px; background:rgba(30,196,139,0.16); color:#5fe6b0; font-size:12.5px; font-weight:600; padding:10px; border-radius:12px;')}>
                  <span style={css('width:7px; height:7px; border-radius:50%; background:#1ec48b;')}></span>Available today
                </span>
                <span style={css('flex:1; display:inline-flex; align-items:center; justify-content:center; gap:7px; background:rgba(255,255,255,0.08); color:#cdd4dd; font-size:12.5px; font-weight:500; padding:10px; border-radius:12px;')}>Home visit · ₹800</span>
              </div>
            </div>

            {/* Quick actions */}
            <div>
              <div style={css('font-size:11px; font-weight:700; letter-spacing:0.07em; text-transform:uppercase; color:#8b94a1; margin-bottom:13px;')}>Quick actions</div>
              <div style={css('display:grid; grid-template-columns:1fr 1fr; gap:12px;')}>
                <button onClick={v.goAppts} style={css('background:#fff; border:1px solid #e2e7ee; border-radius:14px; padding:18px; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:12px;')}>
                  <span style={css('width:40px; height:40px; border-radius:11px; background:#eef4ff; display:flex; align-items:center; justify-content:center;')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg></span>
                  <span><span style={css('display:block; font-weight:600; font-size:14px; color:#0d1521;')}>Appointments</span><span style={css('display:block; font-size:12px; color:#8b94a1; margin-top:1px;')}>View &amp; manage</span></span>
                </button>
                <button onClick={v.goRx} style={css('background:#fff; border:1px solid #e2e7ee; border-radius:14px; padding:18px; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:12px;')}>
                  <span style={css('width:40px; height:40px; border-radius:11px; background:#e7f6f1; display:flex; align-items:center; justify-content:center;')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#0f9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg></span>
                  <span><span style={css('display:block; font-weight:600; font-size:14px; color:#0d1521;')}>Prescriptions</span><span style={css('display:block; font-size:12px; color:#8b94a1; margin-top:1px;')}>Notes &amp; medicines</span></span>
                </button>
                <button onClick={v.goSlots} style={css('background:#fff; border:1px solid #e2e7ee; border-radius:14px; padding:18px; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:12px;')}>
                  <span style={css('width:40px; height:40px; border-radius:11px; background:#fdeef0; display:flex; align-items:center; justify-content:center;')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#e0524d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
                  <span><span style={css('display:block; font-weight:600; font-size:14px; color:#0d1521;')}>Browse slots</span><span style={css('display:block; font-size:12px; color:#8b94a1; margin-top:1px;')}>Next 5 days</span></span>
                </button>
                <button style={css('background:#fff; border:1px solid #e2e7ee; border-radius:14px; padding:18px; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:12px;')}>
                  <span style={css('width:40px; height:40px; border-radius:11px; background:#f1f0fb; display:flex; align-items:center; justify-content:center;')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#6b5fd1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/></svg></span>
                  <span><span style={css('display:block; font-weight:600; font-size:14px; color:#0d1521;')}>Help &amp; support</span><span style={css('display:block; font-size:12px; color:#8b94a1; margin-top:1px;')}>Chat with us</span></span>
                </button>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={css('display:flex; flex-direction:column; gap:16px;')}>
            {v.hasNext ? (
              <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:22px; box-shadow:0 4px 16px -8px rgba(15,28,45,0.1);')}>
                <div style={css('display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;')}>
                  <span style={css('font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1;')}>Next appointment</span>
                  <span style={css('font-size:11px; font-weight:600; padding:3px 10px; border-radius:20px; background:' + v.nextBadgeBg + '; color:' + v.nextBadgeFg + ';')}>{v.nextStatus}</span>
                </div>
                <div style={css('display:flex; align-items:center; gap:16px; margin-bottom:16px;')}>
                  <div style={css('width:56px; height:62px; border-radius:14px; background:#eef4ff; display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0;')}>
                    <span style={css("font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; color:#2f6df0; line-height:1;")}>{v.nextDom}</span>
                    <span style={css('font-size:10.5px; font-weight:600; color:#2f6df0; text-transform:uppercase;')}>{v.nextMon}</span>
                  </div>
                  <div>
                    <div style={css('font-weight:700; font-size:16px; color:#0d1521; margin-bottom:4px;')}>{v.nextReason}</div>
                    <div style={css("font-size:13px; color:#79828f; font-family:'JetBrains Mono',monospace; margin-bottom:2px;")}>{v.nextTime}</div>
                    <div style={css('font-size:12.5px; color:#8b94a1;')}>{v.nextDayLabel} · {v.doctorName}</div>
                  </div>
                </div>
                <div style={css('border-top:1px solid #f1f3f6; padding-top:14px;')}>
                  <button onClick={v.goAppts} style={css('width:100%; background:#f6f8fa; border:1px solid #e2e7ee; border-radius:10px; padding:10px; font-size:13px; font-weight:600; color:#3a4453; cursor:pointer;')}>View details</button>
                </div>
              </div>
            ) : (
              <div style={css('background:#fff; border:1.5px dashed #e2e7ee; border-radius:18px; padding:28px; text-align:center;')}>
                <div style={css('width:48px; height:48px; border-radius:14px; background:#f6f8fa; display:flex; align-items:center; justify-content:center; margin:0 auto 12px;')}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8b94a1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>
                </div>
                <div style={css('font-size:14px; font-weight:600; color:#0d1521; margin-bottom:4px;')}>No upcoming appointments</div>
                <div style={css('font-size:12.5px; color:#8b94a1;')}>Book a consultation below</div>
              </div>
            )}

            <button onClick={v.goSlots} style={css('width:100%; background:#2f6df0; color:#fff; border:none; border-radius:16px; padding:18px 20px; font-size:15.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:10px; box-shadow:0 12px 28px -10px rgba(47,109,240,0.5);')}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>
              Book a consultation
            </button>

            <div style={css('background:#f3f7ff; border:1px solid #dce8fd; border-radius:14px; padding:16px; display:flex; gap:10px; align-items:flex-start;')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '1px' }}><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>
              <span style={css('font-size:12.5px; color:#4a5666; line-height:1.5;')}>Free cancellation with <strong>100% refund</strong> if cancelled before the appointment day.</span>
            </div>
          </div>
        </div>
      )}

      {/* ─── SLOTS ─── */}
      {v.pSlots && (
        <div>
          <div style={css('display:flex; align-items:center; gap:14px; margin-bottom:26px;')}>
            <button onClick={v.goHome} style={css('width:40px; height:40px; border-radius:12px; border:1px solid #e2e7ee; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a4453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
            <div>
              <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Pick a time</div>
              <div style={css('font-size:13.5px; color:#8b94a1; margin-top:2px;')}>{v.availCount} slots available · next 5 days</div>
            </div>
          </div>

          <div style={css('display:grid; grid-template-columns:1.8fr 1fr; gap:24px; align-items:start;')}>
            <div>
              {/* Day chips */}
              <div style={css('display:flex; gap:10px; margin-bottom:26px; overflow-x:auto; padding-bottom:4px;')}>
                {v.days.map((d) => (
                  <button key={d.key} onClick={d.onSel} style={css(d.chipCss + ' flex-shrink:0; min-width:76px; padding:12px 10px;')}>
                    <span style={css('font-size:11px; font-weight:600; color:' + d.chipSub + ';')}>{d.label}</span>
                    <span style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:" + d.chipNum + ';')}>{d.dom}</span>
                    <span style={css('font-size:10px; font-weight:600; color:' + d.chipSub + '; text-transform:uppercase;')}>{d.mon}</span>
                  </button>
                ))}
              </div>

              <div style={css('margin-bottom:22px;')}>
                <div style={css('display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:12px;')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e6a23c" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>
                  Morning
                </div>
                <div style={css('display:grid; grid-template-columns:repeat(4, 1fr); gap:10px;')}>
                  {v.morning.map((slot) => (
                    <button key={slot.time} onClick={slot.onSel ?? undefined} style={css(slot.css)}>{slot.label}</button>
                  ))}
                </div>
              </div>

              <div>
                <div style={css('display:flex; align-items:center; gap:8px; font-size:11.5px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:12px;')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5fd1" strokeWidth="2.2" strokeLinecap="round"><path d="M17 18a5 5 0 0 0-10 0M12 2v7M5.6 9.6L4 8M18.4 9.6L20 8M2 18h20M3 22h18"/></svg>
                  Evening
                </div>
                <div style={css('display:grid; grid-template-columns:repeat(4, 1fr); gap:10px;')}>
                  {v.evening.map((slot) => (
                    <button key={slot.time} onClick={slot.onSel ?? undefined} style={css(slot.css)}>{slot.label}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Booking summary sidebar */}
            <div style={css('position:sticky; top:24px;')}>
              <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:22px;')}>
                <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:16px;')}>Booking summary</div>
                <div style={css('display:flex; align-items:center; gap:12px; padding:14px; background:#f6f8fa; border-radius:12px; margin-bottom:16px;')}>
                  <div style={css("width:44px; height:44px; border-radius:13px; background:linear-gradient(140deg,#1f9d8f,#2f6df0); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:15px; flex-shrink:0;")}>{v.doctorInitials}</div>
                  <div>
                    <div style={css('font-weight:600; font-size:14px; color:#0d1521;')}>{v.doctorName}</div>
                    <div style={css('font-size:12px; color:#8b94a1;')}>{v.doctorSpec}</div>
                  </div>
                </div>
                <div style={css('font-size:12.5px; color:#5b6573; margin-bottom:16px; line-height:1.5;')}>Select a date and time slot to continue.</div>
                <div style={css('border-top:1px solid #f1f3f6; padding-top:16px; display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;')}>
                  <span style={css('font-size:13px; color:#5b6573;')}>Consultation fee</span>
                  <span style={css("font-family:'JetBrains Mono',monospace; font-size:14px; font-weight:600; color:#0d1521;")}>{v.feeLabel}</span>
                </div>
                <button onClick={v.toBooking} style={css('width:100%; background:#2f6df0; color:#fff; border:none; border-radius:13px; padding:14px; font-size:14.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px;')}>
                  {v.continueLabel}
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── BOOKING REVIEW ─── */}
      {v.pBooking && (
        <div>
          <div style={css('display:flex; align-items:center; gap:14px; margin-bottom:26px;')}>
            <button onClick={v.backFromBooking} style={css('width:40px; height:40px; border-radius:12px; border:1px solid #e2e7ee; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a4453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Review booking</div>
          </div>

          <div style={css('display:grid; grid-template-columns:1.4fr 1fr; gap:24px; align-items:start;')}>
            <div style={css('display:flex; flex-direction:column; gap:16px;')}>
              <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:22px;')}>
                <div style={css('display:flex; gap:14px; align-items:center; padding-bottom:18px; border-bottom:1px solid #f1f3f6; margin-bottom:18px;')}>
                  <div style={css("width:52px; height:52px; border-radius:15px; background:linear-gradient(140deg,#1f9d8f,#2f6df0); display:flex; align-items:center; justify-content:center; color:#fff; font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:18px;")}>{v.doctorInitials}</div>
                  <div>
                    <div style={css('font-weight:700; font-size:16px; color:#0d1521;')}>{v.doctorName}</div>
                    <div style={css('font-size:13px; color:#8b94a1; margin-top:2px;')}>{v.doctorSpec}</div>
                  </div>
                </div>
                <div style={css('display:grid; grid-template-columns:1fr 1fr; gap:16px;')}>
                  <div>
                    <div style={css('font-size:11.5px; color:#8b94a1; font-weight:600; margin-bottom:5px;')}>Date</div>
                    <div style={css('font-size:15px; font-weight:600; color:#0d1521;')}>{v.bookDayLabel}</div>
                  </div>
                  <div>
                    <div style={css('font-size:11.5px; color:#8b94a1; font-weight:600; margin-bottom:5px;')}>Time</div>
                    <div style={css("font-size:15px; font-weight:600; color:#0d1521; font-family:'JetBrains Mono',monospace;")}>{v.selSlotLabel}</div>
                  </div>
                </div>
              </div>

              <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:22px;')}>
                <div style={css('font-size:13.5px; font-weight:700; color:#0d1521; margin-bottom:10px;')}>Reason for visit</div>
                <textarea value={v.reason} onChange={v.setReason} placeholder="Briefly describe your symptoms or reason (optional)" style={css('width:100%; min-height:100px; resize:vertical; border:1.5px solid #e6eaf0; border-radius:12px; padding:13px 14px; font-size:14px; color:#0d1521; background:#fff; line-height:1.5; box-sizing:border-box;')}></textarea>
              </div>

              <div style={css('background:#f3f7ff; border:1px solid #dce8fd; border-radius:13px; padding:14px; display:flex; gap:10px; align-items:flex-start;')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '1px' }}><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>
                <span style={css('font-size:12.5px; color:#4a5666; line-height:1.45;')}>Free cancellation &amp; <strong>100% refund</strong> if cancelled before the appointment day.</span>
              </div>
            </div>

            <div style={css('position:sticky; top:24px;')}>
              <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:22px;')}>
                <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:18px;')}>Order summary</div>
                <div style={css('display:flex; justify-content:space-between; font-size:13.5px; color:#5b6573; margin-bottom:10px;')}>
                  <span>Consultation fee</span>
                  <span style={css("font-family:'JetBrains Mono',monospace; color:#0d1521;")}>{v.feeLabel}</span>
                </div>
                <div style={css('display:flex; justify-content:space-between; font-size:13.5px; color:#5b6573; padding-bottom:16px; border-bottom:1px dashed #e6eaf0;')}>
                  <span>Platform fee</span>
                  <span style={css('color:#0c7a64; font-weight:600;')}>Free</span>
                </div>
                <div style={css('display:flex; justify-content:space-between; align-items:center; padding-top:16px; margin-bottom:20px;')}>
                  <span style={css('font-size:14.5px; font-weight:700;')}>Total payable</span>
                  <span style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#0d1521;")}>{v.totalLabel}</span>
                </div>
                <button onClick={v.toPayment} style={css('width:100%; background:#2f6df0; color:#fff; border:none; border-radius:13px; padding:15px; font-size:14.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px;')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg>
                  Proceed to payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── PAYMENT ─── */}
      {v.pPayment && (
        <div style={css('max-width:640px; margin:0 auto;')}>
          <div style={css('display:flex; align-items:center; gap:14px; margin-bottom:26px;')}>
            <button onClick={v.backFromPay} style={css('width:40px; height:40px; border-radius:12px; border:1px solid #e2e7ee; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a4453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Payment</div>
          </div>

          <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:20px; padding:28px;')}>
            <div style={css('text-align:center; padding-bottom:24px; border-bottom:1px solid #f1f3f6; margin-bottom:24px;')}>
              <div style={css('font-size:13px; color:#8b94a1; font-weight:600; margin-bottom:4px;')}>Amount payable</div>
              <div style={css("font-family:'Space Grotesk',sans-serif; font-size:46px; font-weight:700; letter-spacing:-0.03em; color:#0d1521;")}>{v.totalLabel}</div>
            </div>

            <div style={css('display:flex; flex-direction:column; gap:10px; margin-bottom:20px;')}>
              <div onClick={v.setPayCard} style={css(v.payCardCss + ' cursor:pointer;')}>
                <span style={css('width:42px; height:42px; border-radius:12px; background:#eef4ff; display:flex; align-items:center; justify-content:center;')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg></span>
                <div style={css('flex:1;')}><div style={css('font-weight:600; font-size:14px; color:#0d1521;')}>Card</div><div style={css('font-size:12px; color:#8b94a1;')}>Visa, Mastercard, Rupay</div></div>
                <span style={css("font-family:'JetBrains Mono',monospace; font-size:10px; color:#aab2bd; border:1px solid #e6eaf0; padding:2px 7px; border-radius:6px;")}>Stripe</span>
              </div>
              {v.isCard && (
                <div style={css('background:#f8fafc; border:1px solid #eef1f5; border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:12px;')}>
                  <div><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:6px;')}>Card number</div><div style={css("background:#fff; border:1px solid #e6eaf0; border-radius:10px; padding:12px 14px; font-family:'JetBrains Mono',monospace; font-size:14.5px; color:#0d1521;")}>4242 4242 4242 4242</div></div>
                  <div style={css('display:flex; gap:12px;')}>
                    <div style={css('flex:1;')}><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:6px;')}>Expiry</div><div style={css("background:#fff; border:1px solid #e6eaf0; border-radius:10px; padding:12px 14px; font-family:'JetBrains Mono',monospace; font-size:14.5px;")}>08 / 28</div></div>
                    <div style={css('flex:1;')}><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:6px;')}>CVV</div><div style={css("background:#fff; border:1px solid #e6eaf0; border-radius:10px; padding:12px 14px; font-family:'JetBrains Mono',monospace; font-size:14.5px;")}>•••</div></div>
                  </div>
                </div>
              )}
              <div onClick={v.setPayUpi} style={css(v.payUpiCss + ' cursor:pointer;')}>
                <span style={css('width:42px; height:42px; border-radius:12px; background:#e7f6f1; display:flex; align-items:center; justify-content:center;')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h6M9 11h6M10 15h4"/></svg></span>
                <div style={css('flex:1;')}><div style={css('font-weight:600; font-size:14px; color:#0d1521;')}>UPI</div><div style={css('font-size:12px; color:#8b94a1;')}>GPay, PhonePe, Paytm</div></div>
                <span style={css("font-family:'JetBrains Mono',monospace; font-size:10px; color:#aab2bd; border:1px solid #e6eaf0; padding:2px 7px; border-radius:6px;")}>Razorpay</span>
              </div>
              <div onClick={v.setPayNet} style={css(v.payNetCss + ' cursor:pointer;')}>
                <span style={css('width:42px; height:42px; border-radius:12px; background:#f1f0fb; display:flex; align-items:center; justify-content:center;')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b5fd1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10l9-6 9 6M5 10v9h14v-9M3 21h18"/></svg></span>
                <div style={css('flex:1;')}><div style={css('font-weight:600; font-size:14px; color:#0d1521;')}>Net banking</div><div style={css('font-size:12px; color:#8b94a1;')}>All major banks</div></div>
                <span style={css("font-family:'JetBrains Mono',monospace; font-size:10px; color:#aab2bd; border:1px solid #e6eaf0; padding:2px 7px; border-radius:6px;")}>Razorpay</span>
              </div>
            </div>

            <div style={css('display:flex; align-items:center; justify-content:center; gap:7px; margin-bottom:20px; color:#8b94a1;')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
              <span style={css('font-size:12px;')}>256-bit encrypted · PCI-DSS compliant</span>
            </div>

            <button onClick={v.payNow} style={css('width:100%; background:' + v.payBtnBg + '; color:#fff; border:none; border-radius:14px; padding:16px; font-size:15px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:10px;')}>
              {v.payProcessing && <span style={css('width:18px; height:18px; border:2.5px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spin 0.7s linear infinite; display:inline-block;')}></span>}
              {v.payBtnLabel}
            </button>
          </div>
        </div>
      )}

      {/* ─── CONFIRMED ─── */}
      {v.pConfirmed && (
        <div style={css('max-width:520px; margin:0 auto; text-align:center;')}>
          <div style={css('width:96px; height:96px; border-radius:50%; background:#e3f6ef; display:flex; align-items:center; justify-content:center; margin:0 auto 24px;')}>
            <div style={css('width:68px; height:68px; border-radius:50%; background:#0f9d8f; display:flex; align-items:center; justify-content:center;')}>
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6"/></svg>
            </div>
          </div>
          <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:8px;")}>Appointment confirmed!</div>
          <div style={css('font-size:15px; color:#79828f; margin-bottom:28px; line-height:1.5;')}>A confirmation and receipt have been sent to your registered email.</div>

          <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:20px; padding:22px; text-align:left; margin-bottom:20px;')}>
            <div style={css('display:flex; justify-content:space-between; align-items:center; padding-bottom:16px; border-bottom:1px dashed #e6eaf0; margin-bottom:16px;')}>
              <span style={css('font-size:12.5px; color:#8b94a1; font-weight:600;')}>Booking ID</span>
              <span style={css("font-family:'JetBrains Mono',monospace; font-size:14px; font-weight:600; color:#0d1521;")}>{v.confId}</span>
            </div>
            <div style={css('display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;')}>
              <div><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:4px;')}>Date</div><div style={css('font-size:14.5px; font-weight:600; color:#0d1521;')}>{v.confDay}</div></div>
              <div><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:4px;')}>Time</div><div style={css("font-size:14.5px; font-weight:600; color:#0d1521; font-family:'JetBrains Mono',monospace;")}>{v.confTime}</div></div>
            </div>
            <div><div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:4px;')}>Doctor</div><div style={css('font-size:14.5px; font-weight:600; color:#0d1521;')}>{v.doctorName}</div></div>
          </div>

          <div style={css('display:flex; flex-direction:column; gap:10px;')}>
            <button onClick={v.viewConfirm} style={css('width:100%; background:#2f6df0; color:#fff; border:none; border-radius:14px; padding:15px; font-size:15px; font-weight:600; cursor:pointer;')}>View my appointments</button>
            <button onClick={v.doneConfirm} style={css('width:100%; background:#fff; color:#3a4453; border:1px solid #e2e7ee; border-radius:14px; padding:15px; font-size:15px; font-weight:600; cursor:pointer;')}>Back to home</button>
          </div>
        </div>
      )}

      {/* ─── APPOINTMENTS ─── */}
      {v.pAppts && (
        <div>
          <div style={css('margin-bottom:28px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>My appointments</div>
            <div style={css('font-size:14px; color:#8b94a1;')}>Upcoming &amp; past consultations</div>
          </div>

          <div style={css('margin-bottom:32px;')}>
            <div style={css('font-size:11px; font-weight:700; letter-spacing:0.07em; text-transform:uppercase; color:#8b94a1; margin-bottom:14px;')}>Upcoming</div>
            {v.hasUpcoming ? (
              <div style={css('display:flex; flex-direction:column; gap:12px;')}>
                {v.upcoming.map((a) => (
                  <div key={a.id} style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:20px; box-shadow:0 2px 8px -4px rgba(15,28,45,0.06);')}>
                    <div style={css('display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:16px;')}>
                      <div style={css('display:flex; gap:16px; align-items:flex-start;')}>
                        <div style={css('width:54px; height:60px; border-radius:14px; background:#eef4ff; display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0;')}>
                          <span style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#2f6df0; line-height:1;")}>{a.dom}</span>
                          <span style={css('font-size:10.5px; font-weight:600; color:#2f6df0; text-transform:uppercase;')}>{a.mon}</span>
                        </div>
                        <div>
                          <div style={css('font-weight:700; font-size:16px; color:#0d1521; margin-bottom:4px;')}>{a.reason}</div>
                          <div style={css("font-size:13px; color:#79828f; font-family:'JetBrains Mono',monospace; margin-bottom:2px;")}>{a.timeLabel} · {a.dayLabel}</div>
                          <div style={css('font-size:13px; color:#8b94a1;')}>{v.doctorName}</div>
                        </div>
                      </div>
                      <span style={css('font-size:11px; font-weight:600; padding:4px 11px; border-radius:20px; background:' + a.badgeBg + '; color:' + a.badgeFg + '; white-space:nowrap;')}>{a.status}</span>
                    </div>
                    <div style={css('display:flex; gap:10px; padding-top:16px; border-top:1px solid #f1f3f6;')}>
                      <button onClick={a.onCancel} style={css('padding:10px 20px; background:#fff; border:1px solid #f3d4d2; color:#c43d37; border-radius:10px; font-size:13px; font-weight:600; cursor:pointer;')}>Cancel</button>
                      <button style={css('padding:10px 20px; background:#f6f8fa; border:1px solid #e2e7ee; color:#3a4453; border-radius:10px; font-size:13px; font-weight:600; cursor:pointer;')}>Reschedule</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={css('background:#fff; border:1.5px dashed #e2e7ee; border-radius:16px; padding:36px; text-align:center; color:#8b94a1; font-size:14px;')}>No upcoming appointments.</div>
            )}
          </div>

          <div>
            <div style={css('font-size:11px; font-weight:700; letter-spacing:0.07em; text-transform:uppercase; color:#8b94a1; margin-bottom:14px;')}>Past</div>
            <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; overflow:hidden;')}>
              <div style={css('display:grid; grid-template-columns:72px 1fr 1fr 120px 110px; gap:16px; padding:12px 20px; background:#f8fafc; border-bottom:1px solid #eef1f5; font-size:11px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#8b94a1;')}>
                <span>Date</span><span>Reason</span><span>Time</span><span>Doctor</span><span style={css('text-align:right;')}>Status</span>
              </div>
              {v.past.map((a) => (
                <div key={a.id} style={css('display:grid; grid-template-columns:72px 1fr 1fr 120px 110px; gap:16px; padding:14px 20px; border-bottom:1px solid #f3f5f8; align-items:center;')}>
                  <div>
                    <div style={css("font-family:'Space Grotesk',sans-serif; font-size:17px; font-weight:700; color:#5b6573; line-height:1;")}>{a.dom}</div>
                    <div style={css('font-size:10px; font-weight:600; color:#8b94a1; text-transform:uppercase;')}>{a.mon}</div>
                  </div>
                  <span style={css('font-size:13.5px; font-weight:500; color:#0d1521;')}>{a.reason}</span>
                  <span style={css("font-size:13px; color:#5b6573; font-family:'JetBrains Mono',monospace;")}>{a.timeLabel}</span>
                  <span style={css('font-size:13px; color:#8b94a1;')}>{v.doctorName}</span>
                  <span style={css('text-align:right;')}><span style={css('font-size:11px; font-weight:600; padding:3px 9px; border-radius:20px; background:' + a.badgeBg + '; color:' + a.badgeFg + ';')}>{a.status}</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── HEALTH RECORDS ─── */}
      {v.pRx && (
        <div>
          <div style={css('margin-bottom:28px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Health records</div>
            <div style={css('font-size:14px; color:#8b94a1;')}>Prescriptions &amp; consultation notes</div>
          </div>
          {v.myPresc.length === 0 ? (
            <div style={css('background:#fff; border:1.5px dashed #e2e7ee; border-radius:16px; padding:48px; text-align:center; color:#8b94a1; font-size:14px;')}>No prescriptions yet.</div>
          ) : (
            <div style={css('display:grid; grid-template-columns:repeat(3, 1fr); gap:14px;')}>
              {v.myPresc.map((r) => (
                <button key={r.id} onClick={r.onOpen} style={css('background:#fff; border:1px solid #e2e7ee; border-radius:18px; padding:20px; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:14px; width:100%; box-shadow:0 2px 8px -4px rgba(15,28,45,0.06);')}>
                  <div style={css('width:48px; height:48px; border-radius:14px; background:#e7f6f1; display:flex; align-items:center; justify-content:center;')}>
                    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#0f9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
                  </div>
                  <div style={css('flex:1;')}>
                    <div style={css('font-weight:700; font-size:15px; color:#0d1521; margin-bottom:5px;')}>{r.dx}</div>
                    <div style={css('font-size:12.5px; color:#8b94a1; margin-bottom:2px;')}>{r.date}</div>
                    <div style={css('font-size:12px; color:#8b94a1;')}>{r.medCount} medicines prescribed</div>
                  </div>
                  <div style={css('display:flex; align-items:center; gap:5px; font-size:13px; font-weight:600; color:#2f6df0;')}>
                    View prescription
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── PRESCRIPTION DETAIL ─── */}
      {v.pRxDetail && v.rx && (
        <div style={css('max-width:760px;')}>
          <div style={css('display:flex; align-items:center; gap:14px; margin-bottom:26px;')}>
            <button onClick={v.backFromRx} style={css('width:40px; height:40px; border-radius:12px; border:1px solid #e2e7ee; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a4453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Prescription</div>
          </div>

          <div style={css('background:#fff; border:1px solid #e2e7ee; border-radius:20px; overflow:hidden; margin-bottom:14px;')}>
            <div style={css('background:#0d1521; padding:22px 26px; color:#fff;')}>
              <div style={css('display:flex; justify-content:space-between; align-items:flex-start;')}>
                <div>
                  <div style={css("font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:17px; margin-bottom:3px;")}>{v.doctorName}</div>
                  <div style={css('font-size:13px; color:#aeb8c6; margin-bottom:3px;')}>{v.doctorSpec}</div>
                  <div style={css("font-size:11.5px; color:#79828f; font-family:'JetBrains Mono',monospace;")}>Reg. {v.doctorReg}</div>
                </div>
                <div style={css('text-align:right;')}>
                  <div style={css("font-family:'JetBrains Mono',monospace; font-size:13.5px; color:#fff; margin-bottom:3px;")}>{v.rx.id}</div>
                  <div style={css('font-size:12px; color:#aeb8c6;')}>{v.rx.date}</div>
                </div>
              </div>
            </div>
            <div style={css('padding:26px;')}>
              <div style={css('margin-bottom:20px;')}>
                <div style={css('font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:6px;')}>Diagnosis</div>
                <div style={css('font-size:17px; font-weight:700; color:#0d1521;')}>{v.rx.dx}</div>
              </div>
              <div style={css('margin-bottom:22px;')}>
                <div style={css('font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:6px;')}>Clinical notes</div>
                <div style={css('font-size:14px; color:#4a5666; line-height:1.65;')}>{v.rx.notes}</div>
              </div>
              <div style={css('margin-bottom:22px;')}>
                <div style={css('font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:12px; display:flex; align-items:center; gap:7px;')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f9d8f" strokeWidth="2.2"><path d="M5 8a4 4 0 0 1 8 0v8M5 8v8a4 4 0 0 0 8 0M5 12h8" strokeLinecap="round"/></svg>
                  Medications
                </div>
                <div style={css('border:1px solid #e2e7ee; border-radius:14px; overflow:hidden;')}>
                  <div style={css('display:grid; grid-template-columns:2fr 1fr 1.3fr 1fr; gap:12px; padding:11px 18px; background:#f8fafc; border-bottom:1px solid #eef1f5; font-size:11px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#8b94a1;')}>
                    <span>Medicine</span><span>Dosage</span><span>Frequency</span><span>Duration</span>
                  </div>
                  {v.rxMeds.map((m, i) => (
                    <div key={i} style={css('display:grid; grid-template-columns:2fr 1fr 1.3fr 1fr; gap:12px; padding:13px 18px; border-bottom:1px solid #f3f5f8; align-items:center;')}>
                      <span style={css('font-weight:600; font-size:14px; color:#0d1521;')}>{m.n}</span>
                      <span style={css("font-size:13px; color:#5b6573; font-family:'JetBrains Mono',monospace;")}>{m.d}</span>
                      <span style={css('font-size:13px; color:#5b6573;')}>{m.f}</span>
                      <span style={css("font-size:13px; color:#5b6573; font-family:'JetBrains Mono',monospace;")}>{m.dur}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={css('font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:6px;')}>Recommendations</div>
                <div style={css('font-size:14px; color:#4a5666; line-height:1.65;')}>{v.rx.reco}</div>
              </div>
            </div>
          </div>

          <button onClick={v.downloadRx} style={css('width:100%; background:#fff; color:#2f6df0; border:1.5px solid #cfe0fd; border-radius:15px; padding:15px; font-size:14.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px;')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 11l5 5 5-5M5 21h14"/></svg>
            Download PDF
          </button>
        </div>
      )}

    </div>
  )
}
