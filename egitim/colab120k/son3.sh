#!/usr/bin/env bash
cd "$(dirname "$0")"; export PYTHONIOENCODING=utf-8 DEGISTIR_ORTUSME=0.5
exec > ../veri/v120k/rapor/son3.log 2>&1
for AD in "06:edebiyat" "07:edebiyat" "07:felsefe" "08:ingilizce" "09:cografya" "10:inkilap"; do
  A=${AD%%:*}; D=${AD##*:}; echo "--- degistir $A $D"; python uret_genel.py --ders $D --adim $A --degistir --isci 12 2>&1 | grep -E "İLERLEME|bulunamad" | cut -c1-300
done
for AD in "06:edebiyat" "06:din" "07:edebiyat" "07:felsefe" "08:ingilizce" "09:cografya" "10:inkilap" "10:cagdas_tarih"; do
  A=${AD%%:*}; D=${AD##*:}; python uret_genel.py --ders $D --adim $A --rafine 2>&1 | grep -E "İLERLEME|rror" | cut -c1-100
done
python son_yama.py 2>&1 | tail -1
python dogrula120k.py --adimlar 01,02,03,04,05,06,07,08,09,10 > /dev/null 2>&1
head -3 ../veri/v120k/rapor/adim01-10_dogrulama.md
echo "=== bitti $(date)"
