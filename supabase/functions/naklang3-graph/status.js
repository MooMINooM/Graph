import {athleticsEvents,eligible,eventKey,schools} from '../naklang3-entries/domain.js';
export function statusSnapshot(competition,state,now=new Date()){
 const doc=state.document||{},registrations=doc.registrations||[],locks=Object.values(doc.rosterLocks||{});
 const events=[...competition.events,...athleticsEvents.filter(e=>!competition.events.some(x=>x.id===e.id))];
 const summary=schools(competition.config).map(school=>({number:school.number,name:school.name,events:events.map(e=>{
  const rows=registrations.filter(r=>r.schoolNumber===school.number&&r.eventId===e.id),allowed=eligible(competition,school.number,e);
  const locked=rows.length>0&&locks.some(l=>l.eventId===e.id&&l.schools?.includes(school.number));
  const status=!allowed?'ineligible':!rows.length?'missing':locked?'approved':rows.some(r=>r.status==='rejected')?'rejected':rows.every(r=>r.status==='approved')?'approved':rows.every(r=>['submitted','approved'].includes(r.status))?'submitted':'draft';
  return {id:e.id,key:eventKey(e),sport:e.sport,level:e.level,type:e.type,discipline:e.discipline||null,variant:e.variant||null,disciplineLabel:e.disciplineLabel||null,status,count:rows.length,joint:competition.config.jointTeams?.[eventKey(e)]?.members?.includes(school.number)||false};
 })}));
 return {version:String(competition.version)+':'+String(state.version),checkedAt:now.toISOString(),schools:summary};
}
