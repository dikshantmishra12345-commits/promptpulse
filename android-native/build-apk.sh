#!/usr/bin/env bash
set -euo pipefail

PROJ="/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/promptpulse"
NATIVE="$PROJ/android-native"
OUT="$NATIVE/build"
SDK="$HOME/android-sdk"
BT_LIB="$SDK/build-tools/34.0.0/lib"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"

SIGN_DIR="$HOME/.promptpulse-signing"
KEYSTORE="$SIGN_DIR/promptpulse-release.jks"
PASS_FILE="$SIGN_DIR/keystore.pass"
ALIAS="promptpulse"

echo "==> Preparing clean build directories..."
rm -rf "$OUT" "$NATIVE/assets/www"
mkdir -p "$OUT/compiled" "$OUT/gen" "$OUT/classes" "$OUT/dex" "$NATIVE/assets/www" "$SIGN_DIR"

echo "==> Bundling offline web assets from dist/..."
cp -r "$PROJ/dist/index.html" "$PROJ/dist/icon.svg" "$PROJ/dist/manifest.json" "$PROJ/dist/assets" "$NATIVE/assets/www/"

echo "==> Compiling Android resources (ARM64 aapt2)..."
aapt2 compile --dir "$NATIVE/res" -o "$OUT/compiled/res.zip"

aapt2 link \
  -o "$OUT/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$NATIVE/AndroidManifest.xml" \
  --java "$OUT/gen" \
  -A "$NATIVE/assets" \
  "$OUT/compiled/res.zip"

echo "==> Compiling Java sources (javac)..."
javac -source 11 -target 11 \
  -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" \
  "$NATIVE/src/com/promptpulse/app/MainActivity.java" \
  "$OUT/gen/com/promptpulse/app/R.java"

echo "==> Converting bytecode to classes.dex (d8.jar)..."
mapfile -t CLASS_FILES < <(find "$OUT/classes" -name "*.class")
java -cp "$BT_LIB/d8.jar" com.android.tools.r8.D8 \
  --lib "$ANDROID_JAR" \
  --output "$OUT/dex" \
  "${CLASS_FILES[@]}"

echo "==> Packaging classes.dex & aligning uncompressed entries (4-byte zipalign)..."
python3 - "$OUT/base.apk" "$OUT/dex/classes.dex" "$OUT/aligned.apk" <<'PYEOF'
import struct, sys, zipfile, zlib

base_apk, dex_path, out_apk = sys.argv[1], sys.argv[2], sys.argv[3]

entries = []
with zipfile.ZipFile(base_apk, 'r') as zin:
    for info in zin.infolist():
        raw = zin.read(info.filename)
        entries.append((info.filename, info.compress_type, raw, info.date_time))

with open(dex_path, 'rb') as f:
    entries.append(('classes.dex', zipfile.ZIP_DEFLATED, f.read(), (2026, 1, 1, 0, 0, 0)))

def dos_time_date(dt):
    y, m, d, H, M, S = dt
    dos_time = (H << 11) | (M << 5) | (S // 2)
    dos_date = ((max(y, 1980) - 1980) << 9) | (m << 5) | d
    return dos_time, dos_date

central_records = []
with open(out_apk, 'wb') as out:
    for name, ctype, raw, dt in entries:
        name_b = name.encode('utf-8')
        crc = zlib.crc32(raw) & 0xffffffff
        uncomp_size = len(raw)

        if ctype == zipfile.ZIP_STORED:
            data = raw
            comp_method = 0
        else:
            comp = zlib.compressobj(9, zlib.DEFLATED, -15)
            data = comp.compress(raw) + comp.flush()
            comp_method = 8

        comp_size = len(data)
        offset = out.tell()
        extra = b''
        if comp_method == 0:
            # Align data start to 4-byte boundary (16384 for .so if any)
            align = 4096 if name.endswith('.so') else 4
            data_start = offset + 30 + len(name_b)
            rem = data_start % align
            if rem != 0:
                pad_len = align - rem
                extra = b'\x00' * pad_len

        d_time, d_date = dos_time_date(dt)
        local_hdr = struct.pack(
            '<4sHHHHHIIIHH',
            b'PK\x03\x04', 20, 0, comp_method, d_time, d_date,
            crc, comp_size, uncomp_size, len(name_b), len(extra)
        )
        out.write(local_hdr)
        out.write(name_b)
        out.write(extra)
        out.write(data)

        central_records.append(struct.pack(
            '<4sHHHHHHIIIHHHHHII',
            b'PK\x01\x02', 20, 20, 0, comp_method, d_time, d_date,
            crc, comp_size, uncomp_size, len(name_b), 0, 0, 0, 0, 0, offset
        ) + name_b)

    cd_offset = out.tell()
    for rec in central_records:
        out.write(rec)
    cd_size = out.tell() - cd_offset
    eocd = struct.pack(
        '<4sHHHHIIH',
        b'PK\x05\x06', 0, 0, len(central_records), len(central_records),
        cd_size, cd_offset, 0
    )
    out.write(eocd)

print(f"Aligned {len(entries)} entries -> {out_apk}")
PYEOF

if [ ! -f "$KEYSTORE" ]; then
  echo "==> Generating persistent release keystore (stored locally outside Git)..."
  python3 -c "import secrets; print(secrets.token_urlsafe(24))" > "$PASS_FILE"
  chmod 600 "$PASS_FILE"
  STORE_PASS="$(cat "$PASS_FILE")"
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias "$ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$STORE_PASS" -keypass "$STORE_PASS" \
    -dname "CN=PromptPulse, O=PromptPulse, C=IN"
  chmod 600 "$KEYSTORE"
fi

STORE_PASS="$(cat "$PASS_FILE")"
mkdir -p "$PROJ/public/download"
FINAL_APK="$PROJ/public/download/PromptPulse.apk"

echo "==> Signing APK (v1/v2/v3 signatures via apksigner.jar)..."
java -jar "$BT_LIB/apksigner.jar" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$ALIAS" \
  --ks-pass "pass:$STORE_PASS" \
  --key-pass "pass:$STORE_PASS" \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$FINAL_APK" \
  "$OUT/aligned.apk"

echo "==> Verifying APK signature..."
java -jar "$BT_LIB/apksigner.jar" verify --verbose "$FINAL_APK"

SIZE_BYTES=$(wc -c < "$FINAL_APK" | tr -d ' ')
SHA256=$(sha256sum "$FINAL_APK" | awk '{print $1}')
echo "==> DONE!"
echo "APK Path: $FINAL_APK"
echo "APK Size: $SIZE_BYTES bytes"
echo "SHA-256:  $SHA256"
