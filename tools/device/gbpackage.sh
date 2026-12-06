# Sourced by the device scripts (after their adb()): GB = the Gadgetbridge package in use on the phone,
# GB_CLASS = the class prefix of its activities (the same in every build), GB_FILES = its files dir.
# The first installed and enabled one, in the phone app's order (android/.../gadgetbridge/Gadgetbridge.kt);
# GB=<package> overrides it.
if [ -z "$GB" ]; then
  enabled=$(adb shell pm list packages -e | tr -d '\r' | sed 's/^package://')
  for p in nodomain.freeyourgadget.gadgetbridge nodomain.freeyourgadget.gadgetbridge.nightly \
    nodomain.freeyourgadget.gadgetbridge.nightly_nopebble com.espruino.gadgetbridge.banglejs; do
    if grep -qx "$p" <<<"$enabled"; then GB=$p; break; fi
  done
  [ -n "$GB" ] || { echo "no enabled Gadgetbridge on the phone"; exit 1; }
fi
GB_CLASS=nodomain.freeyourgadget.gadgetbridge
GB_FILES=/sdcard/Android/data/$GB/files
