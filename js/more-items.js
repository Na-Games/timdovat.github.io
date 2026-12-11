/* Đồ vật bổ sung, vẽ trong khung 100 × 100 như các mẫu gốc. */
(function () {
  'use strict';
  const SN = window.SN;
  const ivory = '#fff2d7', metal = '#b9c9d1', dark = '#354552', leaf = '#579b6e';
  const palettes = {
    paper: [['#6a98cb', '#28577e'], ['#e48579', '#a94859'], ['#8eb99a', '#347c70']],
    cloth: [['#db9a79', '#a45360'], ['#79b5b0', '#3b7280'], ['#af9ccd', '#725a9a']],
    gear: [['#7895a9', '#5bc5ac'], ['#a28cbc', '#f1be79'], ['#d18577', '#99c6de']],
    sweets: [['#e8999d', '#a95671'], ['#eeb36b', '#ad6543'], ['#bb9cce', '#7e579c']],
    fruit: [['#eda262', '#f7ca79'], ['#d06b70', '#ef9b9d'], ['#9bb967', '#e0d886']],
    plant: [['#4f9c76', '#e7a979'], ['#72a957', '#8faed4'], ['#378784', '#e5a4a8']],
    petals: [['#e7809c', '#f4b8bf'], ['#a68ac2', '#d5abe5'], ['#e9ab54', '#f8d879']],
    fur: [['#e3a06d', '#9a5d4b'], ['#b99784', '#765769'], ['#d5c4af', '#a87570']],
    wheels: [['#dd8068', '#7c4650'], ['#73a9bd', '#426884'], ['#dfb263', '#8d6740']],
    home: [['#79ac9d', '#427269'], ['#d99a83', '#9c6355'], ['#9aafd0', '#5b7196']],
    wood: [['#d39969', '#9d6650'], ['#c2a786', '#80634e'], ['#a599b5', '#645578']],
  };
  const art = (family, draw) => ({ p: palettes[family], d: draw });
  const outline = 'stroke="#53382f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const path = (d, fill) => `<path d="${d}" fill="${fill}" ${outline}/>`;
  const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${outline}/>`;
  const oval = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${outline}/>`;
  const circle = (x, y, r, fill) => oval(x, y, r, r, fill);
  const line = (d, color = '#644336', w = 2.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dots = (points, r, color) => points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
  const eyes = (x, y, gap = 18) => dots([[x-gap/2,y],[x+gap/2,y]], 2.6, '#38251f');
  const wheel = (x, y, r = 11) => circle(x, y, r, dark) + circle(x, y, r*.38, metal);
  const stem = (d = 'M50 76V29') => line(d, '#377953', 5);
  const pot = (a, b) => path('M30 66h40l-6 23H36z', a) + rect(26,62,48,10,3,b);

  SN.extraItemArt = {
    notebook: art('paper', (a,b) => rect(22,11,58,78,7,a) + rect(31,17,42,64,4,ivory) + line('M37 34h27m-27 10h27m-27 10h27m-27 10h20','#b6a18d',2) + line('M23 25h12m-12 12h12m-12 12h12m-12 12h12m-12 12h12',b,4)),
    journal: art('wood', (a,b) => rect(16,11,65,78,8,a) + path('M29 13h7v74h-7z',b) + rect(44,29,23,19,4,ivory) + line('M50 38h11M44 58v19h26',b,2) + rect(64,54,22,13,4,b) + circle(71,60,2,ivory)),
    comic: art('paper', (a,b) => path('M12 23l60-11 15 67-61 11z',ivory) + path('M13 19l57-10 13 67-57 10z',a) + path('M23 33l18 1 8-12 8 11 15 3-10 10 5 16-15-5-11 9-3-14-14-6z','#ffdf85') + line('M45 41l13-3m-10 10 9-2',b,3)),
    clipboard: art('wood', (a,b) => rect(17,16,66,74,8,a) + rect(25,27,50,54,4,ivory) + rect(34,10,32,18,6,b) + line('m32 39 3 3 5-6m-8 15 3 3 5-6m-8 15 3 3 5-6m6-18h20m-20 12h20m-20 12h16','#557f73',2.5)),
    pen: art('paper', (a,b) => path('M14 72l11-17 49-40q6-5 12 2l3 4q4 6-2 11L37 74 15 80z',a) + path('m14 72 10-5 5 7-14 6z',metal) + path('m66 22 12 16 9-7q7-7-2-16-5-4-11 0z',b) + line('m69 23-18 15',ivory,3)),
    stapler: art('paper', (a,b) => rect(12,58,76,20,7,b) + path('M12 46q9-11 25-10l50 5-2 15-71 5z',a) + line('M24 48q17-5 47-2',ivory,3) + rect(67,60,12,6,2,metal)),
    tape: art('paper', (a,b) => path('M19 64V41a24 24 0 0 1 47-6l3 15h17l5 18q0 8-10 8H28q-9 0-9-12z',a) + circle(44,45,15,b) + circle(44,45,7,ivory) + line('M70 52h16l-2 7h-7',metal,3)),
    calculator: art('gear', (a,b) => rect(24,9,52,83,8,a) + rect(32,18,36,18,3,b) + line('M41 29h20',dark,2) + dots([[35,47],[50,47],[65,47],[35,59],[50,59],[65,59],[35,71],[50,71],[65,71],[35,82],[50,82],[65,82]],4,ivory)),
    paintbrush: art('wood', (a,b) => path('M36 56l40-43q11-10 14 2L56 65z',a) + path('m35 53 19-14 14 16-15 15z',metal) + path('M12 87q0-11 5-21 4-14 24-12l12 12Q46 94 12 87z',b) + path('M12 87q0-10 5-19 6 12 26 8-12 15-31 11z','#efaa73')),
    fern: art('plant', (a,b) => stem('M50 75Q49 39 48 13') + path('M50 65Q29 63 18 39q22-1 32 17Q34 39 30 23q15 3 19 22-4-21 1-35 12 13 5 35 7-19 25-27-5 17-23 34 20-13 32-11-11 19-34 22z',a) + pot(b,ivory)),
    succulent: art('plant', (a,b) => path('M50 71Q28 70 19 49q11-7 27 11Q26 33 35 25q14 4 15 24 0-23 13-32 14 13-3 34 15-13 24-7-6 21-31 27z',a) + line('M37 42l13 22 15-26','#b2db9f',2) + pot(b,ivory)),
    tulip: art('petals', (a,b) => stem('M49 84 51 44') + path('M48 79Q25 76 20 54q23 1 30 23Q55 59 80 54 72 76 48 79z',leaf) + path('M33 15l13 8 8-12 9 13 11-8v15q0 21-21 23-21 0-23-21z',a) + line('M42 28q1 15 10 20m7-20-3 16',b,3)),
    sunflower: art('petals', (a,b) => stem('M49 87 51 48') + path('M50 78Q26 78 23 59q20-3 27 19 8-19 27-20-7 17-27 20z',leaf) + [0,45,90,135,180,225,270,315].map(deg => `<g transform="rotate(${deg} 51 35)">${oval(51,17,8,13,'#edb657')}</g>`).join('') + circle(51,35,15,'#885646') + dots([[46,31],[55,30],[52,39],[60,37],[44,38]],1.5,b)),
    monstera: art('plant', (a,b) => stem('M48 79Q50 57 58 35') + path('M20 32Q16 10 42 11q16 2 20 15 14-12 25 2l-12 9 13-2q4 14-8 24l-13-7 7 13q-14 15-30 8l1-14-9 10q-16-10-18-26l10 1z',a) + line('M50 66q3-19 17-36M52 53 31 29m26 17 19-5','#add29c',2.5) + pot(b,ivory)),
    orchid: art('petals', (a,b) => stem('M49 81Q52 46 70 15m-20 47L34 36') + path('M49 82Q29 83 24 67q17-4 26 11 6-15 27-16-6 17-28 20z',leaf) + oval(35,34,13,8,a) + oval(66,23,14,9,a) + circle(33,35,5,b) + circle(66,24,5,b) + circle(77,13,6,a) + pot('#d0a27b',ivory)),
    hoodie: art('cloth', (a,b) => path('M17 38l20-13h26l20 13 12 33-15 7-10-23v32H30V55L20 78 5 71z',a) + path('M35 30l1-10q2-12 14-12t14 12l1 10-15 11z',b) + path('M39 66h22l6 15H33z',b) + line('M46 40v13m8-13v13',ivory,3)),
    shirt: art('cloth', (a,b) => path('M8 35l26-18 8 3h16l8-3 26 18-13 19-10-7v40H31V47l-10 7z',a) + path('M36 18q14 24 28 0l-5-3H41z',b) + rect(52,44,13,12,2,b) + line('M35 80h30',ivory,2)),
    dress: art('cloth', (a,b) => path('M30 13l13 4q7 11 14 0l13-4-5 35 21 33q-36 18-72 0l21-33z',a) + rect(34,41,32,11,4,b) + line('M43 55l-8 27m22-27 8 27m-15-25v28',ivory,2)),
    jacket: art('cloth', (a,b) => path('M9 73l7-40 21-16h26l21 16 7 40-13 7-10-25v33H32V55L22 80z',a) + path('M36 17l14 16-13 21-9-25zm28 0L50 33l13 21 9-25z',b) + line('M50 36v49M35 69h10m10 0h10',ivory,3)),
    jeans: art('cloth', (a,b) => path('M22 11h56l6 76-22 3-12-44-12 44-22-3z',a) + path('M22 11h56v12H22z',b) + line('M27 25q0 14 14 14m32-14q0 14-14 14M50 25v17m-28 37 16 3m24 0 16-3',ivory,2.5) + circle(50,17,2,ivory)),
    tablet: art('gear', (a,b) => rect(18,9,64,82,8,a) + rect(25,18,50,62,4,dark) + rect(30,24,40,46,3,b) + line('M36 56l10-12 8 7 9-15',ivory,3) + circle(50,85,2,ivory)),
    smartwatch: art('gear', (a,b) => rect(36,7,28,86,8,a) + rect(23,27,54,46,12,dark) + rect(31,34,38,32,7,b) + line('M50 40v11l8 3',ivory,3) + circle(50,51,2,ivory) + rect(77,44,6,11,2,metal)),
    camera: art('gear', (a,b) => rect(10,28,80,54,8,a) + path('M27 28l9-13h24l9 13z',a) + rect(19,36,15,9,2,ivory) + circle(52,55,20,dark) + circle(52,55,12,b) + line('M46 53q2-6 8-6',ivory,3)),
    smartSpeaker: art('gear', (a,b) => rect(29,13,42,75,16,a) + oval(50,25,18,9,dark) + oval(50,25,13,5,b) + dots([[40,44],[50,44],[60,44],[40,54],[50,54],[60,54],[40,64],[50,64],[60,64],[40,74],[50,74],[60,74]],1.5,dark)),
    earbuds: art('gear', (a,b) => rect(17,39,66,42,12,a) + path('M17 52l6-18q4-7 15-7h26q12 0 15 9l4 16z',b) + circle(50,67,3,'#d9efba') + path('M27 29q-2-12 10-12 12 0 12 9-1 7-10 8v9h-8V31z',ivory) + path('M73 29q2-12-10-12-12 0-12 9 1 7 10 8v9h8V31z',ivory)),
    laptop: art('gear', (a,b) => rect(16,16,68,51,6,a) + rect(23,23,54,36,3,dark) + path('M30 52V30h40v22z',b) + line('M35 47l8-7 6 4 12-11',ivory,2) + path('M17 65h66l12 14q0 6-8 6H13q-8 0-8-6z',a) + line('M40 74h20',metal,3)),
    cupcake: art('sweets', (a,b) => path('M22 54h56l-8 34H30z',b) + line('M36 63l3 18m11-18v18m14-18-3 18',ivory,2) + path('M19 58q-8-13 7-21-5-11 11-15 4-13 16-11 13 2 14 14 14 2 13 16 11 7 1 17z',a) + circle(53,15,7,'#cc5664') + dots([[32,44],[45,33],[61,44],[69,53]],2,ivory)),
    donut: art('sweets', (a,b) => path('M89 50a39 34 0 1 1-78 0 39 34 0 1 1 78 0ZM60 50a10 9 0 1 0-20 0 10 9 0 1 0 20 0Z','#d89054').replace('<path','<path fill-rule="evenodd"') + path('M84 44q-1-23-32-26Q29 17 17 37q-6 11 3 15 6 3 10 0 3-16 19-16 13 0 15 12 0 7 8 7 10 1 12-11z',a) + line('m32 30 3 4m14-11-1 6m17 0 4 3m6 9 5-3m-56 5 4-3',b,3)),
    chocolate: art('sweets', (a,b) => rect(21,11,57,77,6,b) + rect(25,15,49,48,4,'#8b5143') + line('M41 18v43m17-43v43M28 31h43M28 47h43','#e1a17d',2.5) + path('M21 61l14-6 14 7 19-8 10 6v25H21z',a) + line('M32 75h34',ivory,4)),
    croissant: art('sweets', (a,b) => path('M5 69q8-32 30-42l15 13-19 20-19 16zm90 0q-8-32-30-42L50 40l19 20 19 16z','#c27d47') + path('M22 52Q24 33 34 24q9-7 16 1l-5 37-15 5zm56 0Q76 33 66 24q-9-7-16 1l5 37 15 5z',a) + path('M35 36q1-15 10-17h10q9 2 10 17l-4 24H39z','#edab66') + line('M43 28q6-4 15 0m-15 8h14m-28 4 4-7m38 7-4-7',ivory,2.5)),
    candy: art('sweets', (a,b) => path('M8 31l25 8v23L8 72l5-20zm84 0-25 8v23l25 10-5-20z',b) + rect(27,31,46,39,17,a) + line('M39 38l18 25m-5-26 16 21M17 41l12 7m54-7-12 7',ivory,3)),
    pear: art('fruit', (a,b) => path('M49 23q14-1 17 21 2 8 10 17 14 19-6 27-18 9-39 1-18-7-7-24l11-20q0-20 14-22z',a) + line('M50 24l3-14','#79503c',4) + path('M52 19q7-14 22-11-2 12-22 11z',leaf) + line('M34 64q-5 7-2 11',b,4)),
    orange: art('fruit', (a,b) => circle(49,55,30,a) + path('M49 29q-6-13-21-15 4 13 21 15zm1 0q6-17 23-18-1 12-23 18z',leaf) + line('M33 49q4-9 12-11',b,4) + dots([[63,57],[67,64],[58,62],[60,70]],1.5,b)),
    grapes: art('fruit', (a,b) => path('M49 25q-8-17 5-19l1 8q10 0 15-6-1 16-17 19z',leaf) + [[34,35],[51,33],[67,36],[27,51],[44,50],[60,52],[73,51],[36,66],[53,67],[65,67],[47,80],[55,78]].map(([x,y],i) => circle(x,y,9,i%3===0?b:a)).join('')),
    watermelon: art('fruit', (a,b) => path('M10 43q13 42 40 43t40-43L50 20z','#509874') + path('M15 42q13 34 35 36t35-36L50 20z','#e7e09f') + path('M19 41q13 29 31 31t31-31L50 20z',a) + dots([[35,45],[48,40],[59,45],[45,54],[57,56],[51,62]],2,dark) + line('M49 27l-19 12',b,2)),
    peach: art('fruit', (a,b) => path('M50 29q-23-16-35 9-13 27 9 43 15 12 27 5 25 7 35-17 12-26-8-38-13-7-28-2z',a) + path('M50 29q-4-14 11-18 10 0 17 5-8 10-28 13z',leaf) + line('M51 32q11 17 3 36M27 49q3-10 11-13',b,3)),
    lemon: art('fruit', (a,b) => path('M19 68Q12 50 29 33q16-15 34-10 14-10 18-3 4 3-1 13 10 22-14 40-16 12-33 7-13 7-16 0z','#ebc75c') + path('M63 23q0-12 12-17 6 8-12 17z',leaf) + line('M29 62q-2-11 10-20',b,4)),
    backpack: art('cloth', (a,b) => path('M31 27v-8q0-8 10-8h18q10 0 10 8v8l-8 2v-8H39v8z',b) + rect(16,28,68,62,12,a) + rect(25,55,50,28,8,b) + rect(28,32,44,16,7,a) + line('M34 63h31',ivory,3) + circle(62,66,3,ivory)),
    wallet: art('wood', (a,b) => rect(10,25,77,52,9,b) + rect(13,29,75,45,8,a) + rect(61,43,29,16,5,b) + circle(71,51,3,ivory) + line('M20 36h35m-35 30h35',ivory,2)),
    pouch: art('cloth', (a,b) => path('M23 32h54l13 40q0 10-12 10H22q-12 0-12-10z',a) + rect(20,28,61,12,4,b) + line('M27 33h41',ivory,2.5) + circle(70,35,3,ivory) + path('M44 57l6-7 6 7-6 8z',b)),
    umbrella: art('cloth', (a,b) => line('M51 43v32q0 14 13 14 10 0 10-10',dark,5) + path('M7 51q0-35 44-35 39 0 42 35-13-8-27 2-16-10-30 0-15-10-29-2z',a) + path('M35 53q-4-20 16-37 18 15 15 37-16-10-31 0z',b) + line('M51 16v-6',dark,4)),
    kitten: art('fur', (a,b) => path('M62 78q27 1 26-21-1-9-9-5-4 2-4 9l-12 8z',b) + oval(49,71,25,18,a) + path('M21 53l2-30 16 12q12-4 23 0l15-12 4 29q0 20-30 20-29 0-30-19z',a) + oval(51,61,12,7,ivory) + eyes(51,51,20) + line('M47 58h8m-29 1-12-3m13 8-13 2m61-7 12-3m-13 8 13 2',b,2)),
    puppy: art('fur', (a,b) => oval(50,73,26,15,a) + oval(50,47,27,23,a) + path('M28 32q-17-11-18 8l3 19q7 8 16-5zm44 0q17-11 18 8l-3 19q-7 8-16-5z',b) + oval(50,58,13,9,ivory) + eyes(50,44,20) + circle(50,55,4,dark) + line('M43 63q7 6 14 0',b,2)),
    rabbit: art('fur', (a,b) => oval(51,74,25,14,a) + oval(38,28,8,22,a) + oval(63,28,8,22,a) + line('M37 15l2 20m24-20-1 20',b,4) + oval(50,57,27,22,a) + oval(50,65,13,7,ivory) + eyes(50,54,19) + line('M47 61h6m-3 1v4',b,2)),
    owl: art('fur', (a,b) => oval(50,55,31,32,a) + path('M23 30V16l17 12m37 2V16L60 28',b) + oval(35,51,15,17,ivory) + oval(65,51,15,17,ivory) + eyes(50,50,28) + path('M45 60h10l-5 8z','#de9d56') + line('M38 79l-5 5m29-5 5 5',b,3)),
    fox: art('fur', (a,b) => path('M55 78q22-7 21-22l16 7q0 23-35 24z',b) + path('M77 58l15 5-2 11q-9 0-13-16z',ivory) + oval(47,72,23,16,a) + path('M17 23l21 12q10-4 20 0l20-13-5 32-24 17-25-17z',a) + path('M22 49q17 1 27 12 10-13 24-12L49 71z',ivory) + eyes(49,47,21) + circle(49,64,3,b)),
    hamster: art('fur', (a,b) => circle(30,29,10,a) + circle(70,29,10,a) + oval(50,59,33,29,a) + oval(50,65,22,18,ivory) + oval(30,62,9,7,b) + oval(70,62,9,7,b) + eyes(50,52,24) + circle(50,61,3,dark)),
    turtle: art('plant', (a,b) => oval(24,62,10,7,a) + oval(32,73,10,7,a) + oval(63,72,10,7,a) + path('M20 53 8 48l6 13z',a) + oval(78,48,13,10,a) + oval(45,53,29,20,b) + path('m34 43 12-6 13 9-3 14-15 5-10-10z',a) + dots([[82,45]],2,dark)),
    sneaker: art('cloth', (a,b) => path('M12 62q9-4 17-19l7-13h21l9 21 19 7q8 3 7 15H8z',a) + path('M8 71h84v7H10q-7 0-2-7z',ivory) + path('M17 59 34 40l14 12-11 12z',b) + line('M45 43h16m-18 7h21m-20 7h21',ivory,2.5)),
    boot: art('cloth', (a,b) => path('M24 14h40l-3 42 21 10q10 5 10 14H20l-2-14 8-12z',a) + path('M20 78h72v9H20z',b) + rect(23,15,42,12,4,b) + line('M31 37h22m-22 9h22m-22 9h19',ivory,2.5)),
    sandal: art('cloth', (a,b) => path('M29 13q27-9 38 13 9 19 1 34-8 33-21 32-14 1-15-18 4-17-4-29-11-23 1-32z',b) + path('M23 34q19-9 32 10l13-19 5 13-17 26-13-14q-6-5-16-3z',a) + line('M39 67q5 11 12 14',ivory,2)),
    slipper: art('cloth', (a,b) => oval(50,56,37,25,b) + path('M15 61q0-25 27-31h14q25 7 27 29-17-7-33-6-20 2-35 8z',a) + line('M26 53q17-10 46-3',ivory,3) + circle(47,42,4,ivory)),
    bicycle: art('wheels', (a,b) => wheel(24,66,17) + wheel(77,66,17) + line('M24 66l17-28 15 28H24m32 0 14-32 7 32M40 38h20',a,5) + line('M35 36h13m19-4 8-9h10',b,5) + circle(55,66,4,metal)),
    scooter: art('wheels', (a,b) => wheel(22,69) + wheel(77,69) + path('M14 55q0-18 19-17 12 0 15 17h15l8-25h8l-4 28 10 1v9H8z',a) + rect(19,33,27,9,4,b) + line('M74 34l-4-13h17',dark,4) + circle(81,36,5,ivory)),
    bus: art('wheels', (a,b) => rect(8,28,84,45,8,a) + path('M11 52h79v13H11z',b) + [17,34,51,68].map(x=>rect(x,35,12,13,2,'#c5e7ee')).join('') + wheel(26,71) + wheel(74,71) + circle(86,60,3,ivory)),
    truck: art('wheels', (a,b) => rect(7,24,54,41,5,b) + path('M61 40h18l12 14v18H61z',a) + path('M68 46h10l8 11H68z','#c5e7ee') + path('M11 64h50v8H11z',a) + wheel(26,72) + wheel(74,72) + line('M15 35h34m-34 9h34',ivory,2)),
    train: art('wheels', (a,b) => rect(10,45,76,28,7,a) + rect(48,24,31,40,4,b) + rect(54,30,18,16,3,'#d7eef0') + rect(20,31,13,17,3,dark) + path('M11 62h16l-11 12H7z',metal) + wheel(25,72) + wheel(53,72) + wheel(74,72)),
    airplane: art('wheels', (a,b) => path('M9 55l28-9 27-24q9-9 21-5 9 3 3 11L65 49l6 25-10 7-15-20-21 5L12 76l-6-6 9-12z',a) + path('M39 47l-4-17 9-6 14 8zm36-22q8-8 13-4l-7 9z',b) + line('m56 47 4-4m4-4 4-4m5-4 4-4',ivory,2)),
    pillow: art('cloth', (a,b) => path('M11 42q2-14 16-16l46-3q14 0 16 16l3 20q0 15-15 16l-51 2q-16-2-17-16z',a) + line('M19 40q10 2 14-9m35 40q5-9 16-12M22 62q7 7 14 4',b,3) + path('M47 44l7-5 7 5-7 8z',ivory)),
    blanket: art('cloth', (a,b) => path('M14 25h58l14 18 1 34H26L12 60z',a) + path('M14 25h58l14 18H26z',b) + line('M26 44v33m10-28h41m-41 8h41m-41 8h41m-37 13v7m10-7v7m10-7v7m10-7v7m10-7v7',ivory,3)),
    mat: art('cloth', (a,b) => path('M14 26h63l13 47H6z',a) + path('M22 34h48l8 28H18z',b) + line('M12 74v8m9-8v8m9-8v8m9-8v8m9-8v8m9-8v8m9-8v8m9-8v8m9-8v8',ivory,2.5) + path('m41 51 9-10 10 10-10 7z',a)),
    laundryBasket: art('home', (a,b) => path('M12 39h76l-10 42H22z',a) + oval(50,39,38,11,b) + line('M24 52h52M27 61h46M31 70h38m-35-20 5 25m12-24v25m16-26-5 25',ivory,2.5)),
    bed: art('wood', (a,b) => rect(12,29,19,46,4,b) + rect(75,47,12,32,3,b) + rect(23,46,58,24,5,ivory) + rect(29,44,16,15,5,ivory) + path('M45 47h35v22H43z',a) + line('M49 52h24m-23 6h22',ivory,2)),
    dresser: art('wood', (a,b) => rect(19,17,62,65,5,a) + rect(14,15,72,11,4,b) + [31,47,63].map(y=>rect(25,y,50,12,3,a)+line('M44 '+(y+6)+'h12',ivory,3)).join('') + path('M22 81h10v8H22zm46 0h10v8H68z',b)),
    chair: art('wood', (a,b) => rect(24,14,40,42,8,a) + path('M27 60l-6 26h9l10-26zm35 0 9 26h9l-5-26z',b) + path('M24 52h47l12 15H23z',a) + line('M34 24h20m-20 11h20m-20 11h20',ivory,2.5)),
    lamp: art('home', (a,b) => path('M46 40h9v35h-9z',b) + oval(50,79,23,7,b) + path('M31 15h38l13 34H18z',a) + line('M27 42h45m-33-20-8 15m20-15v15m10-15 8 15',ivory,2)),
    kettle: art('home', (a,b) => path('M64 45q9-24 21-13 11 15-10 30l-6-6q14-9 10-16-6-1-10 10z',b) + path('M26 47 10 33l-4 9 17 24z',b) + oval(49,60,30,22,a) + rect(31,29,36,12,5,b) + circle(49,27,4,ivory) + line('M32 60q4-10 16-12',ivory,3)),
    toaster: art('home', (a,b) => rect(13,42,74,36,8,a) + path('M24 44V31q-5-7 3-10 8-4 15 0 8-4 16 0 8 3 3 10v13z','#dba36b') + rect(18,47,61,5,2,b) + circle(67,64,5,ivory) + rect(82,54,10,7,2,metal)),
    pan: art('home', (a,b) => path('m54 48 29-24q8-5 11 3 1 4-3 8L62 57z',b) + oval(39,59,29,23,a) + oval(39,57,22,15,dark) + line('M26 57q3-7 10-7',metal,3)),
    plate: art('home', (a,b) => oval(50,54,39,31,ivory) + oval(50,53,31,24,a) + oval(50,53,23,17,ivory) + line('M23 52q3-12 13-15m38 22q-3 8-11 12',b,2.5)),
    vacuum: art('home', (a,b) => line('M51 56q33-36 38-26 4 8-18 35',dark,5) + rect(67,60,25,10,4,b) + path('M10 62q2-23 23-23 24-1 29 23v9H9z',a) + rect(26,44,24,9,4,b) + wheel(24,72,9) + wheel(49,72,9)),
    detergent: art('home', (a,b) => path('M35 23h17l17 9q11 7 11 19v30q0 7-8 7H24q-8 0-8-9V56q0-13 9-20z',a) + rect(32,13,24,13,4,b) + oval(63,41,7,9,ivory) + rect(25,53,42,24,8,ivory) + path('M43 71q-10-7 2-16 10 8-2 16z',b)),
    soap: art('sweets', (a,b) => rect(13,31,74,45,13,b) + rect(17,26,66,39,12,a) + oval(50,46,18,10,a) + line('M29 40q5-6 12-6',ivory,3) + circle(73,28,6,ivory)),
    toothbrush: art('home', (a,b) => path('M10 68q-5-9 3-13l50-25 10 12-53 35q-7 2-10-9z',a) + path('M60 30l21-10 11 17-20 10z',b) + line('m69 29 6 11m-1-14 6 11m0-14 6 11m-70 31 27-15',ivory,3)),
    tissue: art('sweets', (a,b) => path('M10 51l14-16h57l9 16v28H10z',a) + path('M10 52h80v27H10z',b) + path('M30 44q-5-19 10-21l6-8q11 3 11 14 9-5 16 7l1 8z',ivory) + line('M24 62h53m-46 7h40',ivory,2)),
    shampoo: art('home', (a,b) => rect(30,23,40,65,13,a) + rect(38,12,24,15,4,b) + rect(35,47,30,26,5,ivory) + path('M49 69q-12-6 2-17 12 10-2 17z',b)),
    towel: art('cloth', (a,b) => rect(13,25,74,50,10,a) + path('M15 62h70v9H15z',b) + oval(75,49,11,20,b) + oval(76,48,5,11,a) + line('M24 34h32m-32 5h32',ivory,2)),
    hammer: art('wood', (a,b) => path('M24 81q-6-5-1-11l37-40 11 10-35 43q-5 6-12-2z',a) + path('M41 28 56 11l15 9 2 7 16 10-12 16-15-11-8 1z',metal) + line('m31 72 16-19',b,3)),
    wrench: art('gear', (a,b) => path('M22 84q-8 0-9-9l4-7 39-37q-5-20 18-21l-9 14 9 8 14-9q2 22-20 21L31 81q-4 4-9 3z',metal) + circle(23,74,4,dark) + line('m29 66 29-27',a,3)),
    tapeMeasure: art('gear', (a,b) => rect(15,26,58,51,11,a) + rect(22,32,43,35,9,b) + circle(43,49,11,a) + path('M67 61h24v10H67z','#edc978') + line('M72 64v4m6-4v4m6-4v4',dark,2) + rect(86,60,6,12,2,metal)),
    screwdriver: art('gear', (a,b) => path('m54 46 26-30 10 4-30 35z',metal) + path('M12 74l25-31q5-5 13 0l11 10q5 5 0 12L36 88q-8 7-15 1z',a) + line('m23 80 21-25m-13 30 23-24',b,4)),
    wateringCan: art('plant', (a,b) => path('M66 39q19-17 25 1 4 14-15 23l-5-7q13-6 11-12-2-4-10 3z',a) + path('M27 55 9 31l-5 5 10 29 14 5z',a) + rect(25,44,49,36,10,b) + oval(48,44,22,7,a) + line('M34 62q12-10 24-4',ivory,3)),
    trowel: art('wood', (a,b) => path('M21 81q-7-5 0-12l20-21 10 9-20 23q-5 6-10 1z',a) + path('m37 51 16-19 10 12-16 17z',b) + path('M52 28l34-16q4-1 3 4L77 50q-9 14-18 8L46 44q-7-8 6-16z',metal) + line('m57 45 20-22','#f2eee3',3)),
  };
})();
