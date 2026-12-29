"""Şablon kaydı: aileler (soru üreten fonksiyonlar) ve formları → özgün şablon listesi."""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Callable


class Tekrar(Exception):
    """Üretilen parametre uygun değil; yeniden dene."""


@dataclass
class Sablon:
    id: str
    ders: str
    sinif: int
    unite: str
    kazanim_kodu: str
    kazanim: str
    aile: str
    form: int
    fn: Callable
    tur: str            # "metin" | "gorsel"
    gorsel_tipi: str    # "" | "sekil" | "foto"
    varyasyon: int


class Kayit:
    def __init__(self, ders: str, onek: str):
        self.ders = ders
        self.onek = onek
        self.aileler: list[dict] = []

    def aile(self, *, kod: str, sinif: int, unite: str, kazanim: str, formlar: int, sekil: tuple = ()):
        """formlar: form sayısı (0..formlar-1). sekil: şekilli (görsel) formların numaraları."""
        def deco(fn):
            self.aileler.append(dict(fn=fn, ad=fn.__name__, kod=kod, sinif=sinif, unite=unite, kazanim=kazanim,
                                     formlar=formlar, sekil=set(sekil)))
            return fn
        return deco

    def sablonlar(self, *, toplam: int, gorsel: int, varyasyon: int, baslangic: int = 1) -> list[Sablon]:
        """Tam olarak `toplam` şablon döndürür; `gorsel` tanesi görsel (önce şekilli formlar, eksik kalırsa
        metin formlarından deterministik seçilenler 'foto' olur)."""
        adaylar = []
        for a in self.aileler:
            for f in range(a["formlar"]):
                adaylar.append((a, f, "sekil" if f in a["sekil"] else ""))
        if len(adaylar) < toplam:
            raise SystemExit(f"{self.ders}: {len(adaylar)} form var, {toplam} gerekli")
        # fazla form varsa en çok formu olan ailelerden kırp (şekilli formlar korunur)
        r = random.Random(self.onek + "-kirp")
        while len(adaylar) > toplam:
            sayac = {}
            for a, f, t in adaylar:
                sayac[a["ad"]] = sayac.get(a["ad"], 0) + 1
            en = max(sayac, key=lambda k: (sayac[k], k))
            secenek = [x for x in adaylar if x[0]["ad"] == en and not x[2]]
            if not secenek:
                secenek = [x for x in adaylar if x[0]["ad"] == en]
            adaylar.remove(secenek[-1])
        sekilli = [x for x in adaylar if x[2] == "sekil"]
        if len(sekilli) > gorsel:
            raise SystemExit(f"{self.ders}: {len(sekilli)} şekilli form, görsel kotası {gorsel}")
        eksik = gorsel - len(sekilli)
        metinler = [x for x in adaylar if not x[2]]
        r2 = random.Random(self.onek + "-foto")
        # fotoya çevrilecekleri ailelere yayarak seç
        r2.shuffle(metinler)
        metinler.sort(key=lambda x: x[1])            # yüksek form numaraları sona: fotoya önce onlar çevrilir
        foto_liste = metinler[-eksik:] if eksik > 0 else []
        foto_anah = {(x[0]["ad"], x[1]) for x in foto_liste}
        sonuc = []
        for i, (a, f, t) in enumerate(adaylar):
            tip = "sekil" if t == "sekil" else ("foto" if (a["ad"], f) in foto_anah else "")
            sonuc.append(Sablon(id=f"{self.onek}-{baslangic + i:04d}", ders=self.ders, sinif=a["sinif"],
                                unite=a["unite"], kazanim_kodu=a["kod"], kazanim=a["kazanim"], aile=a["ad"], form=f,
                                fn=a["fn"], tur="gorsel" if tip else "metin", gorsel_tipi=tip, varyasyon=varyasyon))
        return sonuc
