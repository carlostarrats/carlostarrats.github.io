#!/bin/zsh
# AdaptiveShop take. Assumes agent-browser session is signed in, viewport 1440x900.
OUT=${1:-/private/tmp/claude-501/s/008283370254/scratchpad/rec/as/take.webm}
A=https://app.adaptiveshop.ai
SHOP=/shop/dfa359fd-4055-479e-a899-c783d950d7b5
ab() { agent-browser "$@" >/dev/null 2>&1 }
# smooth window scroll to Y over roughly Y/STEP*16ms
# scroll window to Y at SPEED px per 16ms (either direction)
scroll() { ab eval "(()=>{let y=window.scrollY;const t=$1,v=Math.abs($2),d=t>y?1:-1;const id=setInterval(()=>{y+=d*v;if((d>0&&y>=t)||(d<0&&y<=t)){y=t;clearInterval(id)}window.scrollTo(0,y)},16)})()"; }
hide_email() { ab eval "(()=>{const fix=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/@icloud|carlostarrats@/i.test(n.nodeValue))n.nodeValue='Account'}};fix();new MutationObserver(fix).observe(document.body,{subtree:true,childList:true,characterData:true})})()"; }
go() { ab eval "document.querySelector('a[href=\"$1\"]').click()"; ab wait 150; hide_email; ab wait 300; hide_email; }

ab open $A/dashboard; ab wait 2500; hide_email; ab eval "window.scrollTo(0,0)"
ab record start $OUT
ab wait 1500
scroll 1500 5; ab wait 5500
ab eval "window.scrollTo(0,0)"; go /inventory; ab wait 2500
scroll 1100 5; ab wait 4500
ab eval "window.scrollTo(0,0)"; go /dashboard/link-performance; ab wait 2500
scroll 900 5; ab wait 4000
ab eval "window.scrollTo(0,0)"; go /dashboard/advisor; ab wait 2500
ab click textarea; ab wait 400
ab keyboard type "Which products are getting the most traffic?" ; ab wait 600
ab press Enter; ab wait 12000
ab open $A$SHOP; ab wait 3000
scroll 1400 5; ab wait 5000
scroll 0 8; ab wait 3500
ab find role button click --name "Edit Shop"; ab wait 2000
ab find role button click --name "Header Layout"; ab wait 1800
ab find role button click --name "Shop Layout Style"; ab wait 2200
ab find role button click --name "Cancel"; ab wait 1200
for d in demo-1 demo-3 demo-4 demo-5 demo-6; do
  ab open $A/shop/$d; ab wait 2500
  scroll 1200 6; ab wait 3800
done
ab record stop
echo done
