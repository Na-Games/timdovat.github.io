/* Supporting furniture planes in each scene's world coordinates. */
(function(root) {
  'use strict';
  const SN=root.SN=root.SN||{};
  const plane=(name,points,maxSize=145)=>({name,points,maxSize});
  // Mặt bàn tròn/bầu dục: elip tâm (cx,cy), bán trục rx/ry, xoay deg độ. points = hình bao (để lọc/vẽ debug).
  const ellipse=(name,cx,cy,rx,ry,deg,maxSize=145)=>{
    const a=deg*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
    const at=(u,v)=>[cx+u*rx*c-v*ry*s, cy+u*rx*s+v*ry*c];
    return {name,maxSize,ellipse:{cx,cy,rx,ry,deg},points:[at(-1,-1),at(1,-1),at(1,1),at(-1,1)]};
  };
  const families={
    home:{wall:'#ffe0b5',accent:'#adc674'},
    kitchen:{wall:'#ffe4bc',accent:'#a9bd7a'},
    bathroom:{file:'assets/room-bathroom.png',wall:'#f7dfb5',accent:'#acbd89',surfaces:[
      plane('tub rim',[[100,810],[430,675],[510,720],[190,855]],110),
      plane('vanity counter',[[630,490],[1075,480],[1110,520],[675,540]],125),
      plane('linen upper',[[1240,169],[1640,146],[1640,167],[1240,190]],110),
      plane('linen middle',[[1240,294],[1640,283],[1640,305],[1240,316]],110),
      plane('linen lower',[[1240,383],[1640,385],[1640,408],[1240,406]],110),
      plane('laundry counter',[[1200,500],[1640,530],[1640,565],[1200,535]],125),
      plane('stool',[[885,750],[1050,720],[1100,770],[925,810]],115),
      plane('small mat',[[390,1130],[700,1060],[770,1150],[465,1220]],140),
      plane('large mat',[[950,1120],[1640,1060],[1810,1240],[1100,1360]],150)]},
    garden:{file:'assets/room-garden.png',wall:'#d6edc9',accent:'#a2c472',surfaces:[
      plane('tree branch left',[[240,245],[610,150],[620,170],[250,265]],105),
      plane('tree branch right',[[570,350],[1000,252],[1010,275],[580,373]],105),
      plane('potting counter',[[1460,550],[1860,590],[1900,652],[1460,610]],130),
      plane('potting middle',[[1460,690],[1820,756],[1820,780],[1460,716]],110),
      plane('potting lower',[[1460,802],[1810,870],[1810,894],[1460,826]],110),
      plane('picnic table',[[660,733],[1120,710],[1230,810],[680,840]],145),
      plane('side bench',[[390,925],[470,847],[500,900],[420,970]],110),
      plane('front bench',[[570,1045],[1130,1000],[1160,1060],[600,1110]],125),
      plane('paving',[[350,1290],[1650,1250],[1770,1410],[350,1410]],145)]},
    workshop:{wall:'#f6dfbb',accent:'#a8bd91'},
    beach:{file:'assets/room-beach.png',wall:'#d3eef3',accent:'#a9c89d',surfaces:[
      plane('lounge left',[[120,755],[370,785],[440,855],[160,820]],125),
      plane('lounge right',[[410,695],[620,740],[665,790],[450,755]],125),
      plane('cabana upper',[[1550,310],[1830,286],[1830,308],[1550,332]],110),
      plane('cabana lower',[[1550,480],[1830,480],[1830,504],[1550,504]],110),
      plane('small shelf',[[1190,421],[1400,425],[1400,447],[1190,443]],110),
      plane('counter',[[1240,575],[1850,600],[1870,630],[1240,607]],130),
      plane('picnic table',[[860,755],[1450,710],[1620,790],[1050,880]],145),
      plane('bench',[[1290,1000],[1710,855],[1790,900],[1370,1050]],125),
      plane('sand mat',[[250,1260],[1730,1260],[1770,1410],[250,1410]],150)]},
  };
  families.bakery={file:'assets/room-bakery.png',wall:'#f8dfbc',accent:'#a4b780',surfaces:[
    plane('window counter',[[160,650],[770,570],[870,605],[190,720]],130),
    plane('baking table',[[380,900],[1040,720],[1450,775],[750,1040]],145),
    plane('shelf upper',[[1200,282],[1480,265],[1480,288],[1200,305]],110),
    plane('shelf middle',[[1200,372],[1480,365],[1480,388],[1200,395]],110),
    plane('shelf lower',[[1200,462],[1480,475],[1480,498],[1200,485]],110),
    plane('display upper',[[1680,620],[1910,650],[1910,677],[1680,647]],110),
    plane('display lower',[[1670,710],[1910,755],[1910,780],[1670,735]],110),
    plane('lower work shelf',[[475,1220],[1290,990],[1320,1020],[530,1290]],125),
    plane('front rug',[[1200,1250],[1820,1240],[1890,1390],[1250,1420]],150)]};
  families.toyroom={file:'assets/room-toyroom.png',wall:'#f6dfc1',accent:'#aabd8c',surfaces:[
    plane('window cubby top',[[140,580],[640,535],[740,555],[160,630]],125),
    plane('reading bench',[[870,550],[1400,560],[1450,610],[880,600]],135),
    plane('bookcase upper',[[1590,256],[1910,244],[1910,269],[1590,281]],110),
    plane('bookcase middle',[[1590,368],[1910,360],[1910,384],[1590,392]],110),
    plane('bookcase lower',[[1590,578],[1910,594],[1910,618],[1590,602]],110),
    plane('play table',[[720,860],[1060,850],[1270,970],[780,1020]],145),
    plane('stool left',[[460,1110],[620,1090],[685,1130],[495,1170]],110),
    plane('stool right',[[1240,1140],[1390,1120],[1440,1175],[1275,1195]],110),
    plane('rug',[[230,1300],[1700,1290],[1740,1410],[270,1410]],150)]};
  // Quán cà phê: đo trực tiếp trên ảnh gốc 1448×1086 (toạ độ pixel ảnh), rồi quy đổi sang 2000×1500.
  // Chỉ gồm mặt phẳng có thật: 4 tầng × 3 ngăn kệ, mặt quầy phục vụ, mặt quầy cửa sổ và lòng mặt bàn.
  // Vùng bị khay/nút/banner che được loại lúc sinh màn (core.js, theo kích thước giao diện thật).
  {
    const k=2000/1448, P=(pts)=>pts.map(([x,y])=>[x*k,y*k]);
    // tầng kệ: cạnh trước của tấm gỗ (x1,y1)→(x2,y2); mặt trên dày ~8px ảnh
    const shelf=(name,x1,y1,x2,y2,size=105)=>plane(name,P([[x1,y1-8],[x2,y2-8],[x2,y2],[x1,y1]]),size);
    const bays=[[962,1088],[1112,1243],[1270,1423]];
    const rows=[ // [tầng, y cạnh trước ở đầu trái/phải của từng ngăn]
      ['top',[[171,160],[153,138],[133,116]]],
      ['second',[[241,235],[233,226],[224,212]]],
      ['third',[[309,309],[311,313],[313,322]]],
      ['bottom',[[374,386],[381,396],[393,410]]]];
    families.cafe={file:'assets/room-cafe.png',wall:'#f4dfbd',accent:'#b4bc83',exact:true,surfaces:[
      ...rows.flatMap(([row,ys])=>bays.map(([x1,x2],b)=>shelf(`shelf ${row} ${'LCR'[b]}`,x1,ys[b][0],x2,ys[b][1]))),
      plane('serving counter',P([[905,404],[1412,459],[1412,490],[905,420]]),120),
      plane('window counter',P([[112,458],[572,418],[572,437],[112,556]]),125),
      ellipse('cafe table',...P([[745,640]])[0],350*k,80*k,-5.3,135)]};
  }
  families.sewingroom={file:'assets/room-sewingroom.png',wall:'#f3dfbd',accent:'#b6bf88',surfaces:[
    plane('cutting counter',[[130,570],[750,465],[870,485],[160,650]],130),
    plane('sewing table',[[370,865],[930,650],[1480,720],[1180,970]],140),
    plane('shelf upper',[[1120,222],[1510,215],[1510,240],[1120,247]],110),
    plane('shelf middle',[[1120,335],[1510,330],[1510,355],[1120,360]],110),
    plane('shelf lower',[[1120,445],[1510,450],[1510,475],[1120,470]],110),
    plane('cabinet ledge',[[1120,555],[1510,565],[1510,590],[1120,580]],110),
    plane('stool',[[560,1110],[720,1080],[780,1130],[610,1170]],110),
    plane('armchair',[[1590,1080],[1770,1030],[1830,1100],[1640,1160]],120),
    plane('sewing rug',[[150,1300],[520,1310],[530,1420],[160,1420]],140)]};
  families.artroom={file:'assets/room-artroom.png',wall:'#f5dfc6',accent:'#b8be8d',surfaces:[
    plane('window art counter',[[130,650],[850,535],[1020,550],[160,735]],130),
    plane('art table',[[430,845],[1100,676],[1670,760],[970,1040]],140),
    plane('bookcase upper',[[1450,185],[1910,170],[1910,194],[1450,209]],110),
    plane('bookcase middle',[[1450,275],[1910,267],[1910,290],[1450,298]],110),
    plane('bookcase lower',[[1450,375],[1910,380],[1910,404],[1450,399]],110),
    plane('side shelf',[[800,330],[935,330],[935,350],[800,350]],100),
    plane('stool front',[[1150,1160],[1280,1130],[1330,1180],[1190,1210]],110),
    plane('chair',[[390,1240],[570,1200],[620,1260],[435,1300]],115),
    plane('art floor',[[1650,1180],[1840,1170],[1890,1380],[1700,1400]],140)]};
  families.florist={file:'assets/room-florist.png',wall:'#f2e0bf',accent:'#a9bf84',surfaces:[
    plane('potting counter',[[130,690],[820,580],[980,600],[160,780]],130),
    plane('flower table',[[415,940],[1110,753],[1650,842],[1050,1100]],140),
    plane('display upper',[[1470,265],[1900,245],[1900,270],[1470,290]],110),
    plane('display middle',[[1470,420],[1900,400],[1900,425],[1470,445]],110),
    plane('display lower',[[1470,570],[1900,585],[1900,610],[1470,595]],110),
    plane('lower work shelf',[[180,900],[830,760],[850,795],[190,940]],115),
    plane('chair left',[[180,1300],[310,1260],[365,1310],[230,1360]],110),
    plane('chair right',[[1680,1220],[1810,1170],[1870,1240],[1720,1300]],110),
    plane('stone floor',[[700,1300],[1300,1300],[1300,1410],[700,1410]],140)]};
  families.sportsroom={file:'assets/room-sportsroom.png',wall:'#f3ddbf',accent:'#b1bd86',surfaces:[
    plane('window cubbies',[[150,585],[630,475],[770,490],[180,650]],130),
    plane('sports table',[[480,800],[960,620],[1490,695],[965,950]],140),
    plane('shelf upper',[[1370,190],[1910,185],[1910,210],[1370,215]],110),
    plane('shelf middle',[[1370,285],[1910,280],[1910,305],[1370,310]],110),
    plane('shelf lower',[[1370,450],[1910,475],[1910,500],[1370,475]],110),
    plane('corner desk',[[820,465],[1060,430],[1310,455],[1250,485]],120),
    plane('stool left',[[470,1050],[620,1020],[690,1060],[530,1110]],110),
    plane('stool right',[[1370,980],[1490,950],[1540,1000],[1420,1040]],110),
    plane('sports rug',[[520,1300],[1450,1270],[1500,1410],[550,1410]],140)]};
  families.aquarium={file:'assets/room-aquarium.png',wall:'#f2dfbf',accent:'#9cbd99',surfaces:[
    plane('window counter',[[150,730],[710,610],[860,640],[180,810]],130),
    plane('study table',[[300,980],[965,752],[1518,862],[676,1118]],140),
    plane('left shelf upper',[[900,215],[1100,205],[1100,230],[900,240]],110),
    plane('left shelf middle',[[900,330],[1100,320],[1100,345],[900,355]],110),
    plane('right shelf upper',[[1230,430],[1910,460],[1910,485],[1230,455]],110),
    plane('right shelf lower',[[1230,530],[1910,560],[1910,585],[1230,555]],110),
    plane('aquatic counter',[[1100,620],[1880,690],[1900,730],[1100,660]],130),
    plane('stool',[[1200,1130],[1330,1100],[1380,1150],[1250,1190]],110),
    plane('aquatic floor',[[1650,1180],[1850,1180],[1890,1400],[1660,1400]],140)]};
  families.library={file:'assets/room-library.png',wall:'#f4dfbd',accent:'#aabd88',surfaces:[
    plane('reading counter',[[140,650],[840,420],[950,440],[170,740]],125),
    plane('reading table',[[550,830],[900,660],[1650,900],[1320,1100]],140),
    plane('bookcase upper',[[1040,210],[1880,240],[1880,265],[1040,235]],105),
    plane('bookcase middle',[[1040,295],[1880,345],[1880,370],[1040,320]],105),
    plane('bookcase lower',[[1040,435],[1880,500],[1880,525],[1040,460]],105),
    plane('bookcase bottom',[[1040,575],[1880,670],[1880,695],[1040,600]],105),
    plane('reading chair',[[570,1060],[730,1080],[790,1140],[610,1140]],110),
    plane('library rug',[[220,1250],[450,1280],[490,1380],[230,1390]],135)]};
  families.wardrobe={file:'assets/room-wardrobe.png',wall:'#f4dfbd',accent:'#adbf85',surfaces:[
    plane('vanity counter',[[140,690],[900,540],[1060,580],[275,770]],125),
    plane('dressing bench',[[660,1030],[1310,890],[1580,990],[850,1160]],135),
    plane('closet upper',[[1160,250],[1450,250],[1450,275],[1160,275]],110),
    plane('closet middle',[[1160,390],[1450,395],[1450,420],[1160,415]],110),
    plane('closet lower',[[1160,530],[1450,545],[1450,570],[1160,555]],110),
    plane('closet base',[[1160,795],[1900,870],[1900,895],[1160,820]],115),
    plane('dressing rug left',[[220,1270],[500,1240],[520,1400],[220,1410]],135),
    plane('dressing rug right',[[1600,1200],[1810,1170],[1850,1410],[1620,1410]],135)]};
  families.musicroom={file:'assets/room-musicroom.png',wall:'#f5dfc5',accent:'#b6a5bf',surfaces:[
    plane('window counter',[[130,650],[510,595],[640,615],[160,725]],125),
    plane('practice table',[[420,840],[1120,680],[1490,770],[630,940]],140),
    plane('instrument upper',[[1280,275],[1810,230],[1810,255],[1280,300]],110),
    plane('instrument middle',[[1280,385],[1810,380],[1810,405],[1280,410]],110),
    plane('instrument lower',[[1280,485],[1810,510],[1810,535],[1280,510]],110),
    plane('instrument bottom',[[1280,585],[1810,630],[1810,655],[1280,610]],110),
    plane('music bench',[[1640,800],[1870,845],[1900,910],[1650,865]],125),
    plane('practice stool',[[960,1080],[1180,1030],[1230,1100],[1010,1150]],115),
    plane('music floor',[[250,1200],[660,1210],[670,1400],[250,1400]],135)]};
  families.campsite={file:'assets/room-campsite.png',wall:'#d4e5c5',accent:'#a3bf84',surfaces:[
    plane('camp counter',[[70,690],[620,480],[760,525],[190,773]],125),
    plane('picnic table',[[595,950],[1105,635],[1465,690],[980,1050]],140),
    plane('camp shelf upper',[[1690,410],[1900,465],[1900,490],[1690,435]],110),
    plane('camp shelf middle',[[1690,530],[1900,605],[1900,630],[1690,555]],110),
    plane('camp shelf lower',[[1690,650],[1900,735],[1900,760],[1690,675]],110),
    plane('tree branch',[[350,310],[880,125],[900,150],[370,335]],100),
    plane('picnic bench',[[1160,1110],[1480,830],[1540,870],[1220,1160]],120),
    plane('tent floor',[[1290,575],[1510,580],[1540,615],[1310,625]],110),
    plane('deck',[[350,1240],[650,1250],[670,1400],[350,1400]],135)]};
  // Trace the new panoramas in native pixels, then convert both axes together.
  // No stretching or duplicated backdrop: the camera uses the same aspect ratio.
  const panorama=(key,width,height,surfaces)=>{
    const scale=1500/height;
    families[key]={...families[key],file:`assets/room-${key}-panorama.png`,width:Math.round(width*scale),
      surfaces:surfaces.map(([name,points,size])=>plane(name,points.map(([x,y])=>[x*scale,y*scale]),size))};
  };
  panorama('home',2172,724,[
    ['window cabinet',[[60,385],[490,274],[520,293],[100,403]],120],
    ['sofa seat',[[700,365],[985,329],[1005,349],[720,389]],125],
    ['coffee table',[[740,455],[1030,389],[1365,467],[1170,565]],145],
    ['writing desk',[[1150,190],[1280,181],[1510,204],[1440,222]],120],
    ['bookcase middle',[[1600,204],[1830,222],[1830,228],[1600,211]],105],
    ['bookcase lower',[[1600,269],[1830,291],[1830,297],[1600,276]],105],
    ['bookcase bottom',[[1600,333],[1830,359],[1830,365],[1600,340]],105],
    ['bed quilt',[[1990,375],[2140,400],[2145,490],[1950,437]],130],
    ['rug left',[[245,650],[625,529],[670,566],[420,698]],140],
    ['rug right',[[1420,495],[1520,508],[1570,638],[1430,640]],140],
    ['floor by cabinet',[[60,680],[180,633],[260,686],[180,711]],135],
    ['floor by bed',[[1730,687],[1800,667],[1850,707],[1745,714]],135]
  ]);
  panorama('workshop',1942,809,[
    ['window worktop',[[60,476],[460,339],[487,348],[80,515]],120],
    ['back worktop',[[535,288],[720,271],[814,278],[603,299]],115],
    ['back work shelf',[[577,382],[790,346],[800,350],[578,389]],100],
    ['craft table',[[853,380],[1300,358],[1452,399],[920,440]],140],
    ['rack middle left',[[1255,258],[1330,268],[1330,273],[1255,264]],90],
    ['rack lower left',[[1255,306],[1330,319],[1330,324],[1255,312]],90],
    ['rack middle right',[[1380,258],[1460,264],[1460,269],[1380,264]],90],
    ['cabinet shelf left',[[1540,269],[1690,279],[1690,284],[1540,275]],100],
    ['cabinet shelf right',[[1750,270],[1895,281],[1895,286],[1750,276]],100],
    ['cabinet counter',[[1530,340],[1660,343],[1880,388],[1770,381]],120],
    ['armchair seat',[[603,560],[710,542],[734,565],[630,590]],110],
    ['side table',[[328,623],[430,593],[498,624],[410,657]],120],
    ['stool seat',[[1250,512],[1310,500],[1343,521],[1280,537]],100],
    ['table lower shelf',[[960,577],[1190,541],[1205,565],[980,622]],115],
    ['floor right',[[1550,730],[1770,688],[1880,779],[1560,787]],140],
    ['floor front',[[760,774],[1100,750],[1160,790],[770,795]],140]
  ]);
  panorama('kitchen',1942,809,[
    ['window counter left',[[30,431],[160,402],[190,418],[45,450]],115],
    ['counter beside sink',[[428,367],[570,344],[628,351],[450,381]],115],
    ['stove side counter',[[826,319],[949,301],[972,309],[844,331]],110],
    ['island top',[[550,464],[1000,362],[1200,379],[835,515]],140],
    ['island lower shelf',[[550,658],[743,696],[763,711],[557,675]],115],
    ['pantry middle left',[[1236,253],[1345,255],[1345,260],[1236,258]],100],
    ['pantry middle center',[[1386,256],[1510,260],[1510,265],[1386,261]],100],
    ['pantry middle right',[[1550,257],[1710,261],[1710,266],[1550,262]],100],
    ['pantry lower left',[[1236,309],[1345,312],[1345,317],[1236,314]],100],
    ['pantry lower center',[[1386,313],[1510,318],[1510,323],[1386,318]],100],
    ['pantry lower right',[[1550,317],[1710,322],[1710,327],[1550,322]],100],
    ['dining tabletop',[[1472,437],[1700,368],[1835,386],[1735,475]],135],
    ['dining chair left',[[1446,521],[1495,513],[1545,542],[1470,555]],95],
    ['dining chair right',[[1785,543],[1845,527],[1860,545],[1800,568]],95],
    ['floor left',[[140,696],[390,622],[440,701],[225,773]],140],
    ['floor middle',[[1110,692],[1240,579],[1330,626],[1250,735]],140],
    ['dining rug',[[1415,722],[1640,718],[1750,768],[1480,765]],140]
  ]);
  families.bathroom.surfaces.push(plane('floor beside vanity',[[680,900],[1030,850],[1120,1010],[730,1080]],135));
  families.garden.surfaces.push(plane('garden path',[[1510,1000],[1800,1020],[1790,1200],[1490,1190]],135));
  // >>> MEASURED (sinh tự động từ ảnh gốc, pixel ảnh; s=kệ cạnh trước, q=tứ giác sau-trái/sau-phải/trước-phải/trước-trái, e=elip)
  const MEASURED={
    bakery:{h:1086,z:[["s","shelf 1 left",864,192,1086,180,6,105],["s","shelf 1 right",1119,177,1391,162,6,105],["s","shelf 2 left",864,252,1086,249,6,105],["s","shelf 2 right",1119,250,1391,243,6,105],["s","shelf 3 left",864,321,1086,321,6,105],["s","shelf 3 right",1119,322,1391,322,6,105],["s","shelf 4 left",864,384,1086,392,8,105],["q","shelf cabinet top left",[[860,445],[1085,455],[1085,467],[860,451]],110],["q","display case shelf top",[[1215,431],[1398,439],[1398,457],[1215,444]],100],["q","display case shelf mid",[[1182,492],[1392,512],[1392,538],[1182,511]],105],["q","display case bottom",[[1170,555],[1388,585],[1388,612],[1170,580]],105],["s","window sill",100,431,460,416,10,100],["q","work counter",[[25,475],[625,416],[625,429],[25,530]],125],["q","baking table",[[243,652],[800,522],[1034,559],[529,739]],140]]},
    toyroom:{h:1086,z:[["s","bookcase shelf 1",1136,172,1400,158,6,105],["s","bookcase shelf 2",1136,253,1400,248,6,105],["s","bookcase shelf 3",1136,334,1400,334,6,105],["s","bookcase shelf 4",1136,421,1400,436,10,105],["s","bookcase shelf 5",1136,505,1400,525,10,105],["q","bookcase bottom",[[1150,570],[1398,592],[1398,601],[1150,580]],105],["q","cubby unit top",[[112,403],[530,384],[530,392],[112,440]],120],["q","cubby 1 upper",[[96,531],[208,523],[208,531],[96,546]],100],["q","cubby 2 upper",[[230,503],[330,503],[330,513],[230,524]],100],["q","cubby 3 upper",[[350,480],[438,482],[438,490],[350,501]],100],["q","cubby 4 upper",[[452,461],[528,462],[528,470],[452,484]],100],["q","cubby 1 lower",[[96,607],[206,605],[206,608],[96,625]],100],["q","cubby 2 lower",[[230,575],[330,574],[330,579],[230,599]],100],["q","cubby 3 lower",[[350,547],[438,548],[438,552],[350,570]],100],["q","cubby 4 lower",[[452,525],[526,527],[526,532],[452,546]],100],["e","round table",702,660,245,72,0,140]]},
    library:{h:1086,z:[["s","bookcase L shelf 1",743,96,908,108,10,105],["s","bookcase L shelf 2",743,152,908,167,10,105],["s","bookcase L shelf 3",743,207,908,222,10,105],["s","bookcase L shelf 4",743,257,908,275,10,105],["s","bookcase L shelf 5",743,310,908,327,10,105],["s","bookcase L shelf 6",743,360,908,380,10,105],["s","bookcase M shelf 1",958,115,1160,127,10,105],["s","bookcase M shelf 2",958,172,1160,187,10,105],["s","bookcase M shelf 3",958,230,1160,245,10,105],["s","bookcase M shelf 4",958,285,1160,302,10,105],["s","bookcase M shelf 5",958,337,1160,360,10,105],["s","bookcase M shelf 6",958,392,1160,412,10,105],["s","bookcase M bottom",958,445,1120,461,10,105],["s","bookcase R shelf 1",1215,137,1426,150,10,105],["s","bookcase R shelf 2",1215,197,1426,212,10,105],["s","bookcase R shelf 3",1215,257,1426,275,10,105],["s","bookcase R shelf 4",1215,317,1426,337,10,105],["s","bookcase R shelf 5",1215,375,1426,397,10,105],["s","bookcase R shelf 6",1215,432,1426,460,10,105],["s","bookcase R bottom",1225,490,1426,515,10,105],["q","window desk",[[100,418],[585,305],[585,357],[100,484]],125],["q","window desk left end",[[10,468],[92,466],[92,486],[10,508]],120],["q","reading table",[[420,613],[621,502],[1161,630],[966,777]],140]]},
    wardrobe:{h:1086,z:[["s","wardrobe L shelf 1",834,174,1060,176,5,105],["q","wardrobe L shelf 2",[[842,270],[1060,269],[1060,285],[842,276]],105],["q","wardrobe L shelf 3",[[845,370],[1060,367],[1060,395],[845,377]],105],["q","wardrobe L shelf 4",[[845,466],[1060,464],[1060,495],[845,475]],105],["q","wardrobe L bottom",[[845,566],[1060,561],[1060,602],[845,578]],105],["s","wardrobe R top shelf",1088,131,1406,127,6,105],["q","wardrobe R floor",[[1112,597],[1404,602],[1404,650],[1112,615]],115],["q","window sill",[[118,412],[395,392],[395,404],[118,426]],100],["q","vanity top",[[112,473],[750,397],[750,409],[112,530]],125]]},
    sewingroom:{h:1086,z:[["s","bookshelf 1",778,155,1124,154,5,100],["s","bookshelf 2",778,235,1124,243,6,105],["s","bookshelf 3",778,313,1124,329,10,105],["s","bookshelf 4",778,389,1124,412,14,105],["q","window counter left",[[85,383],[330,357],[330,413],[20,458]],125],["q","window counter right",[[330,357],[600,331],[605,349],[330,413]],125],["q","cutting table",[[602,478],[1050,524],[866,690],[235,610]],140]]},
    artroom:{h:1086,z:[["s","niche shelf 1",562,163,682,167,4,100],["s","niche shelf 2",562,235,682,235,5,100],["s","niche shelf 3",562,312,682,305,8,100],["s","niche shelf 4",562,371,682,366,10,100],["s","bookcase L1",1016,132,1188,127,4,105],["s","bookcase L2",1016,201,1188,198,4,105],["s","bookcase L3",1016,271,1188,271,6,105],["s","bookcase L4",1016,342,1188,345,10,105],["s","bookcase R1",1216,123,1412,110,4,105],["s","bookcase R2",1216,193,1412,190,4,105],["s","bookcase R3",1216,270,1412,271,6,105],["s","bookcase R4",1216,348,1412,357,9,105],["q","hutch top L",[[1015,404],[1185,409],[1185,427],[1015,414]],120],["q","hutch top R",[[1222,410],[1408,418],[1408,440],[1222,431]],120],["q","window counter L",[[75,456],[300,428],[300,500],[30,545]],125],["q","window counter M",[[300,428],[520,392],[520,457],[300,500]],125],["q","window counter R",[[520,392],[700,374],[700,409],[520,457]],125],["q","art table",[[840,502],[1180,548],[725,745],[322,624]],140]]},
    florist:{h:1086,z:[["s","hutch shelf 1",1042,190,1422,170,4,105],["s","hutch shelf 2",1042,267,1422,260,5,105],["s","hutch shelf 3",1042,346,1422,352,6,105],["q","hutch counter",[[1000,424],[1415,434],[1415,453],[1000,436]],120],["q","potting bench L",[[70,463],[400,441],[400,489],[70,524]],125],["q","potting bench R",[[400,441],[725,420],[725,436],[400,489]],125],["q","work table",[[812,562],[1175,605],[742,768],[285,693]],145]]},
    musicroom:{h:1086,z:[["s","bookcase L1",929,195,1026,189,4,100],["s","bookcase L2",929,277,1026,277,4,100],["s","bookcase L3",929,343,1026,345,5,100],["q","bookcase L base",[[930,410],[1026,412],[1026,425],[930,417]],105],["s","bookcase M1",1051,187,1168,174,4,105],["s","bookcase M2",1051,262,1168,262,4,105],["s","bookcase M3",1051,340,1168,345,5,105],["q","bookcase M base",[[1050,419],[1168,423],[1168,440],[1050,430]],105],["s","bookcase R1",1197,168,1337,159,4,105],["s","bookcase R2",1197,268,1337,268,4,105],["s","bookcase R3",1197,362,1337,367,6,105],["q","window sill ledge",[[68,412],[350,394],[350,423],[68,456]],105],["q","window counter",[[62,478],[400,434],[400,450],[45,525]],125],["q","music table",[[305,560],[795,500],[1058,558],[452,650]],140]]},
    bathroom:{h:1086,z:[["s","open shelf top",896,127,1200,101,7,100],["s","open shelf middle",896,203,1200,201,7,100],["s","open shelf bottom",896,275,1200,284,7,100],["q","laundry counter",[[848,338],[1196,374],[1230,412],[848,362]],125],["q","vanity top left of sink",[[432,347],[565,346],[565,377],[432,379]],120],["q","vanity top right of sink",[[732,343],[825,344],[825,368],[732,372]],120],["q","small bath mat",[[445,742],[566,758],[452,884],[288,850]],120],["q","large bath mat",[[640,828],[1165,752],[1328,884],[772,982]],130]]},
    sportsroom:{h:1086,z:[["s","wall shelf upper",566,123,862,123,5,100],["s","wall shelf lower",566,207,862,207,5,100],["q","corner desk top",[[548,303],[948,302],[948,322],[548,326]],125],["s","bookcase L shelf 1",980,133,1148,133,3,100],["s","bookcase L shelf 2",980,194,1148,194,3,100],["s","bookcase L shelf 3",980,261,1148,265,7,105],["s","bookcase L shelf 4",980,320,1148,325,9,105],["s","bookcase L shelf 5",980,387,1148,395,9,105],["s","bookcase R shelf 1",1180,129,1383,125,4,100],["s","bookcase R shelf 2",1180,198,1383,195,4,100],["s","bookcase R shelf 3",1180,267,1383,271,8,105],["s","bookcase R shelf 4",1180,337,1325,344,9,105],["s","bookcase R shelf 5",1180,402,1300,410,9,105],["q","window bench cabinet top",[[105,382],[566,354],[566,368],[105,442]],125],["q","big table top",[[765,460],[1058,503],[738,665],[345,594]],140]]},
    aquarium:{h:1086,z:[["s","corner unit shelf 1",642,151,790,151,3,100],["s","corner unit shelf 2",642,239,795,239,6,100],["s","corner unit shelf 3",642,327,805,327,12,105],["s","corner unit shelf 4",642,413,805,413,16,105],["s","tank cabinet L shelf 1",860,306,1100,322,9,105],["s","tank cabinet L shelf 2",860,368,1100,387,10,105],["s","tank cabinet R shelf 1",1137,325,1418,345,10,105],["s","tank cabinet R shelf 2",1137,393,1418,415,10,105],["q","long counter left",[[850,421],[1100,445],[1100,480],[850,457]],125],["q","long counter right",[[1135,448],[1418,477],[1418,505],[1135,483]],125],["q","window counter",[[105,505],[640,455],[640,472],[105,570]],125],["q","big table",[[800,562],[1075,615],[470,790],[220,695]],140]]},
    garden:{h:1086,z:[["e","round picnic table",659,559,245,64,0,140],["q","potting bench top",[[1178,372],[1415,428],[1340,462],[1035,392]],125],["q","potting bench middle shelf",[[1060,472],[1330,546],[1330,576],[1046,498]],110],["q","potting bench bottom shelf",[[1060,546],[1330,618],[1330,643],[1046,564]],110],["q","front bench seat left",[[405,749],[560,737],[560,786],[405,772]],110],["q","front bench seat mid",[[560,737],[760,730],[760,788],[560,786]],110],["q","front bench seat right",[[760,730],[915,728],[915,772],[760,788]],110],["q","left bench seat",[[300,618],[380,600],[370,650],[280,684]],105],["q","right bench seat",[[945,612],[1045,640],[1060,672],[965,668]],105]]},
    beach:{h:1086,z:[["s","arch shelf 1",889,251,1018,255,5,95],["s","arch shelf 2",889,305,1018,307,5,95],["s","arch shelf 3",889,358,1018,358,5,95],["s","cabana shelf top",1094,232,1328,213,6,100],["s","cabana shelf middle",1094,289,1355,274,6,100],["s","cabana shelf bottom",1094,347,1362,347,6,100],["q","cabana counter",[[810,408],[1380,412],[1380,439],[810,413]],120],["q","picnic table",[[568,560],[955,510],[1180,536],[866,605]],140],["q","bench right",[[908,730],[1228,613],[1335,628],[1035,756]],120],["q","bench left",[[424,650],[638,605],[658,650],[502,666]],115]]},
    campsite:{h:1086,z:[["q","camp counter",[[62,456],[436,352],[536,373],[132,524]],125],["q","shelf unit top",[[1215,182],[1375,199],[1375,226],[1205,200]],105],["q","shelf unit 1",[[1202,283],[1378,302],[1378,333],[1202,289]],100],["q","shelf unit 2",[[1202,365],[1378,382],[1378,428],[1202,371]],100],["q","shelf unit 3",[[1202,447],[1378,476],[1378,528],[1202,453]],100],["q","shelf unit 4",[[1202,532],[1378,572],[1378,629],[1202,538]],100],["q","picnic table",[[425,686],[812,462],[1045,497],[742,748]],140],["q","bench back",[[327,668],[652,485],[714,495],[405,684]],110],["q","bench front",[[812,815],[1068,578],[1142,592],[922,838]],120]]},
    home:{h:724,z:[["q","window cabinet top",[[80,314],[528,266],[528,284],[80,394]],125],["q","writing desk",[[1222,174],[1540,196],[1475,216],[1128,195]],120],["s","bookcase shelf 1",1585,83,1843,86,4,95],["s","bookcase shelf 2",1585,147,1843,157,6,100],["s","bookcase shelf 3",1585,211,1843,225,9,100],["s","bookcase shelf 4",1585,277,1843,300,12,105],["s","bookcase shelf 5",1585,347,1790,364,14,105],["q","coffee table",[[725,455],[985,385],[1380,458],[1185,545]],145]]},
    workshop:{h:809,z:[["q","window worktop",[[84,404],[493,329],[493,336],[84,498]],125],["q","window worktop left",[[12,432],[80,430],[80,497],[12,524]],110],["q","back workbench top",[[510,280],[836,271],[836,279],[604,296]],115],["q","back workbench shelf",[[624,356],[808,338],[808,348],[624,367]],90],["q","back workbench bottom shelf",[[624,402],[792,384],[792,396],[624,418]],85],["q","craft table",[[818,371],[1310,346],[1490,399],[892,438]],140],["q","craft table lower shelf",[[958,554],[1212,538],[1212,609],[958,626]],110],["s","rack L shelf 1",1250,148,1332,142,5,90],["s","rack L shelf 2",1250,203,1332,203,5,90],["s","rack L shelf 3",1250,256,1332,261,6,90],["s","rack L shelf 4",1250,307,1332,315,7,90],["s","rack R shelf 2",1370,199,1458,199,5,90],["s","rack R shelf 3",1370,258,1458,260,6,90],["s","rack R shelf 4",1370,317,1458,322,7,90],["s","hutch L shelf 1",1552,160,1696,155,4,95],["s","hutch L shelf 2",1552,212,1696,212,4,95],["s","hutch L shelf 3",1552,268,1696,273,6,95],["s","hutch L base",1552,327,1696,338,10,100],["s","hutch R shelf 1",1727,149,1911,142,5,95],["s","hutch R shelf 2",1727,214,1911,214,5,95],["s","hutch R shelf 3",1727,280,1911,285,7,95],["s","hutch R base",1727,350,1911,362,12,100],["q","cabinet counter lip",[[1535,331],[1915,379],[1915,393],[1535,338]],115],["e","round side table",405,622,98,31,0,125]]},
    kitchen:{h:809,z:[["q","counter left of sink",[[84,386],[190,378],[246,413],[12,430]],120],["s","window sill left",84,378,212,367,16,95],["s","window sill right",296,360,398,351,16,95],["q","counter right of sink",[[416,341],[598,330],[662,341],[416,377]],120],["q","counter right of stove",[[824,298],[984,293],[984,300],[824,311]],110],["q","island top",[[505,464],[985,359],[1236,375],[838,508]],140],["q","island shelf middle",[[630,576],[790,606],[790,634],[580,595]],90],["q","island shelf bottom",[[630,666],[790,703],[790,740],[568,688]],100],["s","pantry 1 shelf 1",1233,145,1352,145,4,95],["s","pantry 1 shelf 2",1233,200,1352,200,4,95],["s","pantry 1 shelf 3",1233,253,1352,253,5,95],["s","pantry 1 counter",1233,311,1352,311,8,105],["s","pantry 2 shelf 1",1379,142,1520,142,4,95],["s","pantry 2 shelf 2",1379,199,1520,199,4,95],["s","pantry 2 shelf 3",1379,255,1520,255,5,95],["s","pantry 2 counter",1379,315,1520,315,8,105],["s","pantry 3 shelf 3",1547,257,1712,257,5,95],["s","pantry 3 counter",1580,318,1712,318,8,105],["q","dining table",[[1535,410],[1790,377],[1743,462],[1532,445]],135]]},
  };
  // Quy đổi pixel ảnh -> toạ độ thế giới (cao 1500). Phòng đã đo chuẩn: không thêm vùng sàn chung.
  for(const [key,{h,z}] of Object.entries(MEASURED)){
    const k=1500/h, P=(pts)=>pts.map(([x,y])=>[x*k,y*k]);
    families[key]={...families[key],exact:true,surfaces:z.map(([t,name,...a])=>
      t==='s'?plane(name,P([[a[0],a[1]-a[4]],[a[2],a[3]-a[4]],[a[2],a[3]],[a[0],a[1]]]),a[5]):
      t==='q'?plane(name,P(a[0]),a[1]):ellipse(name,a[0]*k,a[1]*k,a[2]*k,a[3]*k,a[4],a[5]))};
  }
  // <<< MEASURED
  for(const family of Object.values(families)) {
    if(family.exact) continue; // phòng đã đo chuẩn: không thêm dải sàn chung (nằm dưới cụm nút + banner)
    const width=family.width||2000;
    family.surfaces.push(plane('foreground floor',[[160,1420],[width-160,1420],[width-130,1470],[130,1470]],140));
  }
  const groups={home:['livingroom'],wardrobe:['wardrobe'],library:['library'],musicroom:['musicroom'],
    kitchen:['kitchen'],bakery:['bakery'],toyroom:['playroom','petroom'],
    bathroom:['bathroom','laundry'],garden:['garden'],
    workshop:['workshop'],campsite:['campsite'],beach:['beach'],cafe:['cafe'],sewingroom:['sewingroom'],artroom:['artroom'],
    florist:['florist'],sportsroom:['sportsroom'],aquarium:['aquarium']};
  SN.sceneAssets={};
  for(const [family,kinds] of Object.entries(groups))for(const kind of kinds)SN.sceneAssets[kind]=families[family];
})(typeof window!=='undefined'?window:globalThis);
