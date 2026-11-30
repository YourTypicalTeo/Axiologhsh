import os
import random
import re
import sqlite3
from datetime import datetime
from flask import Flask, abort, jsonify, request, send_from_directory

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bookings.db")

ALLOWED_STATIC_FILES = {"index.html", "kratisi.html", "style.css", "app.js"}

ROOMS = [
    {
        "id": "A1",
        "name": "Αίθουσα Αριστοτέλης",
        "floor": "Ισόγειο",
        "capacity": 4,
        "amenities": ["Wi-Fi", "Πρίζες", "Πρόσβαση ΑμεΑ"],
        "power": True,
        "color": "#cfe0ff",
    },
    {
        "id": "A2",
        "name": "Αίθουσα Πλάτων",
        "floor": "Ισόγειο",
        "capacity": 6,
        "amenities": ["Wi-Fi", "Πρίζες", "Λευκοπίνακας", "Πρόσβαση ΑμεΑ"],
        "power": True,
        "color": "#d9f0d9",
    },
    {
        "id": "B1",
        "name": "Αίθουσα Ευκλείδης",
        "floor": "1ος όροφος",
        "capacity": 8,
        "amenities": ["Wi-Fi", "Πρίζες", "Λευκοπίνακας"],
        "power": True,
        "color": "#ffe9c2",
    },
    {
        "id": "B2",
        "name": "Αίθουσα Αρχιμήδης",
        "floor": "1ος όροφος",
        "capacity": 2,
        "amenities": ["Wi-Fi", "Ησυχία"],
        "power": False,
        "color": "#f3d9f0",
    },
    {
        "id": "C1",
        "name": "Αίθουσα Ιπποκράτης",
        "floor": "2ος όροφος",
        "capacity": 10,
        "amenities": ["Wi-Fi", "Πρίζες", "Προβολέας", "Λευκοπίνακας"],
        "power": True,
        "color": "#d6f1f3",
    },
    {
        "id": "C2",
        "name": "Αίθουσα Θαλής",
        "floor": "2ος όροφος",
        "capacity": 4,
        "amenities": ["Wi-Fi", "Ησυχία"],
        "power": False,
        "color": "#ffd9d9",
    },
    {
        "id": "C3",
        "name": "Αίθουσα Αριστοτέλης",
        "floor": "undergrund",
        "capacity": 5,
        "amenities": ["Wi-Fi", "Ησυχία", "Πρίζες"],
        "power": False,
        "color": "#ffd9d9",
    },
]

VALID_HOURS = {"09:00", "11:00", "13:00", "15:00", "17:00", "19:00"}
ROOMS_BY_ID = {r["id"]: r for r in ROOMS}
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL UNIQUE,
                room_id TEXT NOT NULL,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                people INTEGER NOT NULL DEFAULT 1,
                name TEXT NOT NULL,
                email TEXT NOT NULL
            )
            """
        )


def is_valid_date(date_str):
    if not isinstance(date_str, str) or not re.match(r"^\d{4}-\d{2}-\d{2}$", date_str):
        return False
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def generate_code(conn):
    while True:
        code = f"ΒΚ-{random.randint(100000, 999999)}"
        exists = conn.execute("SELECT 1 FROM bookings WHERE code = ?", (code,)).fetchone()
        if not exists:
            return code


# 1. Σερβίρισμα ΜΟΝΟ των επιτρεπόμενων στατικών αρχείων
@app.route("/")
def serve_index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def serve_static(filename):
    if filename in ALLOWED_STATIC_FILES:
        return send_from_directory(BASE_DIR, filename)
    abort(404)


# 2. GET /api/rooms?date=YYYY-MM-DD&time=HH:MM
@app.route("/api/rooms", methods=["GET"])
def get_rooms():
    date_str = request.args.get("date", "").strip()
    time_str = request.args.get("time", "").strip()

    if not is_valid_date(date_str):
        return jsonify({"error": "Μη έγκυρη ημερομηνία (αναμένεται YYYY-MM-DD)."}), 400
    if time_str not in VALID_HOURS:
        return jsonify({"error": "Μη έγκυρη ώρα."}), 400

    with get_db() as conn:
        rows = conn.execute(
            "SELECT room_id, COALESCE(SUM(people), 0) AS booked FROM bookings WHERE date = ? AND time = ? GROUP BY room_id",
            (date_str, time_str),
        ).fetchall()
        booked_by_room = {row["room_id"]: int(row["booked"]) for row in rows}

    result = []
    for room in ROOMS:
        room_copy = dict(room)
        booked = booked_by_room.get(room["id"], 0)
        remaining = max(0, room["capacity"] - booked)
        room_copy["remaining"] = remaining
        room_copy["free"] = remaining > 0
        result.append(room_copy)

    return jsonify(result), 200


# 3. GET /api/bookings (χωρίς email)
@app.route("/api/bookings", methods=["GET"])
def get_bookings():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT code, room_id AS room, date, time, people, name FROM bookings ORDER BY date, time"
        ).fetchall()
    return jsonify([dict(row) for row in rows]), 200


# 4. POST /api/bookings
@app.route("/api/bookings", methods=["POST"])
def create_booking():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Το σώμα του αιτήματος πρέπει να είναι έγκυρο JSON."}), 400

    room_id = str(data.get("room", "")).strip()
    date_str = str(data.get("date", "")).strip()
    time_str = str(data.get("time", "")).strip()
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()

    try:
        people = int(data.get("people", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Ο αριθμός ατόμων πρέπει να είναι ακέραιος αριθμός."}), 400

    if room_id not in ROOMS_BY_ID:
        return jsonify({"error": "Η επιλεγμένη αίθουσα δεν υπάρχει."}), 400
    if not is_valid_date(date_str):
        return jsonify({"error": "Η ημερομηνία δεν είναι έγκυρη (YYYY-MM-DD)."}), 400
    if time_str not in VALID_HOURS:
        return jsonify({"error": "Η ώρα δεν είναι έγκυρη."}), 400
    if people < 1:
        return jsonify({"error": "Ο αριθμός ατόμων πρέπει να είναι τουλάχιστον 1."}), 400
    if not name:
        return jsonify({"error": "Το ονοματεπώνυμο είναι υποχρεωτικό."}), 400
    if not EMAIL_PATTERN.match(email):
        return jsonify({"error": "Το email δεν έχει έγκυρη μορφή."}), 400

    room = ROOMS_BY_ID[room_id]

    with get_db() as conn:
        row = conn.execute(
            "SELECT COALESCE(SUM(people), 0) AS booked FROM bookings WHERE room_id = ? AND date = ? AND time = ?",
            (room_id, date_str, time_str),
        ).fetchone()
        booked = int(row["booked"]) if row else 0
        remaining = room["capacity"] - booked

        if remaining <= 0:
            return jsonify({"error": "Η αίθουσα έχει γεμίσει για τη συγκεκριμένη μέρα και ώρα."}), 409
        if people > remaining:
            return jsonify({
                "error": f"Δεν επαρκούν οι θέσεις. Απομένουν {remaining} από {room['capacity']} θέσεις στην {room['name']}."
            }), 409

        code = generate_code(conn)
        conn.execute(
            """
            INSERT INTO bookings (code, room_id, date, time, people, name, email)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (code, room_id, date_str, time_str, people, name, email),
        )

    return jsonify({"message": "Η κράτηση καταχωρήθηκε επιτυχώς.", "code": code}), 201


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=8000)