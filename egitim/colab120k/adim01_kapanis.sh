#!/usr/bin/env bash
# Adım 1 kapanış zinciri: yeniden damıtma → birleştirme → hâlâ kapıdan geçemeyenlerin şablonlarını baştan üretme → damıtma → birleştirme → rafine → doğrulama
set -e
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
python oz_damitma.py --adim 01 --ders matematik --paralel 6
python oz_damitma.py --adim 01 --ders matematik --birlestir
S=$(python - <<'EOF'
import sys, re
import ortak120k as O, oz_damitma as Z, dogrula120k as D
k = O.jsonl_oku(O.adim_klasoru("01") / "sorular_matematik.jsonl")
kotu = set()
for x in k:
    t = x["messages"][2]["content"][0]["text"]
    n = sum(len(tt) for _, tt in D.metinler(x)) / 3.2 + (550 if x["tur"] == "gorsel" else 0)
    if n > 1900 or D.latex_denetle(t):
        kotu.add(x["sablon_id"]); continue
    if x.get("cozum_kaynagi") != "oz_damitma":
        continue
    m = re.search(r"\nSonuç: (.+)\nDoğru cevap: [A-E]$", t)
    govde = t[:m.start()] if m else t
    temiz = Z.sonuc_satirlari_temizle(govde, m.group(1), x["secenekler"]["ABCDE".index(x["cevap"])]) if m else None
    if temiz is None or not Z.bicim_uygun(t, Z.ek_uzunluk(x)) or len([s for s in temiz.split("\n") if s.strip()]) < 3:
        kotu.add(x["sablon_id"])
print(",".join(sorted(kotu)))
EOF
)
if [ -n "$S" ]; then
  python uret_mat.py --adim 01 --yeniden_uret "$S" --isci 12
  python oz_damitma.py --adim 01 --ders matematik --paralel 6
  python oz_damitma.py --adim 01 --ders matematik --birlestir
fi
python uret_mat.py --adim 01 --rafine
python dogrula120k.py --adimlar 01 || true
python qa_ornek.py --adim 01 --tur 2
python -c "import ortak120k as O; O.ilerleme('Adım 1 kapanış zinciri bitti (doğrulama raporu: rapor/adim01_dogrulama.md).')"
