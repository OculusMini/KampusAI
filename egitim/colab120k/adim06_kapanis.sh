#!/usr/bin/env bash
# Adım 6 (Edebiyat I + Din): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 6 zinciri durdu (rapor/kapanis_adim06.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
for D in edebiyat din; do
  python oz_damitma.py --adim 06 --ders $D --paralel "$P"
  python oz_damitma.py --adim 06 --ders $D --birlestir
  S=$(python oz_damitma.py --adim 06 --ders $D --redler)
  if [ -n "$S" ]; then
    python uret_genel.py --ders $D --adim 06 --yeniden_uret "$S" --isci 12
    python oz_damitma.py --adim 06 --ders $D --paralel "$P"
    python oz_damitma.py --adim 06 --ders $D --birlestir
  fi
  python uret_genel.py --ders $D --adim 06 --rafine
done
python dogrula120k.py --adimlar 01,02,03,04,05,06 || true
python -c "import ortak120k as O; O.ilerleme('Adım 6 zinciri bitti (rapor/adim01-02-03-04-05-06_dogrulama.md).')"
