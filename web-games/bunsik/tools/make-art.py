"""Asks OpenAI for a drawing and puts it straight into assets/.

    python tools/make-art.py new  prompts/bg-shop.txt  assets/bg-shop.webp --size 1536x1024
    python tools/make-art.py edit prompts/stools.txt   assets/bg-shop.webp --from assets/bg-shop.webp

`new` draws from the prompt alone. `edit` sends one or more existing images
with it, which is what keeps a new drawing in the same style as the ones
already in the game.

The key is read from ~/.openai-key and never printed, never passed on a
command line, and never written anywhere. Keep that file outside the
repository so it cannot be committed.
"""
import argparse
import base64
import io
import json
import mimetypes
import os
import pathlib
import sys
import urllib.error
import urllib.request
import uuid

API = 'https://api.openai.com/v1/images'
MODEL = 'gpt-image-1'
KEY_FILE = pathlib.Path.home() / '.openai-key'


def key():
    if not KEY_FILE.is_file():
        sys.exit(f'No key at {KEY_FILE}. See the README section in asset-request.md.')
    k = KEY_FILE.read_text(encoding='ascii').strip()
    if not k:
        sys.exit(f'{KEY_FILE} is empty.')
    return k


def post(path, data, headers):
    req = urllib.request.Request(f'{API}/{path}', data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'replace')
        # The key can be echoed back in an auth error; never let it through.
        sys.exit(f'OpenAI said {e.code}: {body[:600]}')


def generate(prompt, size, quality):
    body = json.dumps({'model': MODEL, 'prompt': prompt,
                       'size': size, 'quality': quality, 'n': 1}).encode()
    return post('generations', body, {
        'Authorization': f'Bearer {key()}',
        'Content-Type': 'application/json',
    })


def multipart(fields, files):
    bound = uuid.uuid4().hex
    buf = io.BytesIO()
    for name, value in fields:
        buf.write(f'--{bound}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n'
                  .encode())
        buf.write(str(value).encode() + b'\r\n')
    for name, path in files:
        p = pathlib.Path(path)
        ctype = mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        buf.write(f'--{bound}\r\nContent-Disposition: form-data; name="{name}"; '
                  f'filename="{p.name}"\r\nContent-Type: {ctype}\r\n\r\n'.encode())
        buf.write(p.read_bytes() + b'\r\n')
    buf.write(f'--{bound}--\r\n'.encode())
    return buf.getvalue(), f'multipart/form-data; boundary={bound}'


def edit(prompt, sources, size, quality):
    body, ctype = multipart(
        [('model', MODEL), ('prompt', prompt), ('size', size), ('quality', quality), ('n', 1)],
        [('image[]', s) for s in sources])
    return post('edits', body, {
        'Authorization': f'Bearer {key()}',
        'Content-Type': ctype,
    })


def save(answer, dest):
    from PIL import Image
    raw = base64.b64decode(answer['data'][0]['b64_json'])
    im = Image.open(io.BytesIO(raw))
    out = pathlib.Path(dest)
    out.parent.mkdir(parents=True, exist_ok=True)
    # Transparency survives webp, and webp is what the game loads.
    im.save(out, 'WEBP', quality=92, method=6)
    use = answer.get('usage') or {}
    print(json.dumps({
        'saved': str(out), 'size': list(im.size), 'mode': im.mode,
        'bytes': out.stat().st_size,
        'tokens': {k: use.get(k) for k in ('input_tokens', 'output_tokens', 'total_tokens')},
    }))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['new', 'edit'])
    ap.add_argument('prompt', help='a .txt file holding the prompt, or the prompt itself')
    ap.add_argument('dest')
    ap.add_argument('--from', dest='sources', nargs='*', default=[],
                    help='images to send with the prompt, for edit')
    ap.add_argument('--size', default='1024x1024',
                    choices=['1024x1024', '1536x1024', '1024x1536', 'auto'])
    ap.add_argument('--quality', default='high', choices=['low', 'medium', 'high', 'auto'])
    a = ap.parse_args()

    p = pathlib.Path(a.prompt)
    prompt = p.read_text(encoding='utf-8') if p.is_file() else a.prompt

    if a.mode == 'edit' and not a.sources:
        sys.exit('edit needs --from with at least one image')
    answer = (edit(prompt, a.sources, a.size, a.quality) if a.mode == 'edit'
              else generate(prompt, a.size, a.quality))
    save(answer, a.dest)


if __name__ == '__main__':
    main()
