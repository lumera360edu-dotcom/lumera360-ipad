/* Shared permission policy for Lumera 360 v22.3. UI checks never replace Firestore rules. */
(function(root){
 const subjects=Object.freeze({chemistry:'Chemistry',mathematics:'Mathematics',physics:'Physics'});
 const millis=t=>{try{const n=t?.toMillis?.();return typeof n==='number'&&Number.isFinite(n)?n:NaN}catch{return NaN}};
 function unexpired(t,now=Date.now()){return t==null||millis(t)>now}
 function accountActive(p,now=Date.now()){return !!p&&p.status==='active'&&unexpired(p.expiresAt,now)}
 const grades=Object.freeze(["9","10","11","12"]);
 function key(g,k){return grades.includes(g)&&Object.hasOwn(subjects,k)?g+"_"+k:null;}
 function grantState(p,k,g,now=Date.now()){
   if(!key(g,k))return 'Locked';
   const grant=p?.classSubjectAccess?.[key(g,k)];if(grant?.enabled!==true)return 'Locked';
   if(!unexpired(grant.expiresAt,now))return 'Expired';
   return 'Approved';
 }
 const hasSubject=(p,k,g,now=Date.now())=>accountActive(p,now)&&grantState(p,k,g,now)==='Approved';
 function expiryMillis(d){
   if(!d)return null;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(d))throw Error('Choose a valid date.');
   const m=Date.parse(d+'T00:00:00+05:30');
   if(!Number.isFinite(m)||new Date(m+19800000).toISOString().slice(0,10)!==d)throw Error('Choose a valid date.');
   return m+86400000; // exclusive midnight, start of following calendar day in IST
 }
 function dateValue(t){
   if(t==null||!Number.isFinite(millis(t)))return '';
   return new Date(millis(t)+19800000-1).toISOString().slice(0,10);
 }
 root.LumeraSubjectAccess={subjects,grades,key,accountActive,grantState,hasSubject,expiryMillis,dateValue};
})(typeof window==='undefined'?globalThis:window);
