#!/bin/sh
# Proves del grup en línia, ara bloquejat, contra Supabase local (cal «npx supabase start»).
KEY=$(npx supabase status -o json 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s.slice(s.indexOf('{'))).PUBLISHABLE_KEY))")
VITE_GRUP_EN_LINIA=1 VITE_SUPABASE_URL=http://127.0.0.1:54321 VITE_SUPABASE_KEY=$KEY npx vite build --outDir dist-grup > .shots/grup.log 2>&1 || { tail -20 .shots/grup.log; exit 1; }
GRUP=1 PUBLISHABLE=$KEY npx playwright test --project=escriptori "$@"
