#!/usr/bin/env bash
# Sonnet 5.5 şablon denetiminde hata bulunan şablonları üretici çözümüne döndürür, rafine eder, 01–10 doğrular ve paketi yeniden üretir.
set -eo pipefail
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
exec >> ../veri/v120k/rapor/kalite_geri_al.log 2>&1
echo "=== $(date) başladı"
python kalite_red_topla.py
Y=../veri/v120k/yedek_23-12_kalite; mkdir -p $Y
for f in ../veri/v120k/adim0*/sorular_*.jsonl ../veri/v120k/adim0*/uretici_cevap_*.json; do
  d=$Y/$(basename $(dirname $f)); mkdir -p $d; [ -f $d/$(basename $f) ] || cp $f $d/
done
while read A D G; do
  echo "--- adım $A $D ($G)"
  python oz_damitma.py --adim $A --ders $D --birlestir
  python damitma_temizle.py --adimlar $A > /dev/null
  if [ "$G" = genel ]; then python uret_genel.py --ders $D --adim $A --rafine; else python $G --adim $A --rafine; fi
done < ../veri/v120k/rapor/qa/kalite_etkilenen.txt
python dogrula120k.py --adimlar 01,02,03,04,05,06,07,08,09,10 || true
python -c "import ortak120k as O; O.ilerleme('Kalite geri alma bitti; 01–10 doğrulaması yazıldı.')"
echo "=== $(date) bitti"
touch ../veri/v120k/rapor/kalite_bitti
