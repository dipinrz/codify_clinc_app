import { css } from '../css'
import type { Vals } from '../useBooking'

export default function DoctorApp({ v }: { v: Vals }) {
  return (
    <div style={css('width:100%; display:flex; overflow:hidden;')}>

      {/* ── SIDEBAR ── */}
      <div style={css('width:248px; flex-shrink:0; background:#fff; border-right:1px solid #e2e7ee; display:flex; flex-direction:column; overflow-y:auto;')}>
        <div style={css('padding:20px 16px 0;')}>
          <div style={css('display:flex; align-items:center; gap:12px; padding:4px 6px 18px; border-bottom:1px solid #f1f3f6;')}>
            <div style={css("width:46px; height:46px; border-radius:14px; background:linear-gradient(140deg,#1f9d8f,#2f6df0); display:flex; align-items:center; justify-content:center; color:#fff; font-family:'Space Grotesk',sans-serif; font-weight:700; font-size:16px; flex-shrink:0;")}>{v.doctorInitials}</div>
            <div style={css('min-width:0;')}>
              <div style={css('font-weight:700; font-size:13.5px; color:#0d1521; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;')}>{v.doctorName}</div>
              <div style={css('font-size:11.5px; color:#8b94a1; margin-top:1px;')}>{v.doctorSpec}</div>
            </div>
          </div>

          <div style={css('display:flex; flex-direction:column; gap:2px; padding:14px 0;')}>
            <button onClick={v.dSetToday} style={css(v.dNavToday)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>
              Today
            </button>
            <button onClick={v.dSetSchedule} style={css(v.dNavSchedule)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="11" rx="1.5"/></svg>
              5-day schedule
            </button>
            <button onClick={v.dSetSlots} style={css(v.dNavSlots)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              Availability
            </button>
          </div>
        </div>

        <div style={css('padding:0 16px 20px; margin-top:auto;')}>
          <div style={css('background:#f1f5ff; border:1px solid #e1ebfd; border-radius:12px; padding:13px;')}>
            <div style={css('font-size:12px; font-weight:700; color:#1b4fd1; margin-bottom:3px;')}>Home consultations</div>
            <div style={css('font-size:11.5px; color:#5b6573; line-height:1.45;')}>Accepting bookings for the next 5 days.</div>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={css('flex:1; background:#f6f8fa; display:flex; flex-direction:column; overflow:hidden;')}>

        {/* TODAY */}
        {v.dIsToday && (
          <div style={css('flex:1; overflow-y:auto; padding:32px 36px;')}>
            <div style={css('display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:28px;')}>
              <div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521;")}>Today</div>
                <div style={css('font-size:13.5px; color:#8b94a1; margin-top:2px;')}>{v.todayLabel}</div>
              </div>
              <div style={css('display:flex; align-items:center; gap:8px; background:#e3f6ef; color:#0c7a64; padding:9px 16px; border-radius:11px; font-size:13px; font-weight:600;')}>
                <span style={css('width:7px; height:7px; border-radius:50%; background:#0f9d8f;')}></span>
                Available · Home visits
              </div>
            </div>

            <div style={css('display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:32px;')}>
              {[
                { label: 'Total today',    val: v.dTotal,     icon: 'calendar', accent: '#0d1521', valColor: '#0d1521', bg: '#fff' },
                { label: 'Completed',      val: v.dCompleted, icon: 'check',    accent: '#0f9d8f', valColor: '#0c7a64', bg: '#fff' },
                { label: 'Upcoming',       val: v.dUpcoming,  icon: 'clock',    accent: '#e6a23c', valColor: '#b8741a', bg: '#fff' },
                { label: 'Revenue today',  val: v.dRevenue,   icon: 'rupee',    accent: '#5fe6b0', valColor: '#fff',    bg: '#0d1521' },
              ].map((card) => (
                <div key={card.label} style={css('background:' + card.bg + '; border:' + (card.bg === '#fff' ? '1px solid #eef1f5' : 'none') + '; border-radius:16px; padding:20px;')}>
                  <div style={css('font-size:12px; font-weight:600; margin-bottom:12px; color:' + (card.bg === '#0d1521' ? '#aeb8c6' : '#8b94a1') + ';')}>{card.label}</div>
                  <div style={css("font-family:'Space Grotesk',sans-serif; font-size:32px; font-weight:700; letter-spacing:-0.02em; color:" + card.valColor + ';')}>{card.val}</div>
                </div>
              ))}
            </div>

            <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:14px;')}>Today's schedule</div>
            <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; overflow:hidden;')}>
              {v.dToday.length === 0 ? (
                <div style={css('padding:56px; text-align:center; color:#8b94a1; font-size:14px;')}>No appointments scheduled for today.</div>
              ) : v.dToday.map((a) => (
                <div key={a.id} style={css('display:flex; align-items:center; gap:18px; padding:16px 22px; border-bottom:1px solid #f3f5f8;')}>
                  <div style={css("width:76px; flex-shrink:0; font-family:'JetBrains Mono',monospace; font-size:13.5px; font-weight:600; color:#0d1521;")}>{a.timeLabel}</div>
                  <div style={css('width:40px; height:40px; border-radius:12px; background:#eef4ff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:12.5px; color:#2f6df0; flex-shrink:0;')}>{a.initials}</div>
                  <div style={css('flex:1; min-width:0;')}>
                    <div style={css('font-weight:600; font-size:14.5px; color:#0d1521;')}>{a.patient}</div>
                    <div style={css('font-size:12.5px; color:#8b94a1; margin-top:1px;')}>{a.reason}</div>
                  </div>
                  <span style={css('font-size:11.5px; font-weight:600; padding:4px 12px; border-radius:20px; background:' + a.badgeBg + '; color:' + a.badgeFg + '; flex-shrink:0;')}>{a.status}</span>
                  <button onClick={a.onOpen} style={css('background:#0d1521; color:#fff; border:none; border-radius:10px; padding:9px 16px; font-size:12.5px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px; white-space:nowrap; flex-shrink:0;')}>
                    {a.openLabel}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5-DAY SCHEDULE */}
        {v.dIsSchedule && (
          <div style={css('flex:1; overflow-y:auto; padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>5-day schedule</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Booking window — next 5 days</div>
            <div style={css('display:grid; grid-template-columns:repeat(5,1fr); gap:14px;')}>
              {v.dSchedule.map((d) => (
                <div key={d.key} style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; overflow:hidden;')}>
                  <div style={css('padding:14px; border-bottom:1px solid #f3f5f8; display:flex; align-items:center; justify-content:space-between;')}>
                    <div>
                      <div style={css('font-weight:700; font-size:13px; color:#0d1521;')}>{d.label}</div>
                      <div style={css("font-size:11px; color:#8b94a1; font-family:'JetBrains Mono',monospace;")}>{d.dom} {d.mon}</div>
                    </div>
                    <span style={css("font-size:11px; font-weight:700; color:#2f6df0; background:#eef4ff; padding:2px 8px; border-radius:7px; font-family:'JetBrains Mono',monospace;")}>{d.count}</span>
                  </div>
                  <div style={css('padding:10px; display:flex; flex-direction:column; gap:7px; min-height:120px;')}>
                    {d.appts.map((a) => (
                      <button key={a.id} onClick={a.onOpen} style={css('text-align:left; cursor:pointer; background:#f8fafc; border:1px solid #eef1f5; border-left:3px solid ' + a.badgeFg + '; border-radius:9px; padding:9px 11px;')}>
                        <div style={css("font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; color:#0d1521;")}>{a.timeLabel}</div>
                        <div style={css('font-size:12px; font-weight:600; color:#0d1521; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;')}>{a.patient}</div>
                        <div style={css('font-size:11px; color:#8b94a1; margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;')}>{a.reason}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AVAILABILITY */}
        {v.dIsSlots && (
          <div style={css('flex:1; overflow-y:auto; padding:32px 36px;')}>
            <div style={css("font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.02em; color:#0d1521; margin-bottom:4px;")}>Availability</div>
            <div style={css('font-size:13.5px; color:#8b94a1; margin-bottom:28px;')}>Working hours &amp; slot configuration</div>
            <div style={css('display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:28px;')}>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:10px;')}>Morning hours</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#0d1521;")}>09:00 – 13:00</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:10px;')}>Evening hours</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#0d1521;")}>16:00 – 19:00</div>
              </div>
              <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:20px;')}>
                <div style={css('font-size:12px; color:#8b94a1; font-weight:600; margin-bottom:10px;')}>Slot duration</div>
                <div style={css("font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#0d1521;")}>30 min</div>
              </div>
            </div>
            <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#8b94a1; margin-bottom:14px;')}>Today's slot availability</div>
            <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:16px; padding:22px;')}>
              <div style={css('display:grid; grid-template-columns:repeat(7,1fr); gap:10px;')}>
                {v.dSlotsToday.map((s) => (
                  <div key={s.time} style={css(s.css)}>{s.label}</div>
                ))}
              </div>
              <div style={css('display:flex; gap:20px; margin-top:18px; padding-top:16px; border-top:1px solid #f3f5f8;')}>
                <span style={css('display:flex; align-items:center; gap:7px; font-size:12px; color:#5b6573;')}><span style={css('width:12px; height:12px; border-radius:4px; background:#fff; border:1.5px solid #e6eaf0;')}></span>Open</span>
                <span style={css('display:flex; align-items:center; gap:7px; font-size:12px; color:#5b6573;')}><span style={css('width:12px; height:12px; border-radius:4px; background:#f3f5f8;')}></span>Booked</span>
              </div>
            </div>
          </div>
        )}

        {/* APPOINTMENT DETAIL */}
        {v.dIsDetail && (
          <div style={css('flex:1; display:flex; flex-direction:column; overflow:hidden;')}>
            <div style={css('padding:18px 28px; border-bottom:1px solid #eef1f5; background:#fff; display:flex; align-items:center; gap:16px; flex-shrink:0;')}>
              <button onClick={v.dBack} style={css('width:38px; height:38px; border-radius:11px; border:1px solid #e6eaf0; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;')}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#3a4453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
              </button>
              <div style={css('width:44px; height:44px; border-radius:13px; background:#eef4ff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:14px; color:#2f6df0; flex-shrink:0;')}>{v.dSelInitials}</div>
              <div style={css('flex:1; min-width:0;')}>
                <div style={css('font-weight:700; font-size:16px; color:#0d1521;')}>{v.dSelPatient}</div>
                <div style={css('font-size:12.5px; color:#8b94a1; margin-top:1px;')}>{v.dSelAgeSex} · {v.dSelReason}</div>
              </div>
              <div style={css('text-align:right; margin-right:8px; flex-shrink:0;')}>
                <div style={css("font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:#0d1521;")}>{v.selTimeLabel}</div>
                <div style={css('font-size:11.5px; color:#8b94a1; margin-top:1px;')}>{v.dSelDateFull}</div>
              </div>
              <span style={css('font-size:11.5px; font-weight:600; padding:4px 12px; border-radius:20px; background:' + v.dSelBadgeBg + '; color:' + v.dSelBadgeFg + '; flex-shrink:0;')}>{v.dSelStatus}</span>
            </div>

            <div style={css('flex:1; overflow-y:auto; padding:28px 36px; background:#f6f8fa;')}>
              <div style={css('max-width:820px;')}>
                <div style={css('display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:18px;')}>
                  <div>
                    <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:#8b94a1; margin-bottom:8px;')}>Diagnosis</div>
                    <input value={v.dxText} onChange={v.setDx} placeholder="e.g. Acute Pharyngitis" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:12px; padding:12px 14px; font-size:14px; color:#0d1521; background:#fff; box-sizing:border-box;')} />
                  </div>
                  <div>
                    <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:#8b94a1; margin-bottom:8px;')}>Recommendations</div>
                    <input value={v.recoText} onChange={v.setReco} placeholder="Follow-up / lifestyle advice" style={css('width:100%; border:1.5px solid #e6eaf0; border-radius:12px; padding:12px 14px; font-size:14px; color:#0d1521; background:#fff; box-sizing:border-box;')} />
                  </div>
                </div>

                <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:#8b94a1; margin-bottom:8px;')}>Clinical notes</div>
                <textarea value={v.noteText} onChange={v.setNote} placeholder="Examination findings, history, observations…" style={css('width:100%; min-height:96px; resize:vertical; border:1.5px solid #e6eaf0; border-radius:12px; padding:13px 14px; font-size:14px; line-height:1.5; color:#0d1521; background:#fff; margin-bottom:22px; box-sizing:border-box;')}></textarea>

                <div style={css('display:flex; align-items:center; justify-content:space-between; margin-bottom:11px;')}>
                  <div style={css('font-size:11.5px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:#8b94a1;')}>Prescription</div>
                  <button onClick={v.addRow} style={css('display:flex; align-items:center; gap:6px; background:#eef4ff; color:#2f6df0; border:none; border-radius:9px; padding:8px 13px; font-size:12.5px; font-weight:600; cursor:pointer;')}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
                    Add medicine
                  </button>
                </div>
                <div style={css('background:#fff; border:1px solid #eef1f5; border-radius:14px; overflow:hidden;')}>
                  <div style={css('display:grid; grid-template-columns:28px 2fr 1fr 1.3fr 1fr; gap:10px; padding:11px 16px; background:#f8fafc; border-bottom:1px solid #eef1f5; font-size:11px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#8b94a1;')}>
                    <span>#</span><span>Medicine</span><span>Dose</span><span>Frequency</span><span>Duration</span>
                  </div>
                  {v.rxRowsUI.map((r) => (
                    <div key={r.num} style={css('display:grid; grid-template-columns:28px 2fr 1fr 1.3fr 1fr; gap:10px; padding:10px 16px; border-bottom:1px solid #f3f5f8; align-items:center;')}>
                      <span style={css("font-family:'JetBrains Mono',monospace; font-size:12px; color:#aab2bd;")}>{r.num}</span>
                      <input value={r.n} onChange={r.onN} placeholder="Drug name" style={css('border:1px solid #e6eaf0; border-radius:8px; padding:8px 10px; font-size:13px; width:100%; box-sizing:border-box;')} />
                      <input value={r.d} onChange={r.onD} placeholder="500mg" style={css('border:1px solid #e6eaf0; border-radius:8px; padding:8px 10px; font-size:13px; width:100%; box-sizing:border-box;')} />
                      <input value={r.f} onChange={r.onF} placeholder="Twice daily" style={css('border:1px solid #e6eaf0; border-radius:8px; padding:8px 10px; font-size:13px; width:100%; box-sizing:border-box;')} />
                      <input value={r.dur} onChange={r.onDur} placeholder="5 days" style={css('border:1px solid #e6eaf0; border-radius:8px; padding:8px 10px; font-size:13px; width:100%; box-sizing:border-box;')} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={css('padding:14px 28px; border-top:1px solid #eef1f5; background:#fff; display:flex; align-items:center; justify-content:space-between; flex-shrink:0;')}>
              <div style={css('display:flex; align-items:center; gap:8px; font-size:12.5px; color:#8b94a1;')}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
                A prescription PDF will be emailed to the patient on save.
              </div>
              <button onClick={v.saveNotes} style={css('background:' + v.accent + '; color:#fff; border:none; border-radius:12px; padding:12px 22px; font-size:14px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:8px;')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 6"/></svg>
                Save &amp; email prescription
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
