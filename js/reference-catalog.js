/* Collectibles designed from the user's DOCX references. */
(function(root){
  'use strict';
  const SN=root.SN=root.SN||{};
  const sheets=[
    {file:"assets/objects-reference-1.png",cols:6,rows:4,items:[
      ["riceCookerFloral","homeware","microwave",1.08],
      ["saucepanMint","homeware","saucepan",1.03],
      ["stockpotIvory","homeware","saucepan",1.05],
      ["colanderSky","homeware","bowl",1],
      ["bakingTray","homeware","saucepan",1.1],
      ["ovenMittGingham","homeware","gloves",0.95],
      ["floralApron","clothes","skirt",1.05],
      ["dishclothLeaf","homeware","fabricRoll",1],
      ["chopstickRest","homeware","spoon",0.92],
      ["woodenSpatula","homeware","spoon",1.08],
      ["dragonFruitSlice","fruit","tomato",0.94],
      ["dumplingBasket","food","bowl",1.06],
      ["popcornTub","snacks","teaBox",1],
      ["ticketPair","accs","paperStack",0.9],
      ["movieReel","photos","camcorder",1],
      ["sodaCupLid","drinks","soda",1.03],
      ["cinemaGlasses","accs","picnicBasket",1],
      ["candyCarton","snacks","teaBox",0.96],
      ["electricGuitar","music","guitar",1.15],
      ["miniKeyboard","music","guitar",1.12],
      ["headphoneCase","gadgets","camcorder",1],
      ["metronome","music","guitar",1.02],
      ["vinylRecord","music","drum",0.98],
      ["harmonica","music","flute",1]
    ]},
    {file:"assets/objects-reference-2.png",cols:6,rows:4,items:[
      ["petCarrierBlue","homeware","travelSuitcase",1.12],
      ["petCarrierPink","homeware","travelSuitcase",1.12],
      ["pawFoodBag","food","teaBox",1.02],
      ["catFoodTin","food","spiceJar",0.92],
      ["petBowlPaw","homeware","bowl",0.94],
      ["petBrushWood","care","handWash",1],
      ["groomingBottle","care","handWash",1.02],
      ["featherWand","toys","flute",1.13],
      ["yarnBallPastel","toys","soccer",0.96],
      ["toyMouse","toys","teddy",0.96],
      ["petTreatJar","food","spiceJar",0.98],
      ["pawTote","accs","picnicBasket",1.04],
      ["whalePlush","toys","teddy",1.1],
      ["frogPlush","toys","teddy",1.06],
      ["elephantPlush","toys","teddy",1.1],
      ["stackingRings","toys","teddy",1.06],
      ["toyRobot","toys","teddy",1.05],
      ["woodenBlocks","toys","giftBox",1.04],
      ["giftRibbonSpool","accs","ribbon",0.94],
      ["giftBagStar","accs","picnicBasket",1.05],
      ["snowGlobe","toys","waterJug",1.05],
      ["holidayStocking","accs","fabricRoll",1.04],
      ["gingerbreadHouse","snacks","birthdayCake",1.08],
      ["bellOrnament","accs","earrings",0.96]
    ]},
    {file:"assets/objects-reference-3.png",cols:6,rows:4,items:[
      ["daisyJournal","books","paperStack",1.02],
      ["planetNotebook","books","paperStack",1.02],
      ["bookStackRibbon","books","paperStack",1.08],
      ["pencilCaseFloral","stationery","marker",1.04],
      ["stickyNotePad","stationery","paperStack",0.94],
      ["glueStickBlue","stationery","lipstick",1],
      ["foldedCardigan","clothes","skirt",1.08],
      ["pleatedSkirtLilac","clothes","skirt",1.08],
      ["pajamaSet","clothes","skirt",1.1],
      ["ankleSockPair","clothes","skirt",1],
      ["flowerSlippers","shoes","rainBoots",1.03],
      ["sunhatRibbon","hats","ballCap",1.07],
      ["laundryHamperWicker","homeware","fabricRoll",1.1],
      ["detergentPouch","homeware","handWash",1.02],
      ["ironSteam","homeware","hairCurler",1.03],
      ["lintRoller","homeware","handWash",1.05],
      ["sprayBottleMint","homeware","plantSprayer",1.03],
      ["towelStackPastel","linens","fabricRoll",1.08],
      ["miniDeskFan","gadgets","camcorder",1.06],
      ["alarmClockCat","homeware","readingLamp",1.01],
      ["jewelryBoxVelvet","accs","picnicBasket",1.03],
      ["perfumeBow","care","perfume",1],
      ["lipBalmTube","care","lipstick",0.97],
      ["hairClawDaisy","accs","hairClip",1]
    ]},
    {file:"assets/objects-12.png",cols:4,rows:4,items:[
      ["terrariumJar","plants","plantPot",1.06],
      ["ceramicMister","tools","plantSprayer",1.02],
      ["harvestBasket","homeware","picnicBasket",1.08],
      ["jadeBonsai","plants","plantPot",1.06],
      ["redToolbox","tools","medicineBox",1.1],
      ["bikeHelmet","hats","ballCap",1.04],
      ["brassPadlock","tools","flashlight",0.94],
      ["bikeAirPump","tools","flashlight",1.12],
      ["marketScale","homeware","readingLamp",1.08],
      ["marketTote","accs","picnicBasket",1.06],
      ["goudaWheel","food","cheese",1.02],
      ["appleCrate","fruit","picnicBasket",1.08],
      ["instantCamera","gadgets","camcorder",1.05],
      ["ringLight","gadgets","readingLamp",1.12],
      ["swatchFan","stationery","paperStack",1],
      ["markerCup","stationery","marker",1.02]
    ]}
  ];
  const preferences={
    "study":["daisyJournal","planetNotebook","bookStackRibbon","pencilCaseFloral","stickyNotePad","glueStickBlue","miniDeskFan","alarmClockCat","foldedCardigan","markerCup","swatchFan"],
    "bedroom":["foldedCardigan","pleatedSkirtLilac","pajamaSet","ankleSockPair","flowerSlippers","sunhatRibbon","jewelryBoxVelvet","perfumeBow","lipBalmTube","hairClawDaisy","towelStackPastel"],
    "laundry":["laundryHamperWicker","detergentPouch","ironSteam","lintRoller","sprayBottleMint","towelStackPastel","foldedCardigan","pajamaSet","ankleSockPair","floralApron","dishclothLeaf"],
    "petroom":["petCarrierBlue","petCarrierPink","pawFoodBag","catFoodTin","petBowlPaw","petBrushWood","groomingBottle","featherWand","yarnBallPastel","toyMouse","petTreatJar","pawTote"],
    "musicden":["electricGuitar","miniKeyboard","headphoneCase","metronome","vinylRecord","harmonica","planetNotebook","bookStackRibbon","frogPlush","whalePlush"],
    "toyshop":["whalePlush","frogPlush","elephantPlush","stackingRings","toyRobot","woodenBlocks","toyMouse","yarnBallPastel","giftBagStar","snowGlobe"],
    "cinema":["popcornTub","ticketPair","movieReel","sodaCupLid","cinemaGlasses","candyCarton","headphoneCase","vinylRecord"],
    "giftroom":["giftRibbonSpool","giftBagStar","snowGlobe","holidayStocking","gingerbreadHouse","bellOrnament","bookStackRibbon","whalePlush","elephantPlush","pawTote"],
    "breakfast":["riceCookerFloral","saucepanMint","stockpotIvory","colanderSky","bakingTray","ovenMittGingham","floralApron","dishclothLeaf","chopstickRest","woodenSpatula","dragonFruitSlice","dumplingBasket"],
    "kitchen":["riceCookerFloral","saucepanMint","stockpotIvory","colanderSky","bakingTray","ovenMittGingham","floralApron","dishclothLeaf","chopstickRest","woodenSpatula","dragonFruitSlice","dumplingBasket"],
    "musicroom":["electricGuitar","miniKeyboard","headphoneCase","metronome","vinylRecord","harmonica","planetNotebook","bookStackRibbon","frogPlush","whalePlush"],
    "playroom":["whalePlush","frogPlush","elephantPlush","stackingRings","toyRobot","woodenBlocks","toyMouse","yarnBallPastel","giftBagStar","snowGlobe"],
    "greenhouse":["terrariumJar","ceramicMister","harvestBasket","jadeBonsai","sunhatRibbon","sprayBottleMint"],
    "garage":["redToolbox","bikeHelmet","brassPadlock","bikeAirPump","miniDeskFan"],
    "market":["marketScale","marketTote","goudaWheel","appleCrate","harvestBasket","dragonFruitSlice"],
    "studio":["instantCamera","ringLight","swatchFan","markerCup","daisyJournal","pencilCaseFloral","headphoneCase"],
    "livingroom":["bookStackRibbon","terrariumJar","jadeBonsai","alarmClockCat","foldedCardigan","towelStackPastel","instantCamera"],
    "chalet":["foldedCardigan","pajamaSet","ankleSockPair","holidayStocking","snowGlobe","gingerbreadHouse","bookStackRibbon","towelStackPastel","bellOrnament"],
    "pottery":["terrariumJar","ceramicMister","jadeBonsai","harvestBasket","colanderSky","saucepanMint","swatchFan","markerCup","dishclothLeaf"],
    "icecream":["sodaCupLid","candyCarton","dragonFruitSlice","sunhatRibbon","whalePlush","snowGlobe","giftBagStar","popcornTub"],
    "attic":["whalePlush","frogPlush","planetNotebook","bookStackRibbon","foldedCardigan","alarmClockCat","snowGlobe","instantCamera","daisyJournal","headphoneCase"],
    "teahouse":["dumplingBasket","dragonFruitSlice","gingerbreadHouse","sodaCupLid","candyCarton","bakingTray","ovenMittGingham","harvestBasket","bookStackRibbon","jadeBonsai"]
  };
  SN.referenceItems={};
  for(const sheet of sheets){
    for(const [name,cat,fallback,size] of sheet.items){
      const item=SN.collectibles[fallback];
      if(!item)throw new Error('Unknown collectible fallback: '+fallback);
      SN.collectibles[name]={...item,cat,size};SN.referenceItems[name]={cat,size};
    }
    (SN.paintedSheets ||= []).push({file:sheet.file,cols:sheet.cols,rows:sheet.rows,types:sheet.items.map(item=>item[0])});
  }
  SN.referenceThemes={};
  for(const [room,names] of Object.entries(preferences)){
    const categories=SN.referenceThemes[room]={};
    for(const name of names)(categories[SN.referenceItems[name].cat] ||= []).push(name);
  }
})(typeof window!=='undefined'?window:globalThis);

