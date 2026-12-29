#!/usr/bin/env bash
# Adım 5 (Biyoloji): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 5 zinciri durdu (rapor/kapanis_adim05.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
export BIO_TOPLAM=625 BIO_GORSEL=75 BIO_BAS=1
python oz_damitma.py --adim 05 --ders biyoloji --paralel "$P"
python oz_damitma.py --adim 05 --ders biyoloji --birlestir
S=$(python oz_damitma.py --adim 05 --ders biyoloji --redler)
if [ -n "$S" ]; then
  python uret_bio.py --adim 05 --yeniden_uret "$S" --isci 12
  python oz_damitma.py --adim 05 --ders biyoloji --paralel "$P"
  python oz_damitma.py --adim 05 --ders biyoloji --birlestir
fi
python uret_bio.py --adim 05 --rafine
python dogrula120k.py --adimlar 01,02,03,04,05 || true
python -c "import ortak120k as O; O.ilerleme('Adım 5 zinciri bitti (rapor/adim01-05_dogrulama.md).')"
