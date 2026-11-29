import jwt
from datetime import datetime, timedelta
import string, random
from fastapi import HTTPException
import os
import secrets
import pickle
import bcrypt
import stat

def check_password(password: str):

    stored_password = pickle.load(open('password.hash', 'rb'))

    return bcrypt.checkpw(password.encode("ascii"), stored_password)


def generate_key():

    secret = secrets.randbits(256)
    pickle.dump(secret, open('jwt.key', 'wb'))

    os.chmod('jwt.key', mode = 0o600)

def get_key():

    # Check if 'jwt.key' file is present
    try:
        stat_obj = os.stat('jwt.key')
        perms = stat.S_IMODE(stat_obj.st_mode)  # Équivalent à : st.st_mode & 0o7777

        # Vérifier si les permissions valent exactement 600 (0o600 en octal)
        if perms == 0o600:
            # On est dans le bon
            pass

    except FileNotFoundError: 
        # Create the file
        generate_key()

    except Exception as e: 
        print(e)
        # Eh on va pas s'embêter honnêtement
        raise HTTPException(500)

    # Load secret key
    with open('jwt.key', 'rb') as file:
        key = file.read()
    
    return key
    

def generate_token():

    payload = {
        "sub": "admin",
        "iat": datetime.now().timestamp(),
        "exp": (datetime.now() + timedelta(hours=6)).timestamp()
    }

    key = get_key()

    token = jwt.encode(
        payload,
        key,
        "HS256"
    )

    return token


def check_token(token: str):

    key = get_key()

    try:
        decoded = jwt.decode(token, key, algorithms=["HS256"])
    except jwt.exceptions.DecodeError:
        raise HTTPException(403, "Invalid Token")
    except:
        raise HTTPException(500, "Internal Server Error during token validation")

    # Check timings
    if decoded["exp"] < datetime.now().timestamp():
        raise HTTPException(403, "Token expired")

    return True