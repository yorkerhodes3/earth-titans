"use strict";
const AtlasBoard = (() => {
  const {lanes} = AtlasData;
  const grid = `<defs><pattern id="grid" width="38" height="32" patternUnits="userSpaceOnUse"><path d="M38 0H0V32" fill="none" stroke="#36514a" stroke-width=".7"/></pattern><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" stroke="#49665a" stroke-width=".7"/></pattern></defs>
    <rect x="14" y="12" width="772" height="285" fill="url(#grid)" rx="4"/>`;
  // Original schematic coastlines: spatial orientation, not borders or real trading routes.
  const land = `M65 72 92 55 130 60 160 43 198 47 217 61 237 55 260 65 239 91 218 96 209 117 182 124 169 143 179 158 196 168 183 170 158 156 143 138 118 130 112 108 90 98 99 84 73 91Z
    M202 167 222 162 251 177 277 188 269 207 252 221 247 242 230 270 218 277 219 246 208 226 202 203 192 185Z
    M263 38 292 27 322 34 312 55 285 69 271 55Z M339 92 350 82 356 88 350 98Z
    M361 104 373 86 393 81 396 63 412 48 423 51 410 75 425 79 444 66 458 69 485 53 509 57 527 44 567 50 592 44 628 58 652 54 683 65 721 71 706 85 681 88 665 103 648 104 658 117 634 121 624 140 606 139 593 158 582 148 570 159 583 181 573 184 554 166 546 146 529 148 515 169 506 164 494 138 477 137 464 126 444 141 433 135 428 117 412 113 400 123 387 110Z
    M358 118 381 113 407 125 426 128 440 151 457 161 451 176 435 182 427 204 409 228 393 226 382 207 381 188 370 176 350 174 338 154 342 133Z
    M455 203 461 189 466 192 461 211Z M601 168 608 159 614 178Z M627 140 635 125 640 128 634 142Z
    M565 191 587 192 605 198 599 202 579 199Z M619 184 630 179 644 190 635 195Z
    M604 222 615 211 633 211 648 199 654 208 664 203 679 222 682 238 666 250 644 241 627 242 614 250 598 243Z
    M685 255 690 250 692 257 686 263Z M714 252 721 240 724 242 719 255 707 267 703 264Z`;
  const origins = [[383,73],[530,136],[147,109],[241,211]], end = [432,169];
  const arcs = ["M383 73 Q444 88 432 169","M530 136 Q483 105 432 169","M147 109 Q290 38 432 169","M241 211 Q337 239 432 169"];
  const text = (x,y,s,fill="#c9ded2",size=11,anchor="start") => `<text x="${x}" y="${y}" fill="${fill}" font-family="ui-monospace,Consolas,monospace" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const packet = (d,color,delay) => `<circle class="shipment" r="3.5" fill="${color}"><animateMotion path="${d}" dur="2.6s" begin="${delay}s" repeatCount="1" fill="freeze"/></circle>`;
  function earth(active, arrived) {
    let s = `<path d="${land}" fill="#2a493e" stroke="#52725e" stroke-width="1.3"/><path d="${land}" fill="url(#hatch)"/>`;
    for (const i of [0,1,2,3].filter(i => i !== active).concat(active)) {
      const {color,short} = lanes[i], [x,y] = origins[i], strong = i === active;
      s += `<path d="${arcs[i]}" fill="none" stroke="${color}" opacity="${strong ? 1 : .7}" stroke-width="${strong ? 2.7 : 1.4}" ${strong ? "" : 'stroke-dasharray="4 4"'}/>`;
      if (arrived && arrived[i] > 0) s += packet(arcs[i],color,0);
      s += `<circle cx="${x}" cy="${y}" r="${strong ? 8 : 5}" fill="#132f2b" stroke="${color}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="${color}"/>`;
      s += text(x+10,y-9,`0${i+1} ${short.toUpperCase()}`,color,12);
    }
    return s + `<circle cx="${end[0]}" cy="${end[1]}" r="12" stroke="#e1f3a5" fill="none"/><circle cx="432" cy="169" r="5" fill="#e1f3a5"/><path d="m440 178 31 39h30" fill="none" stroke="#e1f3a5"/>`+text(506,222,"MERIDIAN BASIN","#e1f3a5",13);
  }
  function render(active,report) {
    return `<svg viewBox="0 0 800 315" role="img" aria-label="Four resource routes into Meridian Basin; ${lanes[active].name} selected. Exact quantities in cargo table.">${grid}${earth(active,report?.routed)}${text(23,30,"PLATE A / ROUTE NETWORK","#91ac9c",10)}${text(773,290,"SCHEMATIC / NOT TO SCALE","#91ac9c",10,"end")}</svg>`;
  }
  return {render};
})();
