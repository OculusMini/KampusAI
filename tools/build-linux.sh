#!/usr/bin/env bash
# Debian 12 üzerinde, hazırlanmış desktop/app web derlemesinden .deb ve AppImage üretir.
# Kullanım: bash tools/build-linux.sh [çıktı klasörü] [llama.cpp etiketi]
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
TAG=${2:-b11707}
VERSION=$(node -p 'require(process.argv[1]).version' "$ROOT/desktop/package.json")
OUT=$(realpath -m "${1:-$ROOT/releases/$VERSION}")
mkdir -p "$OUT"
test -f "$ROOT/desktop/app/index.html"
if ! test -x "$ROOT/llama-linux/llama-server" || ! grep -q "^$TAG " "$ROOT/llama-linux/SURUM" 2>/dev/null; then
  bash "$ROOT/tools/llama-linux.sh" "$ROOT/llama-linux" "$TAG"
fi
LD_LIBRARY_PATH="$ROOT/llama-linux" "$ROOT/llama-linux/llama-server" --version
cd "$ROOT/desktop"
npm ci --no-audit --no-fund
npm run dist:linux
for name in "KampusAI-$VERSION-pardus-amd64.deb" "KampusAI-$VERSION-x86_64.AppImage"; do
  test -s "dist/$name"
  cp "dist/$name" "$OUT/"
done
cd "$OUT"
sha256sum "KampusAI-$VERSION-pardus-amd64.deb" "KampusAI-$VERSION-x86_64.AppImage" > SHA256SUMS-linux.txt
dpkg-deb --info "KampusAI-$VERSION-pardus-amd64.deb"
test "$(dpkg-deb -f "KampusAI-$VERSION-pardus-amd64.deb" Version)" = "$VERSION"
test "$(dpkg-deb -f "KampusAI-$VERSION-pardus-amd64.deb" Architecture)" = amd64
echo "Linux/Pardus paketleri: $OUT"
