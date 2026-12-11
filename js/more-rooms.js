/* Cảnh chơi bổ sung trong hệ tọa độ 1000 × 1500. Mặt sàn hoặc mặt bàn nằm dưới vùng rải đồ. */
(function () {
  'use strict';
  const SN = window.SN;
  const outline = 'stroke="#54483d" stroke-opacity=".46" stroke-width="5" stroke-linejoin="round"';
  const cream = '#fff5df', brass = '#dfb777', ink = '#52615d';
  const rect = (x,y,w,h,r,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${outline}/>`;
  const shape = (d,fill) => `<path d="${d}" fill="${fill}" ${outline}/>`;
  const line = (d,color,w=5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const oval = (x,y,rx,ry,fill,opacity=1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
  const repeat = (count,draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
  const spark = (x,y,r,fill) => shape(`M${x} ${y-r}q2 ${r-2} ${r} ${r}q${-r+2} 2 ${-r} ${r}q-2 ${-r+2} ${-r} ${-r}q${r-2} -2 ${r} ${-r}z`,fill);

  function interior(p, trim = p.wall2) {
    return `<rect width="1000" height="690" fill="${p.wall}"/><rect y="450" width="1000" height="226" fill="${trim}"/>` +
      repeat(10,i=>line(`M${i*110+5} 466v180`,'#fff3df55',4)) + line('M0 450h1000M0 650h1000',p.wood2,12) +
      `<rect y="664" width="1000" height="836" fill="${p.floor}"/>` +
      repeat(9,i=>line(`M0 ${730+i*i*12}h1000`,p.floor2,4)) +
      repeat(10,i=>line(`M${i*95+70} 667 ${i*167-220} 1500`,p.floor2,3));
  }
  let windowSeq = 0;
  function sceneWindow(x,y,w,h,p,arch = false) {
    const border = arch ? `M${x} ${y+h}V${y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z` : `M${x} ${y}h${w}v${h}h${-w}z`;
    const id = `scene-window-${++windowSeq}`;
    const clip = `<defs><clipPath id="${id}">${shape(border,'#fff')}</clipPath></defs>`;
    return clip + `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.sky}"/>` +
      oval(x+w*.68,y+h*.3,w*.13,w*.13,'#ffedb3') +
      shape(`M${x} ${y+h*.7}q${w*.2} ${-h*.27} ${w*.46} ${-h*.05}t${w*.54} ${-h*.03}v${h*.38}h${-w}z`,p.acc) +
      shape(`M${x} ${y+h*.85}q${w*.25} ${-h*.23} ${w*.6} ${-h*.08}t${w*.4} ${-h*.11}v${h*.42}h${-w}z`,'#6b9a7d') +
      line(`M${x+w/2} ${y}v${h}M${x} ${y+h*.59}h${w}`,'#fff0db',10) + `</g>` +
      shape(border,'none') + line(`M${x-12} ${y+h}h${w+24}`,p.wood2,18);
  }
  function bench(p, surface = p.wood, base = p.acc) {
    return shape('M28 1180H972V1500H28z',base) + repeat(3,i=>rect(53+i*303,1228,285,229,16,base)) +
      repeat(3,i=>line(`M${173+i*303} 1280h44`,p.wood2,10)) +
      shape('M72 725H928L990 1173H10z',surface) + shape('M10 1173h980v45H10z',p.wood2) +
      line('M93 752H907M48 1152h904','#fff4d77d',8) +
      repeat(8,i=>line(`M${115+i*104} ${791+(i*103)%325}q35 -7 75 0`,'#61433725',3));
  }
  function rug(p,fill = p.acc) {
    return oval(500,1010,482,330,'#564237',.14) + oval(500,996,467,327,fill) +
      `<ellipse cx="500" cy="996" rx="443" ry="302" fill="none" stroke="#fff9e2" stroke-opacity=".74" stroke-width="10" stroke-dasharray="4 13"/>` +
      `<ellipse cx="500" cy="996" rx="424" ry="286" fill="none" stroke="#fff9e2" stroke-opacity=".42" stroke-width="5"/>`;
  }
  function plant(x,y,size,p) {
    return `<g transform="translate(${x} ${y}) scale(${size})">` +
      shape('M-39 0q12-42 39-11-12-54 21-61 21 26-4 59 33-39 57-12-16 34-60 44z',p.acc) +
      line('M9 23 22-60M9 21-25-6m35 26L56-14','#446e57',5) +
      shape('M-36 13h94l-12 62h-70z',p.acc2) + rect(-41,8,104,17,6,cream) + `</g>`;
  }
  function hangingLights(p) {
    return line('M-20 190Q500 425 1020 190',ink,6) + repeat(10,i=>{
      const x=38+i*103, y=307-Math.round((x-500)**2/2220);
      return line(`M${x} ${y}v24`,ink,4)+oval(x,y+36,22,26,brass,.28)+oval(x,y+36,12,16,i%2?p.acc2:cream);
    });
  }

  SN.extraRooms = {
    wardrobe: (p) => interior(p) + rect(79,130,535,529,25,p.wood) + rect(110,160,472,400,18,p.wall2) +
      line('M133 218h424',p.wood2,13) + repeat(5,i=>{
        const x=168+i*82;
        return line(`M${x} 224q-15-23 0-35m-28 70 29-20 32 20`,ink,5) + shape(`M${x-42} 279l18-23 25-6 26 6 17 23-8 97h-66z`,[p.acc2,p.acc,brass,p.sky,cream][i]);
      }) + rect(112,476,468,18,5,p.wood2) + rect(111,571,471,46,8,p.wall2) + line('M308 593h78',brass,8) +
      rect(678,173,232,389,95,p.wood2) + rect(699,194,190,345,80,p.sky) + line('m718 418 151-152m-138 183 124-124','#fff2e3b8',10) +
      plant(819,584,.8,p) + rug(p,p.acc2),
    bakery: (p) => interior(p,'#dcc4a9') + sceneWindow(83,169,308,280,p,true) +
      rect(501,158,413,287,18,'#55685d') + line('M537 209h338m-338 61h276m-276 58h317m-317 56h244','#f8dfae',7) +
      repeat(4,i=>oval(540+i*93,480,40,28,i%2?'#da9a65':'#edc586')) + line('M483 515h448',p.wood2,20) +
      repeat(3,i=>{const x=125+i*104;return shape(`M${x-46} 123h92l-12 65q-34 40-68 0z`,i%2?p.acc:cream);}) +
      bench(p,cream,p.acc2),
    greenhouse: (p) => `<rect width="1000" height="1500" fill="${p.sky}"/>` + oval(792,198,89,88,'#fff0b5') +
      shape('M0 532q160-190 367-101t317-13q132-61 316 38v207H0z',p.acc) +
      shape('M0 570q160-53 274-27t365-30 361 44v184H0z','#7d9b6b') +
      line('M78 696V338a422 270 0 0 1 844 0v358M252 696V286m248 410V70m248 626V286M74 353h852M74 555h852','#527e71',13) +
      line('M101 324q35-160 201-211M525 92q154 21 242 107','#fff8de9c',10) +
      `<rect y="668" width="1000" height="832" fill="${p.floor}"/>` + plant(151,570,1.15,p) + plant(845,522,1.45,p) + plant(701,588,.69,p) +
      bench(p,'#cce0c6','#8aa68d'),
    garage: (p) => interior(p,'#8a9f9d') + rect(73,146,583,483,25,'#6c8789') + rect(97,171,535,428,15,'#b0c1c0') +
      repeat(9,i=>line(`M105 ${211+i*42}h516`,'#648188',7)) + line('M316 577h101',cream,14) +
      rect(705,228,219,307,16,'#5e7b78') + repeat(5,i=>line(`M${725+i*37} 247v254`,'#a8c3b266',5)) +
      line('m755 333 30 35m74-115-38 96m58 82-50 36',brass,12) + rect(708,541,210,57,8,p.acc2) +
      shape('M0 726h1000v566H0z','#758681') + shape('M256 728h488l154 557H102z','#aeb8aa') +
      line('M249 730 103 1286m645-556 150 556','#f1df9b',12) + repeat(6,i=>line(`M500 ${760+i*86}v39`,'#f7f4df70',10)) +
      repeat(9,i=>shape(`M${i*112} 1312h57l-46 38h-57z`,i%2?'#5c716e':brass)),
    library: (p) => interior(p,'#b89c81') + sceneWindow(345,111,310,453,p,true) +
      [50,707].map(x=>rect(x,133,244,532,13,p.wood2)+repeat(3,shelf=>repeat(7,i=>{
        const h=56+(i*19+shelf*17)%65;
        return rect(x+17+i*30,281+shelf*140-h,27,h,3,[p.acc,p.acc2,cream,brass,p.sky][(i+shelf)%5]);
      })+line(`M${x+8} ${281+shelf*140}h228`,p.wood,12))).join('') +
      oval(500,645,245,31,'#554533',.17) + line('M438 645H562m-62 0V546',ink,11) + oval(500,546,144,22,p.wood) +
      rug(p,'#d3b3a5'),
    petroom: (p) => interior(p,'#c5d6bb') + sceneWindow(565,130,344,324,p,true) +
      shape('M73 362l154-146 158 146v235H73z',p.acc2) + shape('M143 595v-102a85 85 0 0 1 170 0v102z','#795f58') +
      line('M56 374l172-163 175 163',cream,16) + oval(228,587,71,21,p.acc) +
      rect(518,534,384,24,8,p.wood) + oval(724,526,80,16,brass) + plant(841,573,.8,p) + rug(p,'#a5c5b2') +
      [ [94,842,1], [900,1106,1.1], [860,802,.72] ].map(([x,y,s])=>`<g opacity=".3" transform="translate(${x} ${y}) scale(${s})">${oval(0,11,28,19,cream)}${oval(-27,-9,9,13,cream)}${oval(-9,-20,9,13,cream)}${oval(10,-20,9,13,cream)}${oval(27,-9,9,13,cream)}</g>`).join(''),
    workshop: (p) => interior(p,'#bdad93') + sceneWindow(80,173,309,266,p) +
      rect(453,150,472,414,15,'#ad8667') + repeat(9,i=>repeat(11,j=>oval(475+j*41,178+i*42,4,4,'#6e5548',.58))) +
      line('M491 432h397',cream,10) + rect(530,448,165,85,8,p.acc2) + line('M566 271l65 114m130-133-63 116m138-59-14 69',ink,15) +
      repeat(5,i=>rect(98+i*65,542,58,89,9,[cream,brass,p.acc,p.acc2,p.sky][i])) +
      bench(p,'#ddbb91','#898b77'),
    studio: (p) => interior(p,'#a6a9bf') + rect(113,137,774,423,30,'#4c5369') +
      rect(145,169,710,352,18,p.sky) + shape('M151 439q180-85 332-30t364-76v180H151z',p.acc) +
      oval(679,270,53,52,'#fff2c5') + [ [315,264,17], [434,322,13], [757,290,11] ].map(([x,y,r])=>spark(x,y,r,cream)).join('') +
      rect(80,457,74,155,16,'#64667a') + rect(846,457,74,155,16,'#64667a') + [117,883].map(x=>oval(x,508,22,24,p.acc2)+oval(x,570,24,24,ink)).join('') +
      line('M436 591h128m-64-26v25',ink,18) + bench(p,'#c5bbc7','#748591'),
    laundry: (p) => interior(p,'#b9d2cd') + repeat(12,i=>line(`M${i*90} 132v490`,'#f5faf2a5',4)) +
      rect(103,350,233,292,15,cream) + rect(355,350,233,292,15,p.sky) +
      [221,471].map(x=>oval(x,513,77,79,ink)+oval(x,513,62,63,p.acc)+oval(x-17,492,24,30,'#eef8ea',.36)+line(`M${x-70} 392h142`,p.wood2,11)).join('') +
      line('M35 222Q460 391 969 202',ink,6) +
      repeat(4,i=>{const x=133+229*i;const y=[268,322,322,260][i];return rect(x-39,y,84,112,5,[cream,p.acc2,p.acc,brass][i]) + line(`M${x-20} ${y+18}v76m37-76v76`,'#fffaf080',5);}) +
      plant(804,553,1.06,p) + bench(p,'#e6e9dc','#8ea69e'),
    market: (p) => `<rect width="1000" height="1500" fill="${p.sky}"/>` + oval(782,246,81,78,'#ffedb3') +
      shape('M0 565q100-110 236-41 159-156 354-64 140-138 410-36v324H0z','#90a781') +
      rect(53,179,28,539,5,p.wood2) + rect(919,179,28,539,5,p.wood2) +
      repeat(8,i=>{const x=i*125;return shape(`M${x} 156h125v141q-61 59-125 0z`,i%2?cream:p.acc2);}) +
      rect(57,552,886,22,6,p.wood2) + repeat(4,i=>{
        const x=80+212*i;return rect(x,467,191,80,7,p.wood)+repeat(5,j=>oval(x+27+33*j,470+(j%2)*9,22,24,[p.acc2,brass,p.acc,'#d68874'][i]));
      }) + bench(p,'#e6cf9f','#ad8b6f'),
    campsite: (p) => `<rect width="1000" height="1500" fill="${p.sky}"/>` + oval(798,201,86,82,'#fff0ba') +
      shape('M0 580l154-259 172 181L535 236l229 333 134-148 102 151v222H0z','#83a29d') +
      shape('M0 583q240-52 460-14t540-16v133H0z','#9ac4c8') + line('M50 602h156m361 12h138m94-21h183','#edf3de96',5) +
      shape('M0 660q179-107 314-31t311-20 375 18v873H0z','#9eae81') +
      [ [60,629,1.1], [948,628,1.35], [832,640,.69], [122,621,.7] ].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${shape('M-10 5v-80L-75-58-37-113h-22L0-215l59 102H37l38 55-65-17V5z','#4d7866')}</g>`).join('') +
      shape('M235 664l189-277 212 277z',p.acc2) + shape('M425 387l74 278H270z',brass) + shape('M426 446l29 218h-96z','#8e694e') +
      hangingLights(p) + rug(p,'#d6bc8b'),
  };
})();
