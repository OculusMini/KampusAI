#!/usr/bin/env bash
# Adım 2 damıtma + kapanış; ardından Adım 1 onarımı. Kaldığı yerden sürer: yeniden çalıştırmak güvenlidir.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: kapanış zinciri durdu (rapor/kapanis_adim02.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-6}
tamamla() {   # $1 = adım
  python oz_damitma.py --adim "$1" --ders matematik --paralel "$P"
  python oz_damitma.py --adim "$1" --ders matematik --birlestir
  S=$(python oz_damitma.py --adim "$1" --ders matematik --redler)
  if [ -n "$S" ]; then
    python uret_mat.py --adim "$1" --yeniden_uret "$S" --isci 12
    python oz_damitma.py --adim "$1" --ders matematik --paralel "$P"
    python oz_damitma.py --adim "$1" --ders matematik --birlestir
  fi
  python uret_mat.py --adim "$1" --rafine
}
tamamla 02
tamamla 01
python dogrula120k.py --adimlar 01,02 || true      # sonuç rapordan okunur
python -c "import ortak120k as O; O.ilerleme('Adım 2 kapanış + Adım 1 onarım zinciri bitti (rapor/adim01-02_dogrulama.md).')"
