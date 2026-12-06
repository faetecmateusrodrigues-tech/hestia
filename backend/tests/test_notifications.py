"""Notifications are read/dismissed per user, not globally."""

from __future__ import annotations

from tests.support import mutate, seed_base, session_as


def create_broadcast(admin, **overrides) -> dict:
    body = {
        "title": "Aviso de teste",
        "body": "Conteúdo do aviso de teste.",
        "audience": "ALL",
    }
    body.update(overrides)
    response = mutate(admin, "POST", "/api/notifications", json=body)
    assert response.status_code == 201, response.text
    return response.json()


def test_broadcast_read_state_is_per_user(client):
    ids = seed_base()
    with session_as("admin@test.local") as admin:
        notification = create_broadcast(admin)

    with session_as("morador@test.local") as first:
        assert first.get("/api/notifications/unread-count").json()["count"] == 1
        read = mutate(first, "POST", f"/api/notifications/{notification['id']}/read")
        assert read.status_code == 200
        assert read.json()["read_at"] is not None
        assert first.get("/api/notifications/unread-count").json()["count"] == 0

    with session_as("morador2@test.local") as second:
        # The first resident's read must not affect the second resident.
        assert second.get("/api/notifications/unread-count").json()["count"] == 1
        listing = second.get("/api/notifications").json()["items"]
        assert listing[0]["read_at"] is None


def test_dismissed_notifications_are_hidden_by_default(client):
    ids = seed_base()
    with session_as("admin@test.local") as admin:
        notification = create_broadcast(admin, title="Pode ser dispensado")

    with session_as("morador@test.local") as resident:
        dismissed = mutate(
            resident, "POST", f"/api/notifications/{notification['id']}/dismiss"
        )
        assert dismissed.status_code == 200
        assert dismissed.json()["dismissed_at"] is not None

        assert resident.get("/api/notifications").json()["total"] == 0
        included = resident.get("/api/notifications?include_dismissed=true").json()
        assert included["total"] == 1


def test_direct_notification_is_private(client):
    ids = seed_base()
    with session_as("admin@test.local") as admin:
        notification = create_broadcast(
            admin,
            title="Somente para um morador",
            audience="USER",
            recipient_id=ids["resident_id"],
        )

    with session_as("morador@test.local") as target:
        assert target.get("/api/notifications").json()["total"] == 1

    with session_as("morador2@test.local") as other:
        assert other.get("/api/notifications").json()["total"] == 0
        blocked = mutate(other, "POST", f"/api/notifications/{notification['id']}/read")
        assert blocked.status_code == 404


def test_user_audience_requires_recipient(client):
    seed_base()
    with session_as("admin@test.local") as admin:
        response = mutate(
            admin,
            "POST",
            "/api/notifications",
            json={"title": "Sem destinatário", "body": "Falha esperada", "audience": "USER"},
        )
        assert response.status_code == 422


def test_resident_cannot_send_notifications(client):
    seed_base()
    with session_as("morador@test.local") as resident:
        response = mutate(
            resident,
            "POST",
            "/api/notifications",
            json={"title": "Tentativa", "body": "Sem permissão", "audience": "ALL"},
        )
        assert response.status_code == 403


def test_publishing_a_notice_notifies_residents_only_once(client):
    seed_base()
    with session_as("admin@test.local") as admin:
        created = mutate(
            admin,
            "POST",
            "/api/notices",
            json={
                "title": "Aviso que será publicado",
                "body": "Conteúdo do aviso.",
                "status": "DRAFT",
            },
        )
        assert created.status_code == 201, created.text
        notice_id = created.json()["id"]

    with session_as("morador@test.local") as resident:
        assert resident.get("/api/notifications/unread-count").json()["count"] == 0

    with session_as("admin@test.local") as admin:
        published = mutate(admin, "PATCH", f"/api/notices/{notice_id}", json={"status": "PUBLISHED"})
        assert published.status_code == 200, published.text

    with session_as("morador@test.local") as resident:
        assert resident.get("/api/notifications/unread-count").json()["count"] == 1

    with session_as("admin@test.local") as admin:
        # Editing an already published notice must not notify again.
        mutate(admin, "PATCH", f"/api/notices/{notice_id}", json={"title": "Título editado"})

    with session_as("morador@test.local") as resident:
        assert resident.get("/api/notifications/unread-count").json()["count"] == 1
