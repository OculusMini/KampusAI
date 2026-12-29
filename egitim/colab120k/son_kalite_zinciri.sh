#!/usr/bin/env bash
set -o pipefail
cd "$(dirname "$0")"; export PYTHONIOENCODING=utf-8
exec > ../veri/v120k/rapor/son_kalite_zinciri.log 2>&1
echo "=== $(date)"
G=../veri/v120k/rapor/qa/gorsel_yeniden.json
gen(){ case $1 in matematik) echo "uret_mat.py";; fizik) echo "uret_fiz.py";; kimya) echo "uret_kim.py";; biyoloji) echo "uret_bio.py";; *) echo "uret_genel.py --ders $1";; esac; }
ADS="01:matematik 02:matematik 03:fizik 04:kimya 05:biyoloji 06:edebiyat 06:din 07:edebiyat 07:felsefe 08:ingilizce 09:cografya"
for AD in $ADS; do
  A=${AD%%:*}; D=${AD##*:}
  S=$(python -c "import json;print(','.join(json.load(open('$G')).get('$A|$D',[])))")
  if [ -n "$S" ]; then echo "--- gorsel yeniden_uret $A $D"; python $(gen $D) --adim $A --yeniden_uret "$S" --isci 12 2>&1 | grep -E "İLERLEME|Error|HATA" ; fi
done
for AD in "01:matematik" "02:matematik" "03:fizik" "05:biyoloji" "09:cografya"; do
  A=${AD%%:*}; D=${AD##*:}; echo "--- degistir $A $D"; python $(gen $D) --adim $A --degistir --isci 12 2>&1 | grep -E "İLERLEME|Error|bulunamad"
done
echo "--- degistir 04 kimya"; DEGISTIR_SID=KIM-0133,KIM-0018,KIM-0067,KIM-0098,KIM-0042 python uret_kim.py --adim 04 --degistir --isci 12 2>&1 | grep -E "İLERLEME|Error|bulunamad"
for D in inkilap cagdas_tarih; do
  echo "--- tam uretim 10 $D"; python uret_genel.py --ders $D --adim 10 --isci 12 2>&1 | grep -E "İLERLEME|Error|HATA|yetersiz|bulunamad" | cut -c1-400
  echo "--- bilgi 10 $D"; python bilgi_genel.py --ders $D --adim 10 2>&1 | tail -3 | cut -c1-400
done
echo "--- rafine"
for AD in "01:matematik" "02:matematik" "03:fizik" "04:kimya" "05:biyoloji" "06:edebiyat" "06:din" "07:edebiyat" "07:felsefe" "08:ingilizce" "09:cografya" "10:inkilap" "10:cagdas_tarih"; do
  A=${AD%%:*}; D=${AD##*:}; python $(gen $D) --adim $A --rafine 2>&1 | grep -E "İLERLEME|Error" | cut -c1-200
done
echo "=== bitti $(date)"
