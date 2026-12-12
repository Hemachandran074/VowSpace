import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.core.deps import get_admin_db
from app.main import app

TEST_JWT_SECRET = "test-vowspace-jwt-secret-key-32-chars-min"


def make_jwt(user_id: str, email: str = "riya@vowspace.app") -> str:
    now = datetime.now(UTC)
    payload = {
        "sub": user_id,
        "email": email,
        "aud": "authenticated",
        "exp": now + timedelta(hours=1),
        "user_metadata": {"full_name": "Riya Mehta"},
    }
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


@dataclass
class FakeResponse:
    data: list[dict[str, Any]]


class FakeTableQuery:
    def __init__(self, db: dict[str, list[dict[str, Any]]], table: str) -> None:
        self._db = db
        self._table = table
        self._op = "select"
        self._filters: list[tuple[str, str, Any]] = []
        self._or_expr: str | None = None
        self._payload: Any = None
        self._limit: int | None = None

    def select(self, _cols: str = "*") -> "FakeTableQuery":
        self._op = "select"
        return self

    def insert(self, payload: dict[str, Any]) -> "FakeTableQuery":
        self._op = "insert"
        self._payload = payload
        return self

    def update(self, payload: dict[str, Any]) -> "FakeTableQuery":
        self._op = "update"
        self._payload = payload
        return self

    def eq(self, col: str, val: Any) -> "FakeTableQuery":
        self._filters.append(("eq", col, val))
        return self

    def in_(self, col: str, vals: list[Any]) -> "FakeTableQuery":
        self._filters.append(("in", col, vals))
        return self

    def ilike(self, col: str, pattern: str) -> "FakeTableQuery":
        self._filters.append(("ilike", col, pattern))
        return self

    def or_(self, expr: str) -> "FakeTableQuery":
        self._or_expr = expr
        return self

    def order(self, _col: str, desc: bool = False) -> "FakeTableQuery":
        _ = desc
        return self

    def limit(self, count: int) -> "FakeTableQuery":
        self._limit = count
        return self

    def _matches(self, row: dict[str, Any]) -> bool:
        for op, col, val in self._filters:
            rv = row.get(col)
            if op == "eq" and rv != val:
                return False
            if op == "in" and rv not in val:
                return False
            if op == "ilike":
                needle = str(val).strip("%").lower()
                if needle not in str(rv or "").lower():
                    return False
        if self._or_expr:
            parts = self._or_expr.split(",")
            ok = False
            for part in parts:
                if ".is.null" in part:
                    col = part.split(".is.null")[0]
                    if row.get(col) is None:
                        ok = True
                elif ".eq." in part:
                    col, val = part.split(".eq.", 1)
                    if str(row.get(col)) == val:
                        ok = True
            if not ok:
                return False
        return True

    def execute(self) -> FakeResponse:
        rows = self._db.setdefault(self._table, [])
        if self._op == "insert":
            record = dict(self._payload)
            record.setdefault("id", str(uuid.uuid4()))
            record.setdefault("created_at", datetime.now(UTC).isoformat())
            record.setdefault("updated_at", datetime.now(UTC).isoformat())
            rows.append(record)
            return FakeResponse(data=[record])

        matched = [r for r in rows if self._matches(r)]
        if self._op == "update":
            for r in matched:
                r.update(self._payload)
            return FakeResponse(data=matched)

        # Hydrate organizations join for organization_members select
        if self._table == "organization_members":
            orgs = {o["id"]: o for o in self._db.get("organizations", [])}
            hydrated = []
            for r in matched:
                copy_row = dict(r)
                copy_row["organizations"] = orgs.get(r.get("organization_id"))
                hydrated.append(copy_row)
            matched = hydrated

        if self._limit is not None:
            matched = matched[: self._limit]
        return FakeResponse(data=matched)


class FakeStorageBucket:
    def __init__(self, files: dict[str, bytes]) -> None:
        self._files = files

    def create_signed_upload_url(self, path: str) -> dict[str, str]:
        return {"signed_url": f"https://storage.local/upload/{path}"}

    def create_signed_url(self, path: str, _ttl: int) -> dict[str, str]:
        return {"signedURL": f"https://storage.local/read/{path}"}

    def download(self, path: str) -> bytes:
        if path not in self._files:
            raise FileNotFoundError(path)
        return self._files[path]


class FakeStorage:
    def __init__(self, files: dict[str, bytes]) -> None:
        self._files = files

    def from_(self, _bucket: str) -> FakeStorageBucket:
        return FakeStorageBucket(self._files)


@dataclass
class FakeSupabase:
    tables: dict[str, list[dict[str, Any]]] = field(default_factory=dict)
    files: dict[str, bytes] = field(default_factory=dict)

    def __post_init__(self) -> None:
        self.storage = FakeStorage(self.files)

    def table(self, name: str) -> FakeTableQuery:
        return FakeTableQuery(self.tables, name)


@pytest.fixture()
def fake_db() -> FakeSupabase:
    return FakeSupabase(
        tables={
            "organizations": [],
            "organization_members": [],
            "asset_categories": [
                {
                    "id": "cat-mandaps",
                    "slug": "mandaps",
                    "name": "Stages & Mandaps",
                    "sort_order": 1,
                }
            ],
            "assets": [
                {
                    "id": "test-hidden",
                    "organization_id": None,
                    "category_id": "cat-mandaps",
                    "name": "Test Placeholder",
                    "status": "ready",
                    "storage_path": "assets/global/test.glb",
                    "size_bytes": 1000,
                    "width_m": 2.0,
                    "depth_m": 2.0,
                    "height_m": 2.0,
                    "price_usd": 100,
                    "triangle_count": 500,
                    "shape": "mandap",
                    "is_test_asset": True,
                }
            ],
            "venues": [],
            "designs": [],
            "client_share_links": [],
            "approvals": [],
        }
    )


@pytest.fixture()
def client(fake_db: FakeSupabase) -> TestClient:
    test_settings = Settings(
        supabase_url="https://example.supabase.co",
        supabase_service_role_key="service-role",
        supabase_jwt_secret=TEST_JWT_SECRET,
    )
    app.dependency_overrides[get_settings] = lambda: test_settings
    app.dependency_overrides[get_admin_db] = lambda: fake_db
    with TestClient(app) as tc:
        yield tc
    app.dependency_overrides.clear()


def test_me_requires_jwt(client: TestClient) -> None:
    res = client.get("/me")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_workspace_asset_scene_and_portal_flow(
    client: TestClient,
    fake_db: FakeSupabase,
) -> None:
    user_id = "user-owner-1"
    headers = {"Authorization": f"Bearer {make_jwt(user_id)}"}

    # 1. Create workspace & read /me
    ws_res = client.post("/workspaces", json={"name": "Royal Mandaps"}, headers=headers)
    assert ws_res.status_code == 201
    ws_id = ws_res.json()["data"]["id"]
    ws_headers = {**headers, "X-Workspace-Id": ws_id}

    me_res = client.get("/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["data"]["workspaces"][0]["role"] == "owner"

    # 2. Enforce role check on PATCH /workspaces/current
    designer_id = "user-designer-2"
    fake_db.tables["organization_members"].append(
        {"id": "mem-2", "organization_id": ws_id, "user_id": designer_id, "role": "designer"}
    )
    designer_headers = {
        "Authorization": f"Bearer {make_jwt(designer_id, 'd@vowspace.app')}",
        "X-Workspace-Id": ws_id,
    }
    forbidden_res = client.patch(
        "/workspaces/current", json={"name": "Hijacked"}, headers=designer_headers
    )
    assert forbidden_res.status_code == 403
    assert forbidden_res.json()["error"]["code"] == "INSUFFICIENT_ROLE"

    # 3. Asset upload URL rejects non-.glb, accepts .glb, and checks glTF magic bytes
    bad_ext = client.post(
        "/assets/upload-url",
        json={"filename": "chair.obj", "size_bytes": 1000, "content_type": "model/gltf-binary"},
        headers=ws_headers,
    )
    assert bad_ext.status_code == 400
    assert bad_ext.json()["error"]["code"] == "INVALID_FILE_TYPE"

    up_res = client.post(
        "/assets/upload-url",
        json={
            "filename": "lotus_mandap.glb",
            "size_bytes": 4096,
            "content_type": "model/gltf-binary",
            "category_id": "cat-mandaps",
        },
        headers=ws_headers,
    )
    assert up_res.status_code == 201
    asset_id = up_res.json()["data"]["asset_id"]
    storage_path = up_res.json()["data"]["path"]

    # Bad magic bytes fail
    fake_db.files[storage_path] = b"NOTGLTF"
    complete_payload = {
        "width_m": 4.2,
        "depth_m": 4.2,
        "height_m": 3.8,
        "triangle_count": 42000,
        "price_usd": 3400,
    }
    bad_magic = client.post(
        f"/assets/{asset_id}/complete",
        json=complete_payload,
        headers=ws_headers,
    )
    assert bad_magic.status_code == 400
    assert bad_magic.json()["error"]["code"] == "INVALID_GLB_MAGIC"

    # Valid glTF header succeeds
    fake_db.files[storage_path] = b"glTF\x02\x00\x00\x00"
    ok_complete = client.post(
        f"/assets/{asset_id}/complete",
        json=complete_payload,
        headers=ws_headers,
    )
    assert ok_complete.status_code == 200
    assert ok_complete.json()["data"]["status"] == "ready"

    # Test assets never leak into GET /assets
    list_res = client.get("/assets", headers=ws_headers)
    assert list_res.status_code == 200
    returned_ids = [a["id"] for a in list_res.json()["data"]["items"]]
    assert asset_id in returned_ids
    assert "test-hidden" not in returned_ids

    # 4. Venue & Design scene save/load
    venue_res = client.post(
        "/venues",
        json={"name": "Udaipur Courtyard Hall", "length_m": 18.0, "width_m": 14.0, "height_m": 6.0},
        headers=ws_headers,
    )
    assert venue_res.status_code == 201
    venue_id = venue_res.json()["data"]["id"]

    design_res = client.post(
        "/events/evt-1/designs",
        json={"title": "Meera & Aarav", "venue_id": venue_id},
        headers=ws_headers,
    )
    assert design_res.status_code == 201
    design_id = design_res.json()["data"]["id"]

    put_scene = client.put(
        f"/designs/{design_id}/scene",
        json={
            "scene_graph": {
                "schema_version": 1,
                "active_variant_id": "A",
                "palette_id": "marigold",
                "lighting_preset": "evening",
                "objects": [
                    {
                        "instance_id": "inst-1",
                        "asset_id": asset_id,
                        "position": [0.0, 0.0, -2.5],
                        "rotation": [0.0, 0.0, 0.0],
                        "allow_client_edit": True,
                    }
                ],
            }
        },
        headers=ws_headers,
    )
    assert put_scene.status_code == 200

    # 5. Share link + PIN lockout + client approval freezes design
    link_res = client.post(
        f"/designs/{design_id}/share-links",
        json={"expires_in_days": 7, "pin": "4829", "allow_client_color_swap": True},
        headers=ws_headers,
    )
    assert link_res.status_code == 201
    raw_token = link_res.json()["data"]["token"]

    stored_link = fake_db.tables["client_share_links"][0]
    assert stored_link["token_hash"] != raw_token
    assert stored_link["pin_hash"] != "4829"

    # Without PIN -> pin_required=True, scene_graph omitted
    portal_no_pin = client.get(f"/portal/{raw_token}")
    assert portal_no_pin.status_code == 200
    assert portal_no_pin.json()["data"]["pin_required"] is True
    assert portal_no_pin.json()["data"]["pin_verified"] is False
    assert portal_no_pin.json()["data"]["scene_graph"] is None

    # 5 bad PINs -> 6th attempt gets 429 lockout
    for _ in range(5):
        bad_pin = client.get(f"/portal/{raw_token}", headers={"X-Portal-Pin": "0000"})
        assert bad_pin.status_code == 403
    locked_pin = client.get(f"/portal/{raw_token}", headers={"X-Portal-Pin": "4829"})
    assert locked_pin.status_code == 429

    # Reset lockout in fake DB and verify valid PIN + approval freezes design
    stored_link["failed_pin_attempts"] = 0
    stored_link["pin_locked_until"] = None

    portal_ok = client.get(f"/portal/{raw_token}", headers={"X-Portal-Pin": "4829"})
    assert portal_ok.status_code == 200
    assert portal_ok.json()["data"]["pin_verified"] is True
    assert asset_id in portal_ok.json()["data"]["asset_signed_urls"]

    approve_res = client.post(
        f"/portal/{raw_token}/approve",
        json={"client_name": "Meera Sharma", "status": "approved", "pin": "4829"},
        headers={"User-Agent": "TestBrowser/1.0"},
    )
    assert approve_res.status_code == 201
    assert approve_res.json()["data"]["status"] == "approved"

    # Approved design cannot be overwritten
    locked_save = client.put(
        f"/designs/{design_id}/scene",
        json={"scene_graph": {"schema_version": 1}},
        headers=ws_headers,
    )
    assert locked_save.status_code == 409
    assert locked_save.json()["error"]["code"] == "DESIGN_APPROVED"
