from ctypes import Structure, POINTER, byref, c_uint32, c_void_p, create_string_buffer, addressof, string_at, memset, windll
from pathlib import Path
import os, sys

class Blob(Structure):
    _fields_ = [('length', c_uint32), ('data', c_void_p)]

def main():
    path = Path(os.environ['LOCALAPPDATA']) / 'JobTree-AI' / 'asi-one.dpapi'
    sealed = path.read_text(encoding='utf-8-sig').strip()
    if not 0 < len(sealed) <= 16384:
        return 1
    encrypted = bytes.fromhex(sealed)
    buffer = create_string_buffer(encrypted)
    source = Blob(len(encrypted), addressof(buffer))
    output = Blob()
    if not windll.crypt32.CryptUnprotectData(byref(source), None, None, None, None, 1, byref(output)):
        return 1
    try:
        secret = string_at(output.data, output.length).decode('utf-16-le').strip()
        if not 0 < len(secret) <= 2048 or any(c.isspace() for c in secret):
            return 1
        # stdout is captured by a private pipe in the Node launcher, never by a log.
        sys.stdout.buffer.write(secret.encode('utf-8'))
        return 0
    finally:
        memset(output.data, 0, output.length)
        windll.kernel32.LocalFree.argtypes = [c_void_p]
        windll.kernel32.LocalFree.restype = c_void_p
        windll.kernel32.LocalFree(output.data)

if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, KeyError, ValueError):
        sys.exit(1)
