// Προεπιλεγμένα δεδομένα (χρησιμοποιούνται και ως εφεδρεία σε λειτουργία επίδειξης χωρίς server).
var ROOMS = [
  { id: "A1", name: "Αίθουσα Αριστοτέλης", floor: "Ισόγειο", capacity: 4,
    amenities: ["Wi-Fi", "Πρίζες", "Πρόσβαση ΑμεΑ"], power: true, color: "#cfe0ff" },
  { id: "A2", name: "Αίθουσα Πλάτων", floor: "Ισόγειο", capacity: 6,
    amenities: ["Wi-Fi", "Πρίζες", "Λευκοπίνακας", "Πρόσβαση ΑμεΑ"], power: true, color: "#d9f0d9" },
  { id: "B1", name: "Αίθουσα Ευκλείδης", floor: "1ος όροφος", capacity: 8,
    amenities: ["Wi-Fi", "Πρίζες", "Λευκοπίνακας"], power: true, color: "#ffe9c2" },
  { id: "B2", name: "Αίθουσα Αρχιμήδης", floor: "1ος όροφος", capacity: 2,
    amenities: ["Wi-Fi", "Ησυχία"], power: false, color: "#f3d9f0" },
  { id: "C1", name: "Αίθουσα Ιπποκράτης", floor: "2ος όροφος", capacity: 10,
    amenities: ["Wi-Fi", "Πρίζες", "Προβολέας", "Λευκοπίνακας"], power: true, color: "#d6f1f3" },
  { id: "C2", name: "Αίθουσα Θαλής", floor: "2ος όροφος", capacity: 4,
    amenities: ["Wi-Fi", "Ησυχία"], power: false, color: "#ffd9d9" },
  { id: "C3", name: "Αίθουσα Αριστοτέλης", floor: "undergrund", capacity: 5,
    amenities: ["Wi-Fi", "Ησυχία", "Πρίζες"], power: false, color: "#ffd9d9" }
];

var HOURS = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
var DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
var demoMode = false;

// Ψεύτικη κατάληψη για λειτουργία επίδειξης (όταν δεν απαντά ο server)
function isBusyFake(room, dateStr, hourIndex) {
  var day = Number(dateStr.slice(8, 10));
  var roomNum = room.id.charCodeAt(0) + Number(room.id.slice(1));
  return (day + roomNum + hourIndex) % 3 === 0;
}

function getRoomById(id) {
  for (var i = 0; i < ROOMS.length; i++) {
    if (ROOMS[i].id === id) { return ROOMS[i]; }
  }
  return null;
}

function isPastHour(dateStr, hourIndex) {
  if (dateStr !== todayString()) { return false; }
  var now = new Date();
  var p = HOURS[hourIndex].split(":");
  return Number(p[0]) * 60 + Number(p[1]) < now.getHours() * 60 + now.getMinutes();
}

// Κατάσταση μιας ώρας: "past" (έχει περάσει), "busy" (γεμάτη) ή "" (ελεύθερη).
// slotInfo μπορεί να είναι { free: boolean, remaining: number } από το API ή null σε demo.
function slotStatus(room, dateStr, hourIndex, slotInfo) {
  if (isPastHour(dateStr, hourIndex)) {
    return "past";
  }
  if (slotInfo && typeof slotInfo.free === "boolean") {
    return slotInfo.free ? "" : "busy";
  }
  if (room && isBusyFake(room, dateStr, hourIndex)) { return "busy"; }
  return "";
}

// Εμφανίζει ειδοποίηση όταν δεν υπάρχει σύνδεση με τον server (π.χ. GitHub Pages)
function setDemoNotice(active) {
  demoMode = active;
  var main = document.querySelector("main") || document.body;
  var notice = document.getElementById("demo-notice");
  if (!active) {
    if (notice) { notice.hidden = true; }
    return;
  }
  if (!notice) {
    notice = document.createElement("p");
    notice.id = "demo-notice";
    notice.setAttribute("role", "status");
    notice.style.cssText = "background:#fff4cc;border:1px solid #b58900;color:#222;padding:0.75rem 1rem;border-radius:6px;margin-bottom:1rem;";
    main.insertBefore(notice, main.firstChild);
  }
  notice.textContent = "Λειτουργία επίδειξης: δεν βρέθηκε ενεργός server, εμφανίζονται τοπικά δεδομένα.";
  notice.hidden = false;
}

function roomImage(room) {
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160">' +
    '<rect width="320" height="160" fill="' + room.color + '"/>' +
    '<rect x="90" y="70" width="140" height="14" rx="3" fill="#0b2e6b"/>' +
    '<rect x="100" y="84" width="8" height="40" fill="#0b2e6b"/>' +
    '<rect x="212" y="84" width="8" height="40" fill="#0b2e6b"/>' +
    '<circle cx="70" cy="90" r="14" fill="#0b2e6b"/>' +
    '<circle cx="250" cy="90" r="14" fill="#0b2e6b"/>' +
    '<rect x="20" y="20" width="60" height="30" fill="#ffffff" stroke="#0b2e6b" stroke-width="3"/>' +
    '</svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function formatDate(dateStr) {
  var d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("el-GR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function todayString() {
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

/* ============ Σελίδα 1: λίστα αιθουσών ============ */

function validateDate() {
  var input = document.getElementById("f-date");
  var error = document.getElementById("date-error");
  var message = "";

  if (!input.value) {
    message = "Σφάλμα: Η ημερομηνία είναι υποχρεωτική. Επιλέξτε μια ημερομηνία.";
  } else if (input.value < todayString()) {
    message = "Σφάλμα: Η ημερομηνία δεν μπορεί να είναι στο παρελθόν. Επιλέξτε σημερινή ή μελλοντική ημερομηνία.";
  }

  if (message) {
    error.textContent = message;
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    return false;
  }

  error.textContent = "";
  error.hidden = true;
  input.setAttribute("aria-invalid", "false");
  return true;
}

// slotsByHour: πίνακας με { free, remaining } ανά ώρα (από το API) ή null σε λειτουργία επίδειξης
function createRoomCard(room, dateStr, slotsByHour) {
  var li = document.createElement("li");
  li.className = "room-card";

  var slotsHtml = HOURS.map(function (hour, i) {
    var info = slotsByHour ? slotsByHour[i] : null;
    var isFree = info ? info.free : !isBusyFake(room, dateStr, i);
    if (!isFree) {
      return '<li><span class="slot">' + hour + "<small>γεμάτη</small></span></li>";
    }
    var href = "kratisi.html?room=" + encodeURIComponent(room.id) +
      "&date=" + encodeURIComponent(dateStr) + "&time=" + encodeURIComponent(hour);
    var labelText = (info && typeof info.remaining === "number")
      ? info.remaining + "/" + room.capacity + " θέσεις"
      : "ελεύθερη";
    return '<li><a class="slot" href="' + href + '">' +
      '<span class="visually-hidden">Κράτηση ' + room.name + ", </span>" +
      hour + " <small>" + labelText + "</small></a></li>";
  }).join("");

  var amenitiesHtml = room.amenities.map(function (a) { return "<li>" + a + "</li>"; }).join("");

  li.innerHTML =
    '<img src="' + roomImage(room) + '" width="320" height="160" ' +
    'alt="Σχέδιο της αίθουσας ' + room.name + ' με τραπέζι και καρέκλες">' +
    '<div class="room-body">' +
    "<h3>" + room.name + "</h3>" +
    '<p class="room-meta">' + room.floor + " · Χωρητικότητα: " + room.capacity + " άτομα</p>" +
    '<ul class="amenities" aria-label="Ανέσεις">' + amenitiesHtml + "</ul>" +
    '<p class="slots-title">Διαθεσιμότητα</p>' +
    '<ul class="slots">' + slotsHtml + "</ul>" +
    '<a class="btn" href="kratisi.html?room=' + encodeURIComponent(room.id) +
    "&date=" + encodeURIComponent(dateStr) + '">Κράτηση για ' + room.name + "</a>" +
    "</div>";
  return li;
}

function renderRoomsList(roomsData, dateStr, availabilityMap) {
  var capacity = Number(document.getElementById("f-capacity").value);
  var powerOnly = document.getElementById("f-power").checked;
  var list = document.getElementById("rooms-list");
  var count = document.getElementById("result-count");

  var found = roomsData.filter(function (r) {
    return r.capacity >= capacity && (!powerOnly || r.power);
  });

  list.innerHTML = "";
  found.forEach(function (room) {
    var slotsByHour = availabilityMap ? availabilityMap[room.id] : null;
    list.appendChild(createRoomCard(room, dateStr, slotsByHour));
  });

  if (found.length === 0) {
    count.textContent = "Δεν βρέθηκαν αίθουσες με αυτά τα κριτήρια. Δοκιμάστε μικρότερη χωρητικότητα.";
  } else {
    count.textContent = "Βρέθηκαν " + found.length + " αίθουσες για " + formatDate(dateStr) + ".";
  }
}

function renderRooms() {
  var dateInput = document.getElementById("f-date");
  var list = document.getElementById("rooms-list");
  var count = document.getElementById("result-count");

  if (!validateDate()) {
    list.innerHTML = "";
    count.textContent = "";
    return false;
  }

  var dateStr = dateInput.value;
  count.textContent = "Φόρτωση διαθεσιμότητας...";

  var requests = HOURS.map(function (hour) {
    var url = "/api/rooms?date=" + encodeURIComponent(dateStr) + "&time=" + encodeURIComponent(hour);
    return fetch(url).then(function (res) {
      if (!res.ok) { throw new Error("HTTP " + res.status); }
      return res.json();
    });
  });

  Promise.all(requests)
    .then(function (hourlyResults) {
      setDemoNotice(false);
      var baseRooms = hourlyResults[0];
      ROOMS = baseRooms.map(function (r) {
        var copy = Object.assign({}, r);
        delete copy.free;
        delete copy.remaining;
        return copy;
      });

      var availabilityMap = {};
      ROOMS.forEach(function (room) {
        availabilityMap[room.id] = HOURS.map(function (_, hourIdx) {
          var match = hourlyResults[hourIdx].find(function (item) { return item.id === room.id; });
          if (!match) { return { free: true, remaining: room.capacity }; }
          var rem = (typeof match.remaining === "number") ? match.remaining : (match.free ? room.capacity : 0);
          return { free: Boolean(match.free), remaining: rem };
        });
      });

      renderRoomsList(ROOMS, dateStr, availabilityMap);
    })
    .catch(function () {
      setDemoNotice(true);
      renderRoomsList(ROOMS, dateStr, null);
    });

  return true;
}

function initRoomsPage() {
  var form = document.getElementById("filters");
  if (!form) { return; }

  var dateInput = document.getElementById("f-date");
  dateInput.min = todayString();
  dateInput.value = todayString();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = renderRooms();
    if (!ok) {
      dateInput.focus();
    }
  });
  form.addEventListener("change", renderRooms);

  renderRooms();
}

/* ============ Σελίδα 2: φόρμα κράτησης ============ */

function initBookingPage() {
  var form = document.getElementById("booking-form");
  if (!form) { return; }

  var roomEl = document.getElementById("b-room");
  var dateEl = document.getElementById("b-date");
  var timeEl = document.getElementById("b-time");
  var durationEl = document.getElementById("b-duration");
  var peopleEl = document.getElementById("b-people");
  var nameEl = document.getElementById("b-name");
  var emailEl = document.getElementById("b-email");
  var rulesEl = document.getElementById("b-rules");
  var peopleHint = document.getElementById("h-people");
  var summary = document.getElementById("error-summary");
  var errorList = document.getElementById("error-list");
  var confirmation = document.getElementById("confirmation");
  var attempted = false;
  var availabilityCache = {}; // "roomId|dateStr" -> { "09:00": { free, remaining }, ... }

  var serverErrorEl = document.getElementById("server-error");
  if (!serverErrorEl) {
    serverErrorEl = document.createElement("p");
    serverErrorEl.id = "server-error";
    serverErrorEl.setAttribute("role", "alert");
    serverErrorEl.setAttribute("tabindex", "-1");
    serverErrorEl.hidden = true;
    serverErrorEl.style.cssText = "color:#8a0000;background:#ffe5e5;border:1px solid #c00;padding:0.75rem 1rem;border-radius:6px;margin-top:1rem;";
    form.insertAdjacentElement("afterend", serverErrorEl);
  }

  function showServerError(msg) {
    if (!msg) {
      serverErrorEl.textContent = "";
      serverErrorEl.hidden = true;
      return;
    }
    serverErrorEl.textContent = "Σφάλμα: " + msg;
    serverErrorEl.hidden = false;
    serverErrorEl.focus();
  }

  function populateRoomsSelect(selectedId) {
    roomEl.innerHTML = '<option value="">Επιλέξτε αίθουσα</option>' +
      ROOMS.map(function (r) {
        return '<option value="' + r.id + '">' + r.name + " (" + r.floor + ", έως " + r.capacity + " άτομα)</option>";
      }).join("");
    if (selectedId && getRoomById(selectedId)) {
      roomEl.value = selectedId;
    }
  }

  populateRoomsSelect("");
  dateEl.min = todayString();

  function getSelectedSlotInfo() {
    var room = getRoomById(roomEl.value);
    if (!room || demoMode || !DATE_PATTERN.test(dateEl.value) || !timeEl.value) {
      return null;
    }
    var cached = availabilityCache[room.id + "|" + dateEl.value];
    return cached ? (cached[timeEl.value] || null) : null;
  }

  function updatePeopleHint() {
    var room = getRoomById(roomEl.value);
    var slotInfo = getSelectedSlotInfo();
    if (room) {
      var maxSeats = (slotInfo && typeof slotInfo.remaining === "number" && slotInfo.remaining > 0)
        ? slotInfo.remaining
        : room.capacity;
      peopleEl.max = maxSeats;
      if (slotInfo && typeof slotInfo.remaining === "number" && slotInfo.remaining < room.capacity) {
        peopleHint.textContent = "Από 1 έως " + maxSeats + " διαθέσιμες θέσεις (από " + room.capacity + ") για την " + room.name + ".";
      } else {
        peopleHint.textContent = "Από 1 έως " + room.capacity + " άτομα για την " + room.name + ".";
      }
    } else {
      peopleEl.max = 10;
      peopleHint.textContent = "Από 1 έως 10 άτομα, ανάλογα με την αίθουσα.";
    }
  }

  function renderTimeDropdown(slotsByTime) {
    var current = timeEl.value;
    var room = getRoomById(roomEl.value);
    var dateOk = DATE_PATTERN.test(dateEl.value) && dateEl.value >= todayString();

    var html = '<option value="">Επιλέξτε ώρα</option>';
    HOURS.forEach(function (h, i) {
      var info = slotsByTime ? slotsByTime[h] : null;
      var status = dateOk ? slotStatus(room, dateEl.value, i, info) : "";
      var label = h;
      var disabled = "";
      if (status === "busy") {
        label = h + " (γεμάτη)";
        disabled = " disabled";
      } else if (status === "past") {
        label = h + " (έχει περάσει)";
        disabled = " disabled";
      } else if (info && room && typeof info.remaining === "number" && info.remaining < room.capacity) {
        label = h + " (" + info.remaining + "/" + room.capacity + " διαθέσιμες θέσεις)";
      }
      html += '<option value="' + h + '"' + disabled + ">" + label + "</option>";
    });
    timeEl.innerHTML = html;

    timeEl.value = "";
    for (var k = 0; k < timeEl.options.length; k++) {
      if (timeEl.options[k].value === current && !timeEl.options[k].disabled) {
        timeEl.value = current;
      }
    }
    updatePeopleHint();
  }

  function updateTimeOptions(preselectTime) {
    var room = getRoomById(roomEl.value);
    var dateOk = DATE_PATTERN.test(dateEl.value) && dateEl.value >= todayString();

    if (!dateOk) {
      renderTimeDropdown(null);
      if (preselectTime) { selectTimeIfAvailable(preselectTime); }
      return;
    }

    var requests = HOURS.map(function (h) {
      var url = "/api/rooms?date=" + encodeURIComponent(dateEl.value) + "&time=" + encodeURIComponent(h);
      return fetch(url).then(function (res) {
        if (!res.ok) { throw new Error("HTTP " + res.status); }
        return res.json();
      });
    });

    Promise.all(requests)
      .then(function (hourlyResults) {
        setDemoNotice(false);
        var currentSelected = roomEl.value;
        ROOMS = hourlyResults[0].map(function (r) {
          var copy = Object.assign({}, r);
          delete copy.free;
          delete copy.remaining;
          return copy;
        });
        populateRoomsSelect(currentSelected);

        var slotsByTime = null;
        if (room) {
          slotsByTime = {};
          HOURS.forEach(function (h, idx) {
            var match = hourlyResults[idx].find(function (item) { return item.id === room.id; });
            var rem = (match && typeof match.remaining === "number")
              ? match.remaining
              : (match && match.free ? room.capacity : 0);
            slotsByTime[h] = {
              free: match ? Boolean(match.free) : true,
              remaining: rem
            };
          });
          availabilityCache[room.id + "|" + dateEl.value] = slotsByTime;
        }
        renderTimeDropdown(slotsByTime);
        if (preselectTime) { selectTimeIfAvailable(preselectTime); }
      })
      .catch(function () {
        setDemoNotice(true);
        renderTimeDropdown(null);
        if (preselectTime) { selectTimeIfAvailable(preselectTime); }
      });
  }

  function selectTimeIfAvailable(targetTime) {
    if (targetTime && HOURS.indexOf(targetTime) !== -1) {
      for (var k = 0; k < timeEl.options.length; k++) {
        if (timeEl.options[k].value === targetTime && !timeEl.options[k].disabled) {
          timeEl.value = targetTime;
        }
      }
      updatePeopleHint();
    }
  }

  var params = new URLSearchParams(window.location.search);
  var qRoom = params.get("room");
  var qDate = params.get("date");
  var qTime = params.get("time");
  if (qRoom && getRoomById(qRoom)) { roomEl.value = qRoom; }
  if (qDate && DATE_PATTERN.test(qDate) && qDate >= todayString()) { dateEl.value = qDate; }
  updateTimeOptions(qTime);

  var FIELDS = [
    { id: "b-room", err: "e-room", check: function () {
      return roomEl.value ? "" : "Επιλέξτε αίθουσα.";
    } },
    { id: "b-date", err: "e-date", check: function () {
      if (!dateEl.value) { return "Η ημερομηνία είναι υποχρεωτική. Επιλέξτε ημερομηνία."; }
      if (!DATE_PATTERN.test(dateEl.value)) { return "Η ημερομηνία δεν είναι έγκυρη."; }
      if (dateEl.value < todayString()) { return "Η ημερομηνία δεν μπορεί να είναι στο παρελθόν."; }
      return "";
    } },
    { id: "b-time", err: "e-time", check: function () {
      var t = timeEl.value;
      if (!t) { return "Επιλέξτε ώρα έναρξης."; }
      if (DATE_PATTERN.test(dateEl.value)) {
        var room = getRoomById(roomEl.value);
        var cached = room ? availabilityCache[room.id + "|" + dateEl.value] : null;
        var slotInfo = (!demoMode && cached) ? cached[t] : null;
        var status = slotStatus(room, dateEl.value, HOURS.indexOf(t), slotInfo);
        if (status === "past") { return "Η ώρα " + t + " έχει ήδη περάσει. Επιλέξτε μεταγενέστερη ώρα."; }
        if (status === "busy") { return "Η ώρα " + t + " έχει γεμίσει στην " + room.name + ". Επιλέξτε άλλη ώρα."; }
      }
      return "";
    } },
    { id: "b-duration", err: "e-duration", check: function () {
      return durationEl.value ? "" : "Επιλέξτε διάρκεια (1 ή 2 ώρες).";
    } },
    { id: "b-people", err: "e-people", check: function () {
      var v = peopleEl.value;
      if (v === "") { return "Συμπληρώστε τον αριθμό ατόμων."; }
      var n = Number(v);
      if (!Number.isInteger(n) || n < 1) { return "Ο αριθμός ατόμων πρέπει να είναι ακέραιος αριθμός τουλάχιστον 1."; }
      var room = getRoomById(roomEl.value);
      var slotInfo = getSelectedSlotInfo();
      var max = room ? room.capacity : 10;
      if (slotInfo && typeof slotInfo.remaining === "number" && slotInfo.remaining > 0) {
        max = slotInfo.remaining;
      }
      if (n > max) {
        if (room && slotInfo && slotInfo.remaining < room.capacity) {
          return "Απομένουν μόνο " + max + " διαθέσιμες θέσεις στην " + room.name + " για αυτή την ώρα.";
        }
        return room ? "Η " + room.name + " χωράει έως " + max + " άτομα. Μειώστε τον αριθμό ή επιλέξτε άλλη αίθουσα."
                    : "Ο μέγιστος αριθμός ατόμων είναι 10.";
      }
      return "";
    } },
    { id: "b-name", err: "e-name", check: function () {
      var v = nameEl.value.trim();
      if (!v) { return "Το ονοματεπώνυμο είναι υποχρεωτικό."; }
      if (v.split(/\s+/).length < 2) { return "Γράψτε όνομα και επώνυμο, π.χ. Μαρία Παπαδοπούλου."; }
      return "";
    } },
    { id: "b-email", err: "e-email", check: function () {
      var v = emailEl.value.trim();
      if (!v) { return "Το ακαδημαϊκό email είναι υποχρεωτικό."; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { return "Το email δεν έχει σωστή μορφή. Παράδειγμα: onoma@uni.edu.gr."; }
      if (!/\.edu\.gr$/i.test(v)) { return "Χρησιμοποιήστε ακαδημαϊκό email που τελειώνει σε .edu.gr."; }
      return "";
    } },
    { id: "b-rules", err: "e-rules", check: function () {
      return rulesEl.checked ? "" : "Πρέπει να αποδεχτείτε τον κανονισμό για να συνεχίσετε.";
    } }
  ];

  function runValidation(moveFocus) {
    var errors = [];
    FIELDS.forEach(function (f) {
      var input = document.getElementById(f.id);
      var errEl = document.getElementById(f.err);
      var msg = f.check();
      if (msg) {
        errors.push({ id: f.id, msg: msg });
        errEl.textContent = "Σφάλμα: " + msg;
        errEl.hidden = false;
        input.setAttribute("aria-invalid", "true");
      } else {
        errEl.textContent = "";
        errEl.hidden = true;
        input.setAttribute("aria-invalid", "false");
      }
    });

    errorList.innerHTML = "";
    errors.forEach(function (e) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + e.id;
      a.textContent = e.msg;
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        document.getElementById(e.id).focus();
      });
      li.appendChild(a);
      errorList.appendChild(li);
    });

    summary.hidden = errors.length === 0;
    if (errors.length > 0 && moveFocus) { summary.focus(); }
    return errors.length === 0;
  }

  function showConfirmation(bookingCode) {
    var room = getRoomById(roomEl.value);
    var details = [
      ["Αίθουσα", room.name + " (" + room.floor + ")"],
      ["Ημερομηνία", formatDate(dateEl.value)],
      ["Ώρα έναρξης", timeEl.value],
      ["Διάρκεια", durationEl.options[durationEl.selectedIndex].text],
      ["Αριθμός ατόμων", peopleEl.value],
      ["Ονοματεπώνυμο", nameEl.value.trim()],
      ["Email", emailEl.value.trim()]
    ];
    var dl = document.getElementById("c-details");
    dl.innerHTML = "";
    details.forEach(function (row) {
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = row[0];
      dd.textContent = row[1];
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
    document.getElementById("c-code").textContent =
      bookingCode || ("ΒΚ-" + String(Math.floor(100000 + Math.random() * 900000)));

    showServerError("");
    form.hidden = true;
    summary.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirmation-title").focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    attempted = true;
    showServerError("");
    if (!runValidation(true)) { return; }

    var payload = {
      room: roomEl.value,
      date: dateEl.value,
      time: timeEl.value,
      people: Number(peopleEl.value),
      name: nameEl.value.trim(),
      email: emailEl.value.trim()
    };

    fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { status: res.status, data: data };
        });
      })
      .then(function (result) {
        setDemoNotice(false);
        if (result.status === 201) {
          showConfirmation(result.data.code);
        } else if (result.status === 400 || result.status === 409) {
          showServerError(result.data.error || "Δεν ήταν δυνατή η καταχώρηση της κράτησης.");
          if (result.status === 409) {
            updateTimeOptions("");
          }
        } else {
          showServerError(result.data.error || "Παρουσιάστηκε απρόσμενο σφάλμα στον server.");
        }
      })
      .catch(function () {
        setDemoNotice(true);
        showConfirmation("");
      });
  });

  roomEl.addEventListener("change", function () { updatePeopleHint(); updateTimeOptions(""); });
  dateEl.addEventListener("input", function () { updateTimeOptions(""); });
  dateEl.addEventListener("change", function () { updateTimeOptions(""); });
  timeEl.addEventListener("change", updatePeopleHint);

  form.addEventListener("change", function () {
    if (attempted) { runValidation(false); }
  });
  form.addEventListener("input", function () {
    if (attempted) { runValidation(false); }
  });

  document.getElementById("new-booking").addEventListener("click", function () {
    form.reset();
    attempted = false;
    showServerError("");
    FIELDS.forEach(function (f) {
      document.getElementById(f.err).hidden = true;
      document.getElementById(f.id).setAttribute("aria-invalid", "false");
    });
    updatePeopleHint();
    updateTimeOptions("");
    confirmation.hidden = true;
    form.hidden = false;
    roomEl.focus();
  });

  updatePeopleHint();
}

initRoomsPage();
initBookingPage();