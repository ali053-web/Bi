import React, { useEffect, useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  TimeScale
} from 'chart.js'
import { Bar, Pie, Line } from 'react-chartjs-2'
import 'chartjs-adapter-date-fns'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  TimeScale
)

import dataSource from './data.json'
import './styles.css'

const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

function KPI({ value }){
  return (
    <div className="card" style={{display:'flex',alignItems:'center',justifyContent:'center',height:110}}>
      <div>
        <div style={{fontSize:40,fontWeight:700,textAlign:'center'}}>{value.toFixed(2)}</div>
        <div style={{textAlign:'center',color:'#666'}}>Somme de Montant</div>
      </div>
    </div>
  )
}

function DataTable({ rows, onEdit }){
  const total = rows.reduce((s,r)=> s + r.amount, 0)
  return (
    <div className="card tableCard">
      <table className="table">
        <thead>
          <tr><th>Catégorie</th><th>Date</th><th>Somme de Montant</th></tr>
        </thead>
        <tbody>
          {rows.map((r,i)=> (
            <tr key={r.id ?? i}>
              <td>{r.category}</td>
              <td>{new Date(r.date).toLocaleDateString('fr-FR', { weekday: 'long', day:'numeric', month:'long', year:'numeric' })}</td>
              <td>
                <input
                  type="number"
                  value={r.amount}
                  step="0.01"
                  onChange={e=> onEdit(r.id, e.target.value)}
                  style={{width:100}}
                />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td></td><td style={{textAlign:'right'}}>Total</td><td>{total.toFixed(2)}</td></tr>
        </tfoot>
      </table>
    </div>
  )
}

export default function App(){
  const [rows, setRows] = useState([])
  const [unsaved, setUnsaved] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('Tous')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(()=>{
    // load initial data: prefer saved copy in localStorage
    try{
      const saved = localStorage.getItem('bi_rows')
      if(saved){ setRows(JSON.parse(saved)); return }
    }catch(e){ /* ignore parse errors */ }
    setRows(dataSource)
  },[])

  // handler to update an amount by id
  function handleUpdateAmount(id, value){
    // allow partial typing; parse to float and clamp to 0 minimum
    const parsed = Number(value)
    setRows(prev => prev.map(r => r.id === id ? { ...r, amount: isNaN(parsed) ? 0 : Math.max(0, parsed) } : r))
    setUnsaved(true)
  }

  function saveToLocal(){
    try{ localStorage.setItem('bi_rows', JSON.stringify(rows)); setUnsaved(false); alert('Données sauvegardées localement.'); }catch(e){ alert('Impossible de sauvegarder localement') }
  }

  function resetOriginal(){
    if(!confirm('Réinitialiser les données à la version d\'origine ? Les modifications non sauvegardées seront perdues.')) return
    setRows(dataSource)
    localStorage.removeItem('bi_rows')
    setUnsaved(false)
  }

  function exportCSV(){
    const header = ['id','category','date','amount']
    const lines = [header.join(',')]
    rows.forEach(r=> lines.push([r.id, `"${r.category.replace(/"/g,'""')}"`, r.date, r.amount].join(',')))
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'data_export.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
  }

  const categories = useMemo(()=>{
    const set = new Set(rows.map(r=>r.category))
    return ['Tous', ...Array.from(set)]
  },[rows])

  const filtered = useMemo(()=>{
    return rows.filter(r=>{
      if(categoryFilter !== 'Tous' && r.category !== categoryFilter) return false
      if(startDate){ if(new Date(r.date) < new Date(startDate)) return false }
      if(endDate){ if(new Date(r.date) > new Date(endDate)) return false }
      return true
    })
  },[rows, categoryFilter, startDate, endDate])

  const total = filtered.reduce((s,r)=> s + r.amount, 0)

  const byCategory = useMemo(()=>{
    const m = {}
    filtered.forEach(r=> m[r.category] = (m[r.category]||0) + r.amount)
    return m
  },[filtered])

  const barData = useMemo(()=>({
    labels: Object.keys(byCategory),
    datasets: [{ label: 'Somme de Montant', data: Object.values(byCategory), backgroundColor: 'rgba(99, 33, 155, 0.9)' }]
  }),[byCategory])

  const pieData = useMemo(()=>({ labels: Object.keys(byCategory), datasets:[{ data: Object.values(byCategory), backgroundColor:['#6f42c1','#5bc0de','#4da6ff','#ff9f80','#ff6b6b'] }] }),[byCategory])

  const byDate = useMemo(()=>{
    const m = {}
    filtered.forEach(r=>{
      const day = r.date
      m[day] = (m[day]||0) + r.amount
    })
    return Object.keys(m).sort((a,b)=> new Date(a)-new Date(b)).map(d=> ({x:d, y: m[d]}))
  },[filtered])

  const lineData = useMemo(()=>({ datasets:[{ label:'Somme de Montant', data: byDate, borderColor:'#6f42c1', tension:0.3, fill:false, parsing:{x:'x', y:'y'} }] }),[byDate])

  const commonOptions = { responsive:true, plugins:{ legend:{ display:false }, tooltip:{ callbacks:{ label: (ctx)=> `${ctx.parsed.y ?? ctx.parsed}: ${Number(ctx.raw).toFixed(2)} ` } } } }

  return (
    <div className="app-root">
      <div className="topbar">
        <div className="brand"><h1>Mini BI Dashboard</h1></div>
        <div className="actions">
          <button className="btn" onClick={exportCSV}>Exporter CSV</button>
          <button className="btn" onClick={saveToLocal} disabled={!unsaved} title="Sauvegarder les modifications localement">Sauvegarder</button>
          <button className="btn secondary" onClick={resetOriginal}>Réinitialiser</button>
        </div>
      </div>

      <div className="container">

      {/* Filters moved to the top (full width) */}
      <div className="filtersArea">
        <div className="card filtersCard" style={{marginBottom:12,padding:10}}>
          <label className="small" style={{marginBottom:6}}>Filtrer</label>
          <div className="filterRow">
            <select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}>
              {categories.map((c,i)=>(<option key={i} value={c}>{c}</option>))}
            </select>
            <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
            <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
            <div style={{display:'flex',gap:8}}>
              <button className="btn" onClick={()=>{ setCategoryFilter('Tous'); setStartDate(''); setEndDate('') }}>Réinit</button>
              <button className="btn secondary" onClick={()=>{ setCategoryFilter('Tous'); setStartDate(''); setEndDate('') }}>Effacer</button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content: left = table (spans 2 cols), rightcol = stacked cards (pie, chart, total) */}
      <div className="tableWrapper">
        <DataTable rows={filtered} onEdit={handleUpdateAmount} />
      </div>

      <div className="rightcol">
        <div className="card pieChart">
          <h3 className="small">Répartition par Catégorie</h3>
          <Pie data={pieData} options={{responsive:true}} />
        </div>

        <div className="card lineChart">
          <h3 className="small">Somme de Montant par Date</h3>
          <Line data={lineData} options={{...commonOptions, scales:{ x:{ type:'time', time:{ unit:'day', tooltipFormat:'dd MMM' } }, y:{ beginAtZero:true }}}} />
        </div>

        <div className="card totalCard">
          <h3 className="small">Total des dépenses (DT)</h3>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{flex:'1 1 auto'}}>
              <Bar data={{ labels:['Total'], datasets:[{ label:'Total (DT)', data:[total], backgroundColor:['#ff6b6b'] }] }} options={{responsive:true, plugins:{ legend:{ display:false } }, scales:{ x:{ display:false }, y:{ beginAtZero:true } }}} />
            </div>
            <div style={{minWidth:110,textAlign:'center'}}>
              <div style={{fontSize:18,color:'#666'}}>Montant</div>
              <div style={{fontSize:22,fontWeight:800}}>{total.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
      </div>
  )
}
