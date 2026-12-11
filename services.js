/* Owner-scoped Firestore repository. The browser only keeps the active user's
   data in memory; Firestore is the source of truth. */
window.TripStore = (() => {
  const LEGACY_KEY = "manyou.trip-planner.v1";
  const MAX_LOCAL_PAYLOAD_BYTES = 700_000;
  let state = { user: null, trips: [] };
  let currentUid = null;
  let savedJson = "";
  let writeQueue = Promise.resolve();

  const copy = (value) => JSON.parse(JSON.stringify(value));
  const reportError = (error) => window.dispatchEvent(new CustomEvent("trip-store-error", {
    detail: { message: error?.message || "Firestore 儲存失敗。" },
  }));

  function normalizeTrips(trips) {
    for (const trip of trips) {
      trip.members ||= [];
      trip.items ||= [];
      trip.days ||= [];
      trip.invitations ||= { preference: null, share: null };
      for (const item of trip.items) {
        if (item.selected && item.category !== "transport" && !trip.days.some((day) => day.items.includes(item.id))) {
          const day = trip.days.find((entry) => entry.day === item.day) || trip.days[0];
          if (day) {
            day.items.push(item.id);
            item.day = day.day;
          }
        }
      }
    }
    return trips;
  }

  async function init(uid, user) {
    if (!uid) throw new Error("需要 Google 登入才能載入旅程資料。");
    currentUid = uid;
    const remote = await window.FirebaseAuth.loadUserData(uid);
    if (currentUid !== uid) throw new Error("登入狀態已變更，請重新載入頁面。");

    let trips;
    if (remote) {
      if (remote.uid !== uid || !Array.isArray(remote.trips)) {
        throw new Error("Firestore 旅程資料格式不正確。");
      }
      trips = remote.trips;
      savedJson = JSON.stringify(trips);
    } else {
      let legacy = null;
      try {
        legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
      } catch {
        legacy = null;
      }
      trips = Array.isArray(legacy?.trips)
        ? legacy.trips
        : copy(window.TripSeed?.trips || []);
      savedJson = "";
    }
    if (trips.length > 20) throw new Error("目前帳戶資料超過 20 趟旅程限制，請先精簡後再遷移。");

    state = { user, trips: normalizeTrips(trips) };
    const serialized = JSON.stringify(state.trips);
    if (!remote && state.trips.length) {
      await persist();
      localStorage.removeItem(LEGACY_KEY);
    } else {
      savedJson = serialized;
    }
    return state;
  }

  function persist() {
    if (!currentUid) {
      const error = new Error("登入後才能儲存旅程。");
      reportError(error);
      return Promise.resolve(false);
    }
    const uid = currentUid;
    const trips = copy(state.trips);
    const json = JSON.stringify(trips);
    if (new TextEncoder().encode(json).length > MAX_LOCAL_PAYLOAD_BYTES) {
      const error = new Error("旅程資料量過大，請移除部分大型內容後再儲存。");
      reportError(error);
      return Promise.resolve(false);
    }

    const write = writeQueue.then(async () => {
      if (uid !== currentUid || json === savedJson) return;
      await window.FirebaseAuth.saveUserData(uid, trips);
      if (uid === currentUid) savedJson = json;
    });
    writeQueue = write.catch(reportError);
    return write;
  }

  function current(id) {
    return state.trips.find((trip) => trip.id === id) || state.trips[0] || null;
  }

  function updateTrip(id, change) {
    const trip = current(id);
    if (!trip) throw new Error("找不到這趟旅程");
    Object.assign(trip, change);
    persist();
    return trip;
  }

  function addTrip(form) {
    if (state.trips.length >= 20) throw new Error("每個帳戶最多可建立 20 趟旅程。");
    const prefix = Date.now();
    const members = Array.from({ length: Math.max(1, Number(form.travelerCount) || 1) }, (_, index) => ({
      id: `m${prefix}-${index + 1}`,
      name: index === 0 ? (state.user?.name || "旅程規劃者") : `同行者 ${index + 1}`,
      role: index === 0 ? "owner" : "guest",
      status: index === 0 ? "complete" : "pending",
      pace: "",
      walking: "",
      indoorOutdoor: "",
    }));
    const trip = {
      id: `trip-${prefix}`,
      ...form,
      status: "planning",
      members,
      items: [],
      days: Array.from({ length: form.dayCount }, (_, index) => ({ day: index + 1, startTime: "08:00", endTime: "19:00", items: [] })),
      expenses: [],
      invitations: { preference: null, share: null },
    };
    state.trips.unshift(trip);
    persist();
    return trip;
  }

  function addItem(id, item) {
    const trip = current(id);
    const saved = { ...item, id: item.id || `item-${Date.now()}`, selected: false, source: item.source || "手動新增", dataStatus: "manual", fetchedAt: new Date().toISOString().slice(0, 10) };
    trip.items.unshift(saved);
    persist();
    return saved;
  }

  function updateItem(id, itemId, change) {
    const item = current(id).items.find((row) => row.id === itemId);
    if (!item) throw new Error("找不到這個候選");
    Object.assign(item, change);
    persist();
    return item;
  }

  function removeItem(id, itemId) {
    const trip = current(id);
    const item = trip.items.find((row) => row.id === itemId);
    if (!item) return;
    trip.items = trip.items.filter((row) => row.id !== itemId);
    for (const day of trip.days) day.items = day.items.filter((value) => value !== itemId);
    if (item.expenseId) trip.expenses = (trip.expenses || []).filter((value) => value.id !== item.expenseId);
    persist();
  }

  function savePreference(id, memberId, preference) {
    const member = current(id).members.find((row) => row.id === memberId);
    if (!member) throw new Error("找不到團員");
    Object.assign(member, preference, { status: "complete" });
    persist();
    return member;
  }

  function saveDay(id, dayNumber, change) {
    const day = current(id).days.find((row) => row.day === Number(dayNumber));
    if (!day) throw new Error("找不到這一天");
    Object.assign(day, change);
    persist();
    return day;
  }

  function setSelection(id, itemId, selected) {
    const trip = current(id);
    const item = trip.items.find((row) => row.id === itemId);
    if (!item) throw new Error("找不到這個候選");
    item.selected = selected;
    const day = trip.days.find((row) => row.day === item.day) || trip.days[0];
    for (const entry of trip.days) entry.items = entry.items.filter((value) => value !== itemId);
    if (selected && day) day.items.push(itemId);
    persist();
    return item;
  }

  return { init, persist, current, updateTrip, addTrip, addItem, updateItem, removeItem, savePreference, saveDay, setSelection, get state() { return state; } };
})();
