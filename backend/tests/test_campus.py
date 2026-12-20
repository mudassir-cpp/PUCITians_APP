from datetime import UTC, datetime, timedelta
from io import BytesIO

import pytest
from PIL import Image


async def register_and_login(client, email: str, name: str = "Campus Student"):
    created = await client.post(
        "/api/v1/auth/register",
        json={"full_name": name, "email": email, "password": "Password@123"},
    )
    assert created.status_code == 201
    verified = await client.post(
        "/api/v1/auth/verify-email",
        json={"email": email, "code": created.json()["dev_verification_code"]},
    )
    assert verified.status_code == 200
    login = await client.post("/api/v1/auth/login", json={"email": email, "password": "Password@123"})
    assert login.status_code == 200
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


@pytest.mark.asyncio
async def test_profile_hides_roll_number_from_others(client):
    owner = await register_and_login(client, "owner@pucit.edu.pk", "Owner Student")
    viewer = await register_and_login(client, "viewer@pucit.edu.pk", "Viewer Student")
    me = await client.get("/api/v1/auth/me", headers=owner)
    user_id = me.json()["id"]
    updated = await client.patch(
        "/api/v1/profiles/me",
        headers=owner,
        json={"bio": "Builds campus tools", "roll_number": "BSEF24M015", "department": "Software Engineering"},
    )
    assert updated.status_code == 200
    assert updated.json()["roll_number"] == "BSEF24M015"

    other = await client.get(f"/api/v1/profiles/{user_id}", headers=viewer)
    assert other.status_code == 200
    assert other.json()["roll_number"] is None
    assert other.json()["email"] is None
    assert other.json()["bio"] == "Builds campus tools"


@pytest.mark.asyncio
async def test_post_comment_reaction_and_community(client):
    headers = await register_and_login(client, "poster@pucit.edu.pk", "Poster Student")
    created = await client.post("/api/v1/posts", headers=headers, json={"body": "Study group tonight?"})
    assert created.status_code == 201
    post_id = created.json()["id"]

    liked = await client.post(f"/api/v1/posts/{post_id}/reactions", headers=headers)
    assert liked.status_code == 200
    assert liked.json()["liked"] is True
    assert liked.json()["like_count"] == 1

    comment = await client.post(
        f"/api/v1/posts/{post_id}/comments",
        headers=headers,
        json={"body": "I can join."},
    )
    assert comment.status_code == 201

    feed = await client.get("/api/v1/feed", headers=headers)
    assert feed.status_code == 200
    assert feed.json()["items"][0]["comment_count"] == 1

    community = await client.post(
        "/api/v1/communities",
        headers=headers,
        json={
            "name": "Software Engineering",
            "description": "Projects and notes for SE students.",
            "category": "Academic",
        },
    )
    assert community.status_code == 201
    assert community.json()["joined"] is True


@pytest.mark.asyncio
async def test_event_rsvp_and_direct_message(client):
    host = await register_and_login(client, "host@pucit.edu.pk", "Event Host")
    guest = await register_and_login(client, "guest@pucit.edu.pk", "Event Guest")
    starts = (datetime.now(UTC) + timedelta(days=2)).isoformat()
    event = await client.post(
        "/api/v1/events",
        headers=host,
        json={
            "title": "Campus Hackathon",
            "description": "Build something useful for PUCIT.",
            "category": "Hackathons",
            "venue": "Main auditorium",
            "starts_at": starts,
        },
    )
    assert event.status_code == 201
    event_id = event.json()["id"]
    rsvp = await client.post(f"/api/v1/events/{event_id}/rsvp", headers=guest, json={"status": "going"})
    assert rsvp.status_code == 200
    assert rsvp.json()["rsvp_status"] == "going"
    assert rsvp.json()["participant_count"] == 1

    guest_me = await client.get("/api/v1/auth/me", headers=guest)
    chat = await client.post("/api/v1/conversations", headers=host, json={"user_id": guest_me.json()["id"]})
    assert chat.status_code == 201
    conversation_id = chat.json()["id"]
    sent = await client.post(
        f"/api/v1/conversations/{conversation_id}/messages",
        headers=host,
        json={"body": "See you at the hackathon."},
    )
    assert sent.status_code == 201
    history = await client.get(f"/api/v1/conversations/{conversation_id}/messages", headers=guest)
    assert history.status_code == 200
    assert history.json()[0]["body"] == "See you at the hackathon."


def png_bytes() -> bytes:
    buffer = BytesIO()
    Image.new("RGB", (32, 32), color=(23, 70, 162)).save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.mark.asyncio
async def test_image_upload_and_community_sections(client):
    headers = await register_and_login(client, "media@pucit.edu.pk", "Media Student")
    image = png_bytes()
    rejected = await client.post(
        "/api/v1/uploads/authorize",
        headers=headers,
        json={"content_type": "application/pdf", "byte_size": 12, "purpose": "post"},
    )
    assert rejected.status_code == 422

    authorized = await client.post(
        "/api/v1/uploads/authorize",
        headers=headers,
        json={"content_type": "image/png", "byte_size": len(image), "purpose": "post"},
    )
    assert authorized.status_code == 200
    uploaded = await client.post(
        authorized.json()["upload_url"],
        headers=headers,
        files={"file": ("campus.png", image, "image/png")},
    )
    assert uploaded.status_code == 200
    assert uploaded.json()["url"].endswith(".jpg")

    created = await client.post(
        "/api/v1/posts",
        headers=headers,
        json={"body": "", "post_type": "image", "media_urls": [uploaded.json()["url"]]},
    )
    assert created.status_code == 201
    assert created.json()["media_urls"] == [uploaded.json()["url"]]

    community = await client.post(
        "/api/v1/communities",
        headers=headers,
        json={"name": "Campus Photography", "description": "Photo walks around PUCIT.", "category": "Interest"},
    )
    assert community.status_code == 201
    academic = await client.get("/api/v1/communities?section=interest", headers=headers)
    assert academic.status_code == 200
    assert any(item["name"] == "Campus Photography" for item in academic.json()["items"])
