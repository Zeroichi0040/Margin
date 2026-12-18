from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, io
from apktoolkit import sign_v2, identity, verify_apk, verify_dex

dex = Path('build/dex/classes.dex').read_bytes()
verify_dex(dex)
html = Path('app.html').read_bytes()
data = io.BytesIO()
with ZipFile('build/base.apk') as base, ZipFile(data, 'w', compression=ZIP_DEFLATED) as out:
    for member in base.infolist():
        out.writestr(member, base.read(member.filename))
    out.writestr('classes.dex', dex)
    out.writestr('assets/app.html', html)
signed = sign_v2(data.getvalue(), *identity(Path(os.environ['MARGIN_SIGNING_DIR'])))
print('Signer certificate SHA-256:', verify_apk(signed))
with ZipFile(io.BytesIO(signed)) as apk:
    assert apk.read('assets/app.html') == html
Path('dist/Margin-Android.apk').write_bytes(signed)
