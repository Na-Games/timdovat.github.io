/* Additional searchable objects. Each silhouette uses the same geometry for drawing and hit masks. */
(function(root){
  'use strict';
  const SN=root.SN||(root.SN={});
  const catalog=SN.collectibles={};
  const palette=[['#eea16e','#a55d42'],['#91c5af','#457e78'],['#b7a6e4','#77649f']];
  const R=(x,y,w,h,r,c)=>({kind:'rect',x,y,w,h,r,c});
  const E=(x,y,w,h,c)=>({kind:'ellipse',x,y,w,h,c});
  const P=(points,c)=>({kind:'polygon',points,c});
  const contains=(s,x,y)=>{
    if(s.kind==='ellipse')return ((x-s.x)/s.w)**2+((y-s.y)/s.h)**2<=1;
    if(s.kind==='rect'){
      const dx=Math.max(s.x+s.r-x,0,x-(s.x+s.w-s.r));
      const dy=Math.max(s.y+s.r-y,0,y-(s.y+s.h-s.r));
      return dx*dx+dy*dy<=s.r*s.r;
    }
    let inside=false;
    for(let i=0,j=s.points.length-1;i<s.points.length;j=i++){
      const [a,b]=s.points[i],[c,d]=s.points[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    return inside;
  };
  function add(name,cat,shapes,size=1){
    const paint=(a,b)=>shapes(a,b).map(s=>{
      const style=`fill="${s.c}" stroke="#80543a" stroke-width="2" stroke-linejoin="round"`;
      if(s.kind==='ellipse')return `<ellipse cx="${s.x}" cy="${s.y}" rx="${s.w}" ry="${s.h}" ${style}/>`;
      if(s.kind==='rect')return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" ${style}/>`;
      return `<polygon points="${s.points.map(p=>p.join(',')).join(' ')}" ${style}/>`;
    }).join('');
    const silhouette=shapes('a','b');
    const mask=Array.from({length:32},(_,y)=>{
      let row=0;
      for(let x=0;x<32;x++)if(silhouette.some(s=>contains(s,(x+.5)*100/32,(y+.5)*100/32)))row|=1<<x;
      return row>>>0;
    });
    catalog[name]={cat,size,mask,art:{p:palette,d:paint}};
  }
  const cream='#fff0ce',metal='#c5d3d7',green='#70aa6c',dark='#51483f',pink='#f1a5b5';
  const bottle=(a,b)=>[R(30,26,40,62,12,a),R(38,12,24,18,4,b),R(35,46,30,23,4,cream),E(50,57,7,8,b)];
  const jar=(a,b)=>[R(24,27,52,59,10,a),R(22,20,56,13,4,b),R(32,42,36,28,4,cream),E(50,56,8,8,b)];
  const box=(a,b)=>[P([[15,31],[62,18],[87,37],[39,50]],cream),P([[15,31],[39,50],[39,87],[15,69]],b),P([[39,50],[87,37],[87,75],[39,87]],a),R(49,55,25,15,3,cream)];
  add('panda','plushies',(a,b)=>[E(29,25,13,13,dark),E(71,25,13,13,dark),E(50,67,27,25,cream),E(23,69,12,17,dark),E(77,69,12,17,dark),E(50,39,29,24,cream),E(38,40,9,12,dark),E(62,40,9,12,dark),E(39,38,3,3,cream),E(61,38,3,3,cream),E(50,51,5,4,dark),E(34,87,13,7,dark),E(66,87,13,7,dark)]);
  add('teddy','plushies',(a,b)=>[E(24,25,12,12,b),E(76,25,12,12,b),E(50,65,27,26,a),E(22,63,12,16,a),E(78,63,12,16,a),E(50,37,30,25,a),E(50,46,14,10,cream),E(39,34,3,4,dark),E(61,34,3,4,dark),E(50,42,5,4,dark),E(32,86,13,8,b),E(68,86,13,8,b)]);
  add('soccer','toys',(a,b)=>[E(50,50,37,37,cream),P([[39,35],[60,35],[69,53],[50,67],[31,53]],dark),P([[20,25],[36,16],[41,35],[26,43]],dark),P([[73,23],[84,38],[69,53],[60,35]],dark),P([[35,77],[50,67],[66,77],[55,86]],dark)]);
  add('basketball','toys',(a,b)=>[E(50,50,37,37,'#e6a14d'),R(48,14,4,72,2,dark),R(14,48,72,4,2,dark),E(33,50,11,31,'#e6a14d'),E(67,50,11,31,'#e6a14d')]);
  add('balloon','toys',(a,b)=>[R(48,52,3,42,1,b),P([[50,52],[43,64],[57,64]],b),E(50,36,25,30,a),E(40,24,5,9,cream)]);
  add('skirt','skirts',(a,b)=>[P([[31,18],[69,18],[94,79],[77,87],[50,83],[23,87],[6,79]],a),R(29,15,42,13,4,b),P([[39,29],[31,82],[43,83]],b),P([[61,29],[57,83],[69,83]],b)]);
  add('trousers','pants',(a,b)=>[P([[23,12],[77,12],[83,88],[57,91],[50,48],[43,91],[17,88]],a),R(24,12,52,12,3,b),R(34,28,12,14,3,b),R(55,28,12,14,3,b)]);
  add('hanger','laundry',(a,b)=>[E(50,23,10,12,b),E(50,23,6,8,cream),P([[50,30],[94,60],[91,69],[9,69],[6,60]],a),P([[50,41],[78,60],[22,60]],cream)]);
  add('belt','accs',(a,b)=>[E(50,52,37,27,b),E(50,52,25,16,a),R(58,39,27,24,4,metal),R(64,44,15,14,2,b)]);
  add('scarf','scarves',(a,b)=>[R(21,9,33,75,8,a),R(50,31,30,58,7,b),R(21,24,33,5,2,cream),R(21,65,33,5,2,b),R(50,74,30,5,2,cream)]);
  add('lipstick','cosmetics',(a,b)=>[R(36,39,30,49,5,b),R(39,29,24,19,3,metal),P([[42,31],[42,16],[59,8],[59,31]],'#e67580'),R(38,67,26,6,2,cream)]);
  add('nailPolish','cosmetics',(a,b)=>[R(29,42,42,44,10,a),R(39,10,22,35,5,b),R(34,57,32,16,4,cream)]);
  add('perfume','cosmetics',(a,b)=>[R(20,36,60,48,13,a),R(40,15,20,25,4,b),R(30,51,40,20,4,cream),E(50,61,9,7,pink)]);
  add('handWash','care',(a,b)=>bottle(a,b).concat(R(46,7,6,12,2,b),R(46,5,26,6,2,b)));
  add('compact','cosmetics',(a,b)=>[E(50,59,36,29,b),E(50,55,31,23,a),E(50,29,30,20,metal),E(50,59,22,14,pink)]);
  add('hairClip','jewelry',(a,b)=>[E(50,50,40,16,a),E(50,50,30,8,b),E(28,50,11,11,cream),E(72,50,11,11,cream)]);
  add('necklace','jewelry',(a,b)=>[...Array.from({length:15},(_,i)=>E(50+31*Math.cos(i*Math.PI/7),42+28*Math.sin(i*Math.PI/7),5,5,a)),E(50,74,12,13,b),E(50,74,6,7,cream)]);
  add('candle','lighting',(a,b)=>[R(27,34,46,52,7,a),E(50,35,23,7,cream),R(48,23,4,13,2,dark),E(50,18,8,13,'#ffcb55')]);
  add('milk','dairy',(a,b)=>[P([[24,29],[38,12],[65,12],[78,29],[78,87],[24,87]],cream),R(25,39,52,32,3,a),E(51,54,12,10,b),R(43,7,18,8,2,b)]);
  add('soda','cups',(a,b)=>[R(30,13,40,76,9,a),E(50,14,20,6,metal),E(50,86,20,5,metal),E(50,51,14,20,cream),R(43,11,14,4,2,b)]);
  add('cheese','dairy',(a,b)=>[P([[12,50],[72,20],[88,53],[88,80],[12,80]],'#f2cb56'),P([[12,50],[88,53],[72,20]],'#ffe18a'),E(38,43,7,5,'#cf9c3d'),E(70,42,5,4,'#cf9c3d'),E(69,67,8,6,'#cf9c3d')]);
  add('sushi','snacks',(a,b)=>[R(13,38,74,38,13,cream),E(50,41,36,13,'#ed967a'),R(43,31,14,45,3,'#466950'),R(24,45,13,3,1,cream),R(63,45,13,3,1,cream)]);
  add('carrot','fruit',(a,b)=>[P([[29,35],[69,35],[54,91],[46,91]],'#eea049'),E(38,23,8,15,green),E(50,17,8,17,green),E(63,23,8,15,green),R(39,50,17,3,1,'#d78032')]);
  add('tomato','fruit',(a,b)=>[E(50,54,35,32,'#e98470'),P([[50,22],[57,37],[75,32],[64,49],[50,43],[36,49],[25,32],[43,37]],green),E(35,48,7,5,'#ffd6b3')]);
  add('mushroom','fruit',(a,b)=>[R(37,45,26,43,9,cream),E(50,35,39,25,a),E(34,30,8,5,cream),E(65,39,9,6,cream)]);
  add('fish','snacks',(a,b)=>[P([[69,51],[92,28],[92,75]],b),E(44,51,34,23,a),E(23,45,4,4,dark),P([[40,50],[58,36],[58,65]],b)]);
  add('shrimp','snacks',(a,b)=>[E(42,37,25,22,'#ef977d'),E(52,53,24,21,'#f4ad89'),E(61,68,20,15,'#ed9875'),P([[71,66],[92,58],[89,87],[69,77]],'#ef977d'),E(25,33,4,4,dark)]);
  add('steak','snacks',(a,b)=>[E(50,52,39,31,cream),E(50,52,33,26,'#ca7564'),E(48,49,13,10,'#f4b5a0'),E(48,49,7,5,'#ca7564')]);
  add('spiceJar','condiments',jar); add('salt','condiments',(a,b)=>[R(31,34,38,54,9,cream),R(29,19,42,19,5,metal),...Array.from({length:3},(_,i)=>E(39+i*11,27,2,2,dark)),R(36,49,28,18,3,a)]);
  add('saucepan','kitchenware',(a,b)=>[R(9,47,82,11,4,b),R(24,37,46,40,9,a),E(47,37,23,9,metal),E(47,37,17,5,dark)]);
  add('cuttingBoard','bakingtools',(a,b)=>[R(19,16,62,72,10,'#dca56e'),E(50,25,6,5,cream),R(29,40,42,33,5,'#efc48b')]);
  add('spoon','cutlery',(a,b)=>[R(44,38,12,51,6,b),E(50,28,16,22,metal),E(50,25,10,15,cream)]);
  add('knife','cutlery',(a,b)=>[R(43,51,14,39,5,b),P([[43,55],[42,10],[62,13],[62,43],[52,55]],metal)]);
  add('bowl','tableware',(a,b)=>[E(50,42,38,20,b),P([[12,42],[88,42],[72,77],[28,77]],a),E(50,42,38,16,cream),E(50,42,29,10,b)]);
  add('microwave','appliances',(a,b)=>[R(7,24,86,54,9,a),R(13,31,54,39,5,dark),R(19,37,42,27,3,metal),R(72,33,12,12,2,cream),E(78,60,6,6,b)]);
  add('oven','appliances',(a,b)=>[R(17,13,66,77,7,a),R(23,38,54,43,5,dark),R(28,45,44,29,4,metal),R(28,32,44,5,2,b),...Array.from({length:3},(_,i)=>E(33+i*17,24,5,5,cream))]);
  add('remote','gadgets',(a,b)=>[R(32,8,36,84,10,b),E(50,23,7,7,a),...Array.from({length:9},(_,i)=>E(40+(i%3)*10,42+Math.floor(i/3)*13,3,4,cream))]);
  add('camcorder','photos',(a,b)=>[R(13,31,62,46,8,a),R(65,39,25,27,5,b),E(89,52,6,12,metal),R(22,24,34,10,4,b),R(20,42,29,23,3,cream)]);
  add('guitar','toys',(a,b)=>[R(46,9,10,57,3,b),E(50,66,22,23,a),E(50,54,17,16,a),E(50,63,8,8,dark),R(41,78,18,5,2,b),R(41,5,20,15,4,b),R(48,16,3,61,1,cream)]);
  add('drum','toys',(a,b)=>[R(20,34,60,43,4,a),E(50,77,30,10,b),E(50,34,30,13,cream),R(26,38,5,36,2,b),R(69,38,5,36,2,b)]);
  add('flute','toys',(a,b)=>[R(7,42,86,15,5,metal),R(7,41,15,17,3,b),...Array.from({length:6},(_,i)=>E(30+i*10,49,3,3,dark))]);
  add('dumbbell','toys',(a,b)=>[R(14,43,72,14,5,metal),R(10,26,21,48,6,a),R(36,34,7,32,3,b),R(69,26,21,48,6,a)]);
  add('tent','camping',(a,b)=>[P([[5,81],[47,13],[95,81]],a),P([[47,20],[76,81],[24,81]],b),P([[47,35],[65,81],[35,81]],cream)]);
  add('firstAid','medical',(a,b)=>[R(12,31,76,54,9,cream),R(35,15,30,18,4,b),R(43,42,14,32,2,'#e77775'),R(34,51,32,14,2,'#e77775')]);
  add('paperRoll','care',(a,b)=>[R(24,28,52,54,8,cream),E(50,28,26,12,'#fff8e8'),E(50,28,11,6,'#be9267'),R(59,45,25,39,3,cream)]);
  add('cardboardBox','baskets',box); add('giftBox','homeware',(a,b)=>box(a,b).concat(R(52,45,10,37,2,b),E(46,26,13,8,b),E(66,20,13,8,b)));
  add('gloves','accs',(a,b)=>[E(35,56,19,25,a),E(16,45,8,13,a),R(23,70,24,20,4,b),E(71,46,18,25,b),E(88,35,8,13,b),R(59,61,24,20,4,a)]);
  add('hairCurler','haircare',(a,b)=>[R(13,42,42,17,6,b),R(50,45,39,11,4,metal),R(49,38,34,8,3,a),R(81,41,9,20,4,b),E(24,50,4,4,cream)]);
  add('hairDryer','haircare',(a,b)=>[R(23,24,48,32,12,a),P([[66,28],[92,23],[92,55],[66,50]],b),P([[36,51],[57,52],[49,87],[34,86]],b),E(24,40,12,15,metal),E(24,40,6,9,dark)]);
  add('comb','haircare',(a,b)=>[R(8,31,84,13,5,a),...Array.from({length:10},(_,i)=>R(10+i*8,40,4,32,2,b))]);
  add('sponge','laundry',(a,b)=>[R(12,30,76,47,13,a),R(13,62,74,16,5,b),...Array.from({length:7},(_,i)=>E(26+i*9,42+(i%2)*9,2,2,cream))]);
  add('bucket','laundry',(a,b)=>[E(50,42,27,29,b),E(50,42,22,24,cream),P([[19,37],[81,37],[72,86],[28,86]],a),E(50,37,32,11,b),E(50,36,24,6,cream)]);
  add('waterJug','bottles',(a,b)=>[R(31,23,44,66,13,a),E(76,48,15,20,b),E(76,48,8,12,cream),R(39,10,28,19,4,b),R(36,45,34,25,4,cream)]);
  add('glass','cups',(a,b)=>[P([[27,17],[73,17],[64,86],[36,86]],'#c8e5e8'),P([[32,42],[68,42],[62,82],[38,82]],a),E(50,17,23,7,metal),R(35,27,5,42,2,cream)]);
  add('chopsticks','cutlery',(a,b)=>[P([[17,82],[13,78],[71,9],[78,14]],a),P([[29,89],[24,85],[83,17],[90,22]],b),P([[67,15],[71,9],[78,14],[73,20]],cream),P([[79,23],[83,17],[90,22],[85,28]],cream)]);
  add('fork','cutlery',(a,b)=>[R(44,42,12,48,5,b),R(35,28,30,20,8,metal),...Array.from({length:4},(_,i)=>R(35+i*9,10,4,25,2,metal))]);
  add('cooktop','appliances',(a,b)=>[R(8,25,84,55,8,dark),E(29,50,15,15,a),E(29,50,11,11,dark),E(70,50,15,15,a),E(70,50,11,11,dark),R(40,69,20,4,2,metal)]);
  add('beachBag','bags',(a,b)=>[E(50,33,24,25,b),E(50,33,17,18,cream),P([[19,35],[81,35],[71,88],[29,88]],a),R(25,48,50,7,2,cream),R(30,66,40,6,2,b)]);
  add('swimRing','marine',(a,b)=>[E(50,52,40,35,a),E(50,52,20,16,cream),R(44,17,12,17,4,b),R(44,70,12,17,4,b),R(10,45,20,12,4,b),R(70,45,20,12,4,b)]);
  add('iceCream','icecream',(a,b)=>[P([[27,45],[73,45],[50,93]],'#d9a05e'),E(50,33,26,25,a),E(40,24,9,7,cream),R(39,57,22,4,2,b),R(44,69,12,4,2,b)]);
  add('pizza','snacks',(a,b)=>[P([[14,15],[86,15],[50,90]],'#d6a062'),P([[21,23],[79,23],[50,82]],'#f6d36b'),...[[38,35],[62,35],[50,56]].map(([x,y])=>E(x,y,7,7,'#dc7862'))]);
  add('rice','snacks',(a,b)=>[E(50,37,34,22,cream),P([[12,40],[88,40],[69,80],[31,80]],a),E(50,40,37,14,'#fff8e7'),R(27,61,46,6,2,b)]);
  add('yogurt','dairy',(a,b)=>[P([[26,25],[74,25],[65,85],[35,85]],cream),E(50,25,28,8,a),R(34,43,32,26,4,a),E(50,55,8,8,b)]);
  add('teaBox','drinks',box);
  add('flashlight','camping',(a,b)=>[R(32,37,36,50,7,a),P([[24,18],[76,18],[68,40],[32,40]],b),E(50,18,26,8,metal),R(42,48,16,11,3,cream)]);
  add('paperStack','stationery',(a,b)=>[R(25,19,54,67,3,b),R(20,14,54,67,3,cream),...Array.from({length:6},(_,i)=>R(29,28+i*7,35,2,1,a))]);
  add('marker','stationery',(a,b)=>[R(38,22,24,66,6,a),R(37,9,26,26,4,b),R(41,55,18,15,3,cream)]);
  add('ribbon','jewelry',(a,b)=>[P([[50,43],[15,23],[10,66],[50,53]],a),P([[50,43],[85,23],[90,66],[50,53]],a),P([[44,49],[23,88],[45,76],[50,55]],b),P([[56,49],[77,88],[55,76],[50,55]],b),E(50,49,11,13,cream)]);
  add('ballCap','hats',(a,b)=>[E(45,47,33,26,a),E(64,66,28,12,b),R(12,51,65,8,4,b),E(45,25,5,4,cream)]);
  add('medicineBox','medical',(a,b)=>box(a,b).concat(R(60,48,8,21,2,'#e77575'),R(54,54,20,8,2,'#e77575')));
  add('plantPot','plants',(a,b)=>[P([[23,47],[77,47],[68,88],[32,88]],a),E(50,47,27,9,b),E(50,43,22,5,'#846247'),R(48,14,4,30,2,green),E(35,25,15,8,green),E(65,17,15,8,green)]);
  add('mattress','linens',(a,b)=>[P([[13,32],[65,13],[90,35],[38,56]],cream),P([[13,32],[38,56],[38,83],[13,59]],a),P([[38,56],[90,35],[90,61],[38,83]],b),P([[21,34],[66,19],[82,33],[38,50]],'#f5e5c9')]);
  add('table','furniture',(a,b)=>[R(17,37,9,45,3,b),R(72,37,9,45,3,b),R(30,53,8,40,3,b),R(58,53,8,40,3,b),P([[9,30],[67,15],[91,36],[32,53]],a),P([[32,53],[91,36],[91,45],[32,62]],b),P([[9,30],[32,53],[32,62],[9,40]],b)]);
  add('wardrobe','furniture',(a,b)=>[R(20,10,60,79,6,b),R(24,14,25,66,4,a),R(51,14,25,66,4,a),E(44,49,3,5,cream),E(56,49,3,5,cream),R(25,84,8,8,2,b),R(67,84,8,8,2,b)]);
  add('bookshelf','furniture',(a,b)=>[R(17,10,66,81,6,b),R(24,17,52,67,2,a),R(22,48,56,6,2,b),R(22,79,56,6,2,b),...Array.from({length:5},(_,i)=>R(27+i*9,22+i%2*6,7,24-i%2*6,1,[cream,'#e6a581','#8cbba6'][i%3])),R(27,63,38,10,2,cream)]);
  add('television','gadgets',(a,b)=>[R(10,19,80,52,7,b),R(15,24,70,42,4,'#677e88'),P([[18,26],[82,26],[82,34],[18,59]],'#9dbbc1'),R(45,70,10,12,2,b),R(26,81,48,6,3,a)]);
  add('fabricRoll','sewing',(a,b)=>[R(22,16,47,68,8,a),E(69,50,15,34,b),E(70,50,7,23,cream),R(26,33,35,5,2,cream),R(26,65,35,5,2,b)]);
  add('woodPlank','tools',(a,b)=>[P([[9,63],[69,15],[90,37],[30,85]],'#d6a16c'),P([[30,85],[90,37],[90,46],[30,93]],'#aa7041'),P([[9,63],[30,85],[30,93],[9,72]],'#bf8959'),P([[29,58],[65,29],[69,32],[33,63]],'#edc38c')]);
  add('bottleAmber','drinks',(a,b)=>[R(36,10,28,12,4,metal),R(39,22,22,22,5,'#b27b42'),R(29,39,42,49,9,'#b27b42'),R(31,53,38,22,4,cream),E(50,64,9,7,a)]);
  add('butter','dairy',(a,b)=>[R(15,47,70,30,6,cream),R(25,27,50,38,5,'#f5d572'),R(30,31,40,10,3,'#ffe8a3')]);
  add('egg','dairy',(a,b)=>[E(50,53,26,36,cream),E(40,44,7,14,'#fff9ef')]);
  add('broccoli','vegetables',(a,b)=>[R(43,45,16,42,5,green),E(50,36,24,26,green),E(28,40,18,20,'#6db760'),E(72,40,18,20,'#6db760')]);
  add('corn','vegetables',(a,b)=>[E(50,44,19,35,'#edcb63'),P([[20,39],[48,58],[60,91],[35,74]],green),P([[78,32],[55,58],[48,90],[72,68]],'#97bc61')]);
  add('birthdayCake','cakes',(a,b)=>[R(14,43,72,38,8,a),E(50,43,36,13,cream),R(46,15,8,27,3,b),E(50,12,5,9,'#ffd565'),R(18,66,64,6,2,b)]);
  add('cookingOil','condiments',(a,b)=>bottle('#e6c567',green));
  add('pepper','condiments',(a,b)=>jar('#b98563',metal));
  add('sausage','food',(a,b)=>[E(50,53,37,15,'#cf8a6f'),P([[13,53],[5,42],[5,64]],'#b97259'),P([[87,53],[95,42],[95,64]],'#b97259')]);
  add('hairBow','jewelry',(a,b)=>[P([[50,44],[14,20],[13,71],[50,54]],a),P([[50,44],[86,20],[87,71],[50,54]],a),E(50,49,11,13,b)]);
  add('earrings','jewelry',(a,b)=>[E(28,28,6,7,a),E(72,28,6,7,a),E(28,55,16,23,a),E(72,55,16,23,a),E(28,55,10,16,cream),E(72,55,10,16,cream)]);
  add('beachHat','hats',(a,b)=>[E(50,64,42,20,a),R(27,26,46,38,19,a),R(28,51,44,11,4,b)]);
  add('campLantern','lighting',(a,b)=>[E(50,23,16,17,b),E(50,23,10,11,cream),R(28,35,44,47,10,a),R(35,41,30,32,4,'#ffe292'),R(24,77,52,10,4,b)]);
  add('fireTruck','vehicles',(a,b)=>[R(8,40,82,33,8,'#da8069'),R(58,22,25,30,5,'#da8069'),R(62,27,17,16,2,metal),R(12,26,40,8,2,metal),E(27,76,11,11,dark),E(75,76,11,11,dark)]);
  add('excavator','vehicles',(a,b)=>[R(12,65,68,18,8,dark),R(24,37,36,32,5,a),R(31,43,21,16,3,metal),P([[58,46],[75,18],[86,24],[70,52]],b),P([[80,23],[92,65],[81,69],[70,31]],a)]);
  add('penguin','plushies',(a,b)=>[E(50,53,29,36,dark),E(50,61,21,23,cream),E(39,34,7,9,cream),E(61,34,7,9,cream),E(40,34,3,4,dark),E(60,34,3,4,dark),P([[42,47],[58,47],[50,56]],'#e8b362'),E(33,86,13,5,'#e8b362'),E(67,86,13,5,'#e8b362')]);
  add('unicorn','plushies',(a,b)=>[E(47,66,30,21,cream),E(66,36,21,23,cream),P([[59,18],[67,2],[73,21]],a),E(79,40,9,11,a),R(24,72,10,19,4,a),R(61,72,10,19,4,a),E(69,31,3,4,dark)]);
  add('pancakes','pastries',(a,b)=>[E(50,77,40,11,cream),R(20,45,60,30,10,'#e8b779'),E(50,46,30,10,'#f5d296'),R(41,35,18,13,3,'#f7dc7e')]);
  add('strawberryTart','cakes',(a,b)=>[E(50,70,37,18,'#dca477'),R(16,44,68,24,8,pink),E(50,44,34,13,cream),E(50,32,11,13,'#df887d'),P([[42,22],[50,16],[58,22]],green)]);
  add('picnicBasket','baskets',(a,b)=>[E(50,34,24,25,b),E(50,34,17,18,cream),R(15,38,70,48,12,a),R(20,49,60,7,2,b),R(20,66,60,7,2,b)]);
  add('campThermos','bottles',(a,b)=>[R(31,18,38,70,10,metal),R(31,10,38,19,5,b),R(33,40,34,29,5,a)]);
  add('badmintonRacket','sports',(a,b)=>[R(46,52,8,37,4,b),E(50,30,23,27,a),E(50,30,17,21,cream),R(36,28,28,3,1,b),R(48,12,3,36,1,b)]);
  add('baseballGlove','sports',(a,b)=>[E(50,58,32,28,a),R(24,15,12,43,6,b),R(39,9,12,46,6,a),R(54,14,12,43,6,b),R(69,25,12,38,6,a),E(50,62,16,13,b)]);
  add('rainBoots','shoes',(a,b)=>[R(20,13,23,52,5,a),R(20,55,40,24,10,a),R(53,20,23,51,5,b),R(53,62,39,23,10,b)]);
  add('beachTowel','towels',(a,b)=>[R(12,24,76,52,8,cream),R(15,31,70,8,2,a),R(15,47,70,8,2,b),R(15,63,70,8,2,a)]);
  add('plantSprayer','gardening',(a,b)=>bottle(a,b).concat(R(44,7,27,8,3,b),R(62,10,8,17,3,b)));
  add('lavenderPot','flowers',(a,b)=>[R(46,20,5,40,2,green),R(31,28,4,32,2,green),R(64,22,4,38,2,green),E(48,21,8,18,'#b6a0d8'),E(33,26,7,15,'#b6a0d8'),E(66,20,7,16,'#b6a0d8'),P([[22,57],[78,57],[68,90],[32,90]],a)]);
  add('sewingTin','sewing',(a,b)=>[R(16,35,68,39,10,a),E(50,35,34,15,b),E(50,30,19,7,cream)]);
  add('pruningShears','gardening',(a,b)=>[P([[42,47],[30,8],[43,9],[55,43]],metal),P([[55,46],[73,11],[80,16],[65,52]],metal),E(33,72,16,19,a),E(67,72,16,19,b),E(33,72,8,11,cream),E(67,72,8,11,cream)]);
  const additions={
    espressoCup:['cups','bowl'],coffeeGrinder:['appliances','spiceJar'],coffeeBeans:['drinks','teaBox'],macaron:['pastries','birthdayCake'],
    fruitTea:['drinks','glass'],toast:['bread','rice'],sewingMachine:['sewing','microwave'],threadSpool:['sewing','fabricRoll'],
    pinCushion:['sewing','sewingTin'],fabricScissors:['sewing','pruningShears'],measuringTape:['sewing','scarf'],thimble:['sewing','bucket'],
    watercolorBox:['artsupplies','giftBox'],sketchbook:['notebooks','paperStack'],paintPalette:['artsupplies','cuttingBoard'],easel:['artsupplies','table'],
    bouquet:['flowers','lavenderPot'],gardenGloves:['gardening','gloves'],seedPacket:['plants','teaBox'],bonsai:['plants','plantPot'],
    rollerSkates:['sports','rainBoots'],tennisBall:['sports','soccer'],yogaMat:['sports','fabricRoll'],skippingRope:['sports','belt'],
    fishBowl:['marine','waterJug'],shell:['marine','ribbon'],coral:['marine','lavenderPot'],fishNet:['marine','badmintonRacket'],
    croissantSandwich:['bread','pancakes'],waffle:['pastries','pancakes'],berryJam:['condiments','spiceJar'],honeyJar:['condiments','spiceJar'],
    violin:['music','guitar'],trumpet:['music','flute'],tambourine:['music','drum'],musicBook:['books','paperStack'],
    readingLamp:['lighting','candle'],bookmark:['stationery','ribbon'],binoculars:['camping','camcorder'],compass:['camping','sewingTin'],
    sleepingBag:['camping','fabricRoll'],campStove:['camping','cooktop'],winterCoat:['outerwear','scarf'],sunDress:['womenswear','skirt'],
    travelSuitcase:['suitcases','picnicBasket'],hairStraightener:['haircare','hairCurler'],faceCream:['cosmetics','perfume'],laundryPeg:['laundry','hairClip']
  };
  for(const [name,[category,fallback]] of Object.entries(additions))catalog[name]={...catalog[fallback],cat:category};
  for(const [category, names] of Object.entries({
    sports:['soccer','basketball','dumbbell'],
    vegetables:['carrot','tomato','mushroom'],
    food:['sushi','fish','shrimp','steak','pizza','rice'],
    drinks:['soda'],
    music:['guitar','drum','flute'],
  })) for(const name of names) catalog[name].cat=category;
})(typeof window!=='undefined'?window:globalThis);
