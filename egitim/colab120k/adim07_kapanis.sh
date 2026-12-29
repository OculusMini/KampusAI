#!/usr/bin/env bash
# Adım 7 (Edebiyat II + Felsefe): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 7 zinciri durdu (rapor/kapanis_adim07.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
for D in edebiyat felsefe; do
  python oz_damitma.py --adim 07 --ders $D --paralel "$P"
  python oz_damitma.py --adim 07 --ders $D --birlestir
  S=$(python oz_damitma.py --adim 07 --ders $D --redler)
  if [ -n "$S" ]; then
    python uret_genel.py --ders $D --adim 07 --yeniden_uret "$S" --isci 12
    python oz_damitma.py --adim 07 --ders $D --paralel "$P"
    python oz_damitma.py --adim 07 --ders $D --birlestir
  fi
  python damitma_temizle.py --adimlar 07 > /dev/null
  python uret_genel.py --ders $D --adim 07 --rafine
done
python dogrula120k.py --adimlar 01,02,03,04,05,06,07 || true
python -c "import ortak120k as O; O.ilerleme('Adım 7 zinciri bitti (rapor/adim01-02-03-04-05-06-07_dogrulama.md).')"
