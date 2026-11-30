// Ψεύτικα δεδομένα για εκπαιδευτική χρήση. Δεν υπάρχει σύνδεση με server.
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
      { id: "C3", name: "Αίθουσα Skibidi", floor: "undergrund", capacity: 5,
    amenities: ["Wi-Fi", "Ησυχία", "Πρίζες"], power: false, color: "#ffd9d9" }
];

var HOURS = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
var DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Ψεύτικη κατάληψη: καθορίζεται από την ημερομηνία και την αίθουσα,
// ώστε να αλλάζει όταν αλλάζει η ημέρα.
function isBusy(room, dateStr, hourIndex) {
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

// Κατάσταση μιας ώρας: "past" (έχει περάσει), "busy" (κατειλημμένη) ή "" (ελεύθερη).
// Η αίθουσα μπορεί να είναι null: τότε ελέγχεται μόνο αν η ώρα έχει περάσει.
function slotStatus(room, dateStr, hourIndex) {
  if (dateStr === todayString()) {
    var now = new Date();
    var p = HOURS[hourIndex].split(":");
    if (Number(p[0]) * 60 + Number(p[1]) < now.getHours() * 60 + now.getMinutes()) {
      return "past";
    }
  }
  if (room && isBusy(room, dateStr, hourIndex)) { return "busy"; }
  return "";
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

// Έλεγχος του πεδίου ημερομηνίας των φίλτρων. Επιστρέφει true αν είναι έγκυρο.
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

function createRoomCard(room, dateStr) {
  var li = document.createElement("li");
  li.className = "room-card";

  var slotsHtml = HOURS.map(function (hour, i) {
    if (isBusy(room, dateStr, i)) {
      return '<li><span class="slot">' + hour + "<small>κατειλημμένη</small></span></li>";
    }
    var href = "kratisi.html?room=" + encodeURIComponent(room.id) +
      "&date=" + encodeURIComponent(dateStr) + "&time=" + encodeURIComponent(hour);
    // Το ορατό κείμενο («09:00 ελεύθερη») περιέχεται ολόκληρο στο όνομα του συνδέσμου (WCAG 2.5.3).
    return '<li><a class="slot" href="' + href + '">' +
      '<span class="visually-hidden">Κράτηση ' + room.name + ", </span>" +
      hour + " <small>ελεύθερη</small></a></li>";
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

function renderRooms() {
  var dateInput = document.getElementById("f-date");
  var capacity = Number(document.getElementById("f-capacity").value);
  var powerOnly = document.getElementById("f-power").checked;
  var list = document.getElementById("rooms-list");
  var count = document.getElementById("result-count");

  if (!validateDate()) {
    list.innerHTML = "";
    count.textContent = "";
    return false;
  }

  var found = ROOMS.filter(function (r) {
    return r.capacity >= capacity && (!powerOnly || r.power);
  });

  list.innerHTML = "";
  found.forEach(function (room) {
    list.appendChild(createRoomCard(room, dateInput.value));
  });

  if (found.length === 0) {
    count.textContent = "Δεν βρέθηκαν αίθουσες με αυτά τα κριτήρια. Δοκιμάστε μικρότερη χωρητικότητα.";
  } else {
    count.textContent = "Βρέθηκαν " + found.length + " αίθουσες για " + formatDate(dateInput.value) + ".";
  }
  return true;
}

function initRoomsPage() {
  var form = document.getElementById("filters");
  if (!form) { return; }

  var dateInput = document.getElementById("f-date");
  dateInput.min = todayString();
  dateInput.value = todayString();

  form.addEventListener("submit", function (e) {
    e.preventDefault(); // Δεν στέλνεται τίποτα πουθενά
    var ok = renderRooms();
    if (!ok) {
      dateInput.focus(); // Το focus πηγαίνει στο πεδίο με το σφάλμα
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
  var attempted = false; // γίνεται true μετά την πρώτη προσπάθεια υποβολής

  // Γέμισμα της επιλογής αίθουσας
  roomEl.innerHTML = '<option value="">Επιλέξτε αίθουσα</option>' +
    ROOMS.map(function (r) {
      return '<option value="' + r.id + '">' + r.name + " (" + r.floor + ", έως " + r.capacity + " άτομα)</option>";
    }).join("");

  dateEl.min = todayString();

  // Ξαναχτίζει τη λίστα ωρών: οι κατειλημμένες ή περασμένες ώρες γράφουν
  // την κατάστασή τους με κείμενο και απενεργοποιούνται.
  function updateTimeOptions() {
    var current = timeEl.value;
    var room = getRoomById(roomEl.value);
    var dateOk = DATE_PATTERN.test(dateEl.value) && dateEl.value >= todayString();

    var html = '<option value="">Επιλέξτε ώρα</option>';
    HOURS.forEach(function (h, i) {
      var status = dateOk ? slotStatus(room, dateEl.value, i) : "";
      var label = h;
      var disabled = "";
      if (status === "busy") { label = h + " (κατειλημμένη)"; disabled = " disabled"; }
      if (status === "past") { label = h + " (έχει περάσει)"; disabled = " disabled"; }
      html += '<option value="' + h + '"' + disabled + ">" + label + "</option>";
    });
    timeEl.innerHTML = html;

    // Κρατάμε την προηγούμενη επιλογή μόνο αν είναι ακόμα διαθέσιμη
    timeEl.value = "";
    for (var k = 0; k < timeEl.options.length; k++) {
      if (timeEl.options[k].value === current && !timeEl.options[k].disabled) {
        timeEl.value = current;
      }
    }
  }

  updateTimeOptions();

  // Προσυμπλήρωση από τα στοιχεία του συνδέσμου της σελίδας 1
  var params = new URLSearchParams(window.location.search);
  var qRoom = params.get("room");
  var qDate = params.get("date");
  var qTime = params.get("time");
  if (qRoom && getRoomById(qRoom)) { roomEl.value = qRoom; }
  if (qDate && DATE_PATTERN.test(qDate) && qDate >= todayString()) { dateEl.value = qDate; }
  updateTimeOptions();
  if (qTime && HOURS.indexOf(qTime) !== -1) {
    for (var k = 0; k < timeEl.options.length; k++) {
      if (timeEl.options[k].value === qTime && !timeEl.options[k].disabled) {
        timeEl.value = qTime;
      }
    }
  }

  function updatePeopleHint() {
    var room = getRoomById(roomEl.value);
    if (room) {
      peopleEl.max = room.capacity;
      peopleHint.textContent = "Από 1 έως " + room.capacity + " άτομα για την " + room.name + ".";
    } else {
      peopleEl.max = 10;
      peopleHint.textContent = "Από 1 έως 10 άτομα, ανάλογα με την αίθουσα.";
    }
  }

  // Κάθε έλεγχος επιστρέφει μήνυμα σφάλματος ή κενό κείμενο αν το πεδίο είναι σωστό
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
        var status = slotStatus(room, dateEl.value, HOURS.indexOf(t));
        if (status === "past") { return "Η ώρα " + t + " έχει ήδη περάσει. Επιλέξτε μεταγενέστερη ώρα."; }
        if (status === "busy") { return "Η ώρα " + t + " είναι κατειλημμένη στην " + room.name + ". Επιλέξτε άλλη ώρα."; }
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
      var max = room ? room.capacity : 10;
      if (n > max) {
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

  function showConfirmation() {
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
      dd.textContent = row[1]; // textContent: τα στοιχεία του χρήστη δεν γίνονται HTML
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
    document.getElementById("c-code").textContent =
      "ΒΚ-" + String(Math.floor(100000 + Math.random() * 900000));

    form.hidden = true;
    summary.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirmation-title").focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault(); // Δεν στέλνεται τίποτα πουθενά
    attempted = true;
    if (runValidation(true)) { showConfirmation(); }
  });

  // Η λίστα ωρών ενημερώνεται όταν αλλάζει η αίθουσα ή η ημερομηνία.
  // Οι ακροατές μπαίνουν πριν από τον ακροατή της φόρμας, ώστε ο έλεγχος να βλέπει τη νέα λίστα.
  roomEl.addEventListener("change", function () { updatePeopleHint(); updateTimeOptions(); });
  dateEl.addEventListener("input", updateTimeOptions);
  dateEl.addEventListener("change", updateTimeOptions);

  // Μετά την πρώτη αποτυχημένη υποβολή, τα σφάλματα ενημερώνονται καθώς διορθώνετε τα πεδία
  form.addEventListener("change", function () {
    if (attempted) { runValidation(false); }
  });
  form.addEventListener("input", function () {
    if (attempted) { runValidation(false); }
  });

  document.getElementById("new-booking").addEventListener("click", function () {
    form.reset();
    attempted = false;
    FIELDS.forEach(function (f) {
      document.getElementById(f.err).hidden = true;
      document.getElementById(f.id).setAttribute("aria-invalid", "false");
    });
    updatePeopleHint();
    updateTimeOptions();
    confirmation.hidden = true;
    form.hidden = false;
    roomEl.focus();
  });

  updatePeopleHint();
}

initRoomsPage();
initBookingPage();
