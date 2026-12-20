import pytest


async def register(client, email="ayesha@pucit.edu.pk"):
    response = await client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ayesha Noor", "email": email, "password": "Password@123"},
    )
    assert response.status_code == 201
    return response.json()


@pytest.mark.asyncio
async def test_register_requires_campus_email(client):
    response = await client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ayesha Noor", "email": "ayesha@example.com", "password": "Password@123"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_email"


@pytest.mark.asyncio
async def test_login_blocked_until_email_is_verified(client):
    await register(client)
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "ayesha@pucit.edu.pk", "password": "Password@123"},
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "email_not_verified"


@pytest.mark.asyncio
async def test_verified_login_refresh_and_logout(client):
    created = await register(client)
    code = created["dev_verification_code"]
    assert code

    verified = await client.post(
        "/api/v1/auth/verify-email",
        json={"email": "ayesha@pucit.edu.pk", "code": code},
    )
    assert verified.status_code == 200
    assert verified.json()["email_verified"] is True

    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "ayesha@pucit.edu.pk", "password": "Password@123"},
    )
    assert login.status_code == 200
    tokens = login.json()

    me = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tokens['access_token']}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "Ayesha Noor"
    assert "roll_number" not in me.json()

    refreshed = await client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200
    assert refreshed.json()["refresh_token"] != tokens["refresh_token"]

    reused = await client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert reused.status_code == 401

    logout = await client.post("/api/v1/auth/logout", json={"refresh_token": refreshed.json()["refresh_token"]})
    assert logout.status_code == 200

    after_logout = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refreshed.json()["refresh_token"]},
    )
    assert after_logout.status_code == 401


@pytest.mark.asyncio
async def test_password_reset_revokes_sessions(client):
    created = await register(client, "hassan@pucit.edu.pk")
    await client.post(
        "/api/v1/auth/verify-email",
        json={"email": "hassan@pucit.edu.pk", "code": created["dev_verification_code"]},
    )
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "hassan@pucit.edu.pk", "password": "Password@123"},
    )
    refresh_token = login.json()["refresh_token"]

    forgot = await client.post("/api/v1/auth/forgot-password", json={"email": "hassan@pucit.edu.pk"})
    reset = await client.post(
        "/api/v1/auth/reset-password",
        json={
            "email": "hassan@pucit.edu.pk",
            "code": forgot.json()["dev_code"],
            "password": "NewPassword@123",
        },
    )
    assert reset.status_code == 200

    old_session = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert old_session.status_code == 401

    new_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "hassan@pucit.edu.pk", "password": "NewPassword@123"},
    )
    assert new_login.status_code == 200
