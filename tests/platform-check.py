"""Static contracts and no-key preflight. No APK, device or signer required."""
from pathlib import Path
from xml.etree import ElementTree
import os
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
manifest = ElementTree.parse(root / 'native/AndroidManifest.xml').getroot()
android = '{http://schemas.android.com/apk/res/android}'
assert manifest.get('package') == 'io.zeroichi.margin'
assert manifest.get(android + 'versionCode') == '3'
assert manifest.get(android + 'versionName') == '1.2'
assert manifest.find('uses-sdk').get(android + 'minSdkVersion') == '24'
assert manifest.find('application').get(android + 'allowBackup') == 'false'
assert not manifest.findall('uses-permission')
java = (root / 'native/src/io/zeroichi/margin/MainActivity.java').read_text()
for method in ('copy', 'openChat', 'emailDot', 'draftDot', 'exportData', 'importData'):
    assert '@JavascriptInterface public void ' + method + '(' in java
for required in ('setBlockNetworkLoads(true)', 'setAllowFileAccess(false)',
                 'setAllowContentAccess(false)', '"https://margin.invalid/"',
                 '"MarginAndroid"', 'window.MarginImport(', 'Intent.ACTION_SENDTO'):
    assert required in java
assert 'margin-journal-v1' in (root / 'app.html').read_text()
with tempfile.TemporaryDirectory() as directory:
    env = dict(os.environ, MARGIN_SIGNING_DIR=directory, MARGIN_REFERENCE_APK='')
    result = subprocess.run(['bash', 'build.sh'], cwd=root, env=env,
                            text=True, capture_output=True)
    assert result.returncode != 0 and 'Upgrade requires' in result.stderr
    assert not list(Path(directory).iterdir())
print('PASS: Android static contracts and missing-signer refusal')
