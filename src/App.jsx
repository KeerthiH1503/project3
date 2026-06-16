import { useState, useEffect, useRef } from 'react'
import { TrendingUp, TrendingDown, Users, Eye, MousePointer, Clock, Globe, Smartphone, Monitor, ArrowUp, ArrowDown, RefreshCw, Download, Filter, BarChart2, LineChart, Activity, Zap } from 'lucide-react'

// Data generators
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const genDayData = (base, variance) => Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  value: Math.max(0, base + rand(-variance, variance) + (i > 20 ? rand(0, variance) : 0))
}))

const SOURCES = [
  { name: 'Organic Search', sessions: 12840, pct: 42, color: 'bg-indigo-500', bar: 'from-indigo-500 to-violet-600' },
  { name: 'Direct', sessions: 7200, pct: 24, color: 'bg-emerald-500', bar: 'from-emerald-500 to-teal-500' },
  { name: 'Social Media', sessions: 5490, pct: 18, color: 'bg-amber-500', bar: 'from-amber-500 to-orange-500' },
  { name: 'Referral', sessions: 3660, pct: 12, color: 'bg-rose-500', bar: 'from-rose-500 to-pink-500' },
  { name: 'Email', sessions: 1220, pct: 4, color: 'bg-sky-500', bar: 'from-sky-500 to-blue-500' },
]

const PAGES = [
  { path: '/', title: 'Home', views: 28400, bounce: '32%', time: '3:24' },
  { path: '/pricing', title: 'Pricing', views: 14200, bounce: '28%', time: '4:12' },
  { path: '/features', title: 'Features', views: 11800, bounce: '41%', time: '2:55' },
  { path: '/blog', title: 'Blog', views: 9600, bounce: '55%', time: '5:02' },
  { path: '/docs', title: 'Documentation', views: 7200, bounce: '19%', time: '8:33' },
]

const COUNTRIES = [
  { name: 'India', flag: '🇮🇳', users: 18420, pct: 45 },
  { name: 'United States', flag: '🇺🇸', users: 8200, pct: 20 },
  { name: 'United Kingdom', flag: '🇬🇧', users: 4100, pct: 10 },
  { name: 'Germany', flag: '🇩🇪', users: 2870, pct: 7 },
  { name: 'Singapore', flag: '🇸🇬', users: 2050, pct: 5 },
]

const DEVICES = [
  { type: 'Mobile', icon: Smartphone, pct: 58, color: 'from-indigo-500 to-violet-600' },
  { type: 'Desktop', icon: Monitor, pct: 36, color: 'from-emerald-500 to-teal-500' },
  { type: 'Tablet', icon: Monitor, pct: 6, color: 'from-amber-500 to-orange-500' },
]

const REALTIME_PAGES = ['/', '/pricing', '/blog', '/features', '/docs', '/about']

function MiniChart({ data, color = '#6366f1', height = 40 }) {
  const max = Math.max(...data.map(d => d.value))
  const min = Math.min(...data.map(d => d.value))
  const range = max - min || 1
  const w = 200, h = height
  const points = data.map((d, i) => `${(i / (data.length - 1)) * w},${h - ((d.value - min) / range) * h}`)
  const area = [...points, `${w},${h}`, `0,${h}`].join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id={`g-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#g-${color.replace('#', '')})`}/>
      <polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
    </svg>
  )
}

function BarChartViz({ data, color = '#6366f1' }) {
  const max = Math.max(...data.map(d => d.value))
  return (
    <div className="flex items-end gap-0.5 h-20 w-full">
      {data.map((d, i) => (
        <div key={i} className="flex-1 rounded-t-sm transition-all hover:opacity-80" style={{ height: `${(d.value / max) * 100}%`, background: color, opacity: i === data.length - 1 ? 1 : 0.5 + (i / data.length) * 0.5 }} title={`Day ${d.day}: ${d.value.toLocaleString()}`}/>
      ))}
    </div>
  )
}

function StatCard({ label, value, change, positive, icon: Icon, color, chartData }) {
  return (
    <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}><Icon size={16} className="text-white"/></div>
        <span className={`text-xs font-bold flex items-center gap-0.5 ${positive ? 'text-emerald-400' : 'text-rose-400'}`}>
          {positive ? <ArrowUp size={11}/> : <ArrowDown size={11}/>}{change}
        </span>
      </div>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-black text-white mb-3">{value}</p>
      {chartData && <MiniChart data={chartData} color={positive ? '#34d399' : '#f43f5e'}/>}
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('overview')
  const [range, setRange] = useState('30d')
  const [realtime, setRealtime] = useState(rand(28, 56))
  const [realtimePages, setRealtimePages] = useState(
    REALTIME_PAGES.map(p => ({ path: p, users: rand(3, 18) }))
  )
  const [chartType, setChartType] = useState('line')
  const [isLive, setIsLive] = useState(true)

  const sessions = genDayData(4200, 800)
  const users = genDayData(2800, 600)
  const pageviews = genDayData(11000, 2000)
  const bounceData = genDayData(42, 8)

  useEffect(() => {
    if (!isLive) return
    const interval = setInterval(() => {
      setRealtime(r => Math.max(10, r + rand(-5, 5)))
      setRealtimePages(pages => pages.map(p => ({ ...p, users: Math.max(0, p.users + rand(-3, 3)) })))
    }, 2000)
    return () => clearInterval(interval)
  }, [isLive])

  const TABS = [{ id: 'overview', label: 'Overview', icon: BarChart2 }, { id: 'audience', label: 'Audience', icon: Users }, { id: 'realtime', label: 'Real-time', icon: Activity }]

  return (
    <div className="min-h-screen bg-[#0f0f13]">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#12121a] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center"><Zap size={16} className="text-white"/></div>
            <span className="text-white font-black tracking-tight">DataPulse</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">LIVE</span>
          </div>
          <div className="flex items-center gap-2">
            {['7d', '30d', '90d'].map(r => (
              <button key={r} onClick={() => setRange(r)} className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${range === r ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>{r}</button>
            ))}
            <button className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors ml-1"><Download size={14}/></button>
            <button onClick={() => setIsLive(l => !l)} className={`p-2 rounded-xl transition-colors ${isLive ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-white/5 text-slate-400'}`}><RefreshCw size={14} className={isLive ? 'animate-spin' : ''}/></button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 flex gap-1 pb-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${tab === id ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}><Icon size={12}/>{label}</button>
          ))}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <StatCard label="Sessions" value="30,410" change="12.4%" positive icon={MousePointer} color="from-indigo-500 to-violet-600" chartData={sessions}/>
              <StatCard label="Unique Users" value="20,840" change="8.2%" positive icon={Users} color="from-emerald-500 to-teal-600" chartData={users}/>
              <StatCard label="Page Views" value="81,200" change="15.7%" positive icon={Eye} color="from-amber-500 to-orange-600" chartData={pageviews}/>
              <StatCard label="Bounce Rate" value="38.4%" change="2.1%" positive={false} icon={TrendingDown} color="from-rose-500 to-pink-600" chartData={bounceData}/>
            </div>

            {/* Chart type toggle */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Sessions over time</h3>
              <div className="flex gap-1">
                <button onClick={() => setChartType('line')} className={`px-3 py-1 rounded-lg text-xs transition-colors ${chartType==='line' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>Line</button>
                <button onClick={() => setChartType('bar')} className={`px-3 py-1 rounded-lg text-xs transition-colors ${chartType==='bar' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5'}`}>Bar</button>
              </div>
            </div>
            <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5 mb-6">
              {chartType === 'line' ? <MiniChart data={sessions} color="#6366f1" height={120}/> : <BarChartViz data={sessions} color="#6366f1"/>}
              <div className="flex justify-between mt-2 text-[10px] text-slate-600">
                {['May 17', 'May 24', 'Jun 1', 'Jun 8', 'Jun 16'].map(d => <span key={d}>{d}</span>)}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Traffic sources */}
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4">Traffic Sources</h3>
                <div className="space-y-3">
                  {SOURCES.map(s => (
                    <div key={s.name}>
                      <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">{s.name}</span><span className="text-slate-400">{s.sessions.toLocaleString()} · {s.pct}%</span></div>
                      <div className="w-full bg-white/5 rounded-full h-1.5"><div className={`bg-gradient-to-r ${s.bar} h-1.5 rounded-full`} style={{width: `${s.pct}%`}}/></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top pages */}
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4">Top Pages</h3>
                <div className="space-y-0">
                  {PAGES.map((p, i) => (
                    <div key={p.path} className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0">
                      <span className="text-xs text-slate-600 w-4">{i+1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-200 font-medium">{p.title}</p>
                        <p className="text-[10px] text-slate-600">{p.path}</p>
                      </div>
                      <span className="text-xs text-slate-300 font-medium">{p.views.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-500 hidden md:block">{p.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AUDIENCE TAB */}
        {tab === 'audience' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Countries */}
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Globe size={14} className="text-indigo-400"/>Top Countries</h3>
                <div className="space-y-3">
                  {COUNTRIES.map(c => (
                    <div key={c.name}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-300 flex items-center gap-2">{c.flag} {c.name}</span>
                        <span className="text-slate-400">{c.users.toLocaleString()} · {c.pct}%</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1"><div className="bg-gradient-to-r from-indigo-500 to-violet-600 h-1 rounded-full" style={{width: `${c.pct}%`}}/></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Devices */}
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Smartphone size={14} className="text-emerald-400"/>Devices</h3>
                <div className="space-y-4">
                  {DEVICES.map(d => {
                    const Icon = d.icon
                    return (
                      <div key={d.type} className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${d.color} flex items-center justify-center flex-shrink-0`}><Icon size={18} className="text-white"/></div>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">{d.type}</span><span className="text-slate-400 font-bold">{d.pct}%</span></div>
                          <div className="w-full bg-white/5 rounded-full h-2"><div className={`bg-gradient-to-r ${d.color} h-2 rounded-full`} style={{width: `${d.pct}%`}}/></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-5 pt-4 border-t border-white/5 grid grid-cols-3 gap-3">
                  {[['Avg. Session', '4:12', 'min'], ['Pages/Session', '3.8', ''], ['New Users', '64%', '']].map(([l, v, u]) => (
                    <div key={l} className="text-center">
                      <p className="text-lg font-black text-white">{v}<span className="text-xs text-slate-500">{u}</span></p>
                      <p className="text-[10px] text-slate-500">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* New vs Returning */}
            <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-4">New vs Returning Users</h3>
              <div className="flex gap-4 items-center">
                <div className="flex-1">
                  <div className="flex h-4 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-indigo-500 to-violet-600" style={{width: '64%'}}/>
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-500" style={{width: '36%'}}/>
                  </div>
                </div>
                <div className="flex gap-4 text-xs">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"/>New 64%</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"/>Returning 36%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-5">
                <div className="bg-white/3 rounded-xl p-4"><p className="text-xs text-slate-500 mb-1">New Users</p><p className="text-xl font-black text-indigo-400">13,338</p><p className="text-xs text-emerald-400 mt-1">↑ 14.2% vs last period</p></div>
                <div className="bg-white/3 rounded-xl p-4"><p className="text-xs text-slate-500 mb-1">Returning Users</p><p className="text-xl font-black text-emerald-400">7,502</p><p className="text-xs text-rose-400 mt-1">↓ 2.1% vs last period</p></div>
              </div>
            </div>
          </div>
        )}

        {/* REALTIME TAB */}
        {tab === 'realtime' && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"/>
              <p className="text-slate-400 text-sm">Live data updates every 2 seconds</p>
              <button onClick={() => setIsLive(l => !l)} className={`ml-auto px-3 py-1 rounded-lg text-xs font-medium transition-colors ${isLive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>{isLive ? 'Pause' : 'Resume'}</button>
            </div>

            <div className="bg-gradient-to-br from-indigo-500/10 to-violet-600/10 border border-indigo-500/20 rounded-2xl p-8 text-center mb-6">
              <p className="text-xs text-slate-500 mb-2 uppercase tracking-widest">Active Right Now</p>
              <p className="text-7xl font-black text-white tabular-nums">{realtime}</p>
              <p className="text-slate-500 text-sm mt-2">users on your site</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Activity size={14} className="text-emerald-400 animate-pulse"/>Active Pages</h3>
                <div className="space-y-2">
                  {realtimePages.sort((a,b) => b.users - a.users).map(p => (
                    <div key={p.path} className="flex items-center gap-3 py-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0"/>
                      <span className="text-sm text-slate-300 font-mono flex-1 truncate">{p.path}</span>
                      <span className="text-sm font-bold text-white tabular-nums">{p.users}</span>
                      <span className="text-[10px] text-slate-600">users</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Clock size={14} className="text-amber-400"/>Today's Summary</h3>
                <div className="space-y-4">
                  {[['Sessions today', rand(1800, 2200).toLocaleString(), 'text-indigo-400'], ['Page views', rand(4500, 5500).toLocaleString(), 'text-emerald-400'], ['Avg. duration', `${rand(3, 5)}:${rand(10,59)}`, 'text-amber-400'], ['Conversions', rand(24, 48), 'text-violet-400']].map(([l, v, c]) => (
                    <div key={l} className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">{l}</span>
                      <span className={`text-sm font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-white/5">
                  <p className="text-xs text-slate-500 mb-3">Hourly activity</p>
                  <div className="flex items-end gap-1 h-12">
                    {Array.from({length: 24}, (_, h) => {
                      const current = new Date().getHours()
                      const height = h <= current ? `${20 + rand(20, 80)}%` : '5%'
                      return <div key={h} className={`flex-1 rounded-sm ${h === current ? 'bg-indigo-500' : 'bg-white/10'}`} style={{height}}/>
                    })}
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-600 mt-1"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>now</span></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
