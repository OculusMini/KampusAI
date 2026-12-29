#!/usr/bin/env bash
# Adım 4 (Kimya): öz-damıtma (hızlı yerel sunucu) + birleştirme + red şablonları + rafine + kümülatif doğrulama. Kaldığı yerden sürer.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
trap 'python -c "import ortak120k as O; O.ilerleme(\"HATA: Adım 4 zinciri durdu (rapor/kapanis_adim04.log). Yeniden çalıştırınca kaldığı yerden sürer.\")"' ERR
P=${PARALEL:-36}
export KIM_TOPLAM=366 KIM_GORSEL=49 KIM_BAS=135
python oz_damitma.py --adim 04 --ders kimya --paralel "$P"
python oz_damitma.py --adim 04 --ders kimya --birlestir
S=$(python oz_damitma.py --adim 04 --ders kimya --redler)
if [ -n "$S" ]; then
  python uret_kim.py --adim 04 --yeniden_uret "$S" --isci 12
  python oz_damitma.py --adim 04 --ders kimya --paralel "$P"
  python oz_damitma.py --adim 04 --ders kimya --birlestir
fi
python uret_kim.py --adim 04 --rafine
python dogrula120k.py --adimlar 01,02,03,04 || true
python -c "import ortak120k as O; O.ilerleme('Adım 4 zinciri bitti (rapor/adim01-04_dogrulama.md).')"
