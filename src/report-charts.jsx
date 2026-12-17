import React,{useState} from 'react';
import {ISSUES} from './shared.jsx';
import {dailySeries,chartScale,issueSeries} from './report-data.mjs';
const num=n=>n.toLocaleString('vi-VN');
const pct=n=>(n*100).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%';
function DailyChart({data}){
  const rows=dailySeries(data),scale=chartScale(rows),[active,setActive]=useState(null);
  const selected=rows.find(r=>r.day===active);
  return <section className="sr-chart-card" aria-label="Biểu đồ yêu cầu theo ngày">
    <div className="sr-chart-heading"><div><h3>Yêu cầu theo ngày</h3><small>Số yêu cầu được tạo trong {data.days} ngày gần nhất</small></div><span className="sr-chart-key"><i/>Yêu cầu cứu hộ</span></div>
    <div className="sr-chart-readout" aria-live="polite">{selected?`${selected.label} · ${num(selected.count)} yêu cầu · ${num(selected.completed)} hoàn thành`:'Di chuột hoặc chọn cột để xem chi tiết'}</div>
    <div className="sr-column-scroll" tabIndex={0} aria-label="Cuộn ngang để xem các ngày">
      <div className="sr-column-chart" style={{minWidth:`${Math.max(240,rows.length*(data.days===7?42:33)+48)}px`}}>
        <div className="sr-y-axis" aria-hidden="true">{scale.ticks.map(t=><span key={t}>{num(t)}</span>)}</div>
        <div className="sr-column-plot">
          <div className="sr-gridlines" aria-hidden="true">{scale.ticks.map(t=><i key={t}/>)}</div>
          <div className="sr-columns" style={{gridTemplateColumns:`repeat(${rows.length},minmax(0,1fr))`}}>
            {rows.map(r=><button type="button" key={r.day} className={'sr-column'+(active===r.day?' active':'')} onMouseEnter={()=>setActive(r.day)} onFocus={()=>setActive(r.day)} onClick={()=>setActive(r.day)} title={`${r.day}: ${r.count} yêu cầu, ${r.completed} hoàn thành`} aria-label={`${r.day}: ${r.count} yêu cầu, ${r.completed} hoàn thành`}>
              <span className="sr-column-track"><span className="sr-column-fill" style={{height:`${r.count/scale.max*100}%`}}>{r.count/scale.max>=.08&&<span className="sr-column-value">{num(r.count)}</span>}</span></span>
              <span className="sr-column-label">{data.days===7&&<b>{r.weekday}</b>}{r.label}</span>
            </button>)}
          </div>
        </div>
      </div>
    </div>
    {!rows.some(r=>r.count>0)&&<p className="sr-chart-empty">Không có yêu cầu trong phạm vi đã chọn.</p>}
  </section>;
}
function IssueChart({data}){
  const {total,items}=issueSeries(data.issues),[active,setActive]=useState(null),selected=items.find(r=>r.issue===active),c=2*Math.PI*78;
  return <section className="sr-chart-card" aria-label="Biểu đồ phân bố loại sự cố">
    <div className="sr-chart-heading"><div><h3>Phân bố loại sự cố</h3><small>Tỷ trọng theo tổng số yêu cầu trong phạm vi</small></div></div>
    <div className="sr-donut-layout"><div className="sr-donut-wrap">
      <svg viewBox="0 0 220 220" className="sr-donut" role="img" aria-label={`Phân bố ${total} yêu cầu cứu hộ`}>
        <circle cx="110" cy="110" r="78" fill="none" stroke="#edf1f5" strokeWidth="38"/>
        {items.filter(r=>r.count>0).map(r=><circle key={r.issue} cx="110" cy="110" r="78" fill="none" stroke={r.color} strokeWidth={active===r.issue?42:38} strokeDasharray={`${r.fraction*c} ${c}`} strokeDashoffset={-r.offset*c} transform="rotate(-90 110 110)" onMouseEnter={()=>setActive(r.issue)}><title>{ISSUES[r.issue]}: {r.count} ({pct(r.fraction)})</title></circle>)}
      </svg><div className="sr-donut-center" aria-hidden="true"><strong>{num(selected?selected.count:total)}</strong><small>{selected?pct(selected.fraction):'Tổng yêu cầu'}</small></div>
    </div><div className="sr-donut-legend">{items.map(r=><button key={r.issue} type="button" className={active===r.issue?'active':''} onMouseEnter={()=>setActive(r.issue)} onFocus={()=>setActive(r.issue)} onClick={()=>setActive(r.issue)} aria-pressed={active===r.issue}><i style={{background:r.color}}/><span>{ISSUES[r.issue]}</span><b>{num(r.count)}</b><small>{pct(r.fraction)}</small></button>)}</div></div>
    {!total&&<p className="sr-chart-empty">Không có dữ liệu sự cố trong phạm vi đã chọn.</p>}
  </section>;
}
export function ReportCharts({data}){return <div className="sr-report-charts" key={`${data.days}:${data.start}`}><DailyChart data={data}/><IssueChart data={data}/></div>;}
