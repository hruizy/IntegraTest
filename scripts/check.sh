#!/bin/sh
# Compila les dues edicions i comprova tipus i proves unitàries alhora.
mkdir -p .shots
npx tsc --noEmit > .shots/tsc.log 2>&1 & A=$!
npx vite build > .shots/web.log 2>&1 & B=$!
npx vite build --mode portable > .shots/portable.log 2>&1 & C=$!
npx vitest run > .shots/unit.log 2>&1 & D=$!
R=0
wait $A || { R=1; head -40 .shots/tsc.log; }
wait $B || { R=1; tail -30 .shots/web.log; }
wait $C || { R=1; tail -30 .shots/portable.log; }
wait $D || { R=1; tail -60 .shots/unit.log; }
grep -E "Tests " .shots/unit.log
exit $R
