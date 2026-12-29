#!/usr/bin/env bash
# Bağımsız izleyici: 06:25'te ara paket (+ Masaüstü kopyası), 06:40'ta durum özeti; gece zinciri bitince son paket.
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
R=../veri/v120k/rapor
exec >> $R/sabah_izleyici.log 2>&1
ara=0; durum=0
while true; do
  saat=$(date +%H%M)
  if [ -f $R/bitti_10 ]; then
    for i in 1 2 3; do python paketle120k.py --masaustu && break; sleep 60; done
    python durum_yaz.py
    python -c "import ortak120k as O; O.ilerleme('SON PAKET hazır: bütün adımların öz-damıtması bitti.')"
    exit 0
  fi
  if [ $ara -eq 0 ] && [ "$saat" -ge 0625 ] && [ "$saat" -lt 1200 ]; then
    for i in 1 2 3; do python paketle120k.py --masaustu && break; sleep 60; done
    ara=1
  fi
  if [ $durum -eq 0 ] && [ "$saat" -ge 0640 ] && [ "$saat" -lt 1200 ]; then
    python durum_yaz.py; durum=1
  fi
  sleep 120
done
