"""Environment-based admin credentials. Production requires FRAMEKIT_ADMIN_EMAIL and FRAMEKIT_ADMIN_PASSWORD_HASH."""
import base64
import hashlib
import os
import secrets

PBKDF2_ITERATIONS = 600_000
HASH_ALGO = 'sha256'
STORABLE_PREFIX = 'pbkdf2_sha256$'


def admin_email_from_env():
    return os.getenv('FRAMEKIT_ADMIN_EMAIL', '').strip().lower()


def admin_password_hash_from_env():
    return os.getenv('FRAMEKIT_ADMIN_PASSWORD_HASH', '').strip()


def admin_enabled():
    """Admin UI is on when both env vars are set (local and production)."""
    email = admin_email_from_env()
    stored = admin_password_hash_from_env()
    return bool(email and stored and verify_stored_hash_format(stored))


def is_configured_admin_email(email):
    if not admin_enabled():
        return False
    if not email or not isinstance(email, str):
        return False
    return email.strip().lower() == admin_email_from_env()


def verify_stored_hash_format(stored):
    if not stored or not stored.startswith(STORABLE_PREFIX):
        return False
    parts = stored.split('$')
    return len(parts) == 4 and parts[1].isdigit()


def hash_password(password, iterations=PBKDF2_ITERATIONS):
    """Generate a storable hash (for Coolify env setup only — never commit output)."""
    if not password:
        raise ValueError('password required')
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        HASH_ALGO, password.encode('utf-8'), salt, iterations, dklen=32
    )
    salt_b64 = base64.urlsafe_b64encode(salt).decode('ascii').rstrip('=')
    digest_b64 = base64.urlsafe_b64encode(digest).decode('ascii').rstrip('=')
    return f'{STORABLE_PREFIX}{iterations}${salt_b64}${digest_b64}'


def verify_password(password, stored):
    if not password or not verify_stored_hash_format(stored):
        return False
    _, iter_s, salt_b64, expect_b64 = stored.split('$', 3)
    try:
        iterations = int(iter_s)
        if iterations < 100_000:
            return False
        pad = '=' * (-len(salt_b64) % 4)
        salt = base64.urlsafe_b64decode(salt_b64 + pad)
        pad = '=' * (-len(expect_b64) % 4)
        expect = base64.urlsafe_b64decode(expect_b64 + pad)
    except (ValueError, TypeError):
        return False
    got = hashlib.pbkdf2_hmac(
        HASH_ALGO, password.encode('utf-8'), salt, iterations, dklen=len(expect)
    )
    return secrets.compare_digest(got, expect)


if __name__ == '__main__':
    import sys

    if len(sys.argv) != 2:
        print('Usage: python3 admin_auth.py <password>  (prints FRAMEKIT_ADMIN_PASSWORD_HASH value to stdout only)', file=sys.stderr)
        sys.exit(1)
    print(hash_password(sys.argv[1]))