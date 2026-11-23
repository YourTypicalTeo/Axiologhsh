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
    amenities: ["Wi-Fi", "Ησυχία"], power: false, color: "#ffd9d9" }
];

var HOURS = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];

// Ψεύτικη κατάληψη: καθορίζεται από την ημερομηνία και την αίθουσα,
// ώστε να αλλάζει όταν αλλάζει η ημέρα.
function isBusy(room, dateStr, hourIndex) {
  var day = Number(dateStr.slice(8, 10));
  var roomNum = room.id.charCodeAt(0) + Number(room.id.slice(1));
  return (day + roomNum + hourIndex) % 3 === 0;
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

function createRoomCard(room, dateStr) {
  var li = document.createElement("li");
  li.className = "room-card";

  var slotsHtml = HOURS.map(function (hour, i) {
    if (isBusy(room, dateStr, i)) {
      return '<li><span class="slot">' + hour + "<small>κατειλημμένη</small></span></li>";
    }
    var href = "kratisi.html?room=" + encodeURIComponent(room.id) +
      "&date=" + encodeURIComponent(dateStr) + "&time=" + encodeURIComponent(hour);
    return '<li><a class="slot" href="' + href + '" aria-label="Κράτηση ' + room.name +
      ", " + hour + '">' + hour + "<small>ελεύθερη</small></a></li>";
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

  if (!dateInput.value) {
    list.innerHTML = "";
    count.textContent = "Επιλέξτε ημερομηνία για να δείτε τις αίθουσες.";
    return;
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
}

function initRoomsPage() {
  var form = document.getElementById("filters");
  if (!form) { return; }

  var dateInput = document.getElementById("f-date");
  dateInput.min = todayString();
  dateInput.value = todayString();

  form.addEventListener("submit", function (e) {
    e.preventDefault(); // Δεν στέλνεται τίποτα πουθενά
    renderRooms();
  });
  form.addEventListener("change", renderRooms);

  renderRooms();
}

initRoomsPage();
