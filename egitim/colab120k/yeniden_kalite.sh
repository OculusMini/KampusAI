#!/usr/bin/env bash
set -o pipefail
cd "$(dirname "$0")"; export PYTHONIOENCODING=utf-8
exec > ../veri/v120k/rapor/yeniden_kalite.log 2>&1
echo "=== $(date)"
L=../veri/v120k/rapor/qa/yeniden_uret_listesi.json
sids(){ python -c "import json,sys;print(','.join(json.load(open('$L'))['$1|$2']))"; }
gen(){ case $1 in matematik) echo "uret_mat.py";; fizik) echo "uret_fiz.py";; kimya) echo "uret_kim.py";; biyoloji) echo "uret_bio.py";; *) echo "uret_genel.py --ders $1";; esac; }
for AD in "01 matematik" "02 matematik" "03 fizik" "04 kimya" "10 cagdas_tarih" "10 inkilap"; do
  set -- $AD; S=$(sids $1 $2)
  echo "--- yeniden_uret $1 $2"; python $(gen $2) --adim $1 --yeniden_uret "$S" --isci 12 || echo "HATA yeniden_uret $1 $2"
done
for AD in "01 matematik" "02 matematik" "03 fizik" "04 kimya" "09 cografya" "10 cagdas_tarih" "10 inkilap"; do
  set -- $AD; echo "--- degistir $1 $2"; python $(gen $2) --adim $1 --degistir --isci 12 || echo "HATA degistir $1 $2"
done
echo "=== bitti $(date)"
