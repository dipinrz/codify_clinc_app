import { css } from '../css'
import type { Vals } from '../useBooking'

export default function AdminApp({ v }: { v: Vals }) {
  return (
    <div style={css('width:100%; display:flex; overflow:hidden;')}>

      {/* ── SIDEBAR ── */}
      <div style={css('width:248px; flex-shrink:0; background:#fff; border-right:1px solid #e2e7ee; display:flex; flex-direction:column; overflow-y:auto;')}>
        <div style={css('padding:20px 16px 0;')}>
          <div style={css('display:flex; align-items:center; gap:12px; padding:4px 6px 18px; border-bottom:1px solid #f1f3f6;')}>
            <div style={css("width:46px; height:46px; border-radius:14px; background:#0d1521; display:flex; align-items:center; justify-content:center; color:#fff; font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:15px; flex-shrink:0;")}>HA</div>
            <div>
              <div style={css('font-weight:700; font-size:13.5px; color:#0d1521;')}>Front Desk</div>
              <div style={css('font-size:11.5px; color:#8b94a1; margin-top:1px;')}>Home Administrator</div>
            </div>
          </div>

          <div style={css('display:flex; flex-direction:column; gap:2px; padding:14px 0;')}>
            <button onClick={v.aSetDash} style={css(v.aNavDash)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
              Dashboard
            </button>
            <button onClick={v.aSetAppts} style={css(v.aNavAppts)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
              Appointments
            </button>
            <button onClick={v.aSetManual} style={css(v.aNavManual)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
              Manual booking
            </button>
            <button onClick={v.aSetRefunds} style={css(v.aNavRefunds)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M3.5 13a9 9 0 1 0 2-9.5L3 7"/></svg>
              Refunds
            </button>
            <button onClick={v.aSetReports} style={css(v.aNavReports)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>
              Reports
            </button>
          </div>
        </div>

        <div style={css('padding:0 16px 20px; margin-top:auto;')}>
          <div style={css('background:#fff4e2; border:1px solid #f6e2bf; border-radius:12px; padding:13px;')}>
            <div style={css('font-size:12px; font-weight:700; color:#b8741a; margin-bottom:3px; display:flex; align-items:center; gap:6px;')}>
              <span style={css("font-family:'JetBrains Mono',monospace;")}>{v.refundsPending}</span> refunds pending
            </div>
            <div style={css('font-size:11.5px; color:#5b6573; line-height:1.45;')}>Review in the Refunds tab.</div>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={css('flex:1; background:#f6f8fa; overflow-y:auto;')}>

        {/* DASHBOARD */}
        {v.aIsDash && (
          <div style={css('padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Overview</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Clinic performance &amp; live activity</div>

            <div style={css('display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px;')}>
              <div style={css('background:#0d1521; border-radius:16px; padding:20px; color:#fff;')}>
                <div style={css('color:#aeb8c6; font-size:12px; font-weight:600; margin-bottom:12px;')}>Total revenue</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:30px; font-weight:700; letter-spacing:-0.02em;")}>{v.totalRevenue}</div>
                <div style={css('font-size:11.5px; color:#5fe6b0; margin-top:6px;')}>Confirmed &amp; completed</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Appointments today</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:30px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>{v.apptsTodayCount}</div>
                <div style={css('font-size:11.5px; color:#8b94a1; margin-top:6px;')}>Scheduled visits</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Refunds pending</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:30px; font-weight:700; letter-spacing:-0.02em; color:#b8741a;")}>{v.refundsPending}</div>
                <div style={css('font-size:11.5px; color:#8b94a1; margin-top:6px;')}>Awaiting processing</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Completion rate</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:30px; font-weight:700; letter-spacing:-0.02em; color:#0c7a64;")}>{v.completionRate}%</div>
                <div style={css('font-size:11.5px; color:#8b94a1; margin-top:6px;')}>Of active bookings</div>
              </div>
            </div>

            <div style={css('display:grid; grid-template-columns:1.6fr 1fr; gap:16px;')}>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:24px;')}>
                <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:2px;')}>Revenue — next 5 days</div>
                <div style={css('font-size:12px; color:#8b94a1; margin-bottom:24px;')}>Confirmed consultation income</div>
                <div style={css('display:flex; align-items:flex-end; gap:16px; height:180px; padding:0 4px;')}>
                  {v.revByDay.map((d) => (
                    <div key={d.label} style={css('flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end; gap:8px;')}>
                      <div style={css("font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; color:#0d1521;")}>{d.amtLabel}</div>
                      <div style={css('width:100%; height:100%; display:flex; align-items:flex-end;')}><div style={css(d.barStyle)}></div></div>
                      <div style={css('font-size:11px; color:#8b94a1; font-weight:600;')}>{d.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:24px;')}>
                <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:20px;')}>Appointment status</div>
                <div style={css('display:flex; align-items:center; gap:20px;')}>
                  <div style={css('width:116px; height:116px; border-radius:50%; background:' + v.donutBg + '; flex-shrink:0; display:flex; align-items:center; justify-content:center;')}>
                    <div style={css('width:74px; height:74px; border-radius:50%; background:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center;')}>
                      <span style={css("font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; line-height:1; color:#0d1521;")}>{v.totalAppts}</span>
                      <span style={css('font-size:9.5px; color:#8b94a1; font-weight:600; text-transform:uppercase; letter-spacing:0.04em;')}>total</span>
                    </div>
                  </div>
                  <div style={css('flex:1; display:flex; flex-direction:column; gap:9px;')}>
                    {v.legend.map((l) => (
                      <div key={l.label} style={css('display:flex; align-items:center; gap:8px;')}>
                        <span style={css('width:10px; height:10px; border-radius:3px; background:' + l.color + '; flex-shrink:0;')}></span>
                        <span style={css('font-size:12.5px; color:#5b6573; flex:1;')}>{l.label}</span>
                        <span style={css("font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:600; color:#0d1521;")}>{l.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* APPOINTMENTS TABLE */}
        {v.aIsAppts && (
          <div style={css('padding:32px 36px;')}>
            <div style={css('display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:24px;')}>
              <div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Appointments</div>
                <div style={css('font-size:13.5px; color:#8b94a1; margin-top:2px;')}>All bookings across the schedule</div>
              </div>
              <button onClick={v.aSetManual} style={css('background:' + v.accent + '; color:#fff; border:none; border-radius:11px; padding:11px 18px; font-size:13px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px;')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
                New booking
              </button>
            </div>
            <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; overflow:hidden;')}>
              <div style={css('display:grid; grid-template-columns:120px 1.5fr 1.2fr 1.8fr 1.1fr 90px; gap:14px; padding:12px 20px; background:#f8fafc; border-bottom:1px solid #eef1f5; font-size:11px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#8b94a1;')}>
                <span>Booking ID</span><span>Patient</span><span>Date &amp; time</span><span>Reason</span><span>Status</span><span style={css('text-align:right;')}>Fee</span>
              </div>
              {v.adminAppts.map((a) => (
                <div key={a.id} style={css('display:grid; grid-template-columns:120px 1.5fr 1.2fr 1.8fr 1.1fr 90px; gap:14px; padding:13px 20px; border-bottom:1px solid #f3f5f8; align-items:center;')}>
                  <span style={css("font-family:'JetBrains Mono',monospace; font-size:11.5px; color:#5b6573;")}>{a.id.length > 12 ? a.id.slice(0, 8) + '…' : a.id}</span>
                  <div style={css('display:flex; align-items:center; gap:9px; min-width:0;')}>
                    <span style={css('width:28px; height:28px; border-radius:8px; background:#eef4ff; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; color:#2f6df0; flex-shrink:0;')}>{a.initials}</span>
                    <span style={css('font-size:13.5px; font-weight:600; color:#0d1521; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;')}>{a.patient}</span>
                  </div>
                  <div>
                    <div style={css('font-size:13px; color:#0d1521;')}>{a.dayLabel}</div>
                    <div style={css("font-size:11.5px; color:#8b94a1; font-family:'JetBrains Mono',monospace;")}>{a.timeLabel}</div>
                  </div>
                  <span style={css('font-size:13px; color:#5b6573; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;')}>{a.reason}</span>
                  <span><span style={css('font-size:11.5px; font-weight:600; padding:4px 10px; border-radius:20px; background:' + a.badgeBg + '; color:' + a.badgeFg + ';')}>{a.status}</span></span>
                  <span style={css("text-align:right; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:#0d1521;")}>{a.feeLabel}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MANUAL BOOKING */}
        {v.aIsManual && (
          <div style={css('padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Manual booking</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Create an appointment for a walk-in or phone patient</div>
            <div style={css('display:grid; grid-template-columns:1.4fr 1fr; gap:18px;')}>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:24px;')}>
                <div style={css('display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:18px;')}>
                  <div style={css('grid-column:1 / -1;')}>
                    <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:7px;')}>Patient name</div>
                    <input value={v.mbName} onChange={v.setMbName} placeholder="Full name" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:11px; padding:11px 13px; font-size:14px; box-sizing:border-box;')} />
                  </div>
                  <div>
                    <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:7px;')}>Phone</div>
                    <input value={v.mbPhone} onChange={v.setMbPhone} placeholder="+91 ····· ·····" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:11px; padding:11px 13px; font-size:14px; box-sizing:border-box;')} />
                  </div>
                  <div>
                    <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:7px;')}>Age</div>
                    <input value={v.mbAge} onChange={v.setMbAge} placeholder="Years" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:11px; padding:11px 13px; font-size:14px; box-sizing:border-box;')} />
                  </div>
                  <div style={css('grid-column:1 / -1;')}>
                    <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:7px;')}>Reason for visit</div>
                    <input value={v.mbReason} onChange={v.setMbReason} placeholder="e.g. General consultation" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:11px; padding:11px 13px; font-size:14px; box-sizing:border-box;')} />
                  </div>
                </div>

                <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:10px;')}>Select date</div>
                <div style={css('display:flex; gap:8px; margin-bottom:20px; overflow-x:auto; padding-bottom:2px;')}>
                  {v.mbDays.map((d) => (
                    <button key={d.key} onClick={d.onSel} style={css(d.chipCss + ' flex-shrink:0;')}>
                      <span style={css('font-size:10.5px; font-weight:600; color:' + d.chipSub + ';')}>{d.label}</span>
                      <span style={css("font-family:'Space Grotesk',sans-serif; font-size:16px; font-weight:700; color:" + d.chipNum + ';')}>{d.dom}</span>
                    </button>
                  ))}
                </div>

                <div style={css('font-size:12px; font-weight:700; color:#8b94a1; margin-bottom:10px;')}>Select slot</div>
                <div style={css('display:grid; grid-template-columns:repeat(7,1fr); gap:8px;')}>
                  {v.mbSlots.map((slot) => (
                    <button key={slot.time} onClick={slot.onSel ?? undefined} style={css(slot.css)}>{slot.label}</button>
                  ))}
                </div>
              </div>

              <div style={css('display:flex; flex-direction:column; gap:16px;')}>
                <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:22px;')}>
                  <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:14px;')}>Payment</div>
                  <div style={css('display:flex; flex-direction:column; gap:10px;')}>
                    <div onClick={v.setMbPayOnline} style={css(v.mbPayOnlineCss + ' cursor:pointer;')}>
                      <span style={css('width:36px; height:36px; border-radius:10px; background:#eef4ff; display:flex; align-items:center; justify-content:center;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2f6df0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg></span>
                      <div style={css('flex:1;')}><div style={css('font-weight:600; font-size:13.5px; color:#0d1521;')}>Online (link)</div><div style={css('font-size:11px; color:#8b94a1;')}>Razorpay / Stripe</div></div>
                    </div>
                    <div onClick={v.setMbPayOffline} style={css(v.mbPayOfflineCss + ' cursor:pointer;')}>
                      <span style={css('width:36px; height:36px; border-radius:10px; background:#e7f6f1; display:flex; align-items:center; justify-content:center;')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f9d8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3zM3 10h18"/><circle cx="8" cy="14" r="1"/></svg></span>
                      <div style={css('flex:1;')}><div style={css('font-weight:600; font-size:13.5px; color:#0d1521;')}>Cash / offline</div><div style={css('font-size:11px; color:#8b94a1;')}>Collected at visit</div></div>
                    </div>
                  </div>
                  <div style={css('display:flex; justify-content:space-between; align-items:center; margin-top:18px; padding-top:16px; border-top:1px dashed #e6eaf0;')}>
                    <span style={css('font-size:13px; font-weight:700; color:#0d1521;')}>Consultation fee</span>
                    <span style={css("font-family:'Space Grotesk',sans-serif; font-size:20px; font-weight:700; color:#0d1521;")}>{v.mbFeeLabel}</span>
                  </div>
                </div>
                <button onClick={v.createManual} style={css('background:#0d1521; color:#fff; border:none; border-radius:14px; padding:15px; font-size:14.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px;')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 6"/></svg>
                  Create appointment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REFUNDS */}
        {v.aIsRefunds && (
          <div style={css('padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Refunds</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Track and process cancellation refunds</div>
            {v.hasRefunds ? (
              <div style={css('display:flex; flex-direction:column; gap:12px;')}>
                {v.refunds.map((r) => (
                  <div key={r.id} style={css('background:#fff; border:1px solid #eef1f5; border-radius:14px; padding:18px 22px; display:flex; align-items:center; gap:18px;')}>
                    <div style={css('width:40px; height:40px; border-radius:12px; background:#fdeceb; display:flex; align-items:center; justify-content:center; flex-shrink:0;')}>
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#c43d37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M3.5 13a9 9 0 1 0 2-9.5L3 7"/></svg>
                    </div>
                    <div style={css('flex:1; min-width:0;')}>
                      <div style={css('font-weight:600; font-size:14.5px; color:#0d1521;')}>{r.patient}</div>
                      <div style={css('font-size:12.5px; color:#8b94a1; margin-top:2px;')}>
                        <span style={css("font-family:'JetBrains Mono',monospace;")}>{r.id}</span> · {r.dateFull} · {r.reason}
                      </div>
                    </div>
                    <div style={css('text-align:right; flex-shrink:0;')}>
                      <div style={css("font-family:'JetBrains Mono',monospace; font-size:16px; font-weight:600; color:#0d1521;")}>{r.refAmount}</div>
                      <div style={css('font-size:11px; color:#8b94a1;')}>{r.refPct}% refund</div>
                    </div>
                    <span style={css('font-size:11.5px; font-weight:600; padding:5px 12px; border-radius:20px; background:' + r.refBg + '; color:' + r.refFg + '; width:96px; text-align:center; flex-shrink:0;')}>{r.refStatus}</span>
                    {r.canProcess
                      ? <button onClick={r.onProcess} style={css('background:#0d1521; color:#fff; border:none; border-radius:10px; padding:9px 16px; font-size:12.5px; font-weight:600; cursor:pointer; white-space:nowrap; flex-shrink:0;')}>Advance →</button>
                      : <span style={css('width:92px; text-align:center; color:#0c7a64; font-size:12.5px; font-weight:600; display:flex; align-items:center; justify-content:center; gap:5px; flex-shrink:0;')}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6"/></svg>Done</span>
                    }
                  </div>
                ))}
              </div>
            ) : (
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:56px; text-align:center; color:#8b94a1; font-size:14px;')}>No refunds to process.</div>
            )}
          </div>
        )}

        {/* REPORTS */}
        {v.aIsReports && (
          <div style={css('padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Reports</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Revenue, refunds &amp; cancellation analytics</div>
            <div style={css('display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px;')}>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Consultations</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; color:#0d1521;")}>{v.totalConsults}</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Total revenue</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; color:#0d1521;")}>{v.totalRevenue}</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Refunds issued</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; color:#c43d37;")}>{v.refundTotal}</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('color:#8b94a1; font-size:12px; font-weight:600; margin-bottom:12px;')}>Cancellation rate</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:700; color:#b8741a;")}>{v.cancelRate}%</div>
              </div>
            </div>
            <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:24px;')}>
              <div style={css('font-size:13px; font-weight:700; color:#0d1521; margin-bottom:2px;')}>Daily revenue report</div>
              <div style={css('font-size:12px; color:#8b94a1; margin-bottom:24px;')}>Confirmed &amp; completed consultations</div>
              <div style={css('display:flex; align-items:flex-end; gap:22px; height:200px; padding:0 10px;')}>
                {v.revByDay.map((d) => (
                  <div key={d.label} style={css('flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end; gap:9px;')}>
                    <div style={css("font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:600; color:#0d1521;")}>{d.amtLabel}</div>
                    <div style={css('width:100%; height:100%; display:flex; align-items:flex-end;')}><div style={css(d.barStyle)}></div></div>
                    <div style={css('font-size:12px; color:#8b94a1; font-weight:600;')}>{d.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
