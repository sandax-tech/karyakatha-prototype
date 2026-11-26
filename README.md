# KaryaKatha — Voice-Powered Wage Diary

A small prototype for daily-wage workers to record work hours, overtime, advances and payments.

## Start with Docker

Requirements: Docker Desktop (or Docker Engine) with the Compose plugin.

```bash
docker compose up --build
```

Open [http://localhost:8000](http://localhost:8000).

Stop it with:

```bash
docker compose down
```

The SQLite database is stored in a named Docker volume so records remain available when the container is restarted.

## Run without Docker

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open http://localhost:8000.

## What works in this prototype

- Edit a sample worker profile, daily wage, standard hours and overtime rate.
- Record a workday with start time, end time and break duration.
- Calculate work hours and overtime automatically.
- Record payments and advances separately.
- See total earned, money received and estimated outstanding balance.
- Review and delete work and payment records.
- Use browser speech recognition where supported, with a text-entry fallback.
- Confirm parsed voice/text commands before they are saved.
- Persist records in SQLite.

## Voice input notes

The browser's built-in Web Speech API is used when available; no external speech API key is needed. Browser support and microphone permissions vary. The current command parser is deliberately limited to simple English examples such as:

- `I worked from 9 AM to 6 PM`
- `I received 500 advance`

English is the default interface language. Workers can change their preferred language in the profile; the selection is saved and applied on future visits. The interface supports Hindi, Kannada, Tamil, Telugu, Bengali and English. The browser speech-recognition locale follows the selected profile language where the browser supports it. However, automatic voice-command parsing currently understands only simple English examples; in other languages, workers can use voice transcription to see what was heard, but should use the translated work/payment forms to save entries. Robust multilingual command understanding, user authentication, cloud sync, PDF wage statements and employer verification are future work. Do not present these as implemented features.

## Calculation assumptions

- Regular earnings are prorated up to the configured standard hours per recorded day.
- Overtime is paid at the worker's configured hourly overtime rate.
- The balance is total calculated earnings minus all recorded payments and advances.
- A negative balance is possible if more money was recorded as received than calculated as earned.

This is a record-keeping estimate, not a legal determination of wages owed. Real wage rules may depend on contracts, local law, breaks, holidays and other factors.

## GitHub submission checklist

1. Create a **public** GitHub repository named `karyakatha-prototype`.
2. Upload all files and folders from this project.
3. Confirm `docker-compose.yml` is at the repository root.
4. In the repository, open the README and check that the Docker command is visible.
5. Test `docker compose up --build` on your machine before submitting.
6. Share the public repository URL with the hackathon.

No secret keys or `.env` file are required.
