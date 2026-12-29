#!/usr/bin/env bash
# Gece zinciri: Adım 5 → 10 öz-damıtma kapanışları sırayla; hata alan adım 3 kez yeniden denenir (kaldığı yerden sürer).
# Adım betiği henüz yoksa (09, 10 hazırlanıyor) 6 saate kadar bekler. Bitmiş adımlar rapor/bitti_<adim> işaretiyle atlanır.
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8 HIZLI_SUNUCU=http://127.0.0.1:18080 PARALEL=36 OD_MAXTOK=650 OD_DENEME=2
R=../veri/v120k/rapor
exec >> $R/gece_zinciri.log 2>&1
log() { python -c "import ortak120k as O, sys; O.ilerleme(sys.argv[1])" "$1"; }
log "GECE ZİNCİRİ başladı (Adım 5→10, hata olursa yeniden dener)."
for a in 05 06 07 08 09 10; do
  [ -f $R/bitti_$a ] && continue
  bekle=0
  while [ ! -f adim${a}_kapanis.sh ] && [ $bekle -lt 72 ]; do sleep 300; bekle=$((bekle+1)); done
  [ -f adim${a}_kapanis.sh ] || { log "GECE ZİNCİRİ: adim${a}_kapanis.sh hazır değil, zincir durdu."; exit 1; }
  for deneme in 1 2 3; do
    curl -s -m 10 $HIZLI_SUNUCU/health | grep -q ok || { log "Hızlı sunucu yanıt vermiyor, yeniden başlatılıyor."; (YUVA=36 bash hizli_sunucu.sh > $R/hizli_sunucu.log 2>&1 &); sleep 90; }
    if bash adim${a}_kapanis.sh >> $R/kapanis_adim$a.log 2>&1; then touch $R/bitti_$a; break; fi
    log "GECE ZİNCİRİ: Adım $a denemesi $deneme başarısız; 60 sn sonra kaldığı yerden yeniden deneniyor."
    sleep 60
  done
done
log "GECE ZİNCİRİ bitti."
