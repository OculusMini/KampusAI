#!/usr/bin/env bash
# Kalite kontrol 2. tur düzeltmeleri: bilgi yenile → 2 kusurlu şablonu değiştir → bütün öz-damıtma yanıtlarını yeni kapıdan geçir
set -e
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
python bilgi_mat.py --adim 01 | tail -1
python uret_mat.py --adim 01 --degistir --isci 12 | tail -1
python - <<'PY'
import json, re
import ortak120k as O, oz_damitma as Z
kl = O.adim_klasoru("01")
k = O.jsonl_oku(kl / "sorular_matematik.jsonl")
kotu = set()
for x in k:
    if x.get("cozum_kaynagi") != "oz_damitma":
        continue
    t = x["messages"][2]["content"][0]["text"]
    if not Z.bicim_uygun(t, Z.ek_uzunluk(x)):
        kotu.add(x["id"])
d = kl / "damitma_matematik.jsonl"
d.write_text("".join(s for s in open(d, encoding="utf-8") if json.loads(s)["id"] not in kotu), encoding="utf-8")
O.ilerleme(f"KALİTE 2. tur düzeltmesi: yeni kapıdan (aritmetik yeniden hesap, kurtarma ifadesi, kara terim, emoji) geçemeyen {len(kotu)} öz-damıtma yanıtı yeniden damıtılacak.")
PY
python oz_damitma.py --adim 01 --ders matematik --paralel 6 | tail -1
python oz_damitma.py --adim 01 --ders matematik --birlestir | tail -1
S=$(python -c "
import ortak120k as O
k=O.jsonl_oku(O.adim_klasoru('01')/'sorular_matematik.jsonl')
print(','.join(sorted({x['sablon_id'] for x in k if x.get('cozum_kaynagi')=='oz_damitma_red' or (x['mod']=='normal' and x.get('cozum_kaynagi')!='oz_damitma' and '**İstenen:**' not in x['messages'][2]['content'][0]['text'])})))")
if [ -n "$S" ]; then
  python uret_mat.py --adim 01 --yeniden_uret "$S" --isci 12 | tail -1
  python oz_damitma.py --adim 01 --ders matematik --paralel 6 | tail -1
  python oz_damitma.py --adim 01 --ders matematik --birlestir | tail -1
fi
python uret_mat.py --adim 01 --rafine | tail -1
python dogrula120k.py --adimlar 01 | sed -n '1,20p' || true
python -c "import ortak120k as O; O.ilerleme('Kalite 2. tur düzeltme zinciri bitti.')"
