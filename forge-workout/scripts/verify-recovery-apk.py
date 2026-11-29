"""Verify the exact signed baseline and temporary recovery APK; fail closed."""
import re
import sys
from pathlib import Path

base, recovery, tree, old_certs, new_certs = (Path(file).read_text() for file in sys.argv[1:])


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def identity(badging):
    package = re.search(r"^package: name='([^']+)' versionCode='(\d+)'", badging, re.M)
    require(package is not None, "Could not read signed manifest identity")
    return package[1], int(package[2])


def signers(certs):
    return re.findall(r"^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]+)\s*$", certs, re.M)


package, version = identity(recovery)
require(identity(base)[0] == package == "app.forge.workout", "Application IDs differ")
require(identity(base)[1] == version == 1, "Expected identical version codes (1); cannot certify this update")
require(signers(old_certs) == signers(new_certs) and len(signers(new_certs)) == 1, "APK certificate differs from the exact baseline")
require("launchable-activity: name='app.forge.workout.RecoveryActivity'" in recovery, "Unexpected recovery launcher")
require(re.findall(r"E: (activity|activity-alias|provider|service|receiver)\b", tree) == ["activity"], "Unexpected executable components")
for forbidden in ("uses-permission", "application-debuggable", "sharedUserId", "defaultToDeviceProtectedStorage",
                  "directBootAware", "android:process", "android:name(0x01010003)=\"app.forge.workout.MainActivity"):
    require(forbidden not in recovery and forbidden not in tree, f"Unexpected recovery manifest setting: {forbidden}")
print(f"Baseline and recovery: {package}, version code {version}, certificate SHA-256 {signers(new_certs)[0]}")
