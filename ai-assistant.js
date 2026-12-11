(() => {
  const launcher = document.querySelector("#assistant-launcher");
  const panel = document.querySelector("#assistant-panel");
  const messagesEl = document.querySelector("#assistant-messages");
  const form = document.querySelector("#assistant-form");
  const input = document.querySelector("#assistant-input");
  const sendButton = document.querySelector("#assistant-send");
  const locationButton = document.querySelector("#assistant-location");
  const locationStatus = document.querySelector("#assistant-location-status");
  const suggestions = document.querySelector("#assistant-suggestions");
  const firebase = window.FirebaseAuth;
  // Auth may finish restoring its session before this module loads. Read the
  // app-level snapshot as well as Firebase's state to avoid hiding the launcher.
  let user = window.appAuthUser !== undefined ? window.appAuthUser : firebase?.currentUser || null;
  let locationCoordinates = null;
  let busy = false;
  let history = [];

  const greeting = "嗨！我可以幫你整理順路行程、推薦景點，或補充目的地的小知識。你想先從哪裡開始？";

  function scrollToLatest() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addMessage(role, text, metadata = null, options = {}) {
    const article = document.createElement("article");
    article.className = `assistant-message assistant-message-${role}${options.pending ? " assistant-message-pending" : ""}${options.error ? " assistant-message-error" : ""}`;
    const label = document.createElement("div");
    label.className = "assistant-message-label";
    label.textContent = role === "user" ? "你" : "漫遊小幫手";
    const body = document.createElement("div");
    body.className = "assistant-message-body";
    body.textContent = text;
    article.append(label, body);

    if (metadata?.groundingMetadata) {
      appendGrounding(article, metadata.groundingMetadata);
    }
    messagesEl.append(article);
    scrollToLatest();
    return article;
  }

  function appendGrounding(article, grounding) {
    const mapsSources = [];
    const webSources = [];
    for (const chunk of grounding.groundingChunks || []) {
      if (chunk.maps?.uri) mapsSources.push({ title: chunk.maps.title || "查看地點", uri: chunk.maps.uri, maps: true });
      if (chunk.web?.uri) webSources.push({ title: chunk.web.title || "網頁來源", uri: chunk.web.uri, maps: false });
    }

    const sources = [...mapsSources, ...webSources].filter((source, index, all) =>
      /^https?:\/\//i.test(source.uri) && all.findIndex((other) => other.uri === source.uri) === index,
    );
    if (sources.length) {
      const container = document.createElement("div");
      container.className = "assistant-sources";
      for (const source of sources.slice(0, 6)) {
        const link = document.createElement("a");
        link.className = "assistant-source";
        link.href = source.uri;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const title = document.createElement("span");
        title.className = "assistant-source-title";
        title.textContent = source.title;
        link.append(title);
        if (source.maps) {
          const attribution = document.createElement("span");
          attribution.className = "assistant-maps-attribution";
          attribution.setAttribute("translate", "no");
          attribution.textContent = "Google Maps";
          link.append(attribution);
        }
        container.append(link);
      }
      article.append(container);
    }

    const renderedContent = grounding.searchEntryPoint?.renderedContent;
    if (renderedContent) {
      const widget = document.createElement("div");
      widget.className = "assistant-search-widget";
      // Firebase AI Logic provides this HTML specifically for compliant Google Search suggestions.
      widget.innerHTML = renderedContent;
      article.append(widget);
    }
  }

  function resetMessages() {
    history = [];
    messagesEl.replaceChildren();
    addMessage("model", greeting);
    if (!firebase?.assistantAiReady) {
      addMessage("model", firebase?.assistantAiSetupMessage || "Firebase AI Logic 尚未設定完成。完成 App Check 後即可開始對話。", null, { error: true });
    }
  }

  function setOpen(open) {
    panel.hidden = !open;
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    launcher.hidden = !user || open;
    if (open) {
      setTimeout(() => input.focus(), 0);
      scrollToLatest();
    } else {
      launcher.focus();
    }
  }

  function setUser(nextUser) {
    user = nextUser;
    launcher.hidden = !user || !panel.hidden;
    if (!user) {
      locationCoordinates = null;
      locationButton.setAttribute("aria-pressed", "false");
      locationButton.disabled = true;
      locationStatus.textContent = "登入後即可使用 AI 小幫手";
      setOpen(false);
      resetMessages();
      return;
    }
    locationButton.disabled = !firebase?.assistantGroundingEnabled;
    locationStatus.textContent = firebase?.assistantGroundingEnabled
      ? "位置只會在你送出附近查詢時使用，不會儲存"
      : "附近搜尋尚未啟用；可先用目的地詢問一般建議";
  }

  function classify(prompt) {
    if (/(附近|周邊|周圍|near\s?me|nearby|附近地標|周邊景點)/i.test(prompt)) return "maps";
    if (/(最新|目前|現在|今天|明天|營業|開門|開放時間|票價|天氣|即時|current|open now|hours|latest|weather)/i.test(prompt)) return "search";
    return "chat";
  }

  function currentTripContext() {
    const context = window.getTripAssistantContext?.();
    if (!context) return "目前沒有選取的旅程。";
    const dates = context.datesUndecided
      ? "日期尚未決定"
      : context.startDate || "未填日期";
    const days = context.itinerary.map((day) => {
      const stops = day.stops.map((stop) => {
        const timing = stop.startTime ? ` ${stop.startTime}` : "";
        const transit = stop.transport ? `；交通${stop.transport}` : "";
        return `- ${stop.name}${timing}${transit}`;
      }).join("\n");
      return `第 ${day.day} 天（${day.startTime || ""}–${day.endTime || ""}）\n${stops}`;
    }).join("\n");
    return [
      `旅程：${context.name || "未命名"}`,
      `目的地：${context.destination || "未設定"}`,
      `日期：${dates}；${context.dayCount || "?"} 天`,
      days ? `已排定的行程：\n${days}` : "目前尚無已排定的景點。",
    ].join("\n");
  }

  function describeError(error) {
    const code = String(error?.code || "").toLowerCase();
    const message = String(error?.message || "");
    if (code.includes("permission") || code.includes("app-check") || /app.?check|permission_denied|permission denied/i.test(message)) {
      return "Firebase AI Logic 或 App Check 尚未完成設定。請確認 AI Logic 已啟用，且網站已註冊 App Check。";
    }
    if (code.includes("resource-exhausted") || /quota|429/i.test(message)) {
      return "AI 服務目前達到使用額度，請稍後再試。";
    }
    if (code.includes("unauthenticated") || /sign.?in/i.test(message)) {
      return "請先登入 Google 帳戶，再使用 AI 小幫手。";
    }
    return "AI 小幫手暫時無法回答，請稍後再試。";
  }

  async function send(prompt) {
    const question = String(prompt || "").trim();
    if (!question || busy || !user) return;
    if (!firebase?.assistantAiReady) {
      addMessage("model", firebase?.assistantAiSetupMessage || "AI 服務尚未啟用，請稍後再試。", null, { error: true });
      return;
    }
    const mode = classify(question);
    if (mode !== "chat" && !firebase.assistantGroundingEnabled) {
      addMessage("user", question);
      addMessage("model", mode === "maps"
        ? "附近地標與景點查找需要啟用 Google Maps grounding。這項查詢有免費月額度，超額後可能計費；目前尚未啟用。你可以先問我行程安排或目的地的一般小知識。"
        : "即時營業時間、價格或最新資訊需要啟用 Google Search grounding。這項查詢有免費月額度，超額後可能計費；目前尚未啟用。你可以先問我目的地的一般小知識。", null, { error: true });
      return;
    }

    addMessage("user", question);
    busy = true;
    sendButton.disabled = true;
    input.disabled = true;
    const pending = addMessage("model", "正在整理旅程資料…", null, { pending: true });
    try {
      const model = firebase.createAssistantModel(mode, mode === "maps" ? locationCoordinates : null);
      const chat = model.startChat({
        history: history.slice(-12).map((entry) => ({ role: entry.role, parts: [{ text: entry.text }] })),
      });
      const promptWithContext = [
        "請根據以下目前旅程背景回答；不要假設未提供的旅客姓名、偏好或預算。若使用者只是聊天，可忽略無關背景。",
        currentTripContext(),
        locationCoordinates && mode === "maps" ? "使用者已同意提供目前位置作為附近搜尋範圍。" : "",
        `使用者問題：${question}`,
      ].filter(Boolean).join("\n\n");
      const result = await chat.sendMessage(promptWithContext);
      const responseText = result.response.text()?.trim() || "我目前沒有產生可用的回答，請換個方式問我。";
      const metadata = result.response.candidates?.[0]?.groundingMetadata || null;
      pending.remove();
      addMessage("model", responseText, metadata);
      history.push({ role: "user", text: promptWithContext }, { role: "model", text: responseText });
    } catch (error) {
      pending.remove();
      addMessage("model", describeError(error), null, { error: true });
    } finally {
      busy = false;
      sendButton.disabled = false;
      input.disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener("click", () => setOpen(true));
  panel.addEventListener("click", (event) => {
    const action = event.target.closest("[data-assistant-action]")?.dataset.assistantAction;
    if (action === "close") setOpen(false);
    if (action === "new") resetMessages();
    const prompt = event.target.closest("[data-assistant-prompt]")?.dataset.assistantPrompt;
    if (prompt) send(prompt);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value;
    input.value = "";
    input.style.height = "auto";
    send(question);
  });
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 96)}px`;
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  locationButton.addEventListener("click", () => {
    if (!firebase?.assistantGroundingEnabled || !navigator.geolocation) return;
    locationStatus.textContent = "等待瀏覽器允許使用位置…";
    navigator.geolocation.getCurrentPosition((position) => {
      locationCoordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      locationButton.setAttribute("aria-pressed", "true");
      locationStatus.textContent = "已選取目前位置；送出附近查詢時才會傳送";
    }, () => {
      locationCoordinates = null;
      locationButton.setAttribute("aria-pressed", "false");
      locationStatus.textContent = "未取得位置；可改用旅程目的地查詢附近地標";
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  window.TripAssistant = { setUser };
  setUser(user);
})();
