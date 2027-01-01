;(() => {
  'use strict';

  // Rasterize directly to whole grains. No antialiasing between sand colours.
  const [red, ruby, peach, amber, gold, flame, indigo, ink, blue, aqua, mint, sky,
         pink, berry, rose, ivory, white] = [
    '#ff4047', '#ce2042', '#ff7256', '#ffad20', '#ffdb36', '#fe7617',
    '#2738ad', '#182868', '#395be9', '#00cdd9', '#65eeed', '#0098ce',
    '#ff66af', '#ed3491', '#ffa3cc', '#fff4d7', '#fffdfa'
  ];
  const W = 192, H = 108;

  function studio(ctx) {
    const box = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const band = (color, y) => box(color, 0, y, W, H - y);
    const disk = (color, x, y, w, h = w) => {
      for (let j = -h; j <= h; j++) {
        const r = Math.floor((w + .5) * Math.sqrt(1 - (j / (h + .5)) ** 2));
        box(color, x - r, y + j, 2 * r + 1, 1);
      }
    };
    function poly(color, ...p) {
      for (let y = 0; y < H; ++y) {
        const row = [];
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          if ((p[i + 1] > y) === (p[j + 1] > y)) continue;
          const t = (y + .5 - p[i + 1]) / (p[j + 1] - p[i + 1]);
          row.push(Math.round(p[i] + t * (p[j] - p[i])));
        }
        row.sort((a, b) => a - b);
        for (let i = 0; i < row.length; i += 2)
          box(color, row[i], y, row[i + 1] - row[i], 1);
      }
    }
    function line(color, size, ...p) {
      for (let i = 2; i < p.length; i += 2) {
        const x = p[i - 2], y = p[i - 1], dx = p[i] - x, dy = p[i + 1] - y;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        for (let k = 0; k <= steps; k++)
          box(color, Math.round(x + dx * k / steps), Math.round(y + dy * k / steps), size, size);
      }
    }
    function shine(x, y, c = white, s = 3) {
      box(c, x - s, y, 2 * s + 1, 1);
      box(c, x, y - s, 1, 2 * s + 1);
      if (s > 2) box(c, x - 1, y - 1, 3, 3);
    }
    function cloud(x, y, c, s = 1) {
      disk(c, x + s, y - s * 2, 6 * s, 5 * s);
      disk(c, x - 6 * s, y, 5 * s, 3 * s);
      disk(c, x + 7 * s, y, 4 * s, 3 * s);
      box(c, x - s * 14, y + 1, 28 * s, 2 * s);
    }
    return {box, band, disk, poly, line, shine, cloud};
  }

  function reef(ctx) {
    const {box, band, disk, poly, line, shine} = studio(ctx);
    band(mint, 0);
    poly(aqua, 0,9, 30,15, 61,10, 100,14, 161,6, 192,12, 192,108, 0,108);
    poly(mint, 20,9, 38,10, 13,41, 3,40);
    poly(mint, 163,4, 176,8, 124,60);
    poly(sky, 0,50, 34,63, 70,72, 108,62, 156,69, 192,41, 192,108, 0,108);
    poly(blue, 0,76, 22,72, 90,93, 127,85, 168,79, 192,52, 192,108, 0,108);
    for (const [x,y,r,c] of [[14,23,5,aqua],[29,16,3,mint],[158,37,6,aqua],[169,22,4,aqua],[164,11,2,aqua],[53,79,3,blue]]) {
      disk(white,x,y,r); disk(c,x,y,r-1); disk(mint,x+1,y+1,r-2);
      box(white,x-1,y-r+1,2,2);
    }
    for (const [x,y] of [[47,27],[14,51],[180,30],[150,70],[126,17]]) shine(x,y);
    // Fan tail, dorsal and pelvic fins.
    poly(ink, 69,53, 40,35, 32,35, 26,43, 24,62, 29,73, 41,76, 70,62);
    poly(flame, 67,56, 40,39, 34,39, 29,49, 29,62, 33,70, 41,71);
    poly(amber, 53,51, 37,42, 32,47, 32,57, 51,58, 33,62, 37,67, 55,61);
    poly(ink, 59,43, 72,22, 85,16, 100,16, 117,32);
    poly(flame, 65,41, 76,24, 84,20, 98,20, 110,33);
    poly(amber, 75,34, 82,22, 93,21, 100,30);
    poly(ink, 76,66, 116,72, 105,89, 90,92);
    poly(flame, 85,75, 109,76, 102,86, 92,88);
    // Rounded tiger-striped body.
    disk(ink,100,54,46,29);
    disk(red,100,54,42,26);
    disk(amber,102,49,39,21);
    disk(gold,101,40,26,9);
    poly(ink, 65,37, 76,31, 72,49, 73,63, 80,79, 69,76, 62,61, 62,48);
    poly(ivory, 67,39, 72,36, 69,50, 70,65, 74,74, 69,70, 65,60, 65,48);
    poly(ink, 96,27, 114,29, 107,43, 106,60, 114,81, 94,82, 86,67, 86,49);
    poly(ivory, 98,29, 109,30, 103,44, 103,63, 109,79, 96,79, 89,65, 89,49);
    poly(mint, 91,66, 104,67, 109,79, 96,79);
    box(white,98,33,6,3);
    disk(ink,121,49,10,12); disk(white,122,48,7,9);
    disk(ink,124,49,6,8); disk(white,122,45,2);
    disk(peach,119,63,5,3);
    line(ink,2, 127,61, 130,64, 135,64, 140,60);
    poly(ink, 90,52, 96,56, 91,68, 79,73, 73,68, 71,59, 78,54);
    poly(flame, 89,55, 92,57, 89,65, 80,69, 76,66, 75,60, 81,56);
    poly(gold, 88,56, 78,61, 77,59, 81,56);
    // Coral forest in the foreground.
    for (const [x,y,s] of [[9,63,1],[39,83,1],[175,54,-1],[150,80,-1]]) {
      for (const [c,w,d] of [[indigo,10,2],[berry,8,0],[pink,5,0]]) {
        line(c,w, x,y+d, x,105, x+13*s,107);
        line(c,w, x,y+21+d, x+11*s,y+15+d, x+11*s,y+9+d);
        line(c,w, x,y+27+d, x-12*s,y+17+d, x-12*s,y+12+d);
      }
      disk(rose,x+2,y,2);disk(rose,x+2+11*s,y+9,2);
    }
    poly(ink, 0,84, 31,96, 64,93, 104,104, 161,95, 192,83, 192,108, 0,108);
    for (const [x,y,r] of [[9,103,19],[32,106,12],[63,106,7],[172,105,10],[190,99,16]]) {
      disk(berry,x,y,r);disk(pink,x-3,y-2,r-3);disk(rose,x-3,y-4,r-6);
    }
    box(mint,77,96,9,2);box(mint,120,92,7,2);
  }

  function orbit(ctx) {
    const {box,band,poly,disk,line,shine,cloud} = studio(ctx);
    band(ink,0);
    poly(indigo, 0,21, 54,40, 106,27, 192,0, 192,108, 0,108);
    poly(blue, 0,62, 66,64, 110,49, 192,19, 192,108, 0,108);
    for (const [x,y] of [[9,13],[71,21],[80,43],[118,7],[171,11],[161,54],[184,40],[22,64],[119,79],[55,7],[143,71]])
      shine(x,y, x%2 ? mint : white, 2 + x%4);
    for (let i=0; i<44; i++) box(i%2 ? rose : mint, i*59%191, i*i*7%79,2,1);
    disk(berry,38,31,22);disk(peach,37,29,20);disk(amber,35,28,18);
    poly(gold,18,23, 32,16, 48,13, 51,17, 30,22, 18,28);
    poly(flame,18,34, 55,22, 57,28, 20,39);
    line(rose,3, 18,32, 4,41, 5,45, 15,45, 39,39, 58,31, 72,21, 70,17, 56,18);
    line(ivory,2, 5,43, 19,42, 45,34, 61,27, 71,20);
    for (let i=0; i<6; i++){
      cloud(8+i*39,[87,101,94,104,93,78][i],berry,2);
    }
    band(berry,94);
    for (let i=0; i<6; i++)cloud(6+i*37,[96,101,101,107,98,85][i],pink,2);
    band(pink,100);
    cloud(7,103,rose,2);cloud(185,100,rose,3);
    // Glowing exhaust.
    poly(red, 80,61, 34,83, 47,83, 0,108, 48,108, 63,94, 59,100, 95,77);
    poly(amber, 79,64, 51,80, 56,82, 15,108, 36,108, 62,88, 64,91, 91,74);
    poly(gold, 78,65, 36,102, 90,73);
    poly(white, 78,63, 53,89, 89,72);
    // Swept fins.
    poly(ink, 117,33, 95,30, 80,31, 51,61, 72,57, 87,61, 102,61);
    poly(red, 105,36, 84,35, 63,55, 78,52, 93,54);
    line(peach,2, 71,49, 86,36, 96,36);
    poly(ink, 108,58, 114,74, 109,96, 143,72, 145,57, 139,39);
    poly(ruby, 114,60, 120,73, 116,87, 139,69, 140,49);
    poly(red, 117,59, 123,70, 120,81, 136,68, 137,48);
    poly(ink, 84,49, 70,58, 90,85, 109,72);
    poly(aqua, 84,53, 76,59, 91,79, 103,71);
    // Spacecraft.
    poly(ink, 76,51, 98,28, 120,17, 142,11, 171,9, 164,30, 150,50, 128,66, 99,81);
    poly(sky, 80,51, 100,31, 123,20, 144,15, 165,13, 160,29, 145,50, 124,64, 100,76);
    poly(mint, 80,51, 100,31, 123,20, 144,15, 165,13, 154,36, 137,53, 99,73);
    poly(ivory, 80,51, 100,31, 123,20, 144,15, 165,13, 141,40, 93,67);
    poly(white, 83,52, 100,32, 132,19, 141,18, 103,39, 87,54);
    poly(ruby, 131,18, 149,15, 166,12, 160,30, 148,46, 145,34, 139,26);
    poly(red, 131,18, 150,14, 165,12, 150,36, 143,27);
    line(peach,2, 139,19, 156,15);
    disk(ink,121,40,13);
    disk(sky,121,40,10); disk(aqua,119,39,8);disk(mint,117,38,6);
    line(white,2, 115,38, 119,34);
    poly(ink, 99,51, 114,48, 107,63, 74,82, 73,75);
    poly(red, 102,54, 108,53, 104,60, 79,77);
    shine(153,19,white,3);
  }

  function beacon(ctx) {
    const {box,band,disk,poly,line,shine,cloud} = studio(ctx);
    band(berry,0);band(pink,8);band(rose,22);band(peach,43);band(amber,54);
    disk(gold,68,50,38);
    disk(ivory,68,50,33);
    box(gold,35,48,69,4);box(gold,39,58,63,5);
    for(const [x,y,w] of [[9,20,24],[5,30,51],[36,26,12],[85,33,32],[157,12,20],[169,24,25]])box(rose,x,y,w,2);
    for(const [x,y] of [[70,31],[46,38],[83,21],[158,42]])line(ink,2,x-5,y-2,x,y+1,x+5,y-2);
    poly(indigo, 0,46, 16,45, 28,54, 38,54, 55,65, 97,65, 119,52, 192,37, 192,74, 0,74);
    band(blue,65);
    poly(sky, 0,71, 78,65, 159,67, 192,75, 192,108, 0,108);
    for(let y=68;y<108;y+=5){
      const n=(y-66)>>1,x=58-n+(y*7)%9;
      box(amber,x,y,n*2+16,4);box(gold,x+1,y,n+10,2);
      box(ivory,x+6,y,n+4,1);
    }
    for (let j=0;j<32;j++) box(j%3?aqua:mint, (j*39)%169,67+(j*13)%41,7+j%19,1+j%2);
    poly(ink, 74,108, 95,91, 104,90, 108,80, 128,74, 165,67, 184,68, 192,74, 192,108);
    poly(indigo,88,108, 101,95, 122,92, 146,87, 129,103);
    poly(indigo,150,108, 177,82, 192,83, 192,108);
    // Keeper's cottage and the tower's basalt foot.
    box(ink,142,54,36,25);box(ivory,144,57,31,16);
    poly(ruby,135,59,145,45,169,45,181,59);
    poly(red,140,56,146,47,166,47,174,56);
    box(ink,159,62,6,11);box(amber,161,64,2,5);
    box(ink,168,62,4,6);
    poly(ink,90,81,100,73,157,71,173,81,163,88,107,91);
    poly(ink,113,26,142,26,151,81,103,81);
    poly(ivory,116,29,139,29,147,78,107,78);
    poly(rose,132,28,139,29,147,78,136,78);
    poly(red,114,39,140,39,142,50,112,50);
    poly(ruby,133,39,140,39,142,50,134,50);
    poly(red,110,62,144,62,146,73,108,73);
    poly(ruby,135,62,144,62,146,73,136,73);
    box(ink,118,68,9,10);disk(ink,122,68,4);
    box(flame,120,68,3,10);box(ink,121,53,4,6);box(ink,121,32,4,5);
    box(ink,107,24,41,5);box(ink,113,12,29,14);
    box(gold,117,15,21,9);box(white,120,15,9,9);
    box(ink,122,15,2,9);box(ink,132,15,2,9);
    box(ink,126,2,3,9);
    poly(ink,107,15,121,5,134,5,148,15);
    poly(red,113,13,122,7,133,7,142,13);
    line(ink,2,107,26,107,20,113,20);line(ink,2,146,26,146,20,140,20);
    shine(119,19,white,5);
    // Rolling foam.
    poly(aqua,0,87,26,90,49,100,103,101,125,94,165,92,192,84,192,108,0,108);
    for (const [x,y] of [[5,89],[23,96],[106,104],[137,97],[168,95],[191,86]]) {
      cloud(x,y,ivory);cloud(x,y+4,mint);cloud(x,y+8,sky);
    }
    box(blue,19,104,62,4);box(mint,35,102,49,2);
  }

  function balloon(ctx) {
    const {box,band,disk,poly,line,shine,cloud} = studio(ctx);
    band(blue,0);band(sky,8);band(aqua,26);band(mint,60);
    disk(gold,153,35,18);disk(ivory,153,35,14);
    for (const [x,y,s] of [[15,31,2],[50,16,1],[176,56,2],[124,70,1],[37,51,1]]) {
      cloud(x,y,mint,s); cloud(x,y-4,white,s);
    }
    poly(blue,0,73,26,51,57,83,77,65,116,80,146,49,179,71,192,56,192,108,0,108);
    poly(white,12,63,26,51,40,65,31,62,30,66,23,59);
    poly(white,131,65,146,49,162,60,150,59,147,64,141,60);
    poly(indigo,0,96,40,68,84,96,123,90,166,62,192,86,192,108,0,108);
    for(let i=0;i<8;i++){
      const y=[85,94,92,99,103,95,91,83][i];
      cloud(i*28,y,pink,2);cloud(i*28,y+6,rose,2);cloud(i*28,y+13,ivory,2);
    }
    band(ivory,104);
    // Balloon envelope with nested gores.
    for(const [x,y,k] of [[74,62,84],[110,62,100],[92,68,92]])
      line(ink,2,x,y,k,82);
    const gore = (c,w,top,b) =>
      poly(c,92-w,32,92-w*.92,20,92-w*.68,11,92-w*.42,top+2,92,top,
           92+w*.42,top+2,92+w*.68,11,92+w*.92,20,92+w,32,92+w*.96,43,
           92+w*.76,54,92+w*.46,65,92+w*.27,b,92-w*.27,b,
           92-w*.46,65,92-w*.76,54,92-w*.96,43);
    gore(ink,40,2,73);
    gore(ruby,37,5,70);
    gore(amber,30,5,70);
    gore(gold,28,5,65);
    gore(red,21,5,70);
    gore(pink,18,6,65);
    gore(ivory,9,6,70);
    poly(peach,56,32,60,21,68,12,77,9,66,25,65,39,61,51,57,43);
    line(white,2,61,28,63,22,69,15);
    line(rose,2,78,25,80,17,85,10);
    line(ink,2,55,38,64,46,73,38,82,46,91,38,100,46,110,38,119,46,128,38);
    for(const x of [65,83,101,120]){
      disk(ink,x,47,4);disk(gold,x,47,3);box(white,x-1,45,2,2);
    }
    box(ink,80,68,25,5);box(amber,83,69,19,2);
    box(ink,80,80,25,6);box(ink,82,86,21,9);
    box(amber,82,82,21,2);box(flame,84,86,17,7);
    for(let i=0;i<3;i++)box(gold,86+5*i,87,3,4);
    for(const [x,y] of [[22,46],[159,17],[117,79],[59,59],[38,10]])shine(x,y);
  }

  function sprint(ctx) {
    const {box,band,disk,poly,line,shine} = studio(ctx);
    band(aqua,0);band(mint,23);band(gold,43);
    disk(amber,142,37,32);disk(gold,142,37,27);
    for (const [x,y,w] of [[0,10,58],[34,17,45],[0,28,71],[96,15,24],[134,23,36],[159,34,33]])
      box(ivory,x,y,w,2);
    poly(peach,0,47,43,33,62,45,127,53,173,31,192,36,192,68,0,68);
    poly(berry,0,49,44,42,83,57,140,53,192,43,192,70,0,70);
    for(const [x,y] of [[171,42],[11,39]]) {
      line(indigo,4,x+9,64,x+8,y+10,x,y);
      for(let i=-2;i<=2;i++)
        poly(indigo,x,y,x+9*i,y-11+2*i*i,x+7*i+4,y-6+2*i*i,x+9*i+4,y-1+2*i*i);
    }
    band(sky,65);band(indigo,70);band(blue,84);
    box(white,0,76,64,3);box(white,166,76,26,3);box(mint,12,90,84,2);
    box(ink,0,96,192,12);
    for(let i=0;i<24;i++)box(ivory,i*8,96+i%2*6,8,6);
    // Front-engine coupe.
    disk(ink,103,84,81,7);
    poly(ink, 18,53,52,48,76,29,88,26,116,26,126,30,147,48,168,52,
          179,60,182,80,171,84,25,84,17,75);
    poly(red,22,56,57,50,78,32,90,29,115,29,125,33,145,52,165,55,
          176,61,178,78,24,80,20,70);
    poly(ruby,23,65,101,67,122,64,171,63,178,78,24,80);
    poly(peach,27,56,55,51,147,51,171,58,103,57,56,59,28,63);
    poly(ink,60,52,80,33,90,31,115,31,125,36,141,52);
    poly(sky,70,49,83,36,90,34,100,34,95,49);
    poly(aqua,101,49,106,34,115,34,123,39,135,49);
    poly(mint,107,49,113,34,120,37,115,49);
    poly(mint,73,48,86,36,94,34,82,48);
    line(ink,2,97,53,92,69,89,74);
    box(ink,106,55,9,3);box(white,89,29,26,2);
    box(gold,23,57,11,6);box(white,23,57,8,3);
    poly(ink,149,57,172,58,178,66,153,66);
    poly(gold,153,59,171,60,175,64,155,64);
    box(white,155,59,11,4);
    box(ink,157,70,22,5);box(aqua,160,72,15,1);
    poly(ink,20,54,11,42,43,42,42,47,32,47,31,53);
    box(red,16,44,24,2);
    box(amber,69,75,52,3);box(white,70,74,47,2);
    for (const x of [51,135]) {
      disk(ink,x,75,18);disk(indigo,x,75,14);disk(ink,x,75,12);disk(white,x,75,10);
      disk(aqua,x,76,8);disk(sky,x,77,6);
      for(let j=0;j<5;j++) {
        const a=Math.PI*2*j/5-.4;
        line(ink,2,x-1,74,x-1+Math.round(7*Math.cos(a)),74+Math.round(7*Math.sin(a)));
      }
      disk(ink,x,75,4);disk(amber,x,75,2);
    }
    disk(ivory,81,61,8);disk(gold,81,61,6);
    poly(ink,76,62,81,55,86,55,82,60,86,60,78,68,80,62);
    shine(133,44,white,5);
    box(white,0,61,30,2);box(gold,2,69,23,3);
  }
  window.postcards = [reef, orbit, beacon, balloon, sprint];
})();
