#!/usr/bin/env bash
set -o pipefail
cd "$(dirname "$0")"; export PYTHONIOENCODING=utf-8
exec > ../veri/v120k/rapor/son2.log 2>&1
L=../veri/v120k/rapor/qa/son_yeniden.json
gen(){ case $1 in matematik) echo "uret_mat.py";; fizik) echo "uret_fiz.py";; kimya) echo "uret_kim.py";; biyoloji) echo "uret_bio.py";; *) echo "uret_genel.py --ders $1";; esac; }
for AD in "01:matematik" "03:fizik" "04:kimya" "09:cografya"; do
  A=${AD%%:*}; D=${AD##*:}; S=$(python -c "import json;print(','.join(json.load(open('$L')).get('$A|$D',[])))")
  echo "--- $A $D"; python $(gen $D) --adim $A --yeniden_uret "$S" --isci 12 2>&1 | grep -E "İLERLEME|Error|rror" | cut -c1-200
done
echo "--- degistir 02"; DEGISTIR_ORTUSME=0.5 python uret_mat.py --adim 02 --degistir --isci 12 2>&1 | grep -E "İLERLEME|bulunamad" | cut -c1-300
for AD in "01:matematik" "02:matematik" "03:fizik" "04:kimya" "09:cografya"; do A=${AD%%:*}; D=${AD##*:}; python $(gen $D) --adim $A --rafine 2>&1 | grep -E "İLERLEME|rror" | cut -c1-120; done
python son_yama.py 2>&1 | tail -1
python son_yama.py --kuru 2>&1 | tail -1
python dogrula120k.py --adimlar 01,02,03,04,05,06,07,08,09,10 > /dev/null 2>&1
head -3 ../veri/v120k/rapor/adim01-10_dogrulama.md
echo "=== bitti $(date)"
