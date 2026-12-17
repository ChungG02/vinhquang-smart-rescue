const DAY=86400000, VN_OFFSET=25200000;
const TYPES=['no_start','flat_tire','breakdown','accident','other'];
const COLORS=['#4d91ed','#56b890','#f4a47c','#e8c452','#a68cdb'];
export function dailySeries({days,start,daily}) {
  if (![7,30,90].includes(days)||!Number.isFinite(start)) return [];
  const byDay=new Map((daily||[]).map(r=>[r.day,r]));
  return Array.from({length:days},(_,i)=>{
    const date=new Date(start+VN_OFFSET+i*DAY), day=date.toISOString().slice(0,10),r=byDay.get(day);
    return {day,label:day.slice(8,10)+'/'+day.slice(5,7),weekday:['CN','T2','T3','T4','T5','T6','T7'][date.getUTCDay()],count:r?.count??0,completed:r?.completed??0};
  });
}
export function chartScale(series){
  const max=Math.max(0,...series.map(r=>r.count));
  const raw=Math.max(1,max/4),power=10**Math.floor(Math.log10(raw));
  const step=([1,2,5,10].find(n=>n*power>=raw)||10)*power;
  return {max:step*4,ticks:[4,3,2,1,0].map(n=>n*step)};
}
export function issueSeries(issues){
  const counts=new Map(TYPES.map(k=>[k,0]));
  for(const r of issues||[]){const k=counts.has(r.issue)?r.issue:'other';counts.set(k,counts.get(k)+r.count);}
  const total=[...counts.values()].reduce((a,b)=>a+b,0);let offset=0;
  return {total,items:TYPES.map((issue,i)=>{const count=counts.get(issue),fraction=total?count/total:0;const item={issue,count,color:COLORS[i],fraction,offset};offset+=fraction;return item;})};
}
