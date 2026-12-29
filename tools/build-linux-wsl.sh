#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C.UTF-8

root=$1
out=$2
version=$3
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
. /etc/os-release
if [[ $ID != debian || $VERSION_ID != 12 || $(uname -m) != x86_64 ]]; then
  echo 'Pardus ve Linux paketleri için Debian 12 x86-64 derleme ortamı gerekiyor.' >&2
  exit 1
fi
test -f "$root/desktop/app/index.html"
work=$(mktemp -d "/var/tmp/kampusai-release-$version.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
export RUNNER_TEMP="$work"

if [[ -x /opt/kampusai-tools/node-v24.22.3-linux-x64/bin/node ]]; then
  export PATH="/opt/kampusai-tools/node-v24.22.3-linux-x64/bin:$PATH"
elif ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 22 ? 1 : 0)'; then
  cache="$root/.devtools/wsl-debian12"
  node_name=node-v22.23.5-linux-x64
  ( cd "$cache"; awk -v name="$node_name.tar.xz" '$2 == name' SHASUMS256-v22.23.5.txt | sha256sum --check --strict - )
  tar -xJf "$cache/$node_name.tar.xz" -C "$work"
  export PATH="$work/$node_name/bin:$PATH"
fi

mkdir -p "$work/desktop" "$work/tools" "$work/packages"
cp -a "$root/desktop/app" "$root/desktop/build" "$work/desktop/"
for name in package.json package-lock.json main.js preload.js server.js device.js updates.js audit.js station.js station-backend.js; do
  cp "$root/desktop/$name" "$work/desktop/"
done
for name in build-linux.sh llama-linux.sh; do
  tr -d '\r' < "$root/tools/$name" > "$work/tools/$name"
done
native_cache="$root/.devtools/wsl-debian12/linux-build-stage-1.94.0/llama-linux"
if test -x "$native_cache/llama-server" && grep -Fxq 'b11707 vulkan=ON' "$native_cache/SURUM"; then
  cp -a "$native_cache" "$work/llama-linux"
fi
if test -f /opt/kampusai-tools/vulkan-headers-1.4.341/include/vulkan/vulkan.hpp; then
  export VULKAN_SDK=/opt/kampusai-tools/vulkan-headers-1.4.341
fi
bash "$work/tools/build-linux.sh" "$work/packages" b11707

deb="KampusAI-$version-pardus-amd64.deb"
appimage="KampusAI-$version-x86_64.AppImage"
cd "$work/packages"
sha256sum --check SHA256SUMS-linux.txt
chmod 0755 "$work" "$work/packages" "$appimage"
echo "Debian test ortamına $deb kuruluyor."
DEBIAN_FRONTEND=noninteractive apt-get install -y --reinstall --no-install-recommends "./$deb"
test "$(dpkg-query -W -f='${Version}' kampusai)" = "$version"

qa_user=nobody
if id -u kampusai-qa >/dev/null 2>&1; then qa_user=kampusai-qa; fi
install -d -m 0700 -o "$qa_user" "$work/profile" "$work/profile/runtime"
smoke() {
  local report=$1
  shift
  timeout 300s runuser -u "$qa_user" -- env HOME="$work/profile" XDG_RUNTIME_DIR="$work/profile/runtime" \
    dbus-run-session -- xvfb-run -a env DA_SMOKE_OUT="$work/profile/$report" "$@" \
      --disable-gpu --disable-webgl --disable-3d-apis --disable-software-rasterizer \
      --disable-renderer-backgrounding --disable-background-timer-throttling
}
smoke smoke-linux-deb.json /opt/KampusAI/kampusai
smoke smoke-linux-appimage.json "./$appimage" --appimage-extract-and-run
cp "$deb" "$appimage" SHA256SUMS-linux.txt "$work/profile"/smoke-linux-*.json "$out/"
