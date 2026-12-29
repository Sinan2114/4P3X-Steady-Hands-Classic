// 4P3X AI™ · © 2026 Kyzel Kreates™
const jobs = [
  ['Tick-tock'],
  ['Love bug'],
  ['Star struck'],
  ['Daydream'],
  ['Lucky clover'],
  ['Flat battery'],
  ['Daisy knee'],
  ['Disco gem'],
  ['Loose wheel'],
  ['Hot foot'],
];
let retro = true;
function inkBoard(ctx, mood = 0, headOnly = false, who = person) {
  const look = cast[who];
  who = look.base ?? who;
  const c = ctx,
    ink = '#192035',
    w = '#fff9e6',
    gold = '#ffca26',
    red = look.trim,
    wine = '#a72b27',
    blue = '#1467a4',
    sky = '#77d8eb',
    deep = '#174170',
    aqua = look.shirt,
    skin = look.skin,
    shade = [
      '#e77754',
      '#733622',
      '#f98d63',
      '#934523',
      '#e7825b',
      '#562624',
      '#c46541',
      '#66282b',
      '#d96644',
      '#a15b2f',
    ][who],
    hair = look.hair,
    shine = '#b8572e';
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function draw(o, fill, stroke = ink, width = 6) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(o);
    }
    if (stroke && width) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(o);
    }
  }
  const path = (d, ...a) => draw(new Path2D(d), ...a);
  function oval(x, y, rx, ry, f, s = ink, b = 6, turn = 0) {
    let p = new Path2D();
    p.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    draw(p, f, s, b);
  }
  function box(x, y, u, v, r, ...a) {
    let p = new Path2D();
    p.roundRect(x, y, u, v, r);
    draw(p, ...a);
  }
  function stroke(d, color = ink, width = 5) {
    path(d, null, color, width);
  }
  function label(txt, x, y, size, color = ink, max = 280, outline = null, weight = 5) {
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 ' + size + 'px Head, sans-serif';
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = weight;
      c.strokeText(txt, x, y, max);
    }
    c.fillStyle = color;
    c.fillText(txt, x, y, max);
    c.restore();
  }
  function star(x, y, n, b, a, rot, f, s = ink, line = 5) {
    const t = new Path2D();
    for (let j = 0; j < 2 * n; j++) {
      let r = j % 2 ? a : b,
        v = (j * Math.PI) / n + rot;
      t.lineTo(x + Math.cos(v) * r, y + Math.sin(v) * r);
    }
    t.closePath();
    draw(t, f, s, line);
  }
  function half(svg, color, r = 1.6, d = 9) {
    c.save();
    c.clip(new Path2D(svg));
    c.fillStyle = color;
    const pat = document.createElement('canvas');
    pat.width = d * 2;
    pat.height = d * 2;
    const t = pat.getContext('2d');
    t.fillStyle = color;
    t.beginPath();
    for (let i of [0.5, 1.5]) {
      t.moveTo(i * d + r, i * d);
      t.arc(i * d, i * d, r, 0, Math.PI * 2);
    }
    t.fill();
    c.fillStyle = c.createPattern(pat, 'repeat');
    c.fillRect(0, 0, 1000, 1600);
    c.restore();
  }

  function portrait() {
    if (who) {
      const p = who;
      if (p === 1)
        path(
          'M330 336L280 318L324 253L282 245L321 171L290 174L354 63L335 49L428 48L450 12L556 46' +
            'L615 23L610 56L693 70L670 125L722 145L682 226L715 289L644 353Z',
          hair,
          ink,
          8
        );
      else if (p === 2 || p === 8) {
        for (let j = 0; j < 11; j++) {
          let a = j * 0.347 - 0.15;
          oval(
            500 - 158 * cos(a),
            209 - 138 * sin(a),
            57,
            62,
            p === 8 && j % 2 ? '#f68622' : hair,
            ink
          );
        }
      } else if (p === 7)
        path(
          'M312 393Q273 55 490 63Q723 35 675 331L697 395L618 370L617 401H378L365 361Z',
          hair,
          ink,
          8
        );
      else if (p === 9) star(500, 184, 18, 214, 148, -1.5, hair, ink, 8);
      else oval(500, 208, 182, 167, hair, ink, 8);
      if (p === 6 && (look.id < 10 || [7, 8].includes(worldOf(look.id)))) {
        oval(500, 215, 210, 194, '#d9edff', ink, 8);
        oval(500, 215, 192, 178, deep, ink, 6);
      }
      for (let k of [-1, 1]) {
        oval(500 + 155 * k, 262, 32, 42, skin, ink, 7, k * 0.25);
        oval(500 + 166 * k, 265, 10, 19, shade, null);
        if ([2, 7].includes(p)) {
          oval(500 + 172 * k, 308, 12, 20, gold, ink, 5);
        }
      }
      const broad = [1, 3, 5, 9].includes(p);
      path(
        broad
          ? 'M345 242Q333 100 493 90Q673 103 656 241L645 333Q623 406 531 411L454 407Q369 397 352 324Z'
          : 'M345 221C346 32 664 57 655 229L649 301Q620 404 501 413Q379 408 351 313Z',
        skinLight(c, skin, shade),
        ink,
        8
      );
      path(
        'M349 212Q363 282 395 334Q441 405 574 389Q484 437 401 373Q346 339 349 212Z',
        '#8f25253b',
        null
      );
      if (look.id < 10) {
        if (p === 1) {
          path(
            'M327 202L361 85L500 61L638 77L689 234L607 150L621 197L541 141L562 174L458 143L473 170' +
              'L394 144L350 222Z',
            hair,
            ink,
            8
          );
          stroke('M321 135Q470 54 671 127', red, 34);
          stroke('M321 133Q470 52 671 125', w, 5);
          path('M643 110L702 38L687 105L717 153Z', red, ink);
        }
        if (p === 2) {
          for (let [x, y] of [
            [365, 139],
            [428, 105],
            [508, 105],
            [587, 109],
            [643, 144],
          ]) {
            oval(x, y, 49, 46, hair, ink, 6);
            oval(x - 4, y - 5, 35, 24, aqua, ink, 4, 0.4);
            stroke('M' + (x - 16) + ' ' + (y - 12) + 'l18 12', w, 9);
          }
        }
        if (p === 3) {
          path(
            'M337 186Q304 86 417 58Q523 -5 647 99L671 189L620 145Q578 164 527 134Q506 162 437 133L391 143Z',
            hair,
            ink,
            7
          );
          stroke('M363 120L399 90M380 131L416 101', gold, 7);
        }
        if (p === 4) {
          path(
            'M349 177L332 122Q275 100 321 57Q349 37 394 56Q410 9 456 40Q526 -10 590 43' +
              'Q692 11 683 111L645 175Q497 131 349 177Z',
            w,
            ink,
            8
          );
          stroke('M395 92L414 131M572 90L554 123', shade, 5);
          stroke('M342 161Q500 121 655 162', red, 20);
        }
        if (p === 5) {
          path('M328 174Q313 24 502 38Q667 42 674 169L634 182Q524 144 328 174Z', aqua, ink, 7);
          path('M342 159Q610 101 691 150Q696 185 540 166Z', red, ink);
          label('PIT CREW', 500, 96, 52, w, 180);
        }
        if (p === 6) {
          path(
            'M339 205Q338 51 507 60Q643 56 665 210L614 156L518 137L421 175L439 140L376 161Z',
            hair,
            ink,
            8
          );
          for (let k of [-1, 1]) box(478 + k * 184, 191, 44, 96, 14, red, ink, 7);
          stroke('M349 128Q396 53 482 48', w, 15);
        }
        if (p === 7) {
          path('M332 191Q378 47 496 82Q658 60 660 206L532 136Q484 191 384 176Z', hair, ink, 7);
          box(370, 15, 252, 122, 16, '#362156', ink, 7);
          box(374, 88, 244, 36, 3, red, ink, 5);
          box(303, 121, 390, 32, 16, '#362156', ink, 8);
          star(493, 107, 5, 34, 16, -1.57, gold);
        }
        if (p === 8) {
          path('M427 149L499 36L572 149Z', aqua, ink);
          oval(499, 43, 27, 24, gold);
          stroke('M417 146Q502 126 583 146', red, 19);
        }
        if (p === 9) {
          path(
            'M337 199L300 120L381 171L360 145L434 152L381 205Z M667 199L701 120L627 171L645 145L569 152L614 205Z',
            hair,
            ink,
            7
          );
        }
      } else path('M340 187Q321 57 494 65Q682 47 662 196L591 135L522 155L389 139Z', hair, ink, 7);
      for (let k of [-1, 1]) {
        c.save();
        c.translate(500, 0);
        c.scale(k, 1);
        oval(111, 302, 33, 19, p === 8 ? red : '#ec52675d', null);
        if (p === 9) {
          oval(69, 242, 62, 58, '#aff4f2', ink, 8);
          stroke('M18 221L47 205', w, 8);
        }
        if (look.id < 10 && (p === 8 || p === 1))
          star(69, 245, 5, 65, 32, -1.6, p === 8 ? w : '#d9e9ff', ink, 4);
        if (mood === 1 || (mood === 2 && k > 0)) stroke('M25 254Q72 212 109 253', ink, 10);
        else {
          oval(66, 244, 43, 37, w, ink, 6);
          oval(57, 246, 18, 26, ink, null);
          oval(52, 233, 7, 9, '#fff', null);
          if (p === 2 || p === 7) stroke('M102 231L123 214M107 240L129 231', ink, 6);
        }
        stroke(mood === 1 ? 'M20 207Q51 166 105 182' : 'M22 197Q76 172 109 201', ink, 10);
        c.restore();
      }
      oval(500, 281, 23, 17, p === 8 ? gold : shade, ink, 5);
      oval(491, 275, 8, 4, w, null);
      if (
        (look.id < 10 && (p === 5 || p === 9)) ||
        [12, 15, 16, 23, 29, 32, 33, 36, 38, 40, 49, 55, 62, 65, 68, 72, 79, 83, 89, 99].includes(
          look.id
        )
      )
        path(
          'M499 307C469 285 451 328 405 308Q432 355 499 326Q570 356 598 307Q553 324 499 307Z',
          hair,
          ink,
          4
        );
      if (mood === 1) {
        oval(502, 354, 30, 33, ink, ink, 5);
        oval(501, 369, 20, 12, '#fa6767', null);
      } else {
        path('M433 333Q506 356 566 329Q555 386 504 388Q460 388 433 333Z', ink, ink, 6);
        path('M442 339Q504 359 559 335L550 353Q505 370 452 354Z', w, null);
        path('M479 376Q506 358 534 376Q510 390 479 376Z', '#fa6663', null);
      }
      if (p === 3) stroke('M601 292L637 283', w, 9);
      return;
    }

    path(
      'M334 263 Q289 249 311 210 Q278 173 313 147 Q299 104 343 92 Q342 53 391 57 ' +
        'Q417 15 455 51 Q480 9 523 45 Q561 16 591 57 C625 41 664 71 650 101 Q700 112 682 154 ' +
        'Q722 173 690 223 Q715 267 662 271 Q663 325 614 304 L366 311 Q294 307 334 263Z',
      hair,
      ink,
      9
    );
    path(
      'M314 147 Q295 109 343 92 Q342 53 391 57 Q417 15 455 51 Q480 9 523 45 Q561 16 591 57 ' +
        'C625 41 664 71 650 101 C588 48 397 118 314 147Z',
      shine,
      null
    );
    stroke(
      'M327 151 Q340 124 365 140 Q359 100 391 107 M400 74 Q418 60 438 80 M596 84 ' +
        'Q623 67 639 102 M319 195 Q329 184 341 196 M648 162 Q679 160 678 180',
      ink,
      5
    );
    for (let k of [-1, 1]) {
      c.save();
      c.translate(500, 0);
      c.scale(k, 1);
      oval(154, 279, 37, 46, skin, ink, 7, 0.29);
      stroke('M155 274 Q179 244 178 273 Q177 295 162 295 M161 286 Q169 270 181 273', wine, 4);
      oval(166, 316, 20, 22, red, ink, 6);
      oval(160, 309, 7, 5, w, null);
      c.restore();
    }
    path(
      'M348 201 Q345 125 484 121 Q647 104 654 217 L650 292 C683 342 607 404 519 412 C433 421 322 366 349 302Z',
      skinLight(c, skin, shade),
      ink,
      8
    );
    path(
      'M356 201 Q365 143 416 157 Q372 184 369 247 Q354 349 468 390 Q541 418 632 353 ' +
        'Q598 401 516 408 C437 415 331 362 352 302Z',
      shade,
      null
    );
    path(
      'M348 217 Q320 158 360 121 Q519 59 650 129 Q691 171 651 224 Q617 217 611 159 ' +
        'Q594 207 544 183 L557 150 Q520 192 456 164 Q411 205 390 167 Q387 207 348 217Z',
      hair,
      ink,
      7
    );
    stroke(
      'M389 165 Q403 125 438 147 M460 162 Q464 141 491 145 M556 151 Q570 142 583 157 M611 156 Q641 152 641 181',
      shine,
      6
    );
    path('M328 169 Q500 66 676 168 L673 122 Q502 30 329 125Z', aqua, ink, 8);
    stroke('M333 146 Q498 49 671 144', w, 9);
    star(503, 107, 5, 37, 18, -1.57, gold, ink, 5);

    for (let k of [-1, 1]) {
      c.save();
      c.translate(500, 0);
      c.scale(k, 1);
      oval(103, 303, 39, 21, '#f58064', null);
      for (let [x, y] of [
        [91, 296],
        [108, 308],
        [119, 293],
      ])
        oval(x, y, 3.75, 3.75, ink, null);
      const shut = mood === 1 || (mood === 2 && k === 1);
      if (mood === 1) stroke('M25 214 Q66 195 106 201', ink, 9);
      else stroke(k < 0 ? 'M28 202 Q63 170 108 195' : 'M27 205 Q70 198 103 186', ink, 9);
      if (shut) {
        stroke('M25 253 Q69 220 110 254 M105 250 L121 236 M105 247 L118 262', ink, 9);
        if (mood === 1) stroke('M44 270 L76 264', wine, 4);
      } else {
        oval(64, 245, 49, 42, '#fffdf1', ink, 6, -0.16);
        oval(46 - k * 6, 243, 20, 29, ink, null);
        oval(47 - k * 6 - 6 * k, 231, 7, 9, w, null);
        stroke('M104 225 L119 208 M110 235 L130 224', ink, 6);
      }
      c.restore();
    }
    path('M491 253 Q499 263 482 273 C452 296 493 314 523 297 Q544 280 514 274', shade, ink, 5);
    oval(490, 280, 10, 5, '#ffe2a3', null);
    if (mood === 1) {
      oval(503, 350, 36, 37, ink, ink, 4);
      oval(505, 367, 22, 12, '#fb746d', null);
      stroke('M427 344 L450 328 M557 351 L574 332', ink, 5);
    } else {
      path('M423 322 Q494 346 573 315 Q561 380 503 384 Q451 381 423 322Z', ink, ink, 5);
      path('M432 328 Q511 351 566 321 L557 343 Q492 362 446 349Z', w, null);
      path('M475 371 Q496 353 535 372 Q515 385 475 371Z', '#fd7570', null);
      stroke('M412 333 Q413 316 433 314 M566 307 Q582 310 586 321', ink, 5);
    }
  }
  function dressed() {
    if (mood === 1 && data.pref.motion !== 2) {
      for (let j = 0; j < 11; j++) {
        const x = 302 + j * 39,
          y = 80 + Math.abs(j - 5) * 11;
        const a = new Path2D();
        a.moveTo(x - 12, y + 25);
        a.lineTo(x + (j - 5) * 4, 6 + (j % 2) * 22);
        a.lineTo(x + 28, y + 12);
        a.closePath();
        draw(a, hair, ink, 5);
      }
    }
    portrait();
    if (look.id >= 10) wardrobe(c, look, mood, { path, stroke, star, oval, label, box });
    if (mood === 2) {
      for (let [x, y] of [
        [307, 108],
        [637, 49],
        [696, 292],
        [322, 338],
      ])
        star(x, y, 4, 27, 9, 0, gold, ink, 4);
      label('HA!', 615, 324, 41, '#fffbd7', 82, ink, 7);
    }
    if (mood === 1)
      for (let k of [-1, 1]) {
        c.save();
        c.translate(500, 0);
        c.scale(k, 1);
        stroke('M172 62L189 24L192 57L219 28', gold, 10);
        c.restore();
      }
  }
  if (headOnly) {
    dressed();
    c.restore();
    return;
  }
  c.fillStyle = look.bg;
  c.fillRect(0, 0, 1000, 1600);
  half('M0 0H1000V1600H0Z', '#d080202e', 2.1, 9);

  box(12, 12, 976, 1576, 40, null, ink, 6);
  box(23, 23, 954, 1554, 31, null, w, 6);
  box(205, 114, 610, 1450, 192, '#e0952c', ink, 7);
  box(191, 105, 618, 1436, 177, aqua, ink, 7);
  box(208, 118, 581, 1403, 180, sky, ink, 4);
  half('M210 228L784 228V1399H210Z', '#2377a62e', 1.8, 8);
  for (let y of [478, 856, 1242]) stroke('M215 ' + y + 'H783', deep, 4);
  path(
    'M264 124Q322 93 493 122Q692 86 741 119Q759 212 725 288Q741 367 719 433Q620 440 520 418' +
      'Q382 443 274 423Q253 384 271 309Q243 229 264 124Z',
    w,
    ink,
    7
  );
  stroke(
    'M271 146L310 173M273 155L295 187 M732 136L690 169M722 387L688 363 M271 386L312 366',
    blue,
    5
  );

  for (let k of [-1, 1]) {
    c.save();
    c.translate(500, 0);
    c.scale(k, 1);
    path(
      'M16 988 Q34 1130 33 1258 Q28 1365 69 1437 L202 1420 Q179 1388 206 1328 ' +
        'Q211 1259 197 1220 Q214 1142 195 1010Z',
      skin,
      ink,
      8
    );
    path(
      'M20 1016Q29 1176 38 1282 Q36 1377 66 1410L88 1408Q54 1352 63 1277L53 1038L191 1063L194 1017Z',
      shade,
      null
    );
    stroke('M128 1220Q178 1211 186 1244M151 1227L164 1230 M37 1242L50 1253', wine, 4);
    path('M51 1400L199 1384L219 1481L69 1498Z', w, ink, 7);
    stroke('M61 1414L198 1397M65 1433L200 1415', red, 10);
    path(
      'M64 1451 Q120 1428 172 1441 L197 1463 Q264 1431 302 1489 L300 1521 Q237 1559 75 1541 Q57 1511 64 1451Z',
      red,
      ink,
      8
    );
    path('M223 1462 Q294 1441 305 1506 L245 1519 Q254 1497 223 1462Z', w, ink, 5);
    path('M68 1512 Q180 1533 302 1496 L310 1525 Q211 1568 70 1545Z', w, ink, 6);
    stroke('M159 1451L187 1475 M180 1453L209 1470 M195 1466L217 1485', w, 10);
    star(119, 1482, 5, 28, 13, -1.5, gold, ink, 3);
    if (!who)
      for (let x of [110, 242]) {
        oval(x, 1547, 24, 24, ink, ink, 3);
        oval(x, 1547, 12, 12, gold, null);
      }

    path(
      'M231 542 Q337 513 368 662 Q410 740 382 813 Q366 851 365 897 Q400 947 376 1003 ' +
        'Q369 1039 352 1022 L351 986 Q341 1052 319 1034 L315 986 Q303 1045 286 1024 L284 977 ' +
        'Q265 1026 250 995 L264 932 Q233 972 216 955 Q208 941 232 909 L275 865 ' +
        'Q266 780 240 747 Q225 722 206 649Z',
      skin,
      ink,
      7
    );
    path(
      'M226 599L351 575L362 626L241 656L266 729Q290 794 290 864L258 889L279 865Q265 772 241 743Z',
      shade,
      null
    );
    stroke(
      'M375 802L355 819M311 944Q324 954 339 946M276 954L283 977 M312 973L315 989 M347 971L352 987',
      wine,
      4
    );
    path('M265 843L372 860L365 902L258 889Z', k < 0 ? red : blue, ink, 6);
    stroke('M268 865L365 879', w, 8);
    c.restore();
  }
  path('M298 898Q471 918 696 892L719 1032L522 1047L499 1000L482 1049L279 1033Z', deep, ink, 9);
  stroke('M298 995L468 1010M536 1009L702 995', gold, 12);
  stroke('M299 1014L473 1029 M528 1029L703 1014', red, 11);
  path(
    'M445 400L432 439 Q285 422 212 462 Q151 504 138 578 L286 626 L304 588 L289 920 ' +
      'Q497 940 711 916 L696 596 L713 628 L867 581 Q819 444 735 440 L571 433 L560 387Z',
    aqua,
    ink,
    9
  );
  path('M300 568L346 610L343 905L655 911L685 594L706 906Q513 937 296 912Z', '#1783a8', null);
  half('M222 488Q278 516 286 613L163 565Z M686 505L801 536L850 579L718 613Z', '#146289', 2.2, 8);
  stroke('M155 552L286 597 M713 596L845 552', w, 17);
  stroke('M161 532L282 575 M716 576L835 535', red, 12);
  stroke('M299 892Q516 908 700 890', w, 10);
  path('M422 433L451 411L557 397L581 442Q499 552 422 433Z', w, ink, 7);
  path('M448 382L441 435Q496 496 558 434L551 373Z', skin, ink, 6);
  path('M443 428Q486 460 553 426L551 397L450 395Z', shade, null);
  path('M317 698L461 673L442 705L682 664L680 701L408 740L428 713L315 728Z', gold, ink, 4);
  stroke('M495 533L498 645 M498 757L499 866', deep, 6);
  if (who) {
    if ([1, 7].includes(who))
      path('M417 432L500 574L580 434L639 456L500 641L361 456Z', deep, ink, 6);
    if ([2, 4, 5, 9].includes(who)) {
      path(
        'M343 449L383 443L397 509L602 509L619 443L656 449L666 883L337 883Z',
        who === 5 ? deep : w,
        ink,
        6
      );
      stroke('M450 774H547V849H450Z', red, 7);
    }
    if (who === 3 && look.id < 10) {
      for (let i = 0; i < 4; i++) box(329 + i * 94, 519, 44, 358, 2, w, null);
      label('10', 500, 700, 145, ink, 145, w, 12);
    }
    if (who === 6 && (look.id < 10 || worldOf(look.id) >= 7)) {
      box(302, 475, 398, 417, 51, w, ink, 7);
      box(379, 683, 242, 63, 11, deep, ink, 6);
      for (let j = 0; j < 5; j++) box(391 + j * 47, 696, 31, 35, 5, j % 2 ? red : gold);
    }
    if (who === 8 && look.id < 10) {
      for (let j = 0; j < 4; j++)
        for (let n = 0; n < 6; n++)
          oval(350 + j * 92, 531 + n * 62, 22, 22, (j + n) % 2 ? w : gold, ink, 3);
    }
    if ([7, 8, 9, 2].includes(who))
      path('M397 423L500 459L600 423L595 508L500 475L401 508Z', red, ink, 7);
    if (look.id >= 10) {
      const marker =
        [0, 4, 8, 12, 14, 18, 19, 3, 24, 20][worldOf(look.id)] ??
        (worldOf(look.id) * 7) % emblems.length;
      c.save();
      c.translate(500, 695);
      oval(0, 0, 62, 62, ink, w, 7);
      c.scale(2.1, 2.1);
      c.translate(-24, -24);
      stroke(emblems[marker][1], gold, 4);
      c.restore();
    }
    if ([1, 3, 5, 6, 7, 9].includes(who))
      for (let k of [-1, 1]) {
        c.save();
        c.translate(500, 0);
        c.scale(k, 1);
        path(
          'M24 1035L203 1029L200 1385L59 1409L34 1301Z',
          who === 6 ? w : who === 3 ? gold : deep,
          ink,
          7
        );
        stroke('M178 1040L178 1372', red, 11);
        c.restore();
      }
    box(325, 925, 350, 83, 15, ink, w, 6);
    label(look.name.toUpperCase(), 500, 964, 60, gold, 330);
  }
  dressed();

  const notes = [
    [134, 406, 'M216 445L270 484L339 539'],
    [866, 406, 'M784 445L730 484L659 534'],
    [157, 1092, 'M249 1061L252 1043L220 1029L215 881L328 815'],
    [844, 1092, 'M755 1060L750 1044L782 1029L790 885L668 816'],
    [125, 646, 'M155 681L162 691'],
    [873, 646, 'M848 687L841 700'],
    [139, 1203, 'M224 1185L315 1149'],
    [857, 1203, 'M774 1177L682 1146'],
    [134, 1358, 'M220 1359L317 1323'],
    [864, 1358, 'M779 1359L683 1323'],
  ];
  for (const [i, [x, y, lead]] of notes.entries()) {
    stroke(lead, w, 11);
    stroke(lead, ink, 4.7);
    let name = jobs[i][0].toUpperCase(),
      cash = tokens[i].value + ' PTS';
    c.save();
    c.translate(x, y);
    c.rotate(x < 500 ? -0.069 : 0.064);
    box(-103, -41, 206, 55, 12, ink, ink, 4);
    box(-105, -45, 206, 55, 12, w, ink, 4.5);
    label(name, -3, -16, 37, ink, 185);
    box(-63, 7, 126, 37, 12, red, ink, 4);
    label(cash, 0, 26, 30, w, 110);
    c.restore();
  }

  c.save();
  c.translate(156, 162);
  c.rotate(-0.148);
  for (const [txt, y, sz] of [
    ['STEADY', -42, 86],
    ['HANDS', 28, 94],
  ]) {
    label(txt, 6, y + 10, sz, ink, 234, ink, 19);
    label(txt, 0, y, sz, red, 234, ink, 20);
    label(txt, 0, y, sz, red, 234, w, 10);
  }
  if (look.id > 0 && !look.theme.startsWith('4P3X ')) {
    box(-105, 81, 196, 34, 9, ink, ink, 3);
    label(look.theme.toUpperCase(), -7, 99, 27, w, 178);
  } else {
    printStudio(c, -11, 129, 96);
  }
  c.restore();
  star(860, 162, 13, 122, 85, -1.53, red, ink, 6);
  star(860, 162, 13, 107, 72, -1.53, gold, null);
  label('BUZZ!', 861, 290, 60, red, 213, ink, 14);
  label('BUZZ!', 861, 290, 60, red, 213, w, 7);
  for (let [x, y, d] of [
    [91, 75, 20],
    [714, 63, 22],
    [87, 533, 29],
    [915, 525, 30],
    [69, 845, 24],
    [935, 839, 23],
    [325, 415, 19],
    [690, 411, 15],
    [73, 1473, 31],
    [931, 1462, 33],
  ]) {
    star(x, y, 4, d, d * 0.32, -1.45, w, ink, 4);
  }
  stroke('M241 314l-32 2 M232 347l-27 18M751 336l32 14 M737 363l21 19', ink, 6);
  c.restore();
}

function retroBoard(s, body, cut, outline, stud) {
  let print = document.createElement('canvas'),
    scale = 0.8;
  print.width = 1000 * scale;
  print.height = 1600 * scale;
  const gc = print.getContext('2d', { alpha: false, willReadFrequently: true });
  gc.scale(scale, scale);
  const tex = new T.CanvasTexture(print);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 2;
  let mood = 0,
    disposed = false;
  const role = person;
  function repaint() {
    if (disposed || role !== person) return;
    inkBoard(gc, 0);
    tex.needsUpdate = true;
  }
  repaint();
  if (document.fonts)
    document.fonts
      .load('700 37px Head')
      .then(repaint)
      .catch(() => {});
  const V2 = (a, b) => new T.Vector2(a, -b),
    border = [V2(-5, -8), V2(-5, 8), V2(5, 8), V2(5, -8)];
  const holes = tokens.map((o) => o.hole.map(([x, y]) => V2(o.x + x * o.scale, o.z + y * o.scale)));
  let inds = T.ShapeUtils.triangulateShape(border, holes).flat(),
    pts = [],
    uv = [];
  for (let { x, y } of border.concat(...holes)) {
    pts.push(x, 0.459, -y);
    uv.push(0.5 + x / 10, 0.5 + y / 16);
  }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(inds);
  g.computeVertexNormals();
  let art = mesh(
    body,
    new T.MeshBasicMaterial({
      map: tex,
      side: T.DoubleSide,
      color: 0xffffff,
    }),
    g,
    0,
    0,
    0
  );
  art.name = 'printed insert';

  const mask = document.createElement('canvas');
  mask.width = 448;
  mask.height = 422;
  const mc = mask.getContext('2d', { willReadFrequently: true });
  mc.translate(-276, 0);
  const face = new T.CanvasTexture(mask);
  face.colorSpace = T.SRGBColorSpace;
  const patch = mesh(
    s,
    new T.MeshBasicMaterial({ map: face, alphaTest: 0.38 }),
    new T.PlaneGeometry(4.48, 4.22),
    0,
    0.462,
    -5.89
  );
  patch.rotation.x = -PI / 2;
  patch.visible = false;

  let desk = document.createElement('canvas');
  desk.width = 760;
  desk.height = 620;
  let c = desk.getContext('2d', { willReadFrequently: true }),
    seed = 98765;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  c.fillStyle = '#aa623b';
  c.fillRect(0, 0, 760, 620);
  for (let j = 0; j < 5; j++) {
    let y = 124 * j;
    c.fillStyle = ['#9d572d', '#a95e34', '#96502b', '#9e562d', '#a95e32'][j];
    c.fillRect(0, y, 760, 124);
    for (let i = 0; i < 390; i++) {
      let z = rnd() * 124;
      let a = rnd() * 2 * Math.PI;
      c.beginPath();
      for (let x = 0; x <= 760; x += 10) {
        let ang = (x / 760) * 2 * Math.PI;
        c.lineTo(
          x,
          y +
            z +
            sin(z * 0.045 + ang + j) * 2.9 +
            sin(z * 0.061 + ang * 2 + j) * 1.42 +
            sin(ang * 3 + a) * 1.2
        );
      }
      c.lineWidth = rnd() * 1.45 + 0.24;
      c.strokeStyle = i % 3 === 0 ? '#571c0f17' : '#f2bb6b12';
      c.stroke();
    }
    c.fillStyle = '#4d230e99';
    c.fillRect(0, y, 760, 1.3);
    c.fillStyle = '#ffd59247';
    c.fillRect(0, y + 2, 760, 1);
  }
  const wood = new T.CanvasTexture(desk);
  wood.colorSpace = T.SRGBColorSpace;
  wood.wrapS = wood.wrapT = T.RepeatWrapping;
  wood.repeat.set(4, 4);
  mesh(
    s,
    new T.MeshBasicMaterial({ map: wood }),
    new T.PlaneGeometry(92, 76),
    0,
    -1.17,
    0
  ).rotation.x = -Math.PI / 2;
  const pad = document.createElement('canvas');
  pad.width = 288;
  pad.height = 440;
  const ct = pad.getContext('2d');
  ct.shadowBlur = 17;
  ct.shadowColor = '#210d06';
  ct.fillStyle = '#210d06';
  ct.beginPath();
  ct.roundRect(25, 27, 238, 386, 14);
  ct.fill();
  const map = new T.CanvasTexture(pad);
  map.colorSpace = T.SRGBColorSpace;
  mesh(
    s,
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.83, depthWrite: false }),
    new T.PlaneGeometry(13.31, 20.8),
    0.09,
    -1.14,
    0.86
  ).rotation.x = -Math.PI / 2;

  const scarlet = person ? parseInt(cast[person].trim.slice(1), 16) : 0xea2922,
    claret = 0x9e161c,
    night = 0x4e161e;
  block(body, night, 0, -0.779, 0.51, 10.938, 0.61, 18.03, 0.253);
  block(body, claret, 0, -0.596, 0.498, 11.065, 0.691, 18.156, 0.275);
  block(body, 0x700f16, 0, -0.305, 0.5, 11.086, 0.095, 18.13, 0.044);
  block(body, scarlet, 0, -0.173, 0.5, 11.098, 0.411, 18.171, 0.202);
  function frame(w, h, insideW, insideH, alt, depth, tint, bevel) {
    let p = outline(0, 0.5, w, h, 0.44);
    p.holes.push(outline(0, 0.5, insideW, insideH, 0.168));
    cut(body, tint, p, alt, depth, bevel);
  }
  frame(10.906, 17.99, 10.326, 17.36, 0.056, 0.421, scarlet, 0.085);
  frame(10.41, 17.433, 10.027, 17.043, 0.056, 0.339, claret, 0.051);

  block(body, scarlet, 0, 0.226, 8.628, 10.218, 0.421, 1.185, 0.143);
  const outer = outline(0, 0, 10.19, 16.18, 0.132);
  outer.holes.push(outline(0, 0, 9.967, 15.968, 0.095));
  cut(body, 0xaa1f15, outer, 0.397, 0.061, 0.022);
  for (let k of [-1, 1]) for (let j of [-7.98, 8.977]) stud(k * 5.255, j, 0.592, 0.109);

  block(body, 0x92141a, 0, 0.454, 8.558, 9.706, 0.064, 0.911, 0.031);
  block(body, 0xb8201e, 0, 0.483, 8.55, 9.472, 0.058, 0.807, 0.027);
  cyl(body, 0x371f1d, -4.086, 0.542, 8.55, 0.34, 0.13);
  cyl(body, steel, -4.086, 0.622, 8.55, 0.245, 0.13);
  cyl(body, 0x171b22, -4.086, 0.69, 8.55, 0.163, 0.08);
  const parked = group(s);
  const cable = 0x101220;
  stroke3(
    parked,
    cable,
    [
      [-4.09, 0.7, 8.56],
      [-4.362, 0.74, 8.152],
      [-3.51, 0.75, 8.084],
      [-2.976, 0.718, 8.701],
      [-2.216, 0.709, 8.981],
      [-1.573, 0.734, 8.711],
      [-0.313, 0.731, 8.603],
    ],
    0.069,
    true,
    36
  );
  for (let i = 0; i < 4; i++)
    block(parked, cable, -0.619 + i * 0.095, 0.708, 8.6, 0.072, 0.195, 0.188, 0.029);
  for (let k of [-1, 1]) {
    let half = group(parked, -0.28, 0.704, 8.59);
    half.rotation.y = -k * 0.065;
    block(half, 0xb6bbc2, 2.052, 0, k * 0.045, 4.118, 0.173, 0.104, 0.048);
    block(half, 0xeff3ef, 2.032, 0.08, k * 0.052, 3.991, 0.043, 0.082, 0.02);
    block(half, 0xf13e24, 1.442, 0.034, k * 0.115, 1.964, 0.258, 0.184, 0.078);
    for (let i = 0; i < 12; i++)
      block(half, 0xff8235, 0.651 + i * 0.14, 0.168, k * 0.115, 0.039, 0.043, 0.166, 0.016);
    rod(half, steel, [4.066, 0, k * 0.054], [4.411, 0, -k * 0.123], 0.071);
    block(body, scarlet, 2.652, 0.617, 8.564 + 0.356 * k, 0.288, 0.228, 0.111, 0.047);
  }
  block(parked, steel, -0.135, 0.723, 8.6, 0.466, 0.242, 0.304, 0.107);
  cyl(parked, snow, -0.125, 0.849, 8.6, 0.098, 0.039);
  weld(parked);

  let x = 3.6,
    z = -6.38;
  cyl(body, 0x241c24, x, 0.491, z, 0.761, 0.095);
  cyl(body, 0xffede1, x, 0.553, z, 0.649, 0.087);
  cyl(body, 0x7f1913, x, 0.608, z, 0.584, 0.085);
  const lamp = oval(s, 0xe3181c, x, 0.649, z, 0.531, 0.324, 0.531, 0, true, 26);
  lamp.material.shininess = 61;
  oval(body, 0xffdfcf, x - 0.159, 0.929, z - 0.163, 0.126, 0.032, 0.078, 0, false);
  const flare = glow(s, 0xff4523, x, 1.061, z, 3.429, 0);
  const noseLight = noseIndicator(s, 0, 0.514, -5.16, 0.365);
  noseLight.rotation.x = -PI / 2;
  return {
    disposePrint() {
      disposed = true;
    },
    lamp,
    flare,
    parked,
    head: {
      react(_time, fault, won) {
        noseLight.visible = !!fault;
        let wanted = fault ? 1 : won ? 2 : 0;
        if (wanted !== mood) {
          mood = wanted;
          patch.visible = mood !== 0;
          if (mood) {
            mc.clearRect(276, 0, 448, 422);
            inkBoard(mc, mood, true);
            face.needsUpdate = true;
          }
        }
      },
    },
  };
}
