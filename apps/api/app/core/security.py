import hashlib
import hmac
import secrets


def hash_token(token: str) -> str:
    """Return SHA-256 hex digest for high-entropy share tokens."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def hash_pin(pin: str) -> str:
    """Hash a 4-6 digit client portal PIN with a random per-PIN salt."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", pin.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${digest.hex()}"


def verify_pin(pin: str, stored_hash: str) -> bool:
    """Constant-time verification of a client PIN against its salted hash."""
    if "$" not in stored_hash:
        return False
    salt, expected_hex = stored_hash.split("$", 1)
    digest = hashlib.pbkdf2_hmac("sha256", pin.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return hmac.compare_digest(digest.hex(), expected_hex)


def is_valid_glb_magic(header: bytes) -> bool:
    """Verify binary glTF (.glb) magic bytes ('glTF' = 0x46546C67)."""
    return len(header) >= 4 and header[:4] == b"glTF"
