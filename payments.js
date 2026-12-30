/* Shared payment field validation. No payment credentials or automatic verification. */
(function(root){
  const subjects=['chemistry','mathematics','physics'];
  const defaults=()=>({enabled:false,prices:{chemistry:199,mathematics:199,physics:199},upiId:'',payee:'',instructions:''});
  const validPrice=n=>Number.isInteger(n)&&n>=1&&n<=100000;
  const validUpi=id=>typeof id==='string'&&id.length<=100&&/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/.test(id);
  const normalizeReference=s=>String(s??'').trim().toUpperCase();
  const validReference=s=>typeof s==='string'&&/^[A-Z0-9]{6,40}$/.test(s);
  const settings=d=>{
    const fallback=defaults();
    if(!d||typeof d!=='object')return fallback;
    for(const k of subjects)if(validPrice(d.prices?.[k]))fallback.prices[k]=d.prices[k];
    fallback.upiId=validUpi(d.upiId)?d.upiId:'';
    fallback.payee=typeof d.payee==='string'?d.payee.trim().slice(0,100):'';
    fallback.instructions=typeof d.instructions==='string'?d.instructions.slice(0,500):'';
    fallback.enabled=d.enabled===true&&!!fallback.upiId&&!!fallback.payee&&subjects.every(k=>validPrice(d.prices?.[k]));
    return fallback;
  };
  const isPayment=d=>d?.status==='pending'&&validReference(d.reference)&&validPrice(d.amount)&&validUpi(d.upiId);
  const upiLink=(s,k,g)=>s.enabled&&subjects.includes(k)?'upi://pay?'+new URLSearchParams({pa:s.upiId,pn:s.payee,am:String(s.prices[k]),cu:'INR',tn:'Lumera 360 '+(g?'Class '+g+' ':'')+k}).toString().replace(/\+/g,'%20'):'';
  const money=n=>'₹'+Number(n).toLocaleString('en-IN');
  root.LumeraPayment={subjects,defaults,settings,validPrice,validUpi,normalizeReference,validReference,isPayment,upiLink,money};
})(typeof window!=='undefined'?window:globalThis);
