import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { api, storeTokens, clearTokens, ApiError } from './api'
import type { AppointmentDTO, DoctorDTO, PrescriptionDTO, SlotWindow, UserDTO } from './api'

/* ============================================================================
 * Doctor Home Consultation Booking System — API-backed store.
 * All data comes from the backend; local state handles UI / navigation only.
 * ==========================================================================*/

// ---- types -----------------------------------------------------------------

export interface Med { n: string; d: string; f: string; dur: string }
export interface Refund { status: 'Pending' | 'Processing' | 'Completed'; pct: number; amount: number }
export type Status = 'Pending Payment' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Refunded'

export interface Appointment {
  id: string
  patient: string
  age: number
  sex: 'M' | 'F'
  dayKey: string
  time: string
  status: Status
  fee: number
  reason: string
  refund: Refund | null
  isUser?: boolean
  manual?: boolean
}

export interface Prescription {
  id: string
  dayKey?: string
  date: string
  doctor: string
  patient?: string
  dx: string
  notes: string
  reco: string
  meds: Med[]
  isUser?: boolean
}

export interface DayMeta {
  idx?: number
  key: string
  dom: number
  mon: string
  wd: string
  wdl: string
  label: string
}

export interface AuthState {
  user: UserDTO
  doctorId: string | null
}

interface State {
  auth: AuthState | null
  loginEmail: string
  loginPassword: string
  loginError: string | null
  loginLoading: boolean

  pScreen: string
  selDateIdx: number
  selSlot: string | null
  reason: string
  payMethod: string
  payProcessing: boolean
  openRx: Prescription | null
  dTab: string
  dSel: Appointment | null
  noteText: string
  rxRows: Med[]
  recoText: string
  dxText: string
  aTab: string
  mbName: string
  mbPhone: string
  mbAge: string
  mbDateIdx: number
  mbSlot: string
  mbReason: string
  mbPay: string

  appointments: Appointment[]
  prescriptions: Prescription[]
  myPrescriptions: Prescription[]
  doctor: DoctorDTO | null
  slotWindow: SlotWindow | null
  loading: boolean
  toast: string | null
  _toastT: number
}

// ---- static helpers --------------------------------------------------------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function buildDays(): DayMeta[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return [0, 1, 2, 3, 4].map((o) => {
    const d = new Date(today)
    d.setDate(d.getDate() + o)
    return {
      idx: o,
      key: d.toISOString().slice(0, 10),
      dom: d.getDate(),
      mon: MONTHS[d.getMonth()],
      wd: WD[d.getDay()],
      wdl: WDL[d.getDay()],
      label: o === 0 ? 'Today' : o === 1 ? 'Tomorrow' : WD[d.getDay()] + ' ' + d.getDate(),
    }
  })
}

const DAYS = buildDays()
const SLOT_TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30']

function fmtTime(t: string): string {
  const [h, m] = t.split(':').map(Number)
  const ap = h < 12 ? 'AM' : 'PM'
  const hh = h % 12 || 12
  return hh + ':' + (m < 10 ? '0' + m : m) + ' ' + ap
}
function inr(n: number): string {
  return '₹' + Number(n).toLocaleString('en-IN')
}
function initials(name: string): string {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}
function statusStyle(s: string): { bg: string; fg: string } {
  const m: Record<string, { bg: string; fg: string }> = {
    Confirmed: { bg: '#e8f0fe', fg: '#1b4fd1' },
    Completed: { bg: '#e3f6ef', fg: '#0c7a64' },
    'Pending Payment': { bg: '#fff4e2', fg: '#b8741a' },
    Cancelled: { bg: '#fdeceb', fg: '#c43d37' },
    Refunded: { bg: '#eef0f3', fg: '#6b7585' },
  }
  return m[s] || { bg: '#eef0f3', fg: '#6b7585' }
}
function dayMeta(key: string): DayMeta {
  const f = DAYS.find((d) => d.key === key)
  if (f) return f
  const d = new Date(key + 'T00:00:00')
  return { key, dom: d.getDate(), mon: MONTHS[d.getMonth()], wd: WD[d.getDay()], wdl: WDL[d.getDay()], label: WD[d.getDay()] + ' ' + d.getDate() }
}
type Decorated = Appointment & {
  dayLabel: string; dom: number; mon: string; wd: string; dateFull: string
  timeLabel: string; badgeBg: string; badgeFg: string; initials: string; feeLabel: string
}
function decorate(a: Appointment): Decorated {
  const ss = statusStyle(a.status)
  const dm = dayMeta(a.dayKey)
  return {
    ...a, dayLabel: dm.label, dom: dm.dom, mon: dm.mon, wd: dm.wd, dateFull: dm.wd + ' ' + dm.dom + ' ' + dm.mon,
    timeLabel: fmtTime(a.time), badgeBg: ss.bg, badgeFg: ss.fg, initials: initials(a.patient), feeLabel: inr(a.fee),
  }
}

function segStyle(active: boolean): string {
  return 'display:flex; align-items:center; gap:6px; border:none; cursor:pointer; padding:7px 15px; border-radius:9px; font-size:13px; font-weight:600; transition:all .15s; ' +
    (active ? 'background:#0d1521; color:#fff; box-shadow:0 2px 8px -2px rgba(13,21,33,0.5);' : 'background:transparent; color:#6b7585;')
}
function payOpt(active: boolean): string {
  return 'display:flex; align-items:center; gap:12px; padding:14px; border-radius:14px; cursor:pointer; transition:all .15s; border:1.5px solid ' +
    (active ? '#2f6df0' : '#e6eaf0') + '; background:' + (active ? '#f3f7ff' : '#ffffff') + ';'
}
function navItem(active: boolean): string {
  return 'display:flex; align-items:center; gap:11px; padding:11px 13px; border-radius:11px; cursor:pointer; font-size:13.5px; font-weight:600; transition:all .15s; border:none; width:100%; text-align:left; background:' +
    (active ? '#0d1521' : 'transparent') + '; color:' + (active ? '#ffffff' : '#5b6573') + ';'
}

const ACCENT = '#2f6df0'

// ---- DTO mappers -----------------------------------------------------------

function mapAppt(a: AppointmentDTO, userId: string | null): Appointment {
  return {
    id: a.id,
    patient: a.patientName,
    age: a.age,
    sex: a.sex,
    dayKey: a.date,
    time: a.slotTime,
    status: a.status as Status,
    fee: a.fee,
    reason: a.reason,
    refund: a.refund ? { status: a.refund.status as Refund['status'], pct: a.refund.pct, amount: a.refund.amount } : null,
    isUser: !!userId && a.patientId === userId,
    manual: a.channel === 'manual',
  }
}

function mapRx(rx: PrescriptionDTO): Prescription {
  return {
    id: rx.id,
    dayKey: rx.issuedDate,
    date: rx.issuedDate,
    doctor: rx.doctorName ?? 'Dr.',
    patient: rx.patientName,
    dx: rx.diagnosis,
    notes: rx.notes,
    reco: rx.recommendation,
    meds: rx.medications.map((m) => ({ n: m.name, d: m.dosage, f: m.frequency, dur: m.duration })),
  }
}

function buildInitialState(): State {
  return {
    auth: null,
    loginEmail: '', loginPassword: '', loginError: null, loginLoading: false,
    pScreen: 'home', selDateIdx: 0, selSlot: null, reason: '', payMethod: 'card',
    payProcessing: false, openRx: null,
    dTab: 'today', dSel: null, noteText: '', rxRows: [{ n: '', d: '', f: '', dur: '' }], recoText: '', dxText: '',
    aTab: 'dashboard', mbName: '', mbPhone: '', mbAge: '', mbDateIdx: 0, mbSlot: '', mbReason: '', mbPay: 'online',
    appointments: [], prescriptions: [], myPrescriptions: [],
    doctor: null, slotWindow: null, loading: false,
    toast: null, _toastT: 0,
  }
}

// ---- the hook --------------------------------------------------------------

export function useBooking() {
  const [state, setRaw] = useState<State>(buildInitialState)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setState = (patch: Partial<State> | ((prev: State) => Partial<State>)) =>
    setRaw((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))

  const s = state

  // ── load data from API when authenticated ──────────────────────────────────
  const loadAll = async (auth: AuthState) => {
    setState({ loading: true })
    try {
      const [appts, rxList, doctors] = await Promise.all([
        api.appointments.list({ scope: 'all' }),
        api.prescriptions.list(),
        api.doctors.list(),
      ])

      const doctor = doctors[0] ?? null
      const userId = auth.user.id
      const role = auth.user.role

      const allAppts = appts.map((a) => mapAppt(a, userId))

      let prescriptions: Prescription[] = []
      let myPrescriptions: Prescription[] = []

      if (role === 'doctor') {
        // doctor sees prescriptions they wrote for today's appointments
        prescriptions = rxList.map(mapRx)
      } else if (role === 'patient') {
        myPrescriptions = rxList.filter((r) => r.patientId === userId).map(mapRx)
      } else {
        // admin: no specific prescription screen
        prescriptions = rxList.map(mapRx)
      }

      setState({ appointments: allAppts, prescriptions, myPrescriptions, doctor, loading: false })
    } catch {
      setState({ loading: false })
    }
  }

  const refreshAppts = async (auth: AuthState) => {
    try {
      const appts = await api.appointments.list({ scope: 'all' })
      setState({ appointments: appts.map((a) => mapAppt(a, auth.user.id)) })
    } catch { /* ignore */ }
  }

  // ── auto-login from stored token ───────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) return
    api.auth.me().then((user) => {
      // doctor needs doctorId from the stored token
      let doctorId: string | null = null
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        doctorId = payload.doctorId ?? null
      } catch { /* ignore */ }
      const auth: AuthState = { user, doctorId }
      setState({ auth })
      loadAll(auth)
    }).catch(() => {
      clearTokens()
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── toast helper ──────────────────────────────────────────────────────────
  const showToast = (msg: string) => {
    const t = Date.now()
    setState({ toast: msg, _toastT: t })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setRaw((prev) => (prev._toastT === t ? { ...prev, toast: null } : prev)), 2600)
  }

  // ── auth actions ──────────────────────────────────────────────────────────
  const login = async () => {
    setState({ loginLoading: true, loginError: null })
    try {
      const res = await api.auth.login(s.loginEmail.trim(), s.loginPassword)
      storeTokens(res.accessToken, res.refreshToken)
      let doctorId: string | null = null
      try { doctorId = (JSON.parse(atob(res.accessToken.split('.')[1])).doctorId) ?? null } catch { /* ignore */ }
      const auth: AuthState = { user: res.user, doctorId }
      setState({ auth, loginLoading: false, loginEmail: '', loginPassword: '' })
      await loadAll(auth)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Login failed'
      setState({ loginError: msg, loginLoading: false })
    }
  }

  const logout = () => {
    clearTokens()
    setState(buildInitialState())
  }

  // ── patient navigation ────────────────────────────────────────────────────
  const goHome = () => setState({ pScreen: 'home' })
  const goSlots = () => setState({ pScreen: 'slots' })
  const goAppts = () => setState({ pScreen: 'appts' })
  const goRx = () => setState({ pScreen: 'rx' })
  const openRx = (rx: Prescription) => setState({ pScreen: 'rxDetail', openRx: rx })

  const selectDate = (i: number) => setState({ selDateIdx: i, selSlot: null })
  const selectSlot = (t: string) => setState({ selSlot: t })
  const toBooking = () => {
    if (!s.selSlot) { showToast('Please pick a time slot'); return }
    setState({ pScreen: 'booking' })
  }
  const toPayment = () => setState({ pScreen: 'payment' })
  const setPay = (m: string) => setState({ payMethod: m })

  const payNow = async () => {
    if (s.payProcessing || !s.auth) return
    setState({ payProcessing: true })
    const date = DAYS[s.selDateIdx].key
    const slotTime = s.selSlot!
    const reason = s.reason || 'General consultation'
    const paymentMethod = s.payMethod
    const doctorId = s.doctor?.id
    try {
      // step 1: create appointment (Pending Payment)
      const appt = await api.appointments.create({ date, slotTime, reason, paymentMethod, doctorId })
      // step 2: pay immediately
      await api.payments.pay(appt.id, paymentMethod)
      await refreshAppts(s.auth)
      setState({ payProcessing: false, pScreen: 'confirmed' })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Payment failed'
      showToast(msg)
      setState({ payProcessing: false })
    }
  }

  const backToHomeReset = () => setState({ pScreen: 'home', selSlot: null, reason: '', payMethod: 'card' })

  const cancelAppt = async (id: string) => {
    if (!s.auth) return
    try {
      await api.appointments.cancel(id)
      await refreshAppts(s.auth)
      showToast('Appointment cancelled')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Cancel failed'
      showToast(msg)
    }
  }

  // ── doctor actions ────────────────────────────────────────────────────────
  const dSetTab = (t: string) => setState({ dTab: t, dSel: null })
  const dOpen = (a: Appointment) => setState({ dSel: a, dTab: 'detail', noteText: '', dxText: '', recoText: '', rxRows: [{ n: '', d: '', f: '', dur: '' }] })
  const dBack = () => setState({ dTab: 'today', dSel: null })
  const dAddRow = () => setState((st) => ({ rxRows: [...st.rxRows, { n: '', d: '', f: '', dur: '' }] }))
  const dSetRow = (i: number, field: keyof Med, val: string) =>
    setState((st) => ({ rxRows: st.rxRows.map((row, idx) => (idx === i ? { ...row, [field]: val } : row)) }))
  const dField = (f: 'noteText' | 'dxText' | 'recoText', v: string) => setState({ [f]: v } as Partial<State>)

  const dSaveNotes = async () => {
    const a = s.dSel
    if (!a || !s.auth) return
    if (!s.dxText.trim()) { showToast('Add a diagnosis first'); return }
    const meds = s.rxRows.filter((r) => r.n.trim()).map((r) => ({ name: r.n, dosage: r.d, frequency: r.f, duration: r.dur }))
    try {
      const rx = await api.prescriptions.create({
        appointmentId: a.id,
        diagnosis: s.dxText,
        notes: s.noteText,
        recommendation: s.recoText,
        medications: meds,
      })
      setState((st) => ({
        prescriptions: [mapRx(rx), ...st.prescriptions],
        dTab: 'today', dSel: null,
      }))
      await refreshAppts(s.auth)
      showToast('Prescription saved & emailed to ' + a.patient)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Save failed'
      showToast(msg)
    }
  }

  // ── admin actions ─────────────────────────────────────────────────────────
  const aSetTab = (t: string) => setState({ aTab: t })
  const aField = (f: keyof State, v: string) => setState({ [f]: v } as Partial<State>)
  const mbSelDate = (i: number) => setState({ mbDateIdx: i, mbSlot: '' })
  const mbSelSlot = (t: string) => setState({ mbSlot: t })

  const createManual = async () => {
    if (!s.mbName.trim()) { showToast('Enter patient name'); return }
    if (!s.mbSlot) { showToast('Pick a slot'); return }
    if (!s.auth) return
    const date = DAYS[s.mbDateIdx].key
    const doctorId = s.doctor?.id
    try {
      await api.appointments.createManual({
        patientName: s.mbName,
        age: Number(s.mbAge) || 30,
        date,
        slotTime: s.mbSlot,
        reason: s.mbReason || 'Walk-in / phone booking',
        phone: s.mbPhone || undefined,
        paymentMethod: 'offline',
        doctorId,
      })
      await refreshAppts(s.auth)
      setState({ mbName: '', mbPhone: '', mbAge: '', mbSlot: '', mbReason: '', aTab: 'appointments' })
      showToast('Appointment created manually')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Create failed'
      showToast(msg)
    }
  }

  const processRefund = async (id: string) => {
    if (!s.auth) return
    // id here is appointment id; find refund id
    const appt = s.appointments.find((a) => a.id === id)
    if (!appt?.refund) return
    // The refund id isn't stored on the local Appointment type. We need to get it from the API.
    // Simplest: refresh appointments and refunds together after optimistic update
    setState((st) => {
      const appts = st.appointments.map((a) => {
        if (a.id !== id || !a.refund) return a
        const next = a.refund.status === 'Pending' ? 'Processing' : 'Completed'
        const status: Status = next === 'Completed' ? 'Refunded' : a.status
        return { ...a, status, refund: { ...a.refund, status: next as Refund['status'] } }
      })
      return { appointments: appts }
    })
    try {
      // Fetch all refunds to get the refund UUID for this appointment
      const allRefunds = await api.refunds.list()
      const refundRecord = allRefunds.find((r) => r.appointmentId === id)
      if (refundRecord) {
        await api.refunds.process(refundRecord.id)
        await refreshAppts(s.auth!)
      }
    } catch { /* optimistic update already applied */ }
  }

  // ── slot window from API or fall back to local DAYS structure ──────────────
  const windowDays: DayMeta[] = s.slotWindow
    ? s.slotWindow.days.map((d, i) => ({ idx: i, key: d.key, dom: d.dom, mon: d.mon, wd: d.wd, wdl: d.wdl, label: d.label }))
    : DAYS

  // ── derived slot availability (from API slot window if loaded, else local) ──
  const selDateKey = (windowDays[s.selDateIdx] ?? DAYS[0]).key
  const apiDaySlots = s.slotWindow?.days.find((d) => d.key === selDateKey)?.slots ?? null

  const booked = apiDaySlots
    ? new Set(apiDaySlots.filter((sl) => !sl.available).map((sl) => sl.time))
    : new Set(s.appointments.filter((a) => a.dayKey === selDateKey && a.status !== 'Cancelled' && a.status !== 'Refunded').map((a) => a.time))

  const accent = ACCENT

  const days = windowDays.map((d, i) => {
    const sel = i === s.selDateIdx
    return {
      ...d, sel, onSel: () => selectDate(i),
      chipCss: 'flex-shrink:0; width:62px; padding:11px 0; border-radius:16px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:3px; transition:all .15s; border:1.5px solid ' + (sel ? accent : '#e6eaf0') + '; background:' + (sel ? accent : '#ffffff') + ';',
      chipNum: sel ? '#ffffff' : '#0d1521', chipSub: sel ? 'rgba(255,255,255,0.78)' : '#8b94a1',
    }
  })

  const slots = SLOT_TIMES.map((t) => {
    const available = !booked.has(t)
    const selected = s.selSlot === t
    return {
      time: t, label: fmtTime(t), available, selected,
      onSel: available ? () => selectSlot(t) : null,
      css: 'padding:13px 4px; border-radius:13px; font-size:13.5px; font-weight:600; font-family:\'JetBrains Mono\',monospace; cursor:' + (available ? 'pointer' : 'not-allowed') + '; transition:all .14s; text-align:center; border:1.5px solid ' + (selected ? accent : available ? '#e6eaf0' : '#eef1f5') + '; background:' + (selected ? accent : available ? '#ffffff' : '#f3f5f8') + '; color:' + (selected ? '#ffffff' : available ? '#0d1521' : '#b3bac4') + ';',
    }
  })
  const morning = slots.filter((x) => Number(x.time.split(':')[0]) < 13)
  const evening = slots.filter((x) => Number(x.time.split(':')[0]) >= 13)
  const availCount = slots.filter((x) => x.available).length

  // patient appointments
  const mine = s.appointments.filter((a) => a.isUser).map((a) => decorate(a))
  const order = (a: Appointment) => {
    const idx = windowDays.findIndex((d) => d.key === a.dayKey)
    return idx === -1 ? 99 : idx
  }
  const upcoming = mine
    .filter((a) => ['Confirmed', 'Pending Payment'].includes(a.status))
    .sort((x, y) => order(x) - order(y) || x.time.localeCompare(y.time))
    .map((a) => ({ ...a, canCancel: a.status === 'Confirmed', onCancel: () => cancelAppt(a.id) }))
  const past = mine.filter((a) => ['Completed', 'Cancelled', 'Refunded'].includes(a.status))
  const next = upcoming[0] || null

  const selDay = windowDays[s.selDateIdx] ?? DAYS[0]
  const selSlotLabel = s.selSlot ? fmtTime(s.selSlot) : ''
  const FEE = s.doctor?.consultationFee ?? 800
  const total = FEE

  // doctor
  const todayKey = DAYS[0].key
  const dToday = s.appointments.filter((a) => a.dayKey === todayKey).map((a) => decorate(a)).sort((x, y) => x.time.localeCompare(y.time))
    .map((a) => ({ ...a, onOpen: () => dOpen(a), openLabel: a.status === 'Completed' ? 'View' : 'Open' }))
  const dBookedToday = new Set(s.appointments.filter((a) => a.dayKey === todayKey && a.status !== 'Cancelled' && a.status !== 'Refunded').map((a) => a.time))
  const dSlotsToday = SLOT_TIMES.map((t) => {
    const available = !dBookedToday.has(t)
    return { time: t, label: fmtTime(t), css: 'padding:11px 4px; border-radius:11px; font-size:12.5px; font-weight:600; font-family:\'JetBrains Mono\',monospace; text-align:center; border:1.5px solid ' + (available ? '#e6eaf0' : 'transparent') + '; background:' + (available ? '#fff' : '#f3f5f8') + '; color:' + (available ? '#0d1521' : '#aab2bd') + ';' }
  })
  const dCompleted = dToday.filter((a) => a.status === 'Completed').length
  const dUpcoming = dToday.filter((a) => a.status === 'Confirmed').length
  const dRevenue = dToday.filter((a) => ['Confirmed', 'Completed'].includes(a.status)).reduce((s2, a) => s2 + a.fee, 0)
  const dSchedule = windowDays.map((d) => ({
    ...d,
    count: s.appointments.filter((a) => a.dayKey === d.key && a.status !== 'Cancelled' && a.status !== 'Refunded').length,
    appts: s.appointments.filter((a) => a.dayKey === d.key && a.status !== 'Cancelled' && a.status !== 'Refunded').map((a) => decorate(a)).sort((x, y) => x.time.localeCompare(y.time)).map((a) => ({ ...a, onOpen: () => dOpen(a) })),
  }))

  // admin
  const totalRevenue = s.appointments.filter((a) => ['Confirmed', 'Completed'].includes(a.status)).reduce((s2, a) => s2 + a.fee, 0)
  const apptsTodayCount = dToday.filter((a) => a.status !== 'Cancelled' && a.status !== 'Refunded').length
  const refunds = s.appointments.filter((a) => a.refund).map((a) => {
    const d = decorate(a)
    const rf = a.refund as Refund
    return {
      ...d, refStatus: rf.status, refAmount: inr(rf.amount), refPct: rf.pct,
      refBg: rf.status === 'Completed' ? '#e3f6ef' : rf.status === 'Processing' ? '#fff4e2' : '#fdeceb',
      refFg: rf.status === 'Completed' ? '#0c7a64' : rf.status === 'Processing' ? '#b8741a' : '#c43d37',
      canProcess: rf.status !== 'Completed', onProcess: () => processRefund(a.id),
    }
  })
  const refundsPending = refunds.filter((r) => r.refStatus !== 'Completed').length
  const completedCount = s.appointments.filter((a) => a.status === 'Completed').length
  const totalNonCancel = s.appointments.filter((a) => a.status !== 'Cancelled' && a.status !== 'Refunded').length
  const completionRate = totalNonCancel ? Math.round((completedCount / totalNonCancel) * 100) : 0
  const adminAppts = s.appointments.map((a) => decorate(a)).sort((x, y) => order(x) - order(y) || x.time.localeCompare(y.time))
  const revMax = Math.max(1, ...windowDays.map((d) => s.appointments.filter((a) => a.dayKey === d.key && ['Confirmed', 'Completed'].includes(a.status)).reduce((s2, a) => s2 + a.fee, 0)))
  const revByDay = windowDays.map((d) => {
    const amt = s.appointments.filter((a) => a.dayKey === d.key && ['Confirmed', 'Completed'].includes(a.status)).reduce((s2, a) => s2 + a.fee, 0)
    const pct = Math.round((amt / revMax) * 100)
    return { label: d.label, dom: d.dom, amt, amtLabel: inr(amt), pct, barStyle: 'width:100%; border-radius:8px 8px 0 0; transition:height .4s; height:' + Math.max(3, pct) + '%; background:linear-gradient(180deg,#3f7bf5,#2f6df0);' }
  })
  const cancelledCount = s.appointments.filter((a) => a.status === 'Cancelled' || a.status === 'Refunded').length
  const refundTotal = s.appointments.filter((a) => a.refund).reduce((s2, a) => s2 + (a.refund as Refund).amount, 0)
  const refundCompleted = s.appointments.filter((a) => a.refund && (a.refund as Refund).status === 'Completed').reduce((s2, a) => s2 + (a.refund as Refund).amount, 0)
  const totalConsults = s.appointments.filter((a) => ['Confirmed', 'Completed'].includes(a.status)).length

  const counts: Record<string, number> = { Confirmed: 0, Completed: 0, 'Pending Payment': 0, Cancelled: 0, Refunded: 0 }
  s.appointments.forEach((a) => { counts[a.status] = (counts[a.status] || 0) + 1 })
  const totalC = s.appointments.length || 1
  const segColors: Record<string, string> = { Confirmed: '#2f6df0', Completed: '#0f9d8f', 'Pending Payment': '#e6a23c', Cancelled: '#e0524d', Refunded: '#9aa3b0' }
  let acc = 0
  const donutParts: string[] = []
  const legend: { label: string; count: number; color: string }[] = []
  Object.keys(counts).forEach((key) => {
    const c = counts[key]
    if (c === 0) return
    const start = (acc / totalC) * 360
    acc += c
    const end = (acc / totalC) * 360
    donutParts.push(segColors[key] + ' ' + start.toFixed(1) + 'deg ' + end.toFixed(1) + 'deg')
    legend.push({ label: key, count: c, color: segColors[key] })
  })
  const donutBg = 'conic-gradient(' + donutParts.join(',') + ')'

  // manual booking slot availability
  const mbDayKey = (windowDays[s.mbDateIdx] ?? DAYS[0]).key
  const mbBooked = new Set(s.appointments.filter((a) => a.dayKey === mbDayKey && a.status !== 'Cancelled' && a.status !== 'Refunded').map((a) => a.time))
  const mbDays = windowDays.map((d, i) => {
    const sel = i === s.mbDateIdx
    return {
      ...d, sel, onSel: () => mbSelDate(i),
      chipCss: 'flex:1; padding:9px 0; border-radius:11px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:1px; transition:all .15s; border:1.5px solid ' + (sel ? accent : '#e6eaf0') + '; background:' + (sel ? accent : '#ffffff') + ';',
      chipNum: sel ? '#ffffff' : '#0d1521', chipSub: sel ? 'rgba(255,255,255,0.78)' : '#8b94a1',
    }
  })
  const mbSlots = SLOT_TIMES.map((t) => {
    const available = !mbBooked.has(t)
    const selected = s.mbSlot === t
    return {
      time: t, label: fmtTime(t), available, selected, onSel: available ? () => mbSelSlot(t) : null,
      css: 'padding:9px 4px; border-radius:9px; font-size:12px; font-weight:600; font-family:\'JetBrains Mono\',monospace; cursor:' + (available ? 'pointer' : 'not-allowed') + '; text-align:center; border:1.5px solid ' + (selected ? accent : available ? '#e6eaf0' : '#eef1f5') + '; background:' + (selected ? accent : available ? '#fff' : '#f3f5f8') + '; color:' + (selected ? '#fff' : available ? '#0d1521' : '#b3bac4') + ';',
    }
  })

  const h = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  const role = s.auth?.user.role ?? 'patient'
  const pn = s.auth?.user.fullName ?? 'Guest'
  const docName = s.doctor?.name ?? 'Dr. Anita Rao'
  const docSpec = s.doctor?.specialization ?? ''
  const docReg = s.doctor?.registrationNo ?? ''
  const docInitials = docName.split(' ').filter((w) => w.startsWith('Dr.') ? false : true).slice(0, 2).map((w) => w[0]).join('') || 'AR'

  return {
    // auth
    auth: s.auth,
    isLoggedIn: !!s.auth,
    logout,
    loginEmail: s.loginEmail, loginPassword: s.loginPassword, loginError: s.loginError, loginLoading: s.loginLoading,
    setLoginEmail: (e: { target: { value: string } }) => setState({ loginEmail: e.target.value }),
    setLoginPassword: (e: { target: { value: string } }) => setState({ loginPassword: e.target.value }),
    login,
    loading: s.loading,

    // role (derived from JWT)
    isPatient: role === 'patient', isDoctor: role === 'doctor', isAdmin: role === 'admin',
    setPatient: () => {}, setDoctor: () => {}, setAdmin: () => {},
    segPatient: segStyle(role === 'patient'), segDoctor: segStyle(role === 'doctor'), segAdmin: segStyle(role === 'admin'),
    accent,

    // toast
    hasToast: !!s.toast, toastMsg: s.toast,

    // patient nav
    pHome: s.pScreen === 'home', pSlots: s.pScreen === 'slots', pBooking: s.pScreen === 'booking', pPayment: s.pScreen === 'payment', pConfirmed: s.pScreen === 'confirmed', pAppts: s.pScreen === 'appts', pRx: s.pScreen === 'rx', pRxDetail: s.pScreen === 'rxDetail',
    showTab: ['home', 'appts', 'rx', 'rxDetail'].includes(s.pScreen),
    tabHomeColor: s.pScreen === 'home' ? accent : '#aab2bd',
    tabApptsColor: s.pScreen === 'appts' ? accent : '#aab2bd',
    tabRxColor: s.pScreen === 'rx' || s.pScreen === 'rxDetail' ? accent : '#aab2bd',
    goHome, goSlots, goAppts, goRx,
    greeting, patientName: pn, doctorName: docName, doctorSpec: docSpec, doctorReg: docReg,

    // next appt
    hasNext: !!next, nextReason: next && next.reason, nextTime: next && next.timeLabel, nextDayLabel: next && next.dayLabel, nextDom: next && next.dom, nextMon: next && next.mon, nextStatus: next && next.status, nextBadgeBg: next && next.badgeBg, nextBadgeFg: next && next.badgeFg,

    // slots screen
    days, slots, morning, evening, availCount,
    selectDate, selectSlot,
    selDayLabel: selDay.wdl + ', ' + selDay.dom + ' ' + selDay.mon, hasSel: !!s.selSlot, selSlotLabel,
    toBooking,

    // booking
    reason: s.reason, setReason: (e: { target: { value: string } }) => setState({ reason: e.target.value }),
    feeLabel: inr(FEE), totalLabel: inr(total), bookDayLabel: selDay.wdl + ', ' + selDay.dom + ' ' + selDay.mon,
    toPayment, backFromBooking: () => setState({ pScreen: 'slots' }),

    // payment
    payMethod: s.payMethod, setPayCard: () => setPay('card'), setPayUpi: () => setPay('upi'), setPayNet: () => setPay('netbanking'),
    isCard: s.payMethod === 'card', isUpi: s.payMethod === 'upi', isNet: s.payMethod === 'netbanking',
    payCardCss: payOpt(s.payMethod === 'card'), payUpiCss: payOpt(s.payMethod === 'upi'), payNetCss: payOpt(s.payMethod === 'netbanking'),
    payNow, payProcessing: s.payProcessing, backFromPay: () => setState({ pScreen: 'booking' }),
    payBtnLabel: s.payProcessing ? 'Processing payment…' : 'Pay ' + inr(total) + ' securely',

    // confirmed
    confDay: selDay.wdl + ', ' + selDay.dom + ' ' + selDay.mon, confTime: selSlotLabel, confReason: s.reason || 'General consultation', confFee: inr(total),
    confId: 'APT-new',
    doneConfirm: () => backToHomeReset(), viewConfirm: () => goAppts(),

    // appts
    upcoming, past, hasUpcoming: upcoming.length > 0, hasPast: past.length > 0,
    cancelAppt,

    // rx
    myPresc: s.myPrescriptions.map((r) => ({ ...r, medCount: r.meds.length, onOpen: () => openRx(r) })),
    openRx, backFromRx: () => setState({ pScreen: 'rx' }),
    rx: s.openRx, rxMeds: s.openRx ? s.openRx.meds : [],
    downloadRx: () => showToast('Prescription PDF downloaded'),

    // computed labels
    continueLabel: s.selSlot ? 'Continue — ' + fmtTime(s.selSlot) : 'Select a slot to continue',
    payBtnBg: s.payProcessing ? '#85a8f0' : accent,

    // doctor
    dTab: s.dTab, dIsToday: s.dTab === 'today', dIsSchedule: s.dTab === 'schedule', dIsSlots: s.dTab === 'slots', dIsDetail: s.dTab === 'detail',
    dSetToday: () => dSetTab('today'), dSetSchedule: () => dSetTab('schedule'), dSetSlots: () => dSetTab('slots'),
    dNavToday: navItem(s.dTab === 'today' || s.dTab === 'detail'), dNavSchedule: navItem(s.dTab === 'schedule'), dNavSlots: navItem(s.dTab === 'slots'),
    dToday, dCompleted, dUpcoming, dTotal: dToday.length, dRevenue: inr(dRevenue), dSchedule, dSlotsToday,
    doctorInitials: docInitials, todayLabel: DAYS[0].wdl + ', ' + DAYS[0].dom + ' ' + DAYS[0].mon,
    dOpen, dSel: s.dSel, dBack,
    dHasToday: dToday.length > 0,
    dSelPatient: s.dSel && s.dSel.patient, dSelReason: s.dSel && s.dSel.reason, dSelStatus: s.dSel && s.dSel.status,
    dSelAgeSex: s.dSel && s.dSel.age + ' yrs · ' + (s.dSel.sex === 'F' ? 'Female' : 'Male'),
    dSelInitials: s.dSel && initials(s.dSel.patient),
    dSelBadgeBg: s.dSel && statusStyle(s.dSel.status).bg, dSelBadgeFg: s.dSel && statusStyle(s.dSel.status).fg,
    dSelDateFull: s.dSel && dayMeta(s.dSel.dayKey).wdl + ', ' + dayMeta(s.dSel.dayKey).dom + ' ' + dayMeta(s.dSel.dayKey).mon,
    noteText: s.noteText, dxText: s.dxText, recoText: s.recoText, rxRows: s.rxRows,
    rxRowsUI: s.rxRows.map((row, i) => ({ ...row, num: i + 1, onN: (e: { target: { value: string } }) => dSetRow(i, 'n', e.target.value), onD: (e: { target: { value: string } }) => dSetRow(i, 'd', e.target.value), onF: (e: { target: { value: string } }) => dSetRow(i, 'f', e.target.value), onDur: (e: { target: { value: string } }) => dSetRow(i, 'dur', e.target.value) })),
    setNote: (e: { target: { value: string } }) => dField('noteText', e.target.value), setDx: (e: { target: { value: string } }) => dField('dxText', e.target.value), setReco: (e: { target: { value: string } }) => dField('recoText', e.target.value),
    addRow: () => dAddRow(), saveNotes: () => dSaveNotes(),
    selDom: s.dSel && decorate(s.dSel).dom, selMon: s.dSel && decorate(s.dSel).mon, selTimeLabel: s.dSel && fmtTime(s.dSel.time),

    // admin
    aTab: s.aTab, aIsDash: s.aTab === 'dashboard', aIsAppts: s.aTab === 'appointments', aIsManual: s.aTab === 'manual', aIsRefunds: s.aTab === 'refunds', aIsReports: s.aTab === 'reports',
    aNavDash: navItem(s.aTab === 'dashboard'), aNavAppts: navItem(s.aTab === 'appointments'), aNavManual: navItem(s.aTab === 'manual'), aNavRefunds: navItem(s.aTab === 'refunds'), aNavReports: navItem(s.aTab === 'reports'),
    aSetDash: () => aSetTab('dashboard'), aSetAppts: () => aSetTab('appointments'), aSetManual: () => aSetTab('manual'), aSetRefunds: () => aSetTab('refunds'), aSetReports: () => aSetTab('reports'),
    totalRevenue: inr(totalRevenue), apptsTodayCount, refundsPending, completionRate, completedCount,
    adminAppts, refunds, revByDay, donutBg, legend, refundsCount: refunds.length,
    hasRefunds: refunds.length > 0, totalAppts: s.appointments.length,
    cancelledCount, refundTotal: inr(refundTotal), refundCompleted: inr(refundCompleted), totalConsults,
    cancelRate: totalNonCancel + cancelledCount > 0 ? Math.round((cancelledCount / (totalNonCancel + cancelledCount)) * 100) : 0,
    processRefund,

    // manual booking
    mbName: s.mbName, mbPhone: s.mbPhone, mbAge: s.mbAge, mbReason: s.mbReason, mbPay: s.mbPay,
    setMbName: (e: { target: { value: string } }) => aField('mbName', e.target.value), setMbPhone: (e: { target: { value: string } }) => aField('mbPhone', e.target.value), setMbAge: (e: { target: { value: string } }) => aField('mbAge', e.target.value), setMbReason: (e: { target: { value: string } }) => aField('mbReason', e.target.value),
    setMbPayOnline: () => aField('mbPay', 'online'), setMbPayOffline: () => aField('mbPay', 'offline'),
    mbPayOnlineCss: payOpt(s.mbPay === 'online'), mbPayOfflineCss: payOpt(s.mbPay === 'offline'),
    mbDays, mbSlots, mbSelDate, mbSelSlot,
    createManual: () => createManual(), mbFeeLabel: inr(FEE),
  }
}

export type Vals = ReturnType<typeof useBooking>
