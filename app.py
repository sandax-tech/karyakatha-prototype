from datetime import date, datetime
from pathlib import Path
import sqlite3
import os

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DATABASE = Path(os.environ.get("KARYAKATHA_DB", BASE_DIR / "karyakatha.db"))

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False


def connect():
    """Open a short-lived SQLite connection for one request."""
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the prototype's local database and a sample worker profile."""
    with connect() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                name TEXT NOT NULL,
                occupation TEXT NOT NULL,
                language TEXT NOT NULL,
                daily_wage REAL NOT NULL,
                standard_hours REAL NOT NULL,
                overtime_rate REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS work_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                work_date TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                break_minutes INTEGER NOT NULL DEFAULT 0,
                hours REAL NOT NULL,
                overtime_hours REAL NOT NULL,
                notes TEXT NOT NULL DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                payment_date TEXT NOT NULL,
                amount REAL NOT NULL,
                payment_type TEXT NOT NULL,
                note TEXT NOT NULL DEFAULT ''
            );
            """
        )
        db.execute(
            """
            INSERT OR IGNORE INTO profile
            (id, name, occupation, language, daily_wage, standard_hours, overtime_rate)
            VALUES (1, 'Ramesh', 'Construction worker', 'English', 700, 8, 100)
            """
        )


def get_profile(db):
    row = db.execute("SELECT * FROM profile WHERE id = 1").fetchone()
    return dict(row)


def calculate_hours(start_time, end_time, break_minutes):
    """Calculate hours, including a shift that crosses midnight."""
    start = datetime.strptime(start_time, "%H:%M")
    end = datetime.strptime(end_time, "%H:%M")
    if end <= start:
        from datetime import timedelta
        end += timedelta(days=1)
    total = (end - start).total_seconds() / 3600
    return max(0, total - break_minutes / 60)


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/profile")
def profile_get():
    with connect() as db:
        return jsonify(get_profile(db))


@app.post("/api/profile")
def profile_update():
    data = request.get_json(force=True)
    try:
        daily_wage = float(data["daily_wage"])
        standard_hours = float(data.get("standard_hours", 8))
        overtime_rate = float(data.get("overtime_rate", 0))
        if daily_wage < 0 or standard_hours <= 0 or overtime_rate < 0:
            raise ValueError("Wage and hours must be valid positive values.")
        name = str(data.get("name", "Worker")).strip() or "Worker"
        occupation = str(data.get("occupation", "Worker")).strip() or "Worker"
        language = str(data.get("language", "English")).strip() or "English"
    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": f"Please check the profile details: {error}"}), 400

    with connect() as db:
        db.execute(
            """
            UPDATE profile SET name=?, occupation=?, language=?,
            daily_wage=?, standard_hours=?, overtime_rate=? WHERE id=1
            """,
            (name, occupation, language, daily_wage, standard_hours, overtime_rate),
        )
        return jsonify(get_profile(db))


@app.get("/api/entries")
def entries_get():
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM work_entries ORDER BY work_date DESC, id DESC"
        ).fetchall()
        return jsonify([dict(row) for row in rows])


@app.post("/api/entries")
def entries_add():
    data = request.get_json(force=True)
    try:
        work_date = str(data.get("work_date") or date.today().isoformat())
        datetime.strptime(work_date, "%Y-%m-%d")
        start_time = str(data["start_time"])
        end_time = str(data["end_time"])
        datetime.strptime(start_time, "%H:%M")
        datetime.strptime(end_time, "%H:%M")
        break_minutes = int(data.get("break_minutes", 0))
        if break_minutes < 0 or break_minutes > 720:
            raise ValueError("Break duration is out of range.")
        notes = str(data.get("notes", "")).strip()
    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": f"Invalid work entry: {error}"}), 400

    with connect() as db:
        profile = get_profile(db)
        hours = calculate_hours(start_time, end_time, break_minutes)
        overtime = max(0, hours - profile["standard_hours"])
        cursor = db.execute(
            """
            INSERT INTO work_entries
            (work_date, start_time, end_time, break_minutes, hours, overtime_hours, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (work_date, start_time, end_time, break_minutes, hours, overtime, notes),
        )
        row = db.execute(
            "SELECT * FROM work_entries WHERE id=?", (cursor.lastrowid,)
        ).fetchone()
        return jsonify(dict(row)), 201


@app.delete("/api/entries/<int:entry_id>")
def entry_delete(entry_id):
    with connect() as db:
        cursor = db.execute("DELETE FROM work_entries WHERE id=?", (entry_id,))
        if cursor.rowcount == 0:
            return jsonify({"error": "Work entry not found."}), 404
    return jsonify({"deleted": True})


@app.get("/api/payments")
def payments_get():
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM payments ORDER BY payment_date DESC, id DESC"
        ).fetchall()
        return jsonify([dict(row) for row in rows])


@app.post("/api/payments")
def payment_add():
    data = request.get_json(force=True)
    try:
        payment_date = str(data.get("payment_date") or date.today().isoformat())
        datetime.strptime(payment_date, "%Y-%m-%d")
        amount = float(data["amount"])
        payment_type = str(data.get("payment_type", "Payment"))
        note = str(data.get("note", "")).strip()
        if amount <= 0:
            raise ValueError("Amount must be greater than zero.")
        if payment_type not in ("Payment", "Advance"):
            raise ValueError("Choose Payment or Advance.")
    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": f"Invalid payment: {error}"}), 400

    with connect() as db:
        cursor = db.execute(
            """
            INSERT INTO payments (payment_date, amount, payment_type, note)
            VALUES (?, ?, ?, ?)
            """,
            (payment_date, amount, payment_type, note),
        )
        row = db.execute(
            "SELECT * FROM payments WHERE id=?", (cursor.lastrowid,)
        ).fetchone()
        return jsonify(dict(row)), 201


@app.delete("/api/payments/<int:payment_id>")
def payment_delete(payment_id):
    with connect() as db:
        cursor = db.execute("DELETE FROM payments WHERE id=?", (payment_id,))
        if cursor.rowcount == 0:
            return jsonify({"error": "Payment not found."}), 404
    return jsonify({"deleted": True})


@app.get("/api/summary")
def summary():
    with connect() as db:
        profile = get_profile(db)
        entries = db.execute("SELECT * FROM work_entries").fetchall()
        payments = db.execute("SELECT * FROM payments").fetchall()

        regular_days = len(entries)
        regular_earnings = sum(
            min(row["hours"], profile["standard_hours"]) / profile["standard_hours"]
            * profile["daily_wage"]
            for row in entries
        )
        overtime_hours = sum(row["overtime_hours"] for row in entries)
        overtime_earnings = overtime_hours * profile["overtime_rate"]
        total_earned = regular_earnings + overtime_earnings
        total_received = sum(row["amount"] for row in payments)
        return jsonify(
            {
                "worker": profile["name"],
                "working_days": regular_days,
                "total_hours": round(sum(row["hours"] for row in entries), 2),
                "overtime_hours": round(overtime_hours, 2),
                "regular_earnings": round(regular_earnings, 2),
                "overtime_earnings": round(overtime_earnings, 2),
                "total_earned": round(total_earned, 2),
                "total_received": round(total_received, 2),
                "outstanding": round(total_earned - total_received, 2),
            }
        )


@app.get("/health")
def health():
    return jsonify({"status": "ok", "app": "KaryaKatha"})


initialize_database()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
