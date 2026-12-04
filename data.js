/* Sample content is deliberately separated from the view and storage adapter. */
window.TripSeed = {
  user:{name:'林怡安',role:'旅程規劃者',simulated:true},
  trips:[{id:'kyoto-spring',name:'京都慢旅・春日散策',destination:'日本・京都府',tagline:'一場留給古寺、巷弄與好吃飯的春日旅行。',datesUndecided:false,startDate:'2027-04-12',dayCount:5,travelerCount:4,currency:'TWD',budget:128000,status:'planning',
    members:[{id:'m1',name:'林怡安',role:'owner',status:'complete',pace:'悠閒',walking:'少走路',indoorOutdoor:'偏戶外'},{id:'m2',name:'陳柏宇',role:'guest',status:'complete',pace:'悠閒',walking:'可步行',indoorOutdoor:'偏戶外'},{id:'m3',name:'王品妤',role:'guest',status:'complete',pace:'適中',walking:'少走路',indoorOutdoor:'都可以'},{id:'m4',name:'許家豪',role:'guest',status:'pending',pace:'',walking:'',indoorOutdoor:''}],
    items:[
      {id:'a1',name:'清水寺',category:'attraction',description:'世界文化遺產古寺，漫步二年坂與三年坂。',address:'京都市東山區清水',price:120,priceBasis:'每人',currency:'TWD',openingHours:'06:00–18:00',rating:4.6,accessibility:'坡道較多',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:true,stay:100,transport:'步行',travel:15,day:1,startTime:'09:00'},
      {id:'a2',name:'祇園白川',category:'attraction',description:'沿著白川與傳統町屋散步，感受京都日常。',address:'京都市東山區白川',price:null,priceBasis:'',currency:'TWD',openingHours:'全天開放',rating:4.5,accessibility:'步道平坦',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:true,stay:60,transport:'步行',travel:20,day:1,startTime:'11:00'},
      {id:'a3',name:'嵐山竹林小徑',category:'attraction',description:'清晨穿過竹林小徑，可順遊渡月橋。',address:'京都市右京區嵐山',price:0,priceBasis:'免費步道',currency:'TWD',openingHours:'全天開放',rating:4.4,accessibility:'路面平坦',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:true,stay:90,transport:'電車',travel:35,day:2,startTime:'09:00'},
      {id:'a4',name:'錦市場・茶屋街',category:'meal',description:'在地小吃與市場街區，餐食選擇多元。',address:'京都市中京區錦小路',price:400,priceBasis:'每人估算',currency:'TWD',openingHours:'09:00–17:00',rating:4.3,accessibility:'人潮較多',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:true,stay:75,transport:'電車',travel:25,day:3,startTime:'12:00'},
      {id:'a5',name:'京都車站附近旅宿',category:'lodging',description:'交通便利，方便前往市區各處。',address:'京都市下京區',price:48000,priceBasis:'每房／4 晚估算',currency:'TWD',openingHours:'入住 15:00',rating:4.2,accessibility:'電梯可達',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:true,stay:0,transport:'電車',travel:20,day:1,startTime:'15:00'},
      {id:'a6',name:'鴨川沿岸散步',category:'attraction',description:'放慢腳步，沿河欣賞城市風景。',address:'京都市中京區',price:null,priceBasis:'',currency:'TWD',openingHours:'全天開放',rating:null,accessibility:'步道平坦',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:false,stay:60,transport:'步行',travel:15,day:4,startTime:'10:00'},
      {id:'a7',name:'町家早餐食堂',category:'meal',description:'日式家常早餐與季節小菜。',address:'京都市東山區',price:350,priceBasis:'每人估算',currency:'TWD',openingHours:'07:30–10:30',rating:4.1,accessibility:'未提供',source:'示範資料',fetchedAt:'2026-12-01',dataStatus:'sample',selected:false,stay:60,transport:'步行',travel:10,day:1,startTime:'08:00'}
    ],
    days:Array.from({length:5},(_,i)=>({day:i+1,startTime:'08:00',endTime:'19:00',items:[]})),
    invitations:{preference:null,share:null}
  }]
};
