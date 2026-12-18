from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, io, hashlib
from cryptography.hazmat.primitives import serialization
from apktoolkit import sign_v2, verify_apk, verify_dex

# The toolkit's identity() generates keys in an empty directory. Never use
# that behavior for upgrades. Pin each build to a trusted previous APK.
directory = Path(os.environ['MARGIN_SIGNING_DIR'])
cert = (directory / 'signing-cert.der').read_bytes()
expected = verify_apk(Path(os.environ['MARGIN_REFERENCE_APK']).read_bytes())
if hashlib.sha256(cert).hexdigest() != expected:
    raise SystemExit('Signer differs from the reference APK.')
key = serialization.load_pem_private_key((directory / 'signing-key.pem').read_bytes(), password=None)

dex = Path('build/dex/classes.dex').read_bytes()
verify_dex(dex)
html = Path('app.html').read_bytes()
data = io.BytesIO()
with ZipFile('build/base.apk') as base, ZipFile(data, 'w', compression=ZIP_DEFLATED) as out:
    for member in base.infolist():
        out.writestr(member, base.read(member.filename))
    out.writestr('classes.dex', dex)
    out.writestr('assets/app.html', html)
signed = sign_v2(data.getvalue(), key, cert)
if verify_apk(signed) != expected:
    raise SystemExit('APK signature mismatch.')
print('Signer certificate SHA-256:', expected)
with ZipFile(io.BytesIO(signed)) as apk:
    assert apk.read('assets/app.html') == html
Path('dist/Margin-Android.apk').write_bytes(signed)
