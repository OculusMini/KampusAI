#!/usr/bin/env bash
set -o pipefail
cd "$(dirname "$0")"; export PYTHONIOENCODING=utf-8
Q=../veri/v120k/rapor/qa
exec > ../veri/v120k/rapor/geri_hepsi.log 2>&1
echo "=== $(date)"
python uret_mat.py --adim 01 --geri_al $Q/geri_01_matematik.json
python uret_mat.py --adim 02 --geri_al $Q/geri_02_matematik.json
python uret_fiz.py --adim 03 --geri_al $Q/geri_03_fizik.json
python uret_kim.py --adim 04 --geri_al $Q/geri_04_kimya.json
python uret_bio.py --adim 05 --geri_al $Q/geri_05_biyoloji.json
python uret_genel.py --ders edebiyat --adim 06 --geri_al $Q/geri_06_edebiyat.json
python uret_genel.py --ders edebiyat --adim 07 --geri_al $Q/geri_07_edebiyat.json
python uret_genel.py --ders felsefe --adim 07 --geri_al $Q/geri_07_felsefe.json
python uret_genel.py --ders ingilizce --adim 08 --geri_al $Q/geri_08_ingilizce.json
python uret_genel.py --ders cografya --adim 09 --geri_al $Q/geri_09_cografya.json
python uret_genel.py --ders cagdas_tarih --adim 10 --geri_al $Q/geri_10_cagdas_tarih.json
python uret_genel.py --ders inkilap --adim 10 --geri_al $Q/geri_10_inkilap.json
echo "=== bitti $(date)"
