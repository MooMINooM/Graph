import assert from 'node:assert/strict';
import test from 'node:test';
import {statusSnapshot} from '../supabase/functions/naklang3-graph/status.js';
import {totals,matchesFilter,eventLabel} from '../model.js';
const competition={version:1,config:{teamNumbers:{1:'โรงเรียนหนึ่ง',2:'โรงเรียนสอง',3:'โรงเรียนสาม'},middleSchoolNumbers:['1'],jointTeams:{'football:upper:girls':{members:['1','2'],coordinator:'1',name:'ทีมร่วม'}},scheduleTeams:{'football:upper:girls':['1']}},events:[{id:'F',sport:'football',level:'upper',type:'girls'},{id:'M',sport:'volleyball',level:'middle',type:'girls'}]};
test('joint schools independently reflect missing, submitted and approved; no private data leaves API',()=>{
 const state={version:3,document:{access:{1:{hash:'SECRET'}},registrations:[{id:'private-id',eventId:'F',schoolNumber:'1',first:'PRIVATE_STUDENT',status:'submitted'}],rosterLocks:{}}};
 let result=statusSnapshot(competition,state);assert.equal(result.schools[0].events[0].status,'submitted');assert.equal(result.schools[1].events[0].status,'missing');assert.equal(result.schools[2].events[0].status,'ineligible');assert.equal(result.schools[1].events[1].status,'ineligible');
 const text=JSON.stringify(result);for(const hidden of ['PRIVATE_STUDENT','SECRET','private-id','registrations','rosterLocks','access'])assert(!text.includes(hidden));
 state.document.rosterLocks.x={eventId:'F',schools:['1']};result=statusSnapshot(competition,state);assert.equal(result.schools[0].events[0].status,'approved');assert.equal(result.schools[1].events[0].status,'missing');
});
test('drafts and returned records stay unsent; non-participants excluded',()=>{
 assert.deepEqual(totals([{status:'missing'},{status:'draft'},{status:'rejected'},{status:'submitted'},{status:'approved'},{status:'ineligible'}]),{all:5,missing:1,draft:1,submitted:1,approved:1,rejected:1,ineligible:1,unsent:3});
 assert(matchesFilter({sport:'football',status:'draft'},'unsent','football'));assert(!matchesFilter({sport:'football',status:'ineligible'},'all','all'));assert(!matchesFilter({sport:'football',status:'submitted'},'unsent','all'));
});
test('athletics included; approval never invented for a school with no athletes',()=>{
 const result=statusSnapshot(competition,{version:2,document:{registrations:[],rosterLocks:{x:{eventId:'F',schools:['1']}}}});assert.equal(result.schools[0].events[0].status,'missing');assert(result.schools[0].events.some(e=>e.id==='ATH-middle-sprint-girls-200'));assert.equal(eventLabel({sport:'football',level:'upper',type:'girls'}),'ป.4–6 หญิง');
});
