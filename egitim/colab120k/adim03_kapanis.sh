#!/usr/bin/env bash
# Adım 3 (Fizik): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 3 zinciri durdu (rapor/kapanis_adim03.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
python oz_damitma.py --adim 03 --ders fizik --paralel "$P"
python oz_damitma.py --adim 03 --ders fizik --birlestir
S=$(python oz_damitma.py --adim 03 --ders fizik --redler)
if [ -n "$S" ]; then
  python uret_fiz.py --adim 03 --yeniden_uret "$S" --isci 12
  python oz_damitma.py --adim 03 --ders fizik --paralel "$P"
  python oz_damitma.py --adim 03 --ders fizik --birlestir
fi
python uret_fiz.py --adim 03 --rafine
python dogrula120k.py --adimlar 01,02,03 || true
python -c "import ortak120k as O; O.ilerleme('Adım 3 zinciri bitti (rapor/adim01-03_dogrulama.md).')"
