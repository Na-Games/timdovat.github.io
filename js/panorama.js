/* Wide, original illustrated rooms. Coordinates are shared with the item placement in core.js. */
(function () {
  'use strict';
  const SN = window.SN;
  const edge = '#a66c39';
  const rect = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${edge}" stroke-width="5"/>`;
  const path = (d,c) => `<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>`;
  const line = (d,c,w=5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ellipse = (x,y,rx,ry,c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const many = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  function windowAt(x, p) {
    return rect(x,70,395,360,18,'#c68b48') + rect(x+15,85,365,322,7,'#bde8ef') +
      ellipse(x+283,148,36,36,'#fff1ad') + ellipse(x+67,158,40,16,'#f9fcf0') + ellipse(x+104,151,36,21,'#f9fcf0') +
      many(12,i=>ellipse(x+19+i*31,335+(i%3)*18,30,55,['#9ac85f','#b7d66c','#7da445'][i%3])) +
      many(15,i=>ellipse(x+24+(i*47)%348,302+(i*23)%68,10,16,['#c4de80','#a5cc67','#7dba58'][i%3])) +
      line(`M${x+197} 90v315M${x+20} 240h355`,'#c58c51',17) +
      path(`M${x-12} 66h90q-20 150-60 286l-30 31z`,'#a6ba5f') +
      path(`M${x+407} 66h-90q20 150 60 286l30 31z`,'#b6c86e') +
      line(`M${x-8} 340l55 8M${x+347} 348l55-8`,'#ffe4a2',14) +
      path(`M${x-25} 412h445l-20 45h-415z`,'#f1b66c');
  }
  function cabinet(x,y,w,p,kind,variant) {
    const h=235;
    const top = path(`M${x+38} ${y}h${w-62}l24 124h-${w}z`,'#f4c383');
    let front = rect(x,y+124,w,h,18,'#d88d42') + path(`M${x+w-22} ${y+128}l22-4v${h-16}l-22 16z`,'#b9783d');
    if (kind === 'library' || kind === 'study' || kind === 'workshop' || variant) {
      front += rect(x+16,y+141,w-32,h-32,9,'#a96c3f') + line(`M${x+20} ${y+230}h${w-40}`,'#f0b56e',15);
      front += many(5,i=>rect(x+28+i*34,y+151+(i%2)*12,26,70-(i%2)*12,4,['#c5a6d8','#e5a46f','#91b7a0'][i%3]));
    } else {
      front += many(2,i=>rect(x+15,y+140+i*103,w-30,90,12,'#ffe2b7') + line(`M${x+w/2-35} ${y+180+i*103}h70`,'#ba7b38',11));
    }
    return ellipse(x+w/2,y+360,w/2+15,24,'#8e572a30') + front + top +
      many(5,j=>line(`M${x+70+j*48} ${y+15+j%3*22}q30 3 52 0`,'#ce925633',3)) +
      line(`M${x+24} ${y+112}h${w-48}`,'#fff0c6',8);
  }
  function seat(x,y,w,p,kind,variant) {
    const fabric = p.acc;
    if (kind === 'bathroom') {
      return ellipse(x+w/2,y+164,w/2+20,25,'#996f4333') + rect(x,y+2,w,151,64,'#e9f3e8') + ellipse(x+w/2,y+33,w/2-20,50,'#87c4c6') + ellipse(x+w/2,y+28,w/2-37,33,'#c9edf0') + line(`M${x+w-76} ${y-6}v-55q0-27 25-27t25 27`,'#a8b9bf',14) + rect(x+35,y+144,35,25,8,'#c9c6ae') + rect(x+w-70,y+144,35,25,8,'#c9c6ae');
    }
    if (kind === 'bedroom' || kind === 'wardrobe') {
      return rect(x+5,y-165,w-10,217,46,'#c88a47') + rect(x+22,y-148,w-44,190,36,'#fff1d4') +
        rect(x,y+39,w,140,27,'#c88a47') + path(`M${x+25} ${y-72}h${w-50}l25 191h-${w}z`,'#f8e1b2') +
        rect(x+42,y-53,w*.42,66,20,'#fff8e5') + rect(x+w*.52,y-53,w*.37,66,20,'#f5e8d2') +
        path(`M${x+17} ${y+7}h${w-34}l17 112h-${w}z`,fabric) + line(`M${x+15} ${y+95}h${w-30}`,'#dce7a6',12) +
        rect(x+25,y+170,32,33,8,'#a66c39') + rect(x+w-57,y+170,32,33,8,'#a66c39');
    }
    if (['kitchen','bakery','market','workshop','garage','greenhouse','garden','campsite','beach','study','library','studio'].includes(kind)) {
      return ellipse(x+w/2,y+170,w/2+30,29,'#8b572b33') + rect(x+35,y+83,27,105,8,'#ac703e') + rect(x+w-62,y+83,27,105,8,'#ac703e') +
        path(`M${x+40} ${y-35}h${w-80}l40 145h-${w}z`,'#efbd7e') + path(`M${x} ${y+110}h${w}v32h-${w}z`,'#c78a4e') + line(`M${x+45} ${y-24}h${w-90}`,'#ffe7b8',7);
    }
    if (variant && ['playroom','petroom','musicroom'].includes(kind)) {
      return ellipse(x+w/2,y+175,w/2+20,24,'#8b572b33') + rect(x+10,y-12,w-20,182,49,'#d19551') +
        many(11,j=>line(`M${x+36+j*34} ${y+30}v113`,'#ae713c',5)) + rect(x,y-36,w,104,40,'#edc68d') + rect(x+16,y-29,w-32,85,35,'#f6deb1') +
        rect(x+24,y+157,28,30,7,'#a66c39') + rect(x+w-52,y+157,28,30,7,'#a66c39');
    }
    return ellipse(x+w/2,y+185,w/2+25,26,'#8b572b33') + rect(x+14,y-101,w-28,150,49,'#e5a65d') + rect(x+29,y-85,w-58,123,39,'#fff0cb') +
      many(5,j=>ellipse(x+65+j*(w-130)/4,y-46,6,6,'#d5b48c')) +
      rect(x+9,y+69,w-18,109,27,'#d58c43') + path(`M${x+28} ${y-7}h${w-56}l28 112h-${w}z`,fabric) +
      line(`M${x+23} ${y+89}h${w-46}`,'#e1e9aa',8) + rect(x+22,y+165,30,34,7,'#a66c39') + rect(x+w-52,y+165,30,34,7,'#a66c39');
  }
  const roomStyles = {
    study:['#ffe2c2','#b7c49a','#edbe87'], wardrobe:['#ffe3d9','#bcb9d6','#efb78c'],
    bakery:['#fff0c2','#dba89d','#efd2a4'], greenhouse:['#d8efc8','#8bb99a','#c4c78e'],
    garage:['#e0e6ec','#a9b2a3','#c9baa5'], petroom:['#ffeed0','#b8c890','#e8b985'],
    library:['#f5dfb8','#a6b489','#c99763'], workshop:['#f7dec1','#a0b1a1','#d8ae7a'],
    studio:['#f6e2e8','#b6b5d1','#edc8a4'], laundry:['#e0f1ed','#9bc6c2','#e2cbb1'],
    market:['#fce8bd','#bbcd8e','#e8c997'], campsite:['#cee8ef','#92b883','#afbc80'],
    bedroom:['#ffdfbd','#aebc7e','#eeb27c'], kitchen:['#f8e7c9','#a8c1a3','#e7c4a0'],
    playroom:['#ffebc2','#b4c786','#f1bd84'], garden:['#cbe8ed','#91b575','#c4ce85'],
    bathroom:['#e0f0ee','#9cc6c6','#e9e0ca'], beach:['#c3e9f3','#77b7a8','#edce9b'],
    musicroom:['#f6dfc6','#c4b0c9','#deb383'],
  };
  function themedWall(kind,x,p) {
    const base = rect(x,170,365,240,17,'#e4ad70') + rect(x+17,186,331,206,8,'#f9e6c7');
    if (kind === 'playroom' || kind === 'petroom') {
      return rect(x+24,199,317,190,18,'#6e5848') + rect(x+37,212,291,160,8,'#4f606b') + path(`M${x+40} 218h288v30l-288 95z`,'#789299') + line(`M${x+182} 389v25`,'#754e36',16);
    }
    if (kind === 'bathroom' || kind === 'laundry') {
      return rect(x+59,177,247,220,42,'#e5b77d') + rect(x+73,190,219,194,30,'#c7e6e5') + line(`M${x+95} 340l143-126m-111 143 143-126`,'#eef9ee',9);
    }
    if (kind === 'garage' || kind === 'workshop') {
      return base + many(8,j=>many(4,k=>ellipse(x+36+j*41,208+k*50,4,4,'#b39262'))) + line(`M${x+55} 224v97m91-95v102m83-101v93`,'#8d9d9c',12);
    }
    if (kind === 'wardrobe' || kind === 'bedroom') {
      return base + line(`M${x+30} 217h305`,'#b77d47',13) + many(4,j=>path(`M${x+54+j*76} 229l-33 35h66z`,'#c9a57b'));
    }
    if (kind === 'musicroom' || kind === 'studio') {
      return base + rect(x+24,205,135,158,10,'#b2c2bd') + rect(x+205,205,135,158,10,'#b2c2bd') + many(2,j=>ellipse(x+91+j*181,291,43,43,'#586e73')) + many(2,j=>ellipse(x+91+j*181,291,19,19,'#9baeb0'));
    }
    if (['garden','greenhouse','campsite','beach','market'].includes(kind)) {
      return many(5,j=>ellipse(x+35+j*73,285-(j%2)*40,54,105,['#9ac46e','#80b468','#b7ce77'][j%3])) + rect(x+97,345,170,65,14,'#dec48f');
    }
    return base + line(`M${x+30} 288h305`,'#ca9a65',12) + many(7,j=>rect(x+30+j*42,199+(j%3)*8,32,79-(j%3)*8,4,['#a9c5a8','#ddb398','#b6add0','#e4c17b'][j%4]));
  }
  function panel(kind,p,i) {
    const x=i*1000;
    const outdoor=['garden','greenhouse','campsite','market','beach'].includes(kind);
    const [wall,trim,floor]=roomStyles[kind]||roomStyles.study;
    let s=`<g transform="translate(${x} 0)">`;
    if (['garden','campsite','beach','market'].includes(kind)) {
      const beach=kind==='beach';
      s += `<rect width="1000" height="1500" fill="${wall}"/>` + ellipse(760,125,75,75,'#fff1b5');
      s += many(3,j=>ellipse(110+j*104,150-j%2*28,67,24,'#fff8e5'));
      if (beach) {
        s += path('M0 410q150-40 330 0t330 0 340 0v400H0z','#7cc8d0') + many(5,j=>line(`M${30+j*197} ${480+j%2*60}q50-14 100 0`,'#d1eeee',8));
      } else {
        s += path('M0 520q150-200 340-40t360-40 300 0v390H0z','#91bd70') + path('M0 690q210-150 390-20t350-75 260-5v230H0z','#b7d187');
      }
      s += `<rect y="800" width="1000" height="700" fill="${floor}"/>` + many(22,j=>ellipse(28+(j*173)%947,834+(j*93)%615,6+(j%3)*4,3,beach?'#d9aa7e':'#9eaf69'));
      for (let j=0;j<2;j++) {
        const tx=110+j*490;
        if (kind==='market') {
          s += rect(tx-26,115,410,347,16,'#c99155') + rect(tx-5,146,368,280,12,'#fff0c9') + many(6,k=>rect(tx-27+k*69,116,69,72,10,k%2?'#f9e5af':'#e59d83'));
        } else if (beach) {
          s += rect(tx+155,160,20,291,8,'#c59663') + path(`M${tx-20} 210q185-240 370 0z`,'#f6bb83') + path(`M${tx+105} 210q58-240 120 0z`,'#fff0c9');
        } else {
          s += path(`M${tx+142} 444l-18-217 36-117 48 24 5 134 100-45 14 29-103 93 7 99z`,'#b98955');
          s += many(10,k=>ellipse(tx+13+(k*67)%335,114+(k*53)%150,68,55,['#8cb65d','#a1c66d','#bad583'][k%3])) + many(7,k=>ellipse(tx+35+(k*73)%310,104+(k*37)%131,14,10,'#d4e59b'));
        }
        s += path(`M${tx-18} 412h415l-19 42h-379z`,beach?'#e8bd82':'#dba368') + line(`M${tx} 425h365`,'#ffe5ab',7);
      }
      s += seat(65,611,420,p,kind,false) + seat(525,611,420,p,kind,true);
      s += path('M95 1100h810l44 312H51z',beach?'#f4d8a7':'#f6e5b0') + path('M115 1124h770l44 263H71z',beach?'#98d2d2':'#b8ca87') + many(8,j=>line(`M${135+j*104} 1138v230`,'#fff2d477',7));
      s += seat(65,960,420,p,kind,false) + seat(525,960,420,p,kind,true);
      return s+'</g>';
    }
    s += `<rect width="1000" height="1500" fill="${wall}"/><rect y="470" width="1000" height="340" fill="${trim}"/>`;
    s += many(12,j=>line(`M${j*86+12} 488v300`,'#89965866',4)) + line('M0 470h1000M0 792h1000','#dfaa6e',16);
    s += `<rect y="800" width="1000" height="700" fill="${floor}"/>` + many(8,j=>line(`M0 ${810+j*100}h1000`,'#c78e5966',3)) + many(12,j=>line(`M${j*84-40} 805l${(j-6)*65} 695`,'#c78e5955',3));
    s += windowAt(i%2?545:60,p) + themedWall(kind,i%2?65:552,p);
    s += path(`M${i%2?50:537} 420h395l-15 42h-365z`,'#dfa05a');
    s += cabinet(65,576,420,p,kind,i%2===1) + cabinet(525,576,420,p,kind,i%2===0);
    if (kind==='kitchen' || kind==='bathroom') {
      s += ellipse(735,655,145,55,'#b8c4c3') + ellipse(735,652,123,40,'#729a9d') + line('M735 620v-75q0-43 40-43t40 43v19','#a6bfbe',16) + line('M740 614v-69q0-36 34-36','#e2eeeb',5);
    } else if (outdoor) {
      s += many(4,j=>ellipse(88+j*38,540-j%2*35,31,70,['#6c9f54','#92bd65'][j%2])) + path('M62 550h145l-18 76H81z','#d9a06a');
    }
    s += path('M115 1110h770l75 318H40z','#fff0c7') + path('M155 1140h690l55 253H100z','#c0cb8b') + line('M135 1383h730','#f9e7a7',9);
    s += seat(65,960,420,p,kind,i%2===1) + seat(525,960,420,p,kind,i%2===0);
    return s+'</g>';
  }
  SN.panorama = function(kind,p) { return panel(kind,p,0)+panel(kind,p,1); };
})();
