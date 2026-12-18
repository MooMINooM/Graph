import {statusSnapshot} from './status.js';
const publicKey='sb_publishable_ZsOErzr82HIMkOoKB3EUeA_jYMIT-5M';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey,content-type','Access-Control-Allow-Methods':'GET,OPTIONS','Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8'};
async function rpc(name:string){
 const secret=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!secret)throw Error('unavailable');
 const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:secret,'Content-Type':'application/json'},body:JSON.stringify({p_import_id:'48ed94aa-2fff-57fe-a1ba-884e3fe3e7d9'}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('unavailable');return response.json();
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='GET')return Response.json({error:'ใช้ GET เท่านั้น'},{status:405,headers});
 // Public, read-only aggregate API. Never return the enrollment document or credentials.
 if(req.headers.get('apikey')!==publicKey)return Response.json({error:'ไม่ได้รับอนุญาต'},{status:401,headers});
 try{const [competition,state]=await Promise.all([rpc('sports_naklang3_snapshot'),rpc('sports_naklang3_entries_read')]);return Response.json(statusSnapshot(competition,state),{headers});}
 catch{return Response.json({error:'โหลดสถานะไม่สำเร็จ กรุณาลองอีกครั้ง'},{status:503,headers});}
});
