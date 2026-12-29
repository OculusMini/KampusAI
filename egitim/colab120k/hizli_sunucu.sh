#!/usr/bin/env bash
# Öz-damıtma için hızlı yerel sunucu: aynı qwen3.5:4b (Ollama'nın indirdiği dosya), örnekleme ekran kartında, çok yuva.
# YUVA=24 bash hizli_sunucu.sh   (127.0.0.1:18080; durdurmak için bu süreci kapatın)
K="$LOCALAPPDATA/Programs/Ollama/lib/ollama"; B="$USERPROFILE/.ollama/models/blobs"
Y=${YUVA:-24}
export PATH="$(cygpath -u "$K"):$(cygpath -u "$K")/cuda_v13:$PATH"
export GGML_BACKEND_PATH="$K\\cuda_v13\\ggml-cuda.dll"
exec "$K/llama-server.exe" --model "$B\\sha256-a9d0a3e1d8c91732a3812becd31f8d4a8ff57414903f226306069f0437e2ac50" \
  --mmproj "$B\\sha256-e56a899b1540860385465756dd308c84417410b94dbc1c380adffd20a921ca60" \
  --port 18080 --host 127.0.0.1 --offline --no-webui -ngl 99 -c $((Y * 3072)) -np "$Y" --flash-attn on -b 2048 -ub 1024 \
  ${EK_AYAR:--bs} --jinja --reasoning off --log-verbosity 3
