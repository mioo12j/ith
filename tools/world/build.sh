#!/bin/bash
# build.sh name... : bakes scenes side by side, then writes the shared texture file
cd "$(dirname "$0")"; PY=${PYTHON:-python3}; [ -f libbake.so ] || gcc -O3 -march=native -fopenmp -shared -fPIC bake.c -o libbake.so -lm
job(){ case $1 in hero) $PY isl_hero.py 48;; clouds) $PY isl_clouds.py;; train) $PY train.py;; cast) $PY cast.py;; ride) $PY ride.py;; walk) $PY walk.py;; via*) $PY via.py ${1#via};; quiz|ideas|speaking|utsav) $PY isl_b.py $1;; d_*) $PY dio.py ${1#d_};; *) $PY isl_a.py $1;; esac; }
export -f job; export PY; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'job {} 2>&1 | grep -v "^blocks" | tail -12'; $PY -c "from vox import *; packtex()"
