"""sonuc_*.json + bilinen hatalı şablonlar → kalite_red_sablonlar.json ve etkilenen (adım, ders) listesi."""
import json, glob, collections, pathlib
Q = pathlib.Path(__file__).parent.parent / "veri" / "v120k" / "rapor" / "qa"
S = Q / "sablon_qa"
red, kusur, inc = set(json.loads((S / "bilinen_hatali_sablonlar.json").read_text())), [], 0
for f in sorted(S.glob("sonuc_*.json")):
    d = json.loads(f.read_text(encoding="utf-8")); inc += int(d.get("incelenen", 0))
    for h in d.get("hatali", []):
        red.add(h["id"].rsplit("-", 1)[0])
        if h.get("tur") == "soru_kusuru": kusur.append(h)
(Q / "kalite_red_sablonlar.json").write_text(json.dumps(sorted(red), ensure_ascii=False), encoding="utf-8")
(Q / "soru_kusurlari.json").write_text(json.dumps(kusur, ensure_ascii=False, indent=1), encoding="utf-8")
GEN = {"matematik": "uret_mat.py", "fizik": "uret_fiz.py", "kimya": "uret_kim.py", "biyoloji": "uret_bio.py"}
etk = set()
V = Q.parent.parent
for f in V.glob("adim*/sorular_*.jsonl"):
    if "uretici" in f.name: continue
    for l in open(f, encoding="utf-8"):
        k = json.loads(l)
        if k.get("sablon_id") in red and k.get("cozum_kaynagi") == "oz_damitma":
            etk.add((k["adim"], k["ders"])); break
(Q / "kalite_etkilenen.txt").write_text("".join(f"{a} {d} {GEN.get(d, 'genel')}\n" for a, d in sorted(etk)), encoding="utf-8")
print(f"incelenen {inc} · red şablon {len(red)} · soru kusuru {len(kusur)} · etkilenen {sorted(etk)}")
