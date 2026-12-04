/* Smoke tests for the local repository adapter. Run: node verify.js */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const base = __dirname;
const data = new Map();
const localStorage = {
  getItem:key=>data.has(key)?data.get(key):null,
  setItem:(key,value)=>data.set(key,String(value))
};
const sandbox={window:{},localStorage,crypto:require('node:crypto').webcrypto,Date,Math,JSON};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(base,'data.js'),'utf8'),sandbox,{filename:'data.js'});
vm.runInContext(fs.readFileSync(path.join(base,'services.js'),'utf8'),sandbox,{filename:'services.js'});
const store=sandbox.window.TripStore;
let state=store.init();
assert.equal(state.trips.length,1,'seed trip loads');
const original=store.current('kyoto-spring');
assert.equal(original.members.length,4,'trip members load');
assert(original.days.some(day=>day.items.length),'selected items are placed on their saved days');

const created=store.addTrip({name:'測試旅程',destination:'台灣・花蓮',tagline:'測試',startDate:'',datesUndecided:true,dayCount:2,travelerCount:3,budget:12000,currency:'TWD'});
assert.equal(created.days.length,2,'new trip creates its requested number of days');
assert.equal(created.members.length,3,'new trip creates a guest preference record for every traveler');
store.addItem(created.id,{name:'手動景點',category:'attraction',price:null,priceBasis:'',currency:'TWD',day:2,stay:60,travel:null});
const item=created.items[0];
store.setSelection(created.id,item.id,true);
assert.deepEqual(Array.from(created.days[1].items),[item.id],'selecting a candidate adds it to the selected day');
store.updateItem(created.id,item.id,{name:'手動景點・已修改',price:300,priceBasis:'每人'});
assert.equal(store.current(created.id).items[0].name,'手動景點・已修改','candidate edits persist in memory');
const member=created.members[0];
store.savePreference(created.id,member.id,{pace:'悠閒',walking:'少走路',indoorOutdoor:'都可以'});
assert.equal(member.status,'complete','preference submission marks member complete');
store.saveDay(created.id,2,{startTime:'09:00',endTime:'18:00',items:[item.id]});
assert.equal(created.days[1].endTime,'18:00','day settings persist');
const preferenceToken=store.createLink(created.id,'preference');
const shareToken=store.createLink(created.id,'share');
assert(store.invitation(created.id,'preference',preferenceToken),'preference invitation validates');
assert(store.invitation(created.id,'share',shareToken),'share invitation validates');
assert.equal(store.invitation(created.id,'share',preferenceToken),null,'preference token cannot validate as a share token');
store.revokeLink(created.id,'preference');
assert.equal(store.invitation(created.id,'preference',preferenceToken),null,'revoked preference invitation is rejected');
store.init();
assert.equal(store.current(created.id).items[0].price,300,'trip and candidate survive repository reload');
assert.equal(store.current(created.id).days[1].endTime,'18:00','day settings survive repository reload');
console.log('PASS: repository smoke checks (trip, candidate, preference, day settings, invitation scope/revocation, reload)');
