#!/usr/bin/env bash
# Adım 9 (Coğrafya): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 9 zinciri durdu (rapor/kapanis_adim09.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
for D in cografya; do
  python oz_damitma.py --adim 09 --ders $D --paralel "$P"
  python oz_damitma.py --adim 09 --ders $D --birlestir
  S=$(python oz_damitma.py --adim 09 --ders $D --redler)
  if [ -n "$S" ]; then
    python uret_genel.py --ders $D --adim 09 --yeniden_uret "$S" --isci 12
    python oz_damitma.py --adim 09 --ders $D --paralel "$P"
    python oz_damitma.py --adim 09 --ders $D --birlestir
  fi
  python damitma_temizle.py --adimlar 09 > /dev/null
  python uret_genel.py --ders $D --adim 09 --rafine
done
python dogrula120k.py --adimlar 01,02,03,04,05,06,07,08,09 || true
python -c "import ortak120k as O; O.ilerleme('Adım 9 zinciri bitti (rapor/adim01-02-03-04-05-06-07-08-09_dogrulama.md).')"
