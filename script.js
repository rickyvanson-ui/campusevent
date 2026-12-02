/* CampusEvent: UMS campus event calendar
 * Plain JavaScript, no dependencies.
 * - Demo profile (sample name + faculty) and joined events are saved in localStorage.
 * - "Live" slot changes are simulated in memory only and reset on reload.
 */
(() => {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Reference data                                                      */
  /* ------------------------------------------------------------------ */

  const FACULTIES = {
    FKI:  "Faculty of Computing and Informatics",
    FKJ:  "Faculty of Engineering",
    FPEP: "Faculty of Business, Economics and Accountancy",
    FSSA: "Faculty of Science and Natural Resources",
    FPSK: "Faculty of Medicine and Health Sciences",
    FSSK: "Faculty of Social Sciences and Humanities",
    FPP:  "Faculty of Psychology and Education",
    FSMP: "Faculty of Food Science and Nutrition",
    FPT:  "Faculty of Tropical Forestry",
    FPL:  "Faculty of Sustainable Agriculture",
    FKAL: "Labuan Faculty of International Finance",
  };

  // Fictional sample students for the demo profile. No real personal data.
  const SAMPLE_NAMES = ["Aina Sofea", "Jason Lim", "Nurul Izzati", "Daniel Gimbang", "Priya Nair", "Farid Hakim"];

  /*
   * Sample events. `day` = days from today, so the demo always has upcoming events.
   * `days` (optional) makes an event span several days.
   * openTo: "all" or an array of faculty codes. quota: number of places or null (no limit).
   * taken: places already filled when the page loads. map: Google Maps search text.
   */
  const SEED_EVENTS = [
    {
      id: "ev-hackathon",
      name: "UMS Hackathon 2026: Smart Campus",
      description: "A 24-hour hackathon to build apps that make campus life easier: parking, cafeteria queues, room booking and more. Teams of up to four; mentors from industry on site.",
      organiser: "Faculty of Computing and Informatics", organiserType: "Faculty",
      location: "Makmal Komputer 1, FKI", map: "Fakulti Komputeran dan Informatik, Universiti Malaysia Sabah", venue: "on",
      day: 3, start: "09:00", end: "09:00", days: 2,
      openTo: ["FKI"], quota: 60, taken: 41,
    },
    {
      id: "ev-beach",
      name: "Tanjung Aru Beach Clean-up",
      description: "Join volunteers to clear plastic and debris from Tanjung Aru beach. Gloves, bags and transport from the main gate are provided.",
      organiser: "Kelab Alam Sekitar UMS", organiserType: "Club",
      location: "Tanjung Aru Beach, Kota Kinabalu", map: "Tanjung Aru Beach, Kota Kinabalu, Sabah", venue: "off",
      day: 4, start: "07:00", end: "11:30",
      openTo: "all", quota: 80, taken: 33,
    },
    {
      id: "ev-career",
      name: "UMS Career & Internship Fair",
      description: "Meet more than 40 employers from banking, oil and gas, tech and the public sector. Bring printed copies of your CV. Walk-in CV clinic in the afternoon.",
      organiser: "Faculty of Business, Economics and Accountancy", organiserType: "Faculty",
      location: "Dewan Canselor, UMS", map: "Dewan Canselor, Universiti Malaysia Sabah", venue: "on",
      day: 6, start: "09:00", end: "16:00",
      openTo: "all", quota: null, taken: 0,
    },
    {
      id: "ev-blood",
      name: "Health Screening & Blood Donation Drive",
      description: "Free blood pressure, glucose and BMI checks, plus a blood donation drive. Please eat a proper meal before donating.",
      organiser: "Faculty of Medicine and Health Sciences", organiserType: "Faculty",
      location: "Foyer, Perpustakaan UMS", map: "Perpustakaan Universiti Malaysia Sabah", venue: "on",
      day: 6, start: "08:30", end: "15:00",
      openTo: "all", quota: 150, taken: 88,
    },
    {
      id: "ev-marine",
      name: "Marine Biodiversity Field Trip",
      description: "Snorkelling survey of coral reef species around Pulau Sapi with marine science lecturers. Boat transfer from Jesselton Point. Swimming ability is required.",
      organiser: "Faculty of Science and Natural Resources", organiserType: "Faculty",
      location: "Pulau Sapi, Tunku Abdul Rahman Park", map: "Pulau Sapi, Tunku Abdul Rahman Park, Sabah", venue: "off",
      day: 8, start: "07:30", end: "16:00",
      openTo: ["FSSA"], quota: 30, taken: 30,
    },
    {
      id: "ev-futsal",
      name: "Inter-Residential College Futsal Cup",
      description: "Individual sign-ups are welcome; players without a team will be placed into squads. Matches run all day with a final in the evening.",
      organiser: "Kelab Sukan UMS", organiserType: "Club",
      location: "Kompleks Sukan UMS", map: "Kompleks Sukan Universiti Malaysia Sabah", venue: "on",
      day: 9, start: "08:00", end: "21:00",
      openTo: "all", quota: 96, taken: 71,
    },
    {
      id: "ev-design",
      name: "Final Year Engineering Design Showcase",
      description: "Final-year students present prototypes in civil, electrical, mechanical and chemical engineering. Juniors are encouraged to attend and ask questions.",
      organiser: "Faculty of Engineering", organiserType: "Faculty",
      location: "Foyer, Faculty of Engineering", map: "Fakulti Kejuruteraan, Universiti Malaysia Sabah", venue: "on",
      day: 11, start: "10:00", end: "17:00",
      openTo: ["FKJ"], quota: null, taken: 0,
    },
    {
      id: "ev-counsel",
      name: "Basic Counselling Skills Workshop",
      description: "Hands-on workshop on active listening, empathy and peer support. Certificate of participation provided. Suitable for student leaders and peer mentors.",
      organiser: "Faculty of Psychology and Education", organiserType: "Faculty",
      location: "Bilik Seminar, FPP", map: "Fakulti Psikologi dan Pendidikan, Universiti Malaysia Sabah", venue: "on",
      day: 13, start: "14:00", end: "17:30",
      openTo: ["FPP", "FSSK"], quota: 50, taken: 44,
    },
    {
      id: "ev-kinabalu",
      name: "Mount Kinabalu Summit Expedition",
      description: "Two-day climb to Low's Peak with an overnight stay at Laban Rata. A fitness test on campus is held the week before. Permit and guide fees are subsidised.",
      organiser: "Kelab Rekreasi Lasak UMS", organiserType: "Club",
      location: "Kinabalu Park, Kundasang, Ranau", map: "Kinabalu Park, Ranau, Sabah", venue: "off",
      day: 16, start: "05:30", end: "14:00", days: 2,
      openTo: "all", quota: 25, taken: 20,
    },
    {
      id: "ev-culture",
      name: "Malam Kebudayaan Borneo",
      description: "An evening of traditional Sabahan dance, music and food from the Kadazandusun, Bajau, Murut and other communities. Traditional attire is encouraged.",
      organiser: "Kelab Kebudayaan UMS", organiserType: "Club",
      location: "Dewan Canselor, UMS", map: "Dewan Canselor, Universiti Malaysia Sabah", venue: "on",
      day: 17, start: "19:30", end: "23:00",
      openTo: "all", quota: null, taken: 0,
    },
    {
      id: "ev-food",
      name: "Local Food Product Innovation Workshop",
      description: "Develop a product from local Sabahan ingredients such as tuhau and bambangan, then learn packaging and labelling basics. All materials are provided.",
      organiser: "Faculty of Food Science and Nutrition", organiserType: "Faculty",
      location: "Food Processing Lab, FSMP", map: "Fakulti Sains Makanan dan Pemakanan, Universiti Malaysia Sabah", venue: "on",
      day: 20, start: "09:00", end: "13:00",
      openTo: ["FSMP", "FPL"], quota: 40, taken: 12,
    },
    {
      id: "ev-mangrove",
      name: "Mangrove Planting at KK Wetland Centre",
      description: "Plant mangrove seedlings and take a guided boardwalk tour about the role of wetlands in coastal protection. Transport is provided from UMS.",
      organiser: "Faculty of Tropical Forestry", organiserType: "Faculty",
      location: "Kota Kinabalu Wetland Centre, Likas", map: "Kota Kinabalu Wetland Centre, Likas, Sabah", venue: "off",
      day: 23, start: "07:30", end: "12:00",
      openTo: "all", quota: 40, taken: 15,
    },
    {
      id: "ev-pitch",
      name: "Borneo Student Startup Pitch Day",
      description: "Pitch your startup idea to investors and the business community in a five-minute slot. Shortlisted teams receive mentoring and seed grants.",
      organiser: "Faculty of Business, Economics and Accountancy", organiserType: "Faculty",
      location: "Sabah International Convention Centre", map: "Sabah International Convention Centre, Kota Kinabalu", venue: "off",
      day: 27, start: "09:00", end: "17:00",
      openTo: "all", quota: 100, taken: 64,
    },
    {
      id: "ev-photo",
      name: "Campus Photo Walk: Golden Hour",
      description: "A relaxed walk around campus and Tasik UMS at sunset, with tips on composition and phone photography. Any camera, including phones, is fine.",
      organiser: "Kelab Fotografi UMS", organiserType: "Club",
      location: "Meet at Menara Canselor, UMS", map: "Menara Canselor, Universiti Malaysia Sabah", venue: "on",
      day: 30, start: "17:30", end: "19:00",
      openTo: "all", quota: 20, taken: 6,
    },
    {
      id: "ev-labuan",
      name: "Islamic Finance & Fintech Forum",
      description: "Industry speakers on digital banking, sukuk and the future of fintech in Labuan's international business and financial centre.",
      organiser: "Labuan Faculty of International Finance", organiserType: "Faculty",
      location: "UMS Labuan International Campus", map: "Universiti Malaysia Sabah Kampus Antarabangsa Labuan", venue: "off",
      day: 34, start: "09:00", end: "13:00",
      openTo: ["FKAL", "FPEP"], quota: 120, taken: 39,
    },
  ];

  /* ------------------------------------------------------------------ */
  /* Storage                                                             */
  /* ------------------------------------------------------------------ */

  const KEYS = { profile: "ce.demoProfile", joins: "ce.myEvents", welcomed: "ce.welcomed" };

  const THEME_KEY = "ce.theme"; // kept separate so "Reset demo data" keeps the theme choice

  // Remove data saved by the earlier version (it held a matric number).
  try {
    localStorage.removeItem("ce.student");
    localStorage.removeItem("ce.registrations");
  } catch { /* storage unavailable */ }

  const load = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* storage full or blocked: keep working in memory */ }
  };

  /** @type {{name: string, faculty: string} | null} */
  let profile = load(KEYS.profile, null);
  if (profile && (!SAMPLE_NAMES.includes(profile.name) || !FACULTIES[profile.faculty])) profile = null;

  /* ------------------------------------------------------------------ */
  /* Dates                                                               */
  /* ------------------------------------------------------------------ */

  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const sameDay = (a, b) => dayKey(a) === dayKey(b);

  const fmt = {
    day: new Intl.DateTimeFormat("en-GB", { day: "numeric" }),
    mon: new Intl.DateTimeFormat("en-GB", { month: "short" }),
    wk: new Intl.DateTimeFormat("en-GB", { weekday: "short" }),
    monthYear: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }),
    full: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
    short: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }),
  };

  const time12 = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
  };

  const today = startOfDay(new Date());

  const EVENTS = SEED_EVENTS.map((e) => {
    const startDate = addDays(today, e.day);
    return { ...e, startDate, endDate: addDays(startDate, (e.days || 1) - 1) };
  }).sort((a, b) => a.startDate - b.startDate || a.start.localeCompare(b.start));
  const byId = (id) => EVENTS.find((e) => e.id === id);
  const occursOn = (ev, d) => d >= ev.startDate && d <= ev.endDate;

  /** Saved joins: array of event ids. */
  let myJoins = load(KEYS.joins, []).filter((id) => byId(id));

  /** Simulated sign-ups by other students (in memory only). */
  const simTaken = {};

  /* ------------------------------------------------------------------ */
  /* Event logic                                                         */
  /* ------------------------------------------------------------------ */

  const hasJoined = (ev) => myJoins.includes(ev.id);
  const takenCount = (ev) => ev.taken + (simTaken[ev.id] || 0) + (hasJoined(ev) ? 1 : 0);
  const remaining = (ev) => (ev.quota == null ? Infinity : Math.max(0, ev.quota - takenCount(ev)));
  const isFull = (ev) => remaining(ev) === 0;
  const isOpenToAll = (ev) => ev.openTo === "all";
  const isEligible = (ev) => isOpenToAll(ev) || (!!profile && ev.openTo.includes(profile.faculty));
  const facultyShort = (ev) => ev.openTo.join(" & ");

  function joinEvent(ev) {
    if (!profile) return { ok: false, msg: "Choose a demo profile first." };
    if (hasJoined(ev)) return { ok: false, msg: "You have already joined this event." };
    if (!isEligible(ev)) return { ok: false, msg: `Not eligible: ${facultyShort(ev)} students only.` };
    if (isFull(ev)) return { ok: false, msg: "Sorry, the last slot was just taken." };
    myJoins = [...myJoins, ev.id];
    save(KEYS.joins, myJoins);
    return { ok: true };
  }

  function leaveEvent(ev) {
    myJoins = myJoins.filter((id) => id !== ev.id);
    save(KEYS.joins, myJoins);
  }

  /* ------------------------------------------------------------------ */
  /* DOM                                                                 */
  /* ------------------------------------------------------------------ */

  const $ = (sel) => document.querySelector(sel);
  const els = {
    layout: $("#layout"),
    profileBtn: $("#profileBtn"),
    profileAvatar: $("#profileAvatar"),
    profileLabel: $("#profileLabel"),
    profileDialog: $("#profileDialog"),
    profileForm: $("#profileForm"),
    nameChoices: $("#nameChoices"),
    pFaculty: $("#pFaculty"),
    confirmDialog: $("#confirmDialog"),
    confirmForm: $("#confirmForm"),
    confirmTitle: $("#confirmTitle"),
    confirmBody: $("#confirmBody"),
    confirmBtn: $("#confirmBtn"),
    tabEvents: $("#tabEvents"),
    tabMine: $("#tabMine"),
    myCount: $("#myCount"),
    viewEvents: $("#viewEvents"),
    viewMine: $("#viewMine"),
    filterPanel: $("#filterPanel"),
    scrim: $("#scrim"),
    openFilters: $("#openFilters"),
    closeFilters: $("#closeFilters"),
    clearFilters: $("#clearFilters"),
    applyFilters: $("#applyFilters"),
    filterCount: $("#filterCount"),
    calTitle: $("#calTitle"),
    calDays: $("#calDays"),
    prevMonth: $("#prevMonth"),
    nextMonth: $("#nextMonth"),
    search: $("#search"),
    organiserFilter: $("#organiserFilter"),
    eligibleOnly: $("#eligibleOnly"),
    listTitle: $("#listTitle"),
    resultCount: $("#resultCount"),
    activeChips: $("#activeChips"),
    eventList: $("#eventList"),
    mineList: $("#mineList"),
    mineCount: $("#mineCount"),
    toast: $("#toast"),
    resetData: $("#resetData"),
    brandBtn: $("#brandBtn"),
    themeBtn: $("#themeBtn"),
    themeColor: $('meta[name="theme-color"]'),
    splash: $("#splash"),
    calendar: $("#calendar"),
    calSlotMobile: $("#calSlotMobile"),
    calSlotDesktop: $("#calSlotDesktop"),
    calToggle: $("#calToggle"),
    calBody: $("#calBody"),
  };

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (name) => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const mapsUrl = (ev) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.map || ev.location)}`;
  const desktopMQ = window.matchMedia("(min-width: 1024px)");

  /* ------------------------------------------------------------------ */
  /* UI state                                                            */
  /* ------------------------------------------------------------------ */

  const ui = {
    tab: "events",
    viewMonth: new Date(today.getFullYear(), today.getMonth(), 1),
    selectedDay: null,
    query: "",
    venue: "all",
    organiser: "all",
    eligibleOnly: false,
    pendingJoinId: null, // join this event once a profile is saved
    confirm: null, // { type: "join" | "leave", eventId }
  };

  /* ------------------------------------------------------------------ */
  /* Rendering: header, tabs, calendar                                   */
  /* ------------------------------------------------------------------ */

  function renderProfile() {
    if (profile) {
      els.profileAvatar.textContent = initials(profile.name);
      els.profileLabel.textContent = `${profile.name.split(" ")[0]} · ${profile.faculty}`;
      els.profileBtn.setAttribute("aria-label", `Demo profile: ${profile.name}, ${FACULTIES[profile.faculty]}. Change profile`);
    } else {
      els.profileAvatar.textContent = "?";
      els.profileLabel.textContent = "Choose profile";
      els.profileBtn.setAttribute("aria-label", "Choose a demo profile");
    }
  }

  function renderTabs() {
    const mine = ui.tab === "mine";
    els.tabEvents.setAttribute("aria-selected", String(!mine));
    els.tabMine.setAttribute("aria-selected", String(mine));
    els.tabEvents.tabIndex = mine ? -1 : 0;
    els.tabMine.tabIndex = mine ? 0 : -1;
    els.viewEvents.hidden = mine;
    els.viewMine.hidden = !mine;
    els.layout.classList.toggle("mine-mode", mine);
    els.myCount.hidden = myJoins.length === 0;
    els.myCount.textContent = myJoins.length;
  }

  function renderCalendar() {
    const first = ui.viewMonth;
    els.calTitle.textContent = fmt.monthYear.format(first);
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const frag = document.createDocumentFragment();

    for (let i = 0; i < lead; i++) {
      const s = document.createElement("span");
      s.className = "cal-day blank";
      frag.appendChild(s);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d);
      const evs = EVENTS.filter((ev) => occursOn(ev, date));
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = d;
      if (sameDay(date, today)) btn.classList.add("today");

      if (evs.length && date >= today) {
        const selected = ui.selectedDay && sameDay(date, ui.selectedDay);
        btn.classList.add("has-events");
        if (selected) btn.classList.add("selected");
        btn.setAttribute("aria-pressed", String(!!selected));
        btn.setAttribute("aria-label", `${fmt.full.format(date)}, ${evs.length} event${evs.length > 1 ? "s" : ""}`);
        const dots = document.createElement("span");
        dots.className = "dots";
        evs.slice(0, 3).forEach((ev) => {
          const dot = document.createElement("span");
          dot.className = `dot dot-${ev.venue}`;
          dots.appendChild(dot);
        });
        btn.appendChild(dots);
        btn.addEventListener("click", () => {
          ui.selectedDay = selected ? null : date;
          renderCalendar();
          renderEvents();
        });
      } else {
        btn.disabled = true;
        btn.setAttribute("aria-label", fmt.full.format(date));
      }
      frag.appendChild(btn);
    }
    els.calDays.replaceChildren(frag);
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: event cards                                              */
  /* ------------------------------------------------------------------ */

  function dateTimeText(ev) {
    if (sameDay(ev.startDate, ev.endDate)) {
      return `${fmt.full.format(ev.startDate)}<br />${time12(ev.start)} – ${time12(ev.end)}`;
    }
    return `${fmt.full.format(ev.startDate)}, ${time12(ev.start)} –<br />${fmt.full.format(ev.endDate)}, ${time12(ev.end)}`;
  }

  function eligibilityTag(ev) {
    if (!profile) {
      return isOpenToAll(ev)
        ? `<span class="tag ok">Open to all students</span>`
        : `<span class="tag restricted">${escapeHtml(facultyShort(ev))} students only</span>`;
    }
    if (isEligible(ev)) {
      return `<span class="tag ok">✓ Eligible${isOpenToAll(ev) ? "" : ` – ${escapeHtml(facultyShort(ev))} students`}</span>`;
    }
    return `<span class="tag bad">Not eligible – ${escapeHtml(facultyShort(ev))} students only</span>`;
  }

  function eligibilityText(ev) {
    if (isOpenToAll(ev)) return "Open to all students";
    return `${ev.openTo.map((c) => escapeHtml(FACULTIES[c] || c)).join(", ")} students only`;
  }

  function slotsState(ev) {
    if (ev.quota == null) return { cls: "", inner: `<strong>No limit</strong> <span class="muted">· open registration</span>` };
    const left = remaining(ev);
    const pct = Math.min(100, (takenCount(ev) / ev.quota) * 100);
    const cls = left === 0 ? "full" : left / ev.quota <= 0.15 ? "low" : "";
    const label = left === 0 ? "Fully booked" : `${left} of ${ev.quota} left`;
    return {
      cls,
      inner: `<strong class="slots-num">${label}</strong>
        <div class="bar" role="img" aria-label="${takenCount(ev)} of ${ev.quota} slots taken"><span style="width:${pct}%"></span></div>`,
    };
  }

  function footerHtml(ev, view) {
    if (view === "mine") {
      return `<p class="note">You've joined this event.</p>
        <button class="btn danger" type="button" data-action="leave" data-id="${ev.id}">Cancel my place</button>`;
    }
    if (hasJoined(ev)) {
      return `<p class="note">✓ You've joined. <button class="link-btn" type="button" data-action="goto-mine">Manage in My Events</button></p>`;
    }
    if (isFull(ev)) return `<button class="btn" type="button" disabled>Fully booked</button>`;
    if (profile && !isEligible(ev)) return `<button class="btn" type="button" disabled>Not eligible</button>`;
    return `<button class="btn primary" type="button" data-action="join" data-id="${ev.id}">Join event</button>`;
  }

  function cardHtml(ev, view) {
    const slots = slotsState(ev);
    const multi = !sameDay(ev.startDate, ev.endDate);
    return `
      <article class="event ${hasJoined(ev) ? "is-joined" : ""}" data-card="${ev.id}">
        <div class="date-badge" aria-hidden="true">
          <span class="m">${fmt.mon.format(ev.startDate)}</span>
          <span class="d">${fmt.day.format(ev.startDate)}${multi ? `–${fmt.day.format(ev.endDate)}` : ""}</span>
          <span class="w">${fmt.wk.format(ev.startDate)}</span>
        </div>
        <div>
          <div class="tags">
            <span class="tag ${ev.venue}">${ev.venue === "on" ? "On campus" : "Outside campus"}</span>
            ${eligibilityTag(ev)}
            ${hasJoined(ev) && view !== "mine" ? `<span class="tag joined">✓ Joined</span>` : ""}
          </div>
          <h4>${escapeHtml(ev.name)}</h4>
          <p class="desc">${escapeHtml(ev.description)}</p>
          <dl class="details">
            <div><dt>Date &amp; Time</dt><dd>${dateTimeText(ev)}</dd></div>
            <div><dt>Venue</dt><dd>
              <a class="venue-link" href="${mapsUrl(ev)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(ev.location)} (opens in Google Maps)">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>
                <span>${escapeHtml(ev.location)}</span>
              </a></dd></div>
            <div><dt>Organised by</dt><dd>${escapeHtml(ev.organiser)} <span class="muted">(${ev.organiserType})</span></dd></div>
            <div><dt>Eligibility</dt><dd>${eligibilityText(ev)}</dd></div>
            <div><dt>Available Slots</dt><dd class="slots ${slots.cls}" data-slots="${ev.id}">${slots.inner}</dd></div>
          </dl>
          <div class="event-foot">${footerHtml(ev, view)}</div>
        </div>
      </article>`;
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: lists                                                    */
  /* ------------------------------------------------------------------ */

  function filteredEvents() {
    const q = ui.query.trim().toLowerCase();
    return EVENTS.filter((ev) => {
      if (ev.endDate < today) return false;
      if (ui.selectedDay && !occursOn(ev, ui.selectedDay)) return false;
      if (ui.venue !== "all" && ev.venue !== ui.venue) return false;
      if (ui.organiser !== "all" && ev.organiser !== ui.organiser) return false;
      if (ui.eligibleOnly && !isEligible(ev)) return false;
      if (q && ![ev.name, ev.description, ev.organiser, ev.location].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function activeFilters() {
    const list = [];
    if (ui.selectedDay) list.push({ key: "day", label: fmt.short.format(ui.selectedDay) });
    if (ui.venue !== "all") list.push({ key: "venue", label: ui.venue === "on" ? "On campus" : "Outside campus" });
    if (ui.organiser !== "all") list.push({ key: "organiser", label: ui.organiser });
    if (ui.eligibleOnly) list.push({ key: "eligible", label: "Eligible only" });
    return list;
  }

  function renderEvents() {
    const list = filteredEvents();
    const filters = activeFilters();

    els.listTitle.textContent = ui.selectedDay ? `Events on ${fmt.full.format(ui.selectedDay)}` : "Upcoming events";
    els.resultCount.textContent = `${list.length} event${list.length === 1 ? "" : "s"}`;
    els.applyFilters.textContent = `Show ${list.length} event${list.length === 1 ? "" : "s"}`;
    // The badge counts only options inside the Filters panel (the date comes from the calendar).
    const panelCount = filters.filter((f) => f.key !== "day").length;
    els.filterCount.hidden = panelCount === 0;
    els.filterCount.textContent = panelCount;
    els.openFilters.setAttribute("aria-label", `Filters${panelCount ? `, ${panelCount} active` : ""}`);

    els.activeChips.innerHTML = filters
      .map((f) => `<button class="chip" type="button" data-remove="${f.key}" aria-label="Remove filter: ${escapeHtml(f.label)}">${escapeHtml(f.label)} <span aria-hidden="true">&times;</span></button>`)
      .join("");

    if (!list.length) {
      els.eventList.innerHTML = `<div class="empty"><strong>No events found</strong>Try a different search or clear the filters.</div>`;
      return;
    }

    const groups = new Map();
    list.forEach((ev) => {
      const k = fmt.monthYear.format(ev.startDate);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(ev);
    });
    els.eventList.innerHTML = [...groups]
      .map(([m, evs]) => `<section class="month-group"><h3>${m}</h3>${evs.map((ev) => cardHtml(ev, "events")).join("")}</section>`)
      .join("");
  }

  function renderMine() {
    const list = EVENTS.filter(hasJoined);
    els.mineCount.textContent = list.length
      ? `You've joined ${list.length} event${list.length === 1 ? "" : "s"}.`
      : "";
    els.mineList.innerHTML = list.length
      ? list.map((ev) => cardHtml(ev, "mine")).join("")
      : `<div class="empty"><strong>No events yet</strong>Events you join will appear here.<br />
           <button class="btn primary" type="button" data-action="goto-events">Browse events</button></div>`;
  }

  function render() {
    renderProfile();
    renderTabs();
    renderCalendar();
    renderEvents();
    renderMine();
  }

  /* ------------------------------------------------------------------ */
  /* Live slot simulation (sample data only)                             */
  /* ------------------------------------------------------------------ */

  function updateSlots(ev) {
    const { cls, inner } = slotsState(ev);
    document.querySelectorAll(`[data-slots="${ev.id}"]`).forEach((el) => {
      el.className = `slots ${cls}`;
      el.innerHTML = inner;
      el.querySelector(".slots-num")?.classList.add("tick");
    });
  }

  function liveTick() {
    if (!document.hidden) {
      // Keep at least one slot free so the demo never fills up by itself.
      const candidates = EVENTS.filter((ev) => ev.quota != null && remaining(ev) > 1 && ev.endDate >= today);
      const picks = Math.min(candidates.length, 1 + Math.floor(Math.random() * 2));
      for (let i = 0; i < picks; i++) {
        const ev = candidates.splice(Math.floor(Math.random() * candidates.length), 1)[0];
        simTaken[ev.id] = (simTaken[ev.id] || 0) + 1;
        updateSlots(ev);
      }
    }
    setTimeout(liveTick, 3000 + Math.random() * 3000);
  }

  /* ------------------------------------------------------------------ */
  /* Toast, dialogs, filter sheet                                        */
  /* ------------------------------------------------------------------ */

  let toastTimer;
  function toast(msg, isError = false) {
    els.toast.textContent = msg;
    els.toast.classList.toggle("error", isError);
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3200);
  }

  function openProfile() {
    const current = profile?.name || SAMPLE_NAMES[0];
    els.nameChoices.querySelectorAll("input").forEach((r) => (r.checked = r.value === current));
    els.pFaculty.value = profile?.faculty || "";
    els.profileDialog.showModal();
  }

  function row(label, value) {
    return `<div><span>${label}</span><span>${value}</span></div>`;
  }

  function openConfirm(ev, type) {
    ui.confirm = { type, eventId: ev.id };
    if (type === "join") {
      const left = remaining(ev);
      els.confirmTitle.textContent = "Join this event?";
      els.confirmBody.innerHTML = `
        <p><strong>${escapeHtml(ev.name)}</strong></p>
        <div class="summary">
          ${row("Date &amp; Time", dateTimeText(ev))}
          ${row("Venue", escapeHtml(ev.location))}
          ${row("Organised by", escapeHtml(ev.organiser))}
          ${row("Joining as", `${escapeHtml(profile.name)} (${profile.faculty})`)}
          ${row("Available Slots", ev.quota == null ? "No limit" : `${left} of ${ev.quota} left`)}
        </div>`;
      els.confirmBtn.textContent = "Confirm & join";
      els.confirmBtn.className = "btn primary";
    } else {
      els.confirmTitle.textContent = "Cancel your place?";
      els.confirmBody.innerHTML = `<p>You'll be removed from <strong>${escapeHtml(ev.name)}</strong>${
        ev.quota != null ? " and your slot will be released to other students" : ""
      }.</p>`;
      els.confirmBtn.textContent = "Yes, cancel";
      els.confirmBtn.className = "btn danger-solid";
    }
    els.confirmDialog.showModal();
  }

  function startJoin(ev) {
    if (!profile) {
      ui.pendingJoinId = ev.id;
      openProfile();
      return;
    }
    if (!isEligible(ev)) return toast(`Not eligible: ${facultyShort(ev)} students only.`, true);
    if (isFull(ev)) return toast("Sorry, this event is fully booked.", true);
    openConfirm(ev, "join");
  }

  function openSheet() {
    els.filterPanel.classList.add("open");
    els.scrim.hidden = false;
    document.body.classList.add("no-scroll");
    els.openFilters.setAttribute("aria-expanded", "true");
    els.filterPanel.setAttribute("role", "dialog");
    els.filterPanel.setAttribute("aria-modal", "true");
    els.closeFilters.focus();
  }

  function closeSheet(returnFocus = true) {
    if (!els.filterPanel.classList.contains("open")) return;
    els.filterPanel.classList.remove("open");
    els.scrim.hidden = true;
    document.body.classList.remove("no-scroll");
    els.openFilters.setAttribute("aria-expanded", "false");
    els.filterPanel.removeAttribute("role");
    els.filterPanel.removeAttribute("aria-modal");
    if (returnFocus) els.openFilters.focus();
  }

  function setTab(tab, focus = false) {
    ui.tab = tab;
    closeSheet(false);
    renderTabs();
    window.scrollTo({ top: 0 });
    if (focus) (tab === "mine" ? els.tabMine : els.tabEvents).focus();
  }

  function removeFilter(key) {
    if (key === "day") ui.selectedDay = null;
    if (key === "venue") {
      ui.venue = "all";
      document.querySelector('input[name="venue"][value="all"]').checked = true;
    }
    if (key === "organiser") ui.organiser = els.organiserFilter.value = "all";
    if (key === "eligible") ui.eligibleOnly = els.eligibleOnly.checked = false;
  }

  /* ------------------------------------------------------------------ */
  /* Setup & event wiring                                                */
  /* ------------------------------------------------------------------ */

  function populate() {
    els.nameChoices.innerHTML = SAMPLE_NAMES.map(
      (n) => `<label class="name-option"><input type="radio" name="sampleName" value="${escapeHtml(n)}" />
        <span data-initials="${initials(n)}">${escapeHtml(n)}</span></label>`
    ).join("");

    els.pFaculty.innerHTML =
      `<option value="" disabled>Select a faculty</option>` +
      Object.entries(FACULTIES).map(([c, n]) => `<option value="${c}">${c} – ${escapeHtml(n)}</option>`).join("");

    const orgs = [...new Map(EVENTS.map((e) => [e.organiser, e.organiserType]))];
    const group = (type, label) =>
      `<optgroup label="${label}">${orgs
        .filter(([, t]) => t === type)
        .map(([o]) => o)
        .sort()
        .map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`)
        .join("")}</optgroup>`;
    els.organiserFilter.insertAdjacentHTML("beforeend", group("Faculty", "Faculties") + group("Club", "Clubs"));
  }

  function wire() {
    // Logo: always a way back to the main list
    els.brandBtn.addEventListener("click", () => setTab("events"));

    // Profile
    els.profileBtn.addEventListener("click", openProfile);
    els.profileDialog.addEventListener("close", () => (ui.pendingJoinId = null));
    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!els.profileForm.reportValidity()) return;
      const name = els.nameChoices.querySelector("input:checked")?.value || SAMPLE_NAMES[0];
      profile = { name, faculty: els.pFaculty.value };
      save(KEYS.profile, profile);
      const pending = ui.pendingJoinId && byId(ui.pendingJoinId);
      els.profileDialog.close();
      render();
      toast(`Profile set: ${profile.name} (${profile.faculty})`);
      if (pending && !hasJoined(pending)) startJoin(pending);
    });

    // Close buttons inside dialogs
    document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
    // Tap on backdrop closes dialogs
    [els.profileDialog, els.confirmDialog].forEach((d) =>
      d.addEventListener("click", (e) => {
        if (e.target === d) d.close();
      })
    );

    // Confirm join / cancel
    els.confirmForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const c = ui.confirm;
      ui.confirm = null;
      els.confirmDialog.close();
      const ev = c && byId(c.eventId);
      if (!ev) return;
      if (c.type === "join") {
        const res = joinEvent(ev);
        if (res.ok) {
          toast(ev.quota == null ? `You've joined ${ev.name}.` : `You've joined! ${remaining(ev)} slot${remaining(ev) === 1 ? "" : "s"} left.`);
        } else {
          toast(res.msg, true);
        }
      } else {
        leaveEvent(ev);
        toast(`Your place at ${ev.name} has been cancelled.`);
      }
      render();
    });

    // Card buttons (both lists)
    const onListClick = (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const ev = btn.dataset.id && byId(btn.dataset.id);
      switch (btn.dataset.action) {
        case "join": return ev && startJoin(ev);
        case "leave": return ev && openConfirm(ev, "leave");
        case "goto-mine": return setTab("mine", true);
        case "goto-events": return setTab("events", true);
      }
    };
    els.eventList.addEventListener("click", onListClick);
    els.mineList.addEventListener("click", onListClick);

    // Tabs (click + arrow keys)
    els.tabEvents.addEventListener("click", () => setTab("events"));
    els.tabMine.addEventListener("click", () => setTab("mine"));
    [els.tabEvents, els.tabMine].forEach((t) =>
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          setTab(ui.tab === "events" ? "mine" : "events", true);
        }
      })
    );

    // Filter sheet
    els.openFilters.addEventListener("click", openSheet);
    els.closeFilters.addEventListener("click", () => closeSheet());
    els.applyFilters.addEventListener("click", () => closeSheet());
    els.scrim.addEventListener("click", () => closeSheet());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSheet();
    });
    desktopMQ.addEventListener("change", () => {
      closeSheet(false);
      placeCalendar();
    });

    els.clearFilters.addEventListener("click", () => {
      ["venue", "organiser", "eligible"].forEach(removeFilter);
      renderEvents();
    });

    // Calendar: collapsible on phones, moves to the sidebar on laptops
    els.calToggle.addEventListener("click", () => {
      if (!desktopMQ.matches) setCalendarOpen(els.calBody.hidden);
    });
    els.activeChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-remove]");
      if (!chip) return;
      removeFilter(chip.dataset.remove);
      renderCalendar();
      renderEvents();
    });

    // Calendar
    els.prevMonth.addEventListener("click", () => {
      ui.viewMonth = new Date(ui.viewMonth.getFullYear(), ui.viewMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    els.nextMonth.addEventListener("click", () => {
      ui.viewMonth = new Date(ui.viewMonth.getFullYear(), ui.viewMonth.getMonth() + 1, 1);
      renderCalendar();
    });

    // Filters
    els.search.addEventListener("input", () => {
      ui.query = els.search.value;
      renderEvents();
    });
    document.querySelectorAll('input[name="venue"]').forEach((r) =>
      r.addEventListener("change", () => {
        ui.venue = r.value;
        renderEvents();
      })
    );
    els.organiserFilter.addEventListener("change", () => {
      ui.organiser = els.organiserFilter.value;
      renderEvents();
    });
    els.eligibleOnly.addEventListener("change", () => {
      ui.eligibleOnly = els.eligibleOnly.checked;
      if (ui.eligibleOnly && !profile) toast("Choose a demo profile so we know your faculty.");
      renderEvents();
    });

    // Reset
    els.resetData.addEventListener("click", () => {
      if (!confirm("Clear the demo profile and all joined events saved in this browser?")) return;
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
      profile = null;
      myJoins = [];
      setTab("events");
      render();
      toast("Demo data reset.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* Theme (light / dark)                                                */
  /* ------------------------------------------------------------------ */

  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = () => {
    try {
      const t = localStorage.getItem(THEME_KEY);
      return t === "light" || t === "dark" ? t : null;
    } catch {
      return null;
    }
  };

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const next = theme === "dark" ? "light" : "dark";
    els.themeBtn.setAttribute("aria-label", `Switch to ${next} mode`);
    els.themeBtn.title = `Switch to ${next} mode`;
    els.themeColor.setAttribute("content", theme === "dark" ? "#22132a" : "#3a1f40");
  }

  function initTheme() {
    applyTheme(savedTheme() || (systemDark.matches ? "dark" : "light"));
    els.themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch { /* ignore */ }
      applyTheme(next);
    });
    // Follow the device setting until the user picks a theme themselves.
    systemDark.addEventListener("change", (e) => {
      if (!savedTheme()) applyTheme(e.matches ? "dark" : "light");
    });
  }

  /* ------------------------------------------------------------------ */
  /* Calendar placement                                                  */
  /* ------------------------------------------------------------------ */

  function setCalendarOpen(open) {
    els.calBody.hidden = !open;
    els.calToggle.setAttribute("aria-expanded", String(open));
    els.calToggle.title = open ? "Hide calendar" : "Show calendar";
  }

  // One calendar element: above the list on phones, in the sidebar on laptops.
  function placeCalendar() {
    if (desktopMQ.matches) {
      els.calSlotDesktop.appendChild(els.calendar);
      els.calToggle.tabIndex = -1;
      setCalendarOpen(true);
    } else {
      els.calSlotMobile.appendChild(els.calendar);
      els.calToggle.tabIndex = 0;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Splash intro                                                        */
  /* ------------------------------------------------------------------ */

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const appRegions = [document.querySelector(".appbar"), els.layout, document.querySelector(".footer")];

  function runSplash(onDone) {
    const splash = els.splash;
    let finished = false;
    appRegions.forEach((r) => (r.inert = true));

    const finish = () => {
      if (finished) return;
      finished = true;
      splash.remove();
      document.body.classList.remove("splash-open");
      appRegions.forEach((r) => (r.inert = false));
      document.removeEventListener("keydown", skip);
      onDone();
    };
    const hide = () => {
      if (reducedMotion.matches) return finish(); // no fade animation
      splash.classList.add("hide");
      splash.addEventListener("transitionend", finish, { once: true });
      setTimeout(finish, 700); // in case transitionend doesn't fire
    };
    function skip() {
      clearTimeout(timer);
      hide();
    }

    const timer = setTimeout(hide, 1500);
    splash.addEventListener("click", skip, { once: true });
    document.addEventListener("keydown", skip, { once: true });
  }

  function afterSplash() {
    // First visit: invite the user to pick a demo profile.
    let welcomed = true;
    try {
      welcomed = !!localStorage.getItem(KEYS.welcomed);
    } catch { /* ignore */ }
    if (!profile && !welcomed) {
      save(KEYS.welcomed, 1);
      openProfile();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Start                                                               */
  /* ------------------------------------------------------------------ */

  initTheme();
  placeCalendar();
  populate();
  wire();
  render();
  setCalendarOpen(true); // open by default
  setTimeout(liveTick, 2500);
  runSplash(afterSplash);
})();
