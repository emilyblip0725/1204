/* Replace TripStore with Firebase repositories later; UI code depends only on this API. */
window.TripStore = (()=>{
  const KEY='manyou.trip-planner.v1';
  let state;
  const copy=value=>JSON.parse(JSON.stringify(value));
  function init(){
    try{const raw=localStorage.getItem(KEY);state=raw?JSON.parse(raw):copy(window.TripSeed)}catch{state=copy(window.TripSeed)}
    state.trips ||= [];
    for(const trip of state.trips){trip.members ||= [];trip.items ||= [];trip.days ||= [];trip.invitations ||= {preference:null,share:null};
      for(const item of trip.items){if(item.selected&&item.category!=='transport'&&!trip.days.some(day=>day.items.includes(item.id))){const day=trip.days.find(d=>d.day===item.day)||trip.days[0];if(day){day.items.push(item.id);item.day=day.day;}}}}
    persist();return state;
  }
  function persist(){localStorage.setItem(KEY,JSON.stringify(state))}
  function current(id){return state.trips.find(trip=>trip.id===id)||state.trips[0]||null}
  function updateTrip(id,change){const trip=current(id);if(!trip)throw Error('找不到這趟旅程');Object.assign(trip,change);persist();return trip}
  function addTrip(form){const prefix=Date.now();const members=Array.from({length:Math.max(1,Number(form.travelerCount)||1)},(_,i)=>({id:`m${prefix}-${i+1}`,name:i===0?(state.user?.name||'旅程規劃者'):`同行者 ${i+1}`,role:i===0?'owner':'guest',status:i===0?'complete':'pending',pace:'',walking:'',indoorOutdoor:''}));const trip={id:'trip-'+prefix,...form,status:'planning',members,items:[],days:Array.from({length:form.dayCount},(_,i)=>({day:i+1,startTime:'08:00',endTime:'19:00',items:[]})),expenses:[],invitations:{preference:null,share:null}};state.trips.unshift(trip);persist();return trip}
  function addItem(id,item){const trip=current(id);const saved={...item,id:item.id||'item-'+Date.now(),selected:false,source:item.source||'手動新增',dataStatus:'manual',fetchedAt:new Date().toISOString().slice(0,10)};trip.items.unshift(saved);persist();return saved}
  function updateItem(id,itemId,change){const item=current(id).items.find(row=>row.id===itemId);if(!item)throw Error('找不到這個候選');Object.assign(item,change);persist();return item}
  function removeItem(id,itemId){const trip=current(id);const item=trip.items.find(row=>row.id===itemId);if(!item)return;trip.items=trip.items.filter(row=>row.id!==itemId);for(const day of trip.days)day.items=day.items.filter(x=>x!==itemId);if(item.expenseId)trip.expenses=(trip.expenses||[]).filter(x=>x.id!==item.expenseId);persist()}
  function savePreference(id,memberId,preference){const member=current(id).members.find(row=>row.id===memberId);if(!member)throw Error('找不到團員');Object.assign(member,preference,{status:'complete'});persist();return member}
  function saveDay(id,dayNumber,change){const day=current(id).days.find(row=>row.day===Number(dayNumber));if(!day)throw Error('找不到這一天');Object.assign(day,change);persist();return day}
  function setSelection(id,itemId,selected){const trip=current(id);const item=trip.items.find(row=>row.id===itemId);if(!item)throw Error('找不到這個候選');item.selected=selected;const day=trip.days.find(row=>row.day===item.day)||trip.days[0];for(const d of trip.days)d.items=d.items.filter(x=>x!==itemId);if(selected&&day)day.items.push(itemId);persist();return item}
  function createLink(id,purpose){const trip=current(id);const token=crypto.randomUUID?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;trip.invitations[purpose]={token,createdAt:new Date().toISOString(),revoked:false,purpose,expiresAt:new Date(Date.now()+30*86400000).toISOString()};persist();return token}
  function invitation(id,purpose,token){const trip=current(id);const row=trip?.invitations?.[purpose];return row&&row.token===token&&!row.revoked&&new Date(row.expiresAt)>new Date()?row:null}
  function revokeLink(id,purpose){const trip=current(id);if(trip.invitations[purpose])trip.invitations[purpose].revoked=true;persist()}
  function login(name){state.user={name:name||'林怡安',role:'旅程規劃者',simulated:true};persist()}
  return{init,persist,current,updateTrip,addTrip,addItem,updateItem,removeItem,savePreference,saveDay,setSelection,createLink,invitation,revokeLink,login,get state(){return state}};
})();
