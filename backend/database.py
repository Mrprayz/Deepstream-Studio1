import sqlite3
from datetime import datetime
from pathlib import Path
import json
from config import settings

Path(settings.TEMP_DIR).mkdir(parents=True, exist_ok=True)


def init_db():
    """Initialize SQLite database with required tables."""
    conn = sqlite3.connect(settings.DB_PATH)
    cursor = conn.cursor()

    # Sessions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            started_at TIMESTAMP,
            ended_at TIMESTAMP,
            duration_seconds INTEGER,
            status TEXT DEFAULT 'active',
            character_image_path TEXT,
            voice_preset TEXT,
            accent_preset TEXT,
            output_resolution TEXT DEFAULT '1280x704',
            aspect_ratio TEXT DEFAULT '16:9',
            models_used TEXT,
            notes TEXT
        )
    """)

    # Session metadata table for audit logging
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            event_type TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            metadata TEXT,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        )
    """)

    # Output settings table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS output_settings (
            id TEXT PRIMARY KEY,
            session_id TEXT,
            resolution TEXT DEFAULT '1280x704',
            aspect_ratio TEXT DEFAULT '16:9',
            clean_mode BOOLEAN DEFAULT 0,
            borderless BOOLEAN DEFAULT 0,
            always_on_top BOOLEAN DEFAULT 0,
            watermark_enabled BOOLEAN DEFAULT 1,
            watermark_opacity REAL DEFAULT 0.8,
            background_mode TEXT DEFAULT 'blur',
            background_color TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        )
    """)

    conn.commit()
    conn.close()


def log_event(session_id: str, event_type: str, metadata: dict = None):
    """Log session event to audit log."""
    try:
        conn = sqlite3.connect(settings.DB_PATH)
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO audit_logs (session_id, event_type, metadata)
            VALUES (?, ?, ?)
        """,
            (session_id, event_type, json.dumps(metadata or {})),
        )

        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Error logging event: {e}")


def create_session(
    user_id: str,
    session_id: str,
    character_image_path: str = None,
    voice_preset: str = None,
    accent_preset: str = None,
) -> bool:
    """Create a new session record."""
    try:
        conn = sqlite3.connect(settings.DB_PATH)
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO sessions 
            (id, user_id, character_image_path, voice_preset, accent_preset, status)
            VALUES (?, ?, ?, ?, ?, 'created')
        """,
            (session_id, user_id, character_image_path, voice_preset, accent_preset),
        )

        conn.commit()
        conn.close()

        log_event(session_id, "session_created", {"user_id": user_id})
        return True
    except Exception as e:
        print(f"Error creating session: {e}")
        return False


def get_session(session_id: str):
    """Retrieve session details."""
    try:
        conn = sqlite3.connect(settings.DB_PATH)
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM sessions WHERE id = ?", (session_id,))
        session = cursor.fetchone()
        conn.close()

        return session
    except Exception as e:
        print(f"Error fetching session: {e}")
        return None


def update_session_status(session_id: str, status: str):
    """Update session status."""
    try:
        conn = sqlite3.connect(settings.DB_PATH)
        cursor = conn.cursor()

        if status == "started":
            cursor.execute(
                """
                UPDATE sessions 
                SET status = ?, started_at = CURRENT_TIMESTAMP
                WHERE id = ?
            """,
                (status, session_id),
            )
        elif status == "ended":
            cursor.execute(
                """
                UPDATE sessions 
                SET status = ?, ended_at = CURRENT_TIMESTAMP,
                    duration_seconds = (
                        SELECT CAST((julianday(CURRENT_TIMESTAMP) - julianday(started_at)) * 86400 AS INTEGER)
                        FROM sessions WHERE id = ?
                    )
                WHERE id = ?
            """,
                (status, session_id, session_id),
            )
        else:
            cursor.execute(
                "UPDATE sessions SET status = ? WHERE id = ?", (status, session_id)
            )

        conn.commit()
        conn.close()

        log_event(session_id, f"status_changed", {"new_status": status})
        return True
    except Exception as e:
        print(f"Error updating session: {e}")
        return False


def save_output_settings(session_id: str, settings_id: str, **kwargs):
    """Save output window settings."""
    try:
        conn = sqlite3.connect(settings.DB_PATH)
        cursor = conn.cursor()

        placeholders = ", ".join([f"{k} = ?" for k in kwargs.keys()])
        values = list(kwargs.values()) + [settings_id, session_id]

        cursor.execute(
            f"""
            INSERT OR REPLACE INTO output_settings 
            (id, session_id, {", ".join(kwargs.keys())})
            VALUES (?, ?, {", ".join(["?" for _ in kwargs])})
        """,
            [settings_id, session_id] + list(kwargs.values()),
        )

        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"Error saving output settings: {e}")
        return False


if __name__ == "__main__":
    init_db()
    print("Database initialized successfully")