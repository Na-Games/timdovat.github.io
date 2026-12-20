/* Supporting furniture planes in each scene's world coordinates. */
(function(root) {
  'use strict';
  const SN=root.SN=root.SN||{};
  const plane=(name,points,maxSize=145)=>({name,points,maxSize});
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
  families.cafe={file:'assets/room-cafe.png',wall:'#f4dfbd',accent:'#b4bc83',surfaces:[
    plane('window counter',[[120,720],[710,580],[810,600],[150,800]],130),
    plane('cafe table',[[650,865],[1080,745],[1500,845],[1050,1040]],140),
    plane('shelf upper',[[1340,335],[1880,290],[1880,315],[1340,360]],110),
    plane('shelf middle',[[1340,485],[1880,435],[1880,460],[1340,510]],110),
    plane('shelf lower',[[1340,570],[1880,550],[1880,575],[1340,595]],110),
    plane('serving counter',[[1300,620],[1900,670],[1930,700],[1300,650]],130),
    plane('chair left',[[510,1130],[680,1100],[740,1160],[560,1220]],110),
    plane('chair right',[[1230,1120],[1430,1030],[1460,1090],[1270,1190]],110),
    plane('cafe floor',[[150,1300],[430,1290],[460,1420],[170,1430]],140)]};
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
  for(const family of Object.values(families)) {
    const width=family.width||2000;
    family.surfaces.push(plane('foreground floor',[[160,1420],[width-160,1420],[width-130,1470],[130,1470]],140));
  }
  const groups={home:['study','bedroom','studio'],wardrobe:['wardrobe'],library:['library'],musicroom:['musicroom'],
    kitchen:['kitchen'],bakery:['bakery'],toyroom:['playroom','petroom'],
    bathroom:['bathroom','laundry'],garden:['garden','greenhouse','market'],
    workshop:['garage','workshop'],campsite:['campsite'],beach:['beach'],cafe:['cafe'],sewingroom:['sewingroom'],artroom:['artroom'],
    florist:['florist'],sportsroom:['sportsroom'],aquarium:['aquarium']};
  SN.sceneAssets={};
  for(const [family,kinds] of Object.entries(groups))for(const kind of kinds)SN.sceneAssets[kind]=families[family];
})(typeof window!=='undefined'?window:globalThis);
