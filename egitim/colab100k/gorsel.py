"""Görsel motoru: şekil/grafik çizimleri ve 'telefonla çekilmiş soru' görünümü.

Tüm çizimler deterministiktir (aynı girdi → aynı görsel). En uzun kenar ≤ 768 px.
Şablonlar şekli ("ad", {parametreler}) olarak verir; bu modül çizer ve kaydeder.
"""
from __future__ import annotations

import io
import math
import random
import re

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib import patches  # noqa: E402
from matplotlib.mathtext import MathTextParser  # noqa: E402
from PIL import Image, ImageFilter  # noqa: E402

plt.rcParams.update({"font.family": "DejaVu Sans", "mathtext.fontset": "dejavusans", "font.size": 12,
                     "axes.linewidth": 1.0})
_PARSER = MathTextParser("path")
DPI = 100


# --------------------------------------------------------------------------------------------
# LaTeX → mathtext güvenliği
# --------------------------------------------------------------------------------------------
def _mathtext_ok(ifade: str) -> bool:
    try:
        _PARSER.parse("$" + ifade + "$")
        return True
    except Exception:
        return False


def _duzlestir(ifade: str) -> str:
    """mathtext'in çizemediği ifadeyi düz metne çevir."""
    s = ifade
    for _ in range(4):
        s = re.sub(r"\\frac\{([^{}]*)\}\{([^{}]*)\}", r"(\1)/(\2)", s)
        s = re.sub(r"\\sqrt\{([^{}]*)\}", r"√(\1)", s)
    s = (s.replace("\\cdot", "·").replace("\\times", "×").replace("\\le", "≤").replace("\\ge", "≥")
         .replace("\\neq", "≠").replace("\\pi", "π").replace("{,}", ",").replace("\\%", "%")
         .replace("\\circ", "°").replace("\\left", "").replace("\\right", ""))
    s = re.sub(r"\\[a-zA-Z]+", "", s)
    return s.replace("{", "").replace("}", "")


def guvenli_metin(metin: str) -> str:
    """Markdown işaretlerini temizler, çizilemeyen $...$ parçalarını düz metne çevirir."""
    metin = metin.replace("**", "").replace("__", "")
    metin = re.sub(r"\$\$(.+?)\$\$", r"$\1$", metin, flags=re.S)

    def degis(mm):
        ic = mm.group(1)
        ic2 = ic.replace("\\dfrac", "\\frac").replace("\\tfrac", "\\frac").replace("\\text", "\\mathrm")
        return "$" + ic2 + "$" if _mathtext_ok(ic2) else _duzlestir(ic)
    return re.sub(r"\$(.+?)\$", degis, metin)


def _gorunur_uzunluk(parca: str) -> float:
    if parca.startswith("$"):
        ic = re.sub(r"\\(frac|sqrt|mathrm|left|right|cdot|times|overline|mathbb)", "", parca)
        ic = re.sub(r"[{}$\\^_]", "", ic)
        return len(ic) * 0.9 + 1
    return len(parca)


def sar(metin: str, genislik: float = 58) -> list[str]:
    """$...$ parçalarını bölmeden satırlara böler."""
    satirlar = []
    for paragraf in metin.split("\n"):
        tokenler = re.findall(r"\$[^$]+\$[.,;:)!?]*|\S+", paragraf)
        satir, uz = [], 0.0
        for t in tokenler:
            tu = _gorunur_uzunluk(t)
            if satir and uz + tu + 1 > genislik:
                satirlar.append(" ".join(satir))
                satir, uz = [], 0.0
            satir.append(t)
            uz += tu + 1
        satirlar.append(" ".join(satir))
    return satirlar


# --------------------------------------------------------------------------------------------
# Çizim yardımcıları
# --------------------------------------------------------------------------------------------
def _eksen_hazirla(ax, xlim, ylim, izgara=True, xlabel="x", ylabel="y"):
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    if xlim[0] < 0 < xlim[1]:
        ax.spines["left"].set_position("zero")
    if ylim[0] < 0 < ylim[1]:
        ax.spines["bottom"].set_position("zero")
    ax.spines["right"].set_color("none")
    ax.spines["top"].set_color("none")
    if izgara:
        ax.grid(True, color="#dddddd", linewidth=0.7)
    ax.set_xlabel(xlabel, loc="right")
    if ylabel:
        ax.annotate(ylabel, xy=(0, 1), xycoords="axes fraction", xytext=(6, 4), textcoords="offset points", ha="left", va="bottom", fontsize=11)


def _fig(w=6.4, h=4.8):
    fig = plt.figure(figsize=(w, h), dpi=DPI)
    return fig


def cizim_fonksiyon(ax, egriler, xlim=(-6, 6), ylim=(-6, 6), noktalar=(), etiketler=(), izgara=True,
                    xtik=None, ytik=None, xlabel="x", ylabel="y", tiksiz=False, esit=False):
    """egriler: [(fonksiyon_kodu_str ya da (xs, ys), stil, etiket)]"""
    _eksen_hazirla(ax, xlim, ylim, izgara, xlabel=xlabel, ylabel=ylabel)
    for e in egriler:
        if isinstance(e, str):
            veri, stil, et = e, "-", None
        elif len(e) >= 2 and isinstance(e[0], (list, tuple)) and isinstance(e[1], (list, tuple)):
            veri, stil, et = (e[0], e[1]), (e[2] if len(e) > 2 else "-"), (e[3] if len(e) > 3 else None)
        else:
            veri, stil, et = (list(e) + [None, None])[:3]
        if isinstance(veri, str):
            xs = np.linspace(xlim[0], xlim[1], 800)
            with np.errstate(all="ignore"):
                ys = eval(veri, {"np": np, "x": xs, "abs": np.abs})
            ys = np.where(np.abs(ys) > 1e6, np.nan, ys)
        else:
            xs, ys = veri
        ax.plot(xs, ys, stil or "-", color="#1f4e9a", linewidth=2, label=et)
    for (x, y, et, *rest) in noktalar:
        dolu = rest[0] if rest else True
        ax.plot([x], [y], "o", color="#c0392b", markersize=6, markerfacecolor="#c0392b" if dolu else "white")
        if et:
            ax.annotate(et, (x, y), textcoords="offset points", xytext=(6, 6), fontsize=11)
    for (x, y, et) in etiketler:
        ax.text(x, y, et, fontsize=12)
    if xtik is not None:
        ax.set_xticks(xtik)
    if ytik is not None:
        ax.set_yticks(ytik)
    if esit:
        ax.set_aspect("equal")
    if tiksiz:
        ax.set_xticklabels([])
        ax.set_yticklabels([])


def cizim_cokgen(ax, koseler, kose_etiket=(), kenar_etiket=(), aci_etiket=(), ekstra_cizgi=(), dik_aci=(),
                 dolgu=None, nokta=()):
    """koseler: [(x,y),...]; kenar_etiket: [(i, j, metin)] ; aci_etiket: [(i, metin)] ; dik_aci: [i]"""
    xs = [p[0] for p in koseler] + [koseler[0][0]]
    ys = [p[1] for p in koseler] + [koseler[0][1]]
    if dolgu:
        ax.fill(xs, ys, color=dolgu, alpha=0.25)
    ax.plot(xs, ys, "-", color="black", linewidth=1.8)
    mx = sum(p[0] for p in koseler) / len(koseler)
    my = sum(p[1] for p in koseler) / len(koseler)
    for i, et in kose_etiket:
        x, y = koseler[i]
        dx, dy = x - mx, y - my
        n = math.hypot(dx, dy) or 1
        ax.text(x + 0.35 * dx / n, y + 0.35 * dy / n, et, fontsize=14, ha="center", va="center", fontweight="bold")
    for i, j, et in kenar_etiket:
        (x1, y1), (x2, y2) = koseler[i], koseler[j]
        cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
        dx, dy = cx - mx, cy - my
        n = math.hypot(dx, dy) or 1
        ax.text(cx + 0.38 * dx / n, cy + 0.38 * dy / n, et, fontsize=12, ha="center", va="center", color="#1f4e9a")
    for i, et in aci_etiket:
        x, y = koseler[i]
        ax.text(x + 0.55 * (mx - x) / (math.hypot(mx - x, my - y) or 1),
                y + 0.55 * (my - y) / (math.hypot(mx - x, my - y) or 1), et, fontsize=11, ha="center", va="center",
                color="#c0392b")
    for i in dik_aci:
        n_ = len(koseler)
        p, a, b = np.array(koseler[i]), np.array(koseler[(i - 1) % n_]), np.array(koseler[(i + 1) % n_])
        u = (a - p) / np.linalg.norm(a - p) * 0.3
        v = (b - p) / np.linalg.norm(b - p) * 0.3
        ax.plot([p[0] + u[0], p[0] + u[0] + v[0], p[0] + v[0]], [p[1] + u[1], p[1] + u[1] + v[1], p[1] + v[1]],
                color="black", linewidth=1)
    for (p1, p2, stil, et) in ekstra_cizgi:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], stil, color="black", linewidth=1.3)
        if et:
            ax.text((p1[0] + p2[0]) / 2 + 0.15, (p1[1] + p2[1]) / 2 + 0.15, et, fontsize=12, color="#1f4e9a")
    for o in nokta:                              # (x, y, metin) nokta + etiket; (x, y, metin, 0) yalnızca etiket
        x, y, et = o[:3]
        if len(o) < 4:
            ax.plot([x], [y], "o", color="black", markersize=4)
        if et:
            ax.text(x + 0.15, y + 0.15, et, fontsize=13, fontweight="bold")
    ax.set_aspect("equal")
    ax.axis("off")
    pad = 0.9
    allx = [p[0] for p in koseler] + [q[0] for c in ekstra_cizgi for q in c[:2]]
    ally = [p[1] for p in koseler] + [q[1] for c in ekstra_cizgi for q in c[:2]]
    ax.set_xlim(min(allx) - pad, max(allx) + pad)
    ax.set_ylim(min(ally) - pad, max(ally) + pad)


def cizim_cember(ax, r=2.0, noktalar=(), kirisler=(), etiket=(), merkez_et="O", dilim=None, ek_cizgi=()):
    t = np.linspace(0, 2 * np.pi, 400)
    ax.plot(r * np.cos(t), r * np.sin(t), color="black", linewidth=1.8)
    ax.plot([0], [0], "o", color="black", markersize=4)
    if merkez_et:
        ax.text(0.12, -0.28, merkez_et, fontsize=13, fontweight="bold")
    if dilim:
        a1, a2 = dilim
        tt = np.linspace(math.radians(a1), math.radians(a2), 100)
        ax.fill(np.concatenate([[0], r * np.cos(tt), [0]]), np.concatenate([[0], r * np.sin(tt), [0]]),
                color="#1f4e9a", alpha=0.25)
    pts = {}
    for (ad, aci) in noktalar:
        x, y = r * math.cos(math.radians(aci)), r * math.sin(math.radians(aci))
        pts[ad] = (x, y)
        ax.plot([x], [y], "o", color="black", markersize=4)
        ax.text(x * 1.13, y * 1.13, ad, fontsize=13, ha="center", va="center", fontweight="bold")
    pts["O"] = (0, 0)
    for (a, b) in kirisler:
        ax.plot([pts[a][0], pts[b][0]], [pts[a][1], pts[b][1]], color="black", linewidth=1.4)
    for (p, q) in ek_cizgi:
        ax.plot([p[0], q[0]], [p[1], q[1]], "--", color="black", linewidth=1.3)
    for (x, y, et) in etiket:
        ax.text(x, y, et, fontsize=12, color="#c0392b", ha="center")
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_xlim(-r * 1.35, r * 1.35)
    ax.set_ylim(-r * 1.35, r * 1.35)


def cizim_sayi_dogrusu(ax, xmin, xmax, araliklar=(), noktalar=(), isaretler=None):
    """araliklar: [(a, b, a_dolu, b_dolu, renk)] ; a/b None → sonsuz"""
    ax.plot([xmin, xmax], [0, 0], color="black", linewidth=1.5)
    ax.annotate("", xy=(xmax + 0.3, 0), xytext=(xmax, 0), arrowprops=dict(arrowstyle="->", color="black"))
    for x in (isaretler if isaretler is not None else range(int(math.ceil(xmin)), int(math.floor(xmax)) + 1)):
        ax.plot([x, x], [-0.08, 0.08], color="black", linewidth=1)
        ax.text(x, -0.3, str(x), ha="center", fontsize=11)
    for i, (a, b, ad, bd, renk) in enumerate(araliklar):
        h = 0.25 + 0.22 * i
        aa = xmin if a is None else a
        bb = xmax if b is None else b
        ax.plot([aa, bb], [h, h], color=renk, linewidth=3)
        for v, dolu in ((a, ad), (b, bd)):
            if v is not None:
                ax.plot([v], [h], "o", color=renk, markersize=8, markerfacecolor=renk if dolu else "white")
    for (x, et) in noktalar:
        ax.plot([x], [0], "o", color="#c0392b", markersize=6)
        ax.text(x, 0.18, et, ha="center", fontsize=12)
    ax.set_ylim(-0.6, 0.35 + 0.25 * max(1, len(araliklar)))
    ax.set_xlim(xmin - 0.5, xmax + 0.6)
    ax.axis("off")


def _tik_disi(ax, degerler) -> bool:
    """Değerlerden biri bile y ekseni çizgisine denk gelmiyorsa True (o zaman değerler grafiğe yazılır)."""
    tik = ax.get_yticks()
    return any(min(abs(v - t) for t in tik) > 1e-6 * max(1, abs(v)) for v in degerler)


def cizim_cubuk(ax, etiketler, degerler, xlabel="", ylabel="", baslik="", yatay=False, renkler=None, deger_yaz=False,
                ylim=None, yadim=None):
    renk = renkler or ["#1f4e9a"] * len(degerler)
    if yatay:
        ax.barh(etiketler, degerler, color=renk)
    else:
        bars = ax.bar(etiketler, degerler, color=renk, width=0.6)
        if deger_yaz:
            for b, v in zip(bars, degerler):
                ax.text(b.get_x() + b.get_width() / 2, b.get_height(), str(v), ha="center", va="bottom", fontsize=11)
    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    if baslik:
        ax.set_title(baslik, fontsize=12)
    if ylim:
        ax.set_ylim(*ylim)
    if yadim:
        lo, hi = ax.get_ylim()
        ax.set_yticks(np.arange(0, hi + 1e-9, yadim))
    if not yatay and not deger_yaz and _tik_disi(ax, degerler):
        for b, v in zip(bars, degerler):
            ax.text(b.get_x() + b.get_width() / 2, b.get_height(), str(v), ha="center", va="bottom", fontsize=11)
    ax.grid(True, axis="x" if yatay else "y", color="#dddddd")
    ax.set_axisbelow(True)
    ax.spines["right"].set_visible(False)
    ax.spines["top"].set_visible(False)
    try:      # büyük değerlerde eksende "1e6" çarpanı yerine sayının kendisi yazılsın
        ax.ticklabel_format(axis="x" if yatay else "y", style="plain", useOffset=False)
    except (AttributeError, ValueError):
        pass


def cizim_cizgi(ax, xs, seriler, xlabel="", ylabel="", baslik="", ylim=None, xtik=None, yadim=None):
    for (ys, et, stil) in seriler:
        ax.plot(xs, ys, stil or "-o", label=et, linewidth=2)
    if any(s[1] for s in seriler):
        ax.legend(fontsize=10)
    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    if baslik:
        ax.set_title(baslik, fontsize=12)
    if ylim:
        ax.set_ylim(*ylim)
    if xtik is not None:
        ax.set_xticks(xtik)
    if yadim:
        lo, hi = ax.get_ylim()
        ax.set_yticks(np.arange(max(0, math.floor(lo / yadim) * yadim), hi + yadim, yadim))      # katlara hizalı
    for (ys, et, stil) in seriler:
        if _tik_disi(ax, ys):
            for x, y in zip(xs, ys):
                ax.annotate(str(y), (x, y), textcoords="offset points", xytext=(0, 8), ha="center", fontsize=11)
    ax.grid(True, color="#dddddd")
    ax.spines["right"].set_visible(False)
    ax.spines["top"].set_visible(False)


def cizim_pasta(ax, etiketler, degerler, yuzde=True, derece=False):
    yaz = (lambda p: f"{round(p * 3.6)}°") if derece else ("%1.0f%%" if yuzde else None)
    ax.pie(degerler, labels=etiketler, autopct=yaz, startangle=90,
           colors=["#1f4e9a", "#c0392b", "#27ae60", "#f39c12", "#8e44ad", "#16a085"][:len(degerler)],
           textprops={"fontsize": 11}, wedgeprops={"edgecolor": "white"})
    ax.set_aspect("equal")


def cizim_tablo(ax, basliklar, satirlar, baslik="", genislik=None, sar_uzunluk=None):
    ax.axis("off")
    if sar_uzunluk:
        import textwrap
        hucre = [["\n".join(textwrap.wrap(str(c), sar_uzunluk)) or str(c) for c in s] for s in satirlar]
    else:
        hucre = [[str(c) for c in s] for s in satirlar]
    tb = ax.table(cellText=hucre, colLabels=basliklar, loc="center", cellLoc="center", colWidths=genislik)
    tb.auto_set_font_size(False)
    tb.set_fontsize(12)
    if sar_uzunluk:
        satir_n = [1] + [max(c.count("\n") + 1 for c in s) for s in hucre]
        h0 = min(0.075, 0.9 / max(1, sum(satir_n)))
        for (i, j), c in tb.get_celld().items():
            c.set_height(h0 * (satir_n[i] + 0.6))
    else:
        tb.scale(1, 1.6)
    for (i, j), c in tb.get_celld().items():
        if i == 0:
            c.set_facecolor("#dfe7f3")
            c.set_text_props(fontweight="bold")
    if baslik:
        ax.set_title(baslik, fontsize=12)


def cizim_venn(ax, kume_adlari, bolgeler, ikili=True, evrensel=None):
    """bolgeler: ikili için {'A':.., 'AB':.., 'B':.., 'dis':..}; üçlü için A,B,C,AB,AC,BC,ABC"""
    if ikili:
        ax.add_patch(patches.Circle((-0.6, 0), 1.2, fill=False, linewidth=2, color="#1f4e9a"))
        ax.add_patch(patches.Circle((0.6, 0), 1.2, fill=False, linewidth=2, color="#c0392b"))
        ax.text(-1.5, 1.15, kume_adlari[0], fontsize=15, fontweight="bold")
        ax.text(1.35, 1.15, kume_adlari[1], fontsize=15, fontweight="bold")
        konum = {"A": (-1.1, 0), "AB": (0, 0), "B": (1.1, 0), "dis": (2.0, -1.25)}
    else:
        for (x, y, r, renk) in ((-0.55, 0.35, 1.1, "#1f4e9a"), (0.55, 0.35, 1.1, "#c0392b"), (0, -0.6, 1.1, "#27ae60")):
            ax.add_patch(patches.Circle((x, y), r, fill=False, linewidth=2, color=renk))
        ax.text(-1.75, 1.3, kume_adlari[0], fontsize=15, fontweight="bold")
        ax.text(1.55, 1.3, kume_adlari[1], fontsize=15, fontweight="bold")
        ax.text(-0.1, -1.95, kume_adlari[2], fontsize=15, fontweight="bold")
        konum = {"A": (-0.95, 0.6), "B": (0.95, 0.6), "C": (0, -1.05), "AB": (0, 0.85), "AC": (-0.6, -0.35),
                 "BC": (0.6, -0.35), "ABC": (0, 0.05), "dis": (2.0, -1.8)}
    for k, v in bolgeler.items():
        if k in konum and v is not None:
            ax.text(*konum[k], str(v), fontsize=14, ha="center", va="center")
    if evrensel:
        ax.add_patch(patches.Rectangle((-2.4, -2.2), 4.8, 3.9, fill=False, linewidth=1.5))
        ax.text(-2.3, 1.45, evrensel, fontsize=13)
    ax.set_xlim(-2.6, 2.6)
    ax.set_ylim(-2.4, 1.9)
    ax.set_aspect("equal")
    ax.axis("off")


def cizim_akis(ax, adimlar, geri=None):
    """Basit algoritma akış şeması: [(tür, metin)] tür: 'bas','islem','karar','yaz','son'
    geri: (karar_no, hedef_no, geri_etiketi, ileri_etiketi) — döngünün geri dönüş oku"""
    n = len(adimlar)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, n * 1.25 + 0.3)
    ax.axis("off")
    for i, (tur, metin) in enumerate(adimlar):
        y = n * 1.25 - i * 1.25 - 0.4
        if tur in ("bas", "son"):
            p = patches.FancyBboxPatch((3, y - 0.35), 4, 0.7, boxstyle="round,pad=0.1,rounding_size=0.35",
                                       fc="#dfe7f3", ec="black")
        elif tur == "karar":
            p = patches.Polygon([(5, y + 0.45), (7.6, y), (5, y - 0.45), (2.4, y)], closed=True, fc="#fdebd0",
                                ec="black")
        elif tur == "yaz":
            p = patches.Polygon([(3.2, y + 0.35), (7.2, y + 0.35), (6.8, y - 0.35), (2.8, y - 0.35)], closed=True,
                                fc="#e8f6ef", ec="black")
        else:
            p = patches.Rectangle((2.6, y - 0.35), 4.8, 0.7, fc="white", ec="black")
        ax.add_patch(p)
        ax.text(5, y, guvenli_metin(metin), ha="center", va="center", fontsize=10.5 * min(1, 30 / max(1, len(metin))))
        if i < n - 1:
            ax.annotate("", xy=(5, y - 0.85), xytext=(5, y - 0.45), arrowprops=dict(arrowstyle="->"))
    if geri:
        k, h, g_et, i_et = geri
        yk, yh = n * 1.25 - k * 1.25 - 0.4, n * 1.25 - h * 1.25 - 0.4
        ax.plot([7.6, 9.1, 9.1], [yk, yk, yh], color="black", linewidth=1.2)
        ax.annotate("", xy=(7.45, yh), xytext=(9.1, yh), arrowprops=dict(arrowstyle="->"))
        ax.text(8.3, yk + 0.13, g_et, fontsize=10.5, ha="center", va="bottom", fontweight="bold")
        ax.text(5.2, yk - 0.62, i_et, fontsize=10.5, ha="left", va="center", fontweight="bold")


def cizim_kutu(ax, veri_setleri, etiketler, xlabel=""):
    """Çeyrekler okul yöntemiyle bulunur: Q1 ve Q3, medyan dışarıda bırakılan alt ve üst yarıların medyanıdır.
    Beş sayı özeti grafiğe yazılır (değerler eksenden kesin okunamayabilir)."""
    def med(x):
        x = sorted(x); m_ = len(x) // 2
        return x[m_] if len(x) % 2 else (x[m_ - 1] + x[m_]) / 2
    ist = []
    for v in veri_setleri:
        v = sorted(v); y = len(v) // 2
        ist.append(dict(whislo=v[0], q1=med(v[:y]), med=med(v), q3=med(v[-y:]), whishi=v[-1], fliers=[]))
    ax.bxp(ist, orientation="horizontal", showfliers=False, widths=0.4)
    ax.set_yticks(range(1, len(ist) + 1), etiketler)
    for i, s in enumerate(ist, 1):
        for j, a in enumerate(("whislo", "q1", "med", "q3", "whishi")):
            ust = j % 2 == 0
            ax.text(s[a], i + (0.27 if ust else -0.27), f"{s[a]:g}".replace(".", ","), ha="center", va="bottom" if ust else "top", fontsize=12)
    ax.set_xlabel(xlabel)
    ax.grid(True, axis="x", color="#dddddd")


def cizim_histogram(ax, sinirlar, frekanslar, xlabel="", ylabel="Frekans"):
    ax.bar([(sinirlar[i] + sinirlar[i + 1]) / 2 for i in range(len(frekanslar))], frekanslar,
           width=[sinirlar[i + 1] - sinirlar[i] for i in range(len(frekanslar))], edgecolor="black",
           color="#9db7e0")
    ax.set_xticks(sinirlar)
    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    if _tik_disi(ax, frekanslar):
        for i, f in enumerate(frekanslar):
            ax.text((sinirlar[i] + sinirlar[i + 1]) / 2, f, str(f), ha="center", va="bottom", fontsize=11)
    ax.grid(True, axis="y", color="#dddddd")
    ax.set_axisbelow(True)


def cizim_nokta_grafik(ax, xs, ys, xlabel="", ylabel="", dogru=None):
    ax.scatter(xs, ys, color="#1f4e9a")
    if dogru:
        a, b = dogru
        xx = np.linspace(min(xs), max(xs), 10)
        ax.plot(xx, a * xx + b, "--", color="#c0392b")
        for x, y in zip(xs, ys):
            ax.annotate(f"({x}, {y})", (x, y), textcoords="offset points", xytext=(8, -14 if a > 0 else 6), fontsize=10)
        ax.margins(x=0.14, y=0.1)
    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    ax.grid(True, color="#dddddd")


def cizim_serbest(ax, ogeler, xlim=(0, 10), ylim=(0, 7), eksen=False):
    """Genel amaçlı: [('cizgi',(x1,y1),(x2,y2),stil), ('ok',(x1,y1),(x2,y2),et), ('metin',x,y,metin,boyut),
    ('kutu',x,y,w,h,renk), ('daire',x,y,r,renk), ('poligon',[(x,y)..],renk)]"""
    for o in ogeler:
        t = o[0]
        if t == "cizgi":
            ax.plot([o[1][0], o[2][0]], [o[1][1], o[2][1]], o[3] if len(o) > 3 else "-", color="black", linewidth=1.6)
        elif t == "ok":
            ax.annotate("", xy=o[2], xytext=o[1], arrowprops=dict(arrowstyle="-|>", color=o[4] if len(o) > 4 else "#c0392b", lw=2))
            if len(o) > 3 and o[3]:
                dikey = abs(o[2][0] - o[1][0]) < abs(o[2][1] - o[1][1])      # dikey okta etiket gövdenin yanına yazılır (üstüne binmesin)
                ax.text((o[1][0] + o[2][0]) / 2 + (0.3 if dikey else 0), (o[1][1] + o[2][1]) / 2 + (0 if dikey else 0.25), guvenli_metin(o[3]), fontsize=12,
                        ha="left" if dikey else "center", va="center" if dikey else "baseline", color=o[4] if len(o) > 4 else "#c0392b")
        elif t == "metin":
            ax.text(o[1], o[2], guvenli_metin(o[3]), fontsize=o[4] if len(o) > 4 else 12, ha="center", va="center")
        elif t == "kutu":
            ax.add_patch(patches.Rectangle((o[1], o[2]), o[3], o[4], fc=o[5] if len(o) > 5 else "#dfe7f3", ec="black"))
        elif t == "elips":                       # ('elips', x, y, en, boy, renk)
            ax.add_patch(patches.Ellipse((o[1], o[2]), o[3], o[4], fc=o[5] if len(o) > 5 else "#dfe7f3", ec="black"))
        elif t == "dolgu":                       # kenarsız dikdörtgen
            ax.add_patch(patches.Rectangle((o[1], o[2]), o[3], o[4], fc=o[5], ec="none"))
        elif t == "daire":
            ax.add_patch(patches.Circle((o[1], o[2]), o[3], fc=o[4] if len(o) > 4 else "white", ec="black"))
        elif t == "poligon":
            ax.add_patch(patches.Polygon(o[1], closed=True, fc=o[2] if len(o) > 2 else "#dfe7f3", ec="black"))
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.set_aspect("equal")
    if not eksen:
        ax.axis("off")


CIZIMLER = {
    "fonksiyon": cizim_fonksiyon, "cokgen": cizim_cokgen, "cember": cizim_cember, "sayi_dogrusu": cizim_sayi_dogrusu,
    "cubuk": cizim_cubuk, "cizgi": cizim_cizgi, "pasta": cizim_pasta, "tablo": cizim_tablo, "venn": cizim_venn,
    "akis": cizim_akis, "kutu": cizim_kutu, "histogram": cizim_histogram, "nokta": cizim_nokta_grafik,
    "serbest": cizim_serbest,
}


def sekil_ciz(sekil, w=6.4, h=4.8):
    ad, kw = sekil
    fig = _fig(w, h)
    ax = fig.add_subplot(111)
    CIZIMLER[ad](ax, **kw)
    fig.tight_layout()
    return fig


def _fig_to_pil(fig) -> Image.Image:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=DPI, facecolor="white")
    plt.close(fig)
    buf.seek(0)
    return Image.open(buf).convert("RGB")


def sekil_kaydet(sekil, yol, w=6.4, h=4.8):
    img = _fig_to_pil(sekil_ciz(sekil, w, h))
    img = _sinirla(img)
    img.save(yol, format="PNG", optimize=True)


def _sinirla(img: Image.Image, en_uzun=768) -> Image.Image:
    w, h = img.size
    if max(w, h) > en_uzun:
        k = en_uzun / max(w, h)
        img = img.resize((int(w * k), int(h * k)), Image.LANCZOS)
    return img


# --------------------------------------------------------------------------------------------
# Soru sayfası (test kitabı / telefon fotoğrafı görünümü)
# --------------------------------------------------------------------------------------------
def sayfa_kaydet(yol, soru_metni, secenekler, sekil=None, r: random.Random | None = None, numara=None,
                 foto_efekt=True):
    r = r or random.Random(0)
    satirlar = []
    bas = (f"{numara}. " if numara else "")
    for i, s in enumerate(sar(guvenli_metin(soru_metni), 60)):
        satirlar.append((bas if i == 0 else "") + s)
    sec = [f"{'ABCDE'[i]}) {guvenli_metin(t)}" for i, t in enumerate(secenekler)]
    # şıklar kısa ise iki sütun
    kisa = all(_gorunur_uzunluk(x) < 24 for x in sec)
    sat_y = 0.34
    sekil_h = 4.0 if sekil else 0
    metin_h = len(satirlar) * sat_y + (3 if kisa else 5) * sat_y + 0.6
    H = min(7.6, metin_h + sekil_h + 0.4)
    W = 6.4
    fig = plt.figure(figsize=(W, H), dpi=DPI)
    y = H - 0.35
    for s in satirlar:
        fig.text(0.35 / W, y / H, s, fontsize=12.5, va="top", ha="left")
        y -= sat_y
    if sekil:
        ust = (y - 0.35) / H
        alt = (y - sekil_h + 0.45) / H          # alttaki eksen yazıları için pay bırak
        ax = fig.add_axes([0.17, alt, 0.74, ust - alt])
        ad, kw = sekil
        CIZIMLER[ad](ax, **kw)
        y -= sekil_h + 0.15
    y -= 0.12
    if kisa:
        for i, t in enumerate(sec):
            col = i % 3 if len(sec) > 4 else i % 2
            row = i // 3
            fig.text((0.35 + col * 2.05) / W, (y - row * sat_y) / H, t, fontsize=12.5, va="top")
    else:
        for t in sec:
            fig.text(0.45 / W, y / H, t, fontsize=12.5, va="top")
            y -= sat_y
    img = _fig_to_pil(fig)
    if foto_efekt:
        img = foto_yap(img, r)
    img = _sinirla(img)
    img.save(yol, format="JPEG", quality=r.randint(78, 90), optimize=True)


def foto_yap(img: Image.Image, r: random.Random) -> Image.Image:
    """Telefonla çekilmiş görünüm: hafif kağıt rengi, döndürme, gölge, gürültü, bulanıklık."""
    arr = np.asarray(img).astype(np.float32)
    kagit = np.array([r.uniform(236, 252), r.uniform(232, 248), r.uniform(220, 240)], dtype=np.float32)
    beyaz = arr.mean(axis=2, keepdims=True) > 245
    arr = np.where(beyaz, kagit, arr * 0.92 + 8)
    h, w = arr.shape[:2]
    gx = np.linspace(r.uniform(0.82, 1.0), r.uniform(0.9, 1.05), w)[None, :, None]
    gy = np.linspace(r.uniform(0.85, 1.0), r.uniform(0.9, 1.05), h)[:, None, None]
    arr = arr * gx * gy
    nrng = np.random.default_rng(r.randrange(1 << 30))
    arr = arr + nrng.normal(0, r.uniform(2, 6), arr.shape)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    aci = r.uniform(-2.2, 2.2)
    arka = tuple(int(v) for v in (r.uniform(60, 140), r.uniform(60, 130), r.uniform(50, 120)))
    img = img.rotate(aci, resample=Image.BICUBIC, expand=True, fillcolor=arka)
    if r.random() < 0.6:
        img = img.filter(ImageFilter.GaussianBlur(r.uniform(0.3, 0.8)))
    return img
