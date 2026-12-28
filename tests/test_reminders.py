from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3
import tempfile
import unittest

from fastapi.testclient import TestClient

from app.database.connection import get_connection, initialize_database
from app.productivity.models import Reminder, ReminderStatus, Task
from app.productivity.reminder_repository import ReminderRepository
from app.productivity.repository import TaskRepository
from app.server.app import create_app


class TestReminderRepository(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        initialize_database(self.db_path)

        self.connection = get_connection(self.db_path)
        self.repository = ReminderRepository(self.connection)
        self.task_repository = TaskRepository(self.connection)

    def tearDown(self):
        self.connection.close()
        self.temp_dir.cleanup()

    def test_empty_title_is_rejected(self):
        with self.assertRaises(ValueError):
            Reminder(title="   ", remind_at=datetime.now(timezone.utc))

    def test_remind_at_normalized_to_utc(self):
        offset_tz = timezone(timedelta(hours=2))
        local_time = datetime(2026, 12, 28, 12, 0, tzinfo=offset_tz)
        reminder = Reminder(title="Check timezone", remind_at=local_time)

        self.assertEqual(reminder.remind_at.utcoffset(), timedelta(0))
        self.assertEqual(reminder.remind_at.hour, 10)

    def test_crud_and_due_filtering(self):
        now = datetime(2026, 12, 28, 10, 0, tzinfo=timezone.utc)
        past = Reminder(title="Past", remind_at=now - timedelta(minutes=10))
        future = Reminder(title="Future", remind_at=now + timedelta(hours=1))
        already_triggered = Reminder(
            title="Triggered",
            remind_at=now - timedelta(minutes=5),
            status=ReminderStatus.TRIGGERED,
        )

        self.repository.add(future)
        self.repository.add(past)
        self.repository.add(already_triggered)

        due = self.repository.get_due(now=now)
        self.assertEqual([item.id for item in due], [past.id])

        all_reminders = self.repository.get_all()
        self.assertEqual(
            [item.id for item in all_reminders],
            [past.id, already_triggered.id, future.id],
        )

        past.title = "Updated past"
        self.assertTrue(self.repository.update(past))
        self.assertEqual(self.repository.get_by_id(past.id).title, "Updated past")

        self.assertTrue(self.repository.delete(future.id))
        self.assertIsNone(self.repository.get_by_id(future.id))
        self.assertFalse(self.repository.delete(future.id))

    def test_task_foreign_key_and_set_null_on_delete(self):
        bad = Reminder(
            title="Invalid task",
            remind_at=datetime.now(timezone.utc),
            task_id="missing-task",
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.repository.add(bad)

        task = Task(title="Finish report")
        self.task_repository.add(task)

        reminder = Reminder(
            title="Send report",
            remind_at=datetime.now(timezone.utc) + timedelta(hours=1),
            task_id=task.id,
        )
        self.repository.add(reminder)

        self.assertTrue(self.task_repository.delete(task.id))
        reloaded = self.repository.get_by_id(reminder.id)
        self.assertIsNotNone(reloaded)
        self.assertIsNone(reloaded.task_id)


class TestRemindersAPI(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_luti.db"
        self.app = create_app(db_path=self.db_path)
        self.client = TestClient(self.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_create_list_due_update_and_delete_reminder(self):
        task_id = self.client.post("/tasks", json={"title": "Demo"}).json()["id"]
        past_iso = (datetime.now(timezone.utc) - timedelta(minutes=5)).isoformat()
        future_iso = (datetime.now(timezone.utc) + timedelta(hours=2)).isoformat()

        due_created = self.client.post(
            "/reminders",
            json={
                "title": "Stand up",
                "message": "Take a short break",
                "remind_at": past_iso,
                "task_id": task_id,
            },
        )
        self.assertEqual(due_created.status_code, 201)
        due_id = due_created.json()["id"]

        self.client.post(
            "/reminders",
            json={"title": "Later", "remind_at": future_iso},
        )

        due_list = self.client.get("/reminders?due=true")
        self.assertEqual(due_list.status_code, 200)
        self.assertEqual([item["id"] for item in due_list.json()], [due_id])

        triggered = self.client.patch(
            f"/reminders/{due_id}",
            json={"status": "triggered"},
        )
        self.assertEqual(triggered.status_code, 200)
        self.assertEqual(triggered.json()["status"], "triggered")
        self.assertIsNotNone(triggered.json()["triggered_at"])

        reopened = self.client.patch(
            f"/reminders/{due_id}",
            json={"status": "pending", "task_id": None},
        )
        self.assertEqual(reopened.status_code, 200)
        self.assertIsNone(reopened.json()["triggered_at"])
        self.assertIsNone(reopened.json()["task_id"])

        self.assertEqual(self.client.delete(f"/reminders/{due_id}").status_code, 200)
        self.assertEqual(self.client.get(f"/reminders/{due_id}").status_code, 404)
        self.assertEqual(self.client.delete(f"/reminders/{due_id}").status_code, 404)

    def test_validation_and_missing_reminder_errors(self):
        future_iso = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()

        self.assertEqual(
            self.client.post(
                "/reminders",
                json={"title": "   ", "remind_at": future_iso},
            ).status_code,
            400,
        )
        self.assertEqual(
            self.client.post(
                "/reminders",
                json={
                    "title": "Bad FK",
                    "remind_at": future_iso,
                    "task_id": "missing-task",
                },
            ).status_code,
            400,
        )
        self.assertEqual(
            self.client.patch("/reminders/missing", json={"title": "X"}).status_code,
            404,
        )


if __name__ == "__main__":
    unittest.main()
