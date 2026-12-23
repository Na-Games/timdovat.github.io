/*
 * core.js — luật chơi thuần (không đụng DOM), chạy được cả trong trình duyệt lẫn Node để kiểm thử.
 *  - genLevel(n): sinh màn chơi cố định theo số màn (cùng số màn luôn ra cùng bố cục).
 *  - Engine: trạng thái một ván (đồ trong phòng, hộp, khay chờ) và mọi luật: đè nhau, vào hộp, vào khay,
 *    đóng hộp, dọn bớt khay, gợi ý, nam châm, hoàn tác, hồi sinh.
 */
(function (root) {
  'use strict';
  const SN = (root.SN = root.SN || {});
  if (typeof module !== 'undefined' && module.exports && !SN.itemMasks) require('./item-masks.js');
  if (typeof module !== 'undefined' && module.exports && !SN.collectibles) require('./collectibles.js');
  if (typeof module !== 'undefined' && module.exports && !SN.referenceItems) require('./reference-catalog.js');
  if (typeof module !== 'undefined' && module.exports && !SN.sceneAssets) require('./scene-assets.js');
  if (typeof module !== 'undefined' && module.exports) require('./reference-scenes.js');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // loại đồ: [nhóm, bán trục ngang, bán trục dọc (tỉ lệ theo cạnh ô vẽ), hệ số cỡ]
  const TYPES = {
    book: ['books', 0.34, 0.4, 1], openbook: ['books', 0.45, 0.3, 1.12], magazine: ['books', 0.31, 0.42, 1.02],
    chips: ['snacks', 0.31, 0.38, 1], lollipop: ['candies', 0.24, 0.42, 0.95], cookie: ['snacks', 0.36, 0.36, 0.8],
    sweater: ['menswear', 0.45, 0.33, 1.25], shorts: ['womenswear', 0.38, 0.29, 1.1], sock: ['socks', 0.25, 0.38, 0.9],
    car: ['vehicles', 0.44, 0.26, 1], duck: ['toys', 0.38, 0.36, 0.95], ball: ['toys', 0.36, 0.36, 0.85],
    phone: ['gadgets', 0.22, 0.42, 0.95], headphones: ['audio', 0.38, 0.38, 1.05], gamepad: ['gadgets', 0.45, 0.26, 1],
    pencil: ['stationery', 0.45, 0.11, 1], ruler: ['stationery', 0.45, 0.14, 1.1], scissors: ['stationery', 0.3, 0.42, 0.95],
    pot: ['plants', 0.3, 0.42, 1.05], cactus: ['plants', 0.26, 0.42, 1], flower: ['flowers', 0.24, 0.44, 1.05],
    mug: ['cups', 0.36, 0.29, 0.9], teapot: ['teapots', 0.44, 0.3, 1.05], bottle: ['bottles', 0.17, 0.45, 1],
    polaroid: ['photos', 0.32, 0.4, 0.95], frame: ['photos', 0.36, 0.4, 1.05], film: ['cinema', 0.2, 0.46, 1],
    cap: ['hats', 0.42, 0.26, 1], sunhat: ['hats', 0.46, 0.26, 1.15], beanie: ['hats', 0.34, 0.36, 0.95],
    glasses: ['eyewear', 0.44, 0.16, 0.95], keys: ['accs', 0.26, 0.42, 0.9], bag: ['bags', 0.37, 0.42, 1.1],
    apple: ['fruit', 0.33, 0.35, 0.8], banana: ['fruit', 0.42, 0.22, 0.95], berry: ['fruit', 0.31, 0.36, 0.8],
  };
  const CATS = {
    books: { color: '#7fb4e8', icon: 'book' }, snacks: { color: '#f6a95b', icon: 'chips' },
    womenswear: { color: '#f4a3bd', icon: 'dress' }, toys: { color: '#f7cf5e', icon: 'duck' },
    gadgets: { color: '#9aa7d8', icon: 'phone' }, stationery: { color: '#7fd6c2', icon: 'pencil' },
    plants: { color: '#84c98b', icon: 'pot' }, cups: { color: '#d9a98a', icon: 'mug' },
    photos: { color: '#c3a6ef', icon: 'polaroid' }, hats: { color: '#f29c8c', icon: 'cap' },
    accs: { color: '#a8c7d8', icon: 'wallet' }, fruit: { color: '#ef8f8f', icon: 'apple' },
  };
  const INTRO_CATS = Object.keys(CATS);
  Object.assign(CATS, {
    animals: { color: '#edab83', icon: 'rabbit' }, shoes: { color: '#b8a3df', icon: 'sneaker' },
    vehicles: { color: '#e5ba75', icon: 'train' }, linens: { color: '#a5d6cc', icon: 'blanket' },
    furniture: { color: '#dcaf92', icon: 'dresser' }, homeware: { color: '#e6a0b4', icon: 'giftBox' },
    care: { color: '#e0a4c2', icon: 'shampoo' }, tools: { color: '#e7bb77', icon: 'hammer' },
    sports: { color: '#e9b15e', icon: 'soccer' }, vegetables: { color: '#90ba73', icon: 'carrot' },
    food: { color: '#e8aa83', icon: 'sushi' }, drinks: { color: '#a0d0dc', icon: 'soda' },
    music: { color: '#c8a0ce', icon: 'guitar' },
    pastries: { color: '#f3b07c', icon: 'cupcake' }, cakes: { color: '#f29cb5', icon: 'birthdayCake' },
    icecream: { color: '#8fd5e8', icon: 'iceCream' }, scarves: { color: '#e69b86', icon: 'scarf' },
    socks: { color: '#c4a8e6', icon: 'sock' }, backpacks: { color: '#9ab6e6', icon: 'backpack' },
    suitcases: { color: '#95c9b8', icon: 'travelSuitcase' }, bags: { color: '#d9b08c', icon: 'bag' },
    cutlery: { color: '#b5c7d3', icon: 'spoon' }, menswear: { color: '#7ea2c9', icon: 'mensPoloBlue' },
    pants: { color: '#8ba4c7', icon: 'jeans' }, skirts: { color: '#e6a4cb', icon: 'skirt' },
    kitchenware: { color: '#e6b88a', icon: 'saucepan' }, laundry: { color: '#9ecfe0', icon: 'ironSteam' },
    petcare: { color: '#f0ba8d', icon: 'petBowlPaw' }, cosmetics: { color: '#f0a6be', icon: 'lipstick' },
    gardening: { color: '#8cc991', icon: 'wateringCan' }, sewing: { color: '#d9a4c9', icon: 'sewingMachine' },
    camping: { color: '#96bf8c', icon: 'tent' }, jewelry: { color: '#e8c47a', icon: 'necklace' },
    marine: { color: '#7cc4d9', icon: 'aquariumTank' }, pottery: { color: '#d49d7a', icon: 'ceramicVase' },
    artsupplies: { color: '#e8a882', icon: 'paintPalette' },
    condiments: { color: '#e8b674', icon: 'honeyJar' }, dairy: { color: '#f5dc93', icon: 'cheese' },
    bread: { color: '#e2ae74', icon: 'frenchBaguette' }, candies: { color: '#f29bc0', icon: 'lollipop' },
    bottles: { color: '#8cc4cf', icon: 'bottle' }, appliances: { color: '#9eb8c9', icon: 'toaster' },
    outerwear: { color: '#8ca9c9', icon: 'jacket' }, towels: { color: '#9ed4cc', icon: 'towel' },
    baskets: { color: '#d9b17e', icon: 'picnicBasket' }, lighting: { color: '#f5cf78', icon: 'lamp' },
    haircare: { color: '#e8a5c8', icon: 'hairDryer' }, plushies: { color: '#efb48a', icon: 'teddy' },
    audio: { color: '#99a8db', icon: 'headphones' }, cinema: { color: '#d48aa0', icon: 'filmClapperboard' },
    notebooks: { color: '#86c4db', icon: 'notebook' }, flowers: { color: '#f09db5', icon: 'flower' },
    tableware: { color: '#f0c4a8', icon: 'bowl' }, bakingtools: { color: '#e8b682', icon: 'cuttingBoard' },
    teapots: { color: '#99c9bd', icon: 'teapot' }, medical: { color: '#f09999', icon: 'firstAid' },
    eyewear: { color: '#9ab9d9', icon: 'glasses' }, decor: { color: '#e5b89e', icon: 'alarmClockCat' },
  });
  const CAT_TYPES = {};
  for (const t in TYPES) (CAT_TYPES[TYPES[t][0]] = CAT_TYPES[TYPES[t][0]] || []).push(t);
  const NEW_TYPES = {
    books: { comic: 1.03 },
    notebooks: { notebook: .95, journal: 1 },
    stationery: { pen: 1.03, stapler: 1.06, tape: .91, calculator: 1, clipboard: 1.05 },
    artsupplies: { paintbrush: 1.08 },
    plants: { fern: 1.1, succulent: .98, monstera: 1.1 },
    flowers: { tulip: 1.06, sunflower: 1.08, orchid: 1.08 },
    womenswear: { shirt: 1.05, dress: 1.1 },
    outerwear: { hoodie: 1.12, jacket: 1.13 },
    pants: { jeans: 1 },
    gadgets: { tablet: 1.03, smartwatch: .97, laptop: 1.15 },
    photos: { camera: 1.12 },
    audio: { smartSpeaker: .93, earbuds: .98 },
    candies: { chocolate: .99, candy: .96 },
    pastries: { cupcake: .91, donut: .92 },
    bread: { croissant: 1.08 },
    fruit: { pear: .88, orange: .88, grapes: .98, watermelon: 1.01, peach: .91, lemon: .92 },
    accs: { wallet: .98, pouch: .98, umbrella: 1.12 },
    backpacks: { backpack: 1.1 },
    animals: { kitten: 1.01, puppy: 1.05, rabbit: .99, owl: .97, fox: 1.06, hamster: .9, turtle: 1.06 },
    shoes: { sneaker: 1.05, boot: 1.04, sandal: .97, slipper: .98 },
    vehicles: { bicycle: 1.16, scooter: 1.08, bus: 1.15, truck: 1.14, train: 1.14, airplane: 1.11 },
    linens: { pillow: 1.08, blanket: 1.12, mat: 1.1 },
    towels: { towel: 1.02 },
    furniture: { bed: 1.14, dresser: 1.05, chair: 1.04 },
    lighting: { lamp: 1.02 },
    kitchenware: { pan: 1.12 },
    tableware: { plate: .95 },
    teapots: { kettle: 1.06 },
    appliances: { toaster: 1.05 },
    laundry: { vacuum: 1.1, detergent: 1 },
    baskets: { laundryBasket: 1.06 },
    care: { soap: .94, toothbrush: 1.1, tissue: 1.02, shampoo: 1.04 },
    tools: { hammer: 1.07, wrench: 1.08, tapeMeasure: .95, screwdriver: 1.1 },
    gardening: { wateringCan: 1.07, trowel: 1.1 },
  };
  for (const [cat, types] of Object.entries(NEW_TYPES)) {
    for (const [type, size] of Object.entries(types)) TYPES[type] = [cat, .4, .4, size];
    CAT_TYPES[cat] = (CAT_TYPES[cat] || []).concat(Object.keys(types));
  }

  for (const [type, item] of Object.entries(SN.collectibles)) {
    TYPES[type] = [item.cat, .4, .4, item.size];
    (CAT_TYPES[item.cat] ||= []).push(type);
    SN.itemMasks[type] = item.mask;
    (NEW_TYPES[item.cat] ||= {})[type] = item.size;
  }
  if (typeof module !== 'undefined' && module.exports) require('./painted-masks.js');

  // phòng: nhóm đồ ĐẶC TRƯNG (cats) + nhóm mở rộng vẫn HỢP BỐI CẢNH ảnh nền (extra) để mọi màn 1–2000 không bao giờ xuất hiện đồ lạc quẻ.
  const ROOMS = {
    study: { cats: ['books', 'notebooks', 'stationery', 'gadgets', 'backpacks', 'cups', 'lighting'], extra: ['artsupplies', 'photos', 'audio', 'decor', 'eyewear', 'homeware', 'furniture'] },
    bedroom: { cats: ['linens', 'plushies', 'womenswear', 'outerwear', 'cosmetics', 'jewelry', 'lighting'], extra: ['menswear', 'socks', 'scarves', 'towels', 'haircare', 'notebooks', 'decor', 'eyewear', 'medical', 'homeware'] },
    kitchen: { cats: ['kitchenware', 'tableware', 'bakingtools', 'teapots', 'appliances', 'cutlery', 'food'], extra: ['condiments', 'dairy', 'vegetables', 'bread', 'towels', 'bottles', 'cups', 'fruit'] },
    playroom: { cats: ['plushies', 'toys', 'books', 'sports', 'music', 'candies', 'backpacks'], extra: ['artsupplies', 'snacks', 'stationery', 'hats', 'animals', 'decor', 'homeware'] },
    garden: { cats: ['flowers', 'plants', 'gardening', 'baskets', 'fruit', 'bread', 'bottles'], extra: ['teapots', 'pastries', 'drinks', 'cups', 'hats', 'bags', 'linens'] },
  };
  const ROOM_ORDER = ['study', 'bedroom', 'kitchen', 'playroom', 'garden'];
  const PLAY_ROOMS = {
    musicden: { cats: ['music', 'audio', 'gadgets', 'books', 'cups', 'lighting', 'photos'], extra: ['notebooks', 'snacks', 'decor', 'homeware', 'drinks', 'linens', 'furniture'] },
    toyshop: { cats: ['plushies', 'toys', 'homeware', 'candies', 'backpacks', 'artsupplies', 'music'], extra: ['books', 'snacks', 'stationery', 'hats', 'bags', 'decor'] },
    cinema: { cats: ['cinema', 'snacks', 'candies', 'drinks', 'icecream', 'audio', 'gadgets'], extra: ['eyewear', 'photos', 'pastries', 'cups', 'bags', 'accs'] },
    giftroom: { cats: ['homeware', 'decor', 'plushies', 'jewelry', 'cosmetics', 'candies', 'cakes'], extra: ['flowers', 'scarves', 'bags', 'lighting', 'pastries', 'socks'] },
    breakfast: { cats: ['appliances', 'kitchenware', 'tableware', 'bakingtools', 'bread', 'dairy', 'condiments'], extra: ['teapots', 'cutlery', 'cups', 'pastries', 'snacks', 'fruit', 'drinks', 'towels', 'food'] },
    wardrobe: { cats: ['shoes', 'hats', 'socks', 'womenswear', 'menswear', 'skirts', 'bags', 'scarves'], extra: ['pants', 'outerwear', 'jewelry', 'cosmetics', 'haircare', 'eyewear', 'decor', 'suitcases'] },
    bakery: { cats: ['bread', 'pastries', 'cakes', 'bakingtools', 'tableware', 'dairy', 'appliances'], extra: ['teapots', 'kitchenware', 'condiments', 'cutlery', 'cups', 'drinks', 'fruit', 'towels', 'snacks'] },
    greenhouse: { cats: ['plants', 'flowers', 'gardening', 'baskets', 'pottery', 'fruit', 'vegetables'], extra: ['hats', 'bags', 'bottles', 'artsupplies', 'books'] },
    garage: { cats: ['vehicles', 'tools', 'camping', 'suitcases', 'backpacks', 'gadgets', 'sports'], extra: ['lighting', 'shoes', 'hats', 'laundry', 'accs', 'baskets'] },
    library: { cats: ['books', 'notebooks', 'stationery', 'lighting', 'cups', 'furniture', 'photos'], extra: ['teapots', 'decor', 'eyewear', 'bottles', 'artsupplies', 'backpacks', 'audio', 'homeware', 'plants'] },
    petroom: { cats: ['petcare', 'animals', 'plushies', 'toys', 'baskets', 'towels', 'linens'], extra: ['medical', 'bags', 'cups', 'plants', 'homeware', 'care'] },
    workshop: { cats: ['tools', 'artsupplies', 'sewing', 'pottery', 'stationery', 'lighting', 'furniture'], extra: ['decor', 'baskets', 'gadgets', 'notebooks', 'bags', 'homeware'] },
    studio: { cats: ['photos', 'artsupplies', 'cinema', 'audio', 'gadgets', 'notebooks', 'stationery'], extra: ['lighting', 'books', 'cups', 'pottery', 'bags'] },
    laundry: { cats: ['laundry', 'towels', 'baskets', 'linens', 'socks', 'pants', 'womenswear'], extra: ['menswear', 'outerwear', 'skirts', 'scarves', 'care'] },
    market: { cats: ['fruit', 'vegetables', 'baskets', 'dairy', 'bread', 'condiments', 'flowers'], extra: ['bakingtools', 'food', 'pastries', 'snacks', 'bags', 'drinks', 'kitchenware'] },
    campsite: { cats: ['camping', 'bottles', 'lighting', 'backpacks', 'animals', 'hats', 'bread'], extra: ['medical', 'candies', 'cups', 'drinks', 'shoes', 'sports', 'suitcases', 'plants', 'linens'] },
    bathroom: { cats: ['care', 'medical', 'towels', 'haircare', 'cosmetics', 'laundry', 'baskets'], extra: ['decor', 'plants', 'jewelry', 'socks', 'cups', 'lighting', 'homeware'] },
    beach: { cats: ['marine', 'icecream', 'drinks', 'towels', 'hats', 'shoes', 'eyewear'], extra: ['sports', 'bottles', 'cosmetics', 'accs', 'bags', 'fruit', 'baskets', 'lighting'] },
    musicroom: { cats: ['music', 'audio', 'books', 'notebooks', 'gadgets', 'photos', 'lighting'], extra: ['cups', 'artsupplies', 'stationery', 'furniture', 'homeware'] },
    cafe: { cats: ['cups', 'teapots', 'drinks', 'pastries', 'cakes', 'tableware', 'bread'], extra: ['appliances', 'bottles', 'cutlery', 'dairy', 'condiments', 'books', 'pottery', 'snacks'] },
    sewingroom: { cats: ['sewing', 'skirts', 'womenswear', 'outerwear', 'pants', 'scarves', 'jewelry'], extra: ['decor', 'menswear', 'baskets', 'bags', 'towels', 'hats', 'artsupplies'] },
    artroom: { cats: ['artsupplies', 'notebooks', 'stationery', 'books', 'photos', 'pottery', 'flowers'], extra: ['decor', 'plants', 'cups', 'lighting', 'furniture', 'bags'] },
    florist: { cats: ['flowers', 'plants', 'gardening', 'baskets', 'pottery', 'bags', 'decor'], extra: ['homeware', 'jewelry', 'artsupplies', 'fruit', 'hats', 'bottles'] },
    sportsroom: { cats: ['sports', 'shoes', 'bottles', 'backpacks', 'menswear', 'outerwear', 'pants'], extra: ['medical', 'towels', 'socks', 'hats', 'drinks', 'audio'] },
    aquarium: { cats: ['marine', 'plants', 'pottery', 'lighting', 'books', 'photos', 'cups'], extra: ['artsupplies', 'notebooks', 'gadgets', 'homeware', 'drinks'] },
    livingroom: { cats: ['linens', 'decor', 'lighting', 'books', 'homeware', 'flowers', 'plants'], extra: ['teapots', 'tableware', 'cups', 'pottery', 'bottles', 'towels', 'audio', 'photos', 'pastries', 'furniture'] },
    chalet: { cats: ['outerwear', 'scarves', 'socks', 'menswear', 'womenswear', 'teapots', 'lighting'], extra: ['decor', 'bottles', 'camping', 'suitcases', 'linens', 'cakes', 'pastries'] },
    pottery: { cats: ['pottery', 'tableware', 'cups', 'teapots', 'artsupplies', 'flowers', 'plants'], extra: ['decor', 'bottles', 'kitchenware', 'baskets', 'cutlery', 'homeware', 'notebooks', 'gardening'] },
    icecream: { cats: ['icecream', 'cakes', 'pastries', 'candies', 'drinks', 'dairy', 'fruit'], extra: ['cups', 'snacks', 'cutlery', 'marine', 'hats'] },
    attic: { cats: ['suitcases', 'plushies', 'toys', 'decor', 'homeware', 'lighting', 'photos'], extra: ['cinema', 'books', 'notebooks', 'pottery', 'backpacks', 'sewing', 'music', 'jewelry'] },
    teahouse: { cats: ['teapots', 'cups', 'tableware', 'drinks', 'pastries', 'cakes', 'pottery'], extra: ['cutlery', 'bottles', 'flowers', 'plants', 'condiments', 'bread', 'food', 'snacks', 'books'] },
    treehouse: { cats: ['camping', 'plushies', 'backpacks', 'books', 'notebooks', 'animals', 'plants'], extra: ['toys', 'lighting', 'bottles', 'cups', 'flowers', 'gardening', 'hats', 'candies', 'scarves', 'artsupplies'] },
    supermarket: { cats: ['food', 'dairy', 'condiments', 'bread', 'fruit', 'vegetables', 'drinks'], extra: ['bakingtools', 'tableware', 'medical', 'snacks', 'candies', 'pastries', 'icecream', 'baskets', 'kitchenware', 'laundry', 'care', 'bags'] },
    ryokan: { cats: ['pottery', 'teapots', 'tableware', 'cups', 'cutlery', 'pastries', 'food'], extra: ['decor', 'towels', 'bottles', 'cakes', 'appliances', 'linens', 'flowers', 'plants', 'drinks', 'suitcases'] },
    boutique: { cats: ['shoes', 'bags', 'hats', 'womenswear', 'skirts', 'socks', 'scarves', 'menswear'], extra: ['eyewear', 'decor', 'outerwear', 'pants', 'jewelry', 'cosmetics', 'haircare', 'suitcases'] },
    travelshop: { cats: ['suitcases', 'backpacks', 'bags', 'outerwear', 'hats', 'scarves', 'eyewear'], extra: ['medical', 'bottles', 'accs', 'camping', 'photos', 'shoes', 'gadgets'] },
    patisserie: { cats: ['cakes', 'pastries', 'bread', 'tableware', 'bakingtools', 'icecream', 'candies'], extra: ['teapots', 'drinks', 'cups', 'dairy', 'condiments', 'cutlery', 'fruit', 'bottles', 'snacks'] },
    forest: { cats: ['camping', 'bottles', 'lighting', 'backpacks', 'plants', 'animals', 'bread'], extra: ['medical', 'candies', 'pastries', 'drinks', 'cups', 'linens', 'hats', 'baskets', 'snacks'] },
    picnic: { cats: ['baskets', 'bread', 'pastries', 'fruit', 'drinks', 'bottles', 'linens'], extra: ['teapots', 'tableware', 'eyewear', 'dairy', 'condiments', 'cups', 'cutlery', 'flowers', 'snacks', 'candies', 'hats', 'accs', 'bags'] },
    seaside: { cats: ['marine', 'towels', 'icecream', 'drinks', 'hats', 'shoes', 'eyewear'], extra: ['sports', 'bottles', 'cosmetics', 'accs', 'bags', 'lighting', 'fruit', 'baskets', 'linens'] },
  };
  // Sắp xếp 45 phòng theo chủ đề gắn kết và mở rộng dần độ rộng phòng:
  // Trang 1 (1–6): Góc nhà & cửa hàng ấm áp (4:3) | Trang 2 (7–12): Ngoài trời, rừng, dã ngoại, bờ biển & sáng tạo
  // Trang 3 (13–18): Thời trang, du lịch, bánh kem, siêu thị & trà đạo (16:9) | Trang 4+: Góc nghề, cửa hàng & đại sảnh toàn cảnh
  const PLAY_ROOM_ORDER = [
    'playroom', 'wardrobe', 'bakery', 'cafe', 'library', 'garden',
    'forest', 'picnic', 'seaside', 'artroom', 'florist', 'campsite',
    'boutique', 'patisserie', 'travelshop', 'musicroom', 'bathroom', 'beach',
    'supermarket', 'ryokan', 'treehouse', 'chalet', 'icecream', 'pottery',
    'greenhouse', 'market', 'studio', 'garage', 'cinema', 'toyshop',
    'attic', 'teahouse', 'study', 'petroom', 'bedroom', 'breakfast',
    'musicden', 'laundry', 'giftroom', 'sewingroom', 'kitchen', 'sportsroom',
    'workshop', 'aquarium', 'livingroom',
  ];
  const TOTAL_LEVELS = 2000;
  const CLASSIC_LEVELS = 48; // mốc chuyển từ đường cong làm quen sang các đợt 10 màn
  const CELL = 6;
  const WORLD_W = 4500, WORLD_H = 1500;
  const COLS = Math.ceil(WORLD_W / CELL), ROWS = Math.ceil(WORLD_H / CELL);
  const COVER_CELLS = 3; // bỏ qua điểm răng cưa khi hai nét chỉ sượt nhau

  function paintedCells(it) {
    const shape = SN.itemMasks[it.type];
    const side = shape.length;
    const angle = it.rot * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const flat = it.flat || 1;
    const syOff = ((it.sy ?? 86) / 100 - 0.5) * it.size;
    const radius = it.size * (Math.abs(c) + Math.abs(s)) / 2;
    const left = Math.max(0, Math.floor((it.x - radius) / CELL));
    const right = Math.min(COLS - 1, Math.floor((it.x + radius) / CELL));
    const top = Math.max(0, Math.floor((it.y - radius) / CELL));
    const bottom = Math.min(ROWS - 1, Math.floor((it.y + radius) / CELL));
    const scale = side / it.size;
    const cells = [];
    for (let y = top; y <= bottom; y++) {
      const dyRaw = (y + .5) * CELL - it.y;
      const dy = flat !== 1 ? syOff + (dyRaw - syOff) / flat : dyRaw;
      for (let x = left; x <= right; x++) {
        const dx = (x + .5) * CELL - it.x;
        const u = Math.floor((dx * c + dy * s) * scale + side / 2);
        const v = Math.floor((dy * c - dx * s) * scale + side / 2);
        if (u >= 0 && u < side && v >= 0 && v < side && ((shape[v] >>> u) & 1)) cells.push(y * COLS + x);
      }
    }
    return cells;
  }
  function shuffle(arr, r) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  // Thông số độ khó của một màn: số đồ, số nhóm, số mẫu tối đa mỗi nhóm, số lần thử rải và sức chứa hộp.
  // Không cắt xén chiều ngang ảnh nền (maxW = 9999) để mỗi màn luôn hiện trọn vẹn cả căn phòng;
  // các màn đầu (1–10) dùng sẵn các phòng 4:3 gọn đẹp, rồi tăng dần sang phòng rộng 16:9 → 2:1 → 3:1.
  const EARLY_PLAN = [
    null,
    { total: 48,  nc: 4, maxModels: 4, tries: 8, cap: 4, maxW: 9999 },
    { total: 58,  nc: 5, maxModels: 5, tries: 7, cap: 4, maxW: 9999 },
    { total: 68,  nc: 5, maxModels: 6, tries: 7, cap: 4, maxW: 9999 },
    { total: 78,  nc: 5, maxModels: 6, tries: 6, cap: 4, maxW: 9999 },
    { total: 88,  nc: 5, maxModels: 7, tries: 6, cap: 4, maxW: 9999 },
    { total: 98,  nc: 6, maxModels: 7, tries: 5, cap: 4, maxW: 9999 },
    { total: 108, nc: 6, maxModels: 8, tries: 5, cap: 4, maxW: 9999 },
    { total: 118, nc: 6, maxModels: 8, tries: 5, cap: 4, maxW: 9999 },
    { total: 128, nc: 6, maxModels: 9, tries: 4, cap: 4, maxW: 9999 },
    { total: 136, nc: 6, maxModels: 9, tries: 4, cap: 4, maxW: 9999 },
    { total: 144, nc: 6, maxModels: 10, tries: 4, cap: 4, maxW: 9999 },
    { total: 150, nc: 6, maxModels: 10, tries: 4, cap: 4, maxW: 9999 },
  ];
  function plan(n) {
    if (n >= 1 && n < EARLY_PLAN.length) {
      return { ...EARLY_PLAN[n], tier: 0, big: false };
    }
    const m = Math.max(0, n - 12);
    const progress = 1 - Math.exp(-m / 460);
    const lateDensity = n > 100 ? Math.min(44, Math.floor((n - 100) / 38)) : 0;
    const rhythm = [0, 1, 2, 3, -4, 1, 2, 4, 5, -6][(n - 1) % 10];
    return {
      total: Math.round(154 + progress * 124 + lateDensity + rhythm),
      nc: 6 + Math.min(5, Math.floor(progress * 5.2)),
      maxModels: 0,
      tries: n < 80 ? 3 : n < 240 ? 2 : 1,
      cap: n <= 18 ? 4 : n <= 220 ? 5 : 6,
      maxW: 9999,
      tier: Math.floor(progress * 5),
      big: false,
    };
  }

  // Giữ chủ đề ảnh trong album, còn sân chơi dùng vòng cảnh riêng.
  const kindOf = (n) => ROOM_ORDER[(n - 1 + (n > CLASSIC_LEVELS ? Math.floor((n - 1) / 10) : 0)) % ROOM_ORDER.length];
  const sceneKindOf = (n) => PLAY_ROOM_ORDER[(n - 1) % PLAY_ROOM_ORDER.length];

  function genLevel(n, opts = {}) {
    const P = plan(n);
    const r = rng(n * 7919 + 13);
    const kind = kindOf(n);
    const sceneKind = sceneKindOf(n);
    const room = PLAY_ROOMS[sceneKind] || ROOMS[sceneKind];
    const total = P.total;
    const primary = room.cats.slice(0, 2).concat(shuffle(room.cats.slice(2), r));
    const secondary = room.extra ? shuffle(room.extra.filter((c) => !primary.includes(c)), r) : [];
    const allowed = primary.concat(secondary);
    const nc = Math.min(P.nc, allowed.length);
    const cats = allowed.slice(0, nc);
    const counts = cats.map(() => Math.floor(total / nc));
    for (let i = 0; i < total - Math.floor(total / nc) * nc; i++) counts[i % nc]++;

    const base = total <= 40 ? 142 : total <= 64 ? 134 : total <= 185 ? 128 : total <= 235 ? 123 : total <= 280 ? 119 : 115;
    const varietyScale = 0.55 + Math.min(0.45, (n - 1) / 360);
    const items = [];
    cats.forEach((cat, ci) => {
      const types = CAT_TYPES[cat];
      const fresh = n > 1 && NEW_TYPES[cat] ? Object.keys(NEW_TYPES[cat]) : types;
      const featured = SN.referenceThemes?.[sceneKind]?.[cat] || [];
      const uniqueRest = shuffle(types.filter((t) => !featured.includes(t)), r);
      const uniqueFresh = shuffle(fresh.filter((t) => !featured.includes(t)), r);
      const orderedPool = shuffle(featured.slice(), r)
        .concat(uniqueFresh)
        .concat(uniqueRest.filter((t) => !uniqueFresh.includes(t)));
      const distinctCap = P.maxModels > 0
        ? Math.min(orderedPool.length, P.maxModels)
        : Math.max(3, Math.min(orderedPool.length, Math.round(orderedPool.length * varietyScale)));
      const samplePool = orderedPool.slice(0, distinctCap);
      const featuredQuota = featured.length ? Math.ceil(counts[ci] * 0.42) : 0;
      for (let k = 0; k < counts[ci]; k++) {
        let type;
        if (k < featuredQuota) {
          type = featured[k % featured.length];
        } else if (k < samplePool.length) {
          type = samplePool[k];
        } else {
          type = samplePool[Math.floor(r() * samplePool.length)];
        }
        const T = TYPES[type];
        items.push({ type, cat, col: Math.floor(r() * 3), rx: T[1], ry: T[2], size: Math.round(base * T[3] * (0.93 + r() * 0.12)) });
      }
    });
    shuffle(items, r);
    // Các vùng đặt vật trên mặt tủ, kệ, ghế và sàn; màn đầu thu hẹp phạm vi ngang & tránh sát mép HUD/trợ giúp.
    const asset = SN.sceneAssets[sceneKind];
    const fullW = asset.width || 2000;
    const spanW = Math.min(fullW, P.maxW || fullW);
    const focusCenter = (asset.focusX ?? 0.5) * fullW;
    const xMin = spanW < fullW ? clamp(Math.round(focusCenter - spanW / 2), 0, fullW - spanW) : 0;
    const xMax = spanW < fullW ? xMin + spanW : fullW;
    // Dải nhìn thấy theo trục Y (toạ độ thế giới): phía trên bị khay + hộp mục tiêu che, phía dưới bị cụm nút
    // Gợi ý/Hoàn tác/Nam châm + banner che. game.js đo giao diện thật của máy rồi truyền vào (opts);
    // mặc định là trường hợp chật nhất: điện thoại 9:16 có banner.
    const safeTop = clamp(opts.safeTop ?? 390, 0, WORLD_H - 200);
    const safeBottom = clamp(opts.safeBottom ?? 1235, safeTop + 160, WORLD_H);
    const padX = 56;
    const clipSurface = (surface) => {
      if (spanW >= fullW || surface.ellipse) return surface;
      const xs = surface.points.map((pt) => pt[0]);
      const lo = Math.max(Math.min(...xs), xMin + padX);
      const hi = Math.min(Math.max(...xs), xMax - padX);
      if (hi - lo < 120) return null;
      const [bl, br, fr, fl] = surface.points;
      const clipEdge = (a, b) => {
        const dx = b[0] - a[0];
        if (Math.abs(dx) < 1) return [a, b];
        const t0 = clamp((lo - a[0]) / dx, 0, 1);
        const t1 = clamp((hi - a[0]) / dx, 0, 1);
        const s0 = Math.min(t0, t1), s1 = Math.max(t0, t1);
        return [[a[0] + dx * s0, a[1] + (b[1] - a[1]) * s0], [a[0] + dx * s1, a[1] + (b[1] - a[1]) * s1]];
      };
      const [cbl, cbr] = clipEdge(bl, br);
      const [cfl, cfr] = clipEdge(fl, fr);
      return { ...surface, points: [cbl, cbr, cfr, cfl] };
    };
    // Chỉ giữ bề mặt còn phần nằm trong dải nhìn thấy (đủ chỗ cho một món đứng lên mà không bị giao diện che).
    const usable = (s) => {
      const ys = s.points.map((pt) => pt[1]);
      if (Math.min(...ys) > safeBottom || Math.max(...ys) < safeTop + 70) return false;
      if (n <= 8 && s.name === 'foreground floor') return false;
      return true;
    };
    const clipped = asset.surfaces.filter(usable).map(clipSurface).filter(Boolean);
    const surfaces = clipped.length >= 2 ? clipped : asset.surfaces.filter(usable);
    const hangIndices = surfaces.map((s, idx) => (s.hang ? idx : -1)).filter((idx) => idx >= 0);
    const flatIndices = surfaces.map((s, idx) => (s.hang ? -1 : idx)).filter((idx) => idx >= 0);
    const regions = shuffle(flatIndices.length ? flatIndices : surfaces.map((_, index) => index), r);
    // Phân biệt 3 nhóm phối cảnh đồ vật để đặt giống thực tế:
    // 1) TOP_DOWN_FLAT: mẫu vẽ phẳng thực sự từ trên xuống hoặc 2D thẳng (đĩa than, bánh quy, sao biển, chìa khóa, dao kéo, bút, quần áo 2D...) → ép phối cảnh nằm bệt 0.74–0.84.
    // 2) FLAT_LAY_CATS / SOFT_34_FLAT: đồ đã vẽ phối cảnh 3/4 nằm (đĩa 3/4, pizza 3/4, khay, thớt, sổ sách, váy/tất/khăn gấp 3/4) → ép nhẹ 0.90–0.96 giữ nguyên khối 3D tự nhiên.
    // 3) Đồ đứng 3D (ly, bình, bánh kem, thú bông, đèn, chậu cây, vali, sách đứng...) → giữ nguyên chiều cao 1.0.
    const TOP_DOWN_FLAT = new Set([
      'vinylRecord','paintedCeramicPlate','cookie','donut',
      'starfishPastel','shell','swimRing','mat','polaroid','ticketPair','pillow',
      'gloves','ovenMittGingham','gardenGloves','earrings','necklace','hairBow','ribbon','keys','swatchFan',
      'stickyNotePad','bookmark','ruler','pencil','pen','paintbrush','marker','scissors','fabricScissors','pruningShears',
      'spoon','fork','knife','chopsticks','bambooCutlerySet','butterKnife','cakeServer','soupLadle','woodenSpatula',
      'toothbrush','comb','seashellBrush','hairCurler','hairStraightener','hairClip','hairClawDaisy','lintRoller',
      'hammer','wrench','screwdriver','trowel','swissPocketKnife','laundryPeg','badmintonRacket','skippingRope','flute','remote',
      'gamepad','calculator','chocolate','candy','lollipop','popsicleStrawberry','fishNet','featherWand',
      'flipFlopsBeach','sock','holidayStocking','compass','explorerCompassMap',
      'pretzelTwist','carrot','corn','sausage','shrimp','fish','woodPlank',
      'dress','sunDress','womensBlousePink','womensGownLavender','hoodie','jacket','shirt','sweater','mensBomberJacket','winterCoat',
      'jeans','trousers','shorts','overallsDenim','joggerPantsGray','floralApron','scarf','hanger','guitar','electricGuitar','pinkUkulele','violin','trumpet','flashlight'
    ]);
    const FLAT_LAY_CATS = new Set(['menswear', 'womenswear', 'outerwear', 'pants', 'skirts', 'scarves', 'socks', 'towels', 'linens', 'books', 'notebooks', 'cutlery', 'bakingtools', 'eyewear']);
    const STANDING_BOOK_TYPES = new Set(['openbook', 'musicBook']);
    const HANGABLE_CATS = new Set(['menswear', 'womenswear', 'outerwear', 'pants', 'skirts', 'scarves']);
    // Tỉ lệ kích thước thực tế giữa các nhóm đồ (vật nhỏ như bóng tennis, trứng, son, chìa khóa nhỏ gọn hơn bóng đá, vali, thú bông...).
    const REAL_SCALE = {
      tennisBall: .74, egg: .72, berry: .74, apple: .78, orange: .78, peach: .78, pear: .78, lemon: .76, tomato: .78, mushroom: .76,
      macaron: .78, cookie: .80, cherryCupcake: .82, cupcake: .82, eggTart: .80, creamPuff: .80, candy: .74, lollipop: .78, donut: .82,
      lipstick: .74, lipBalmTube: .74, nailPolish: .76, earrings: .76, hairClip: .74, hairClawDaisy: .76, hairBow: .78, keys: .78,
      laundryPeg: .74, thimble: .72, brassPadlock: .76, glueStickBlue: .78, stickyNotePad: .80, soap: .80, smartwatch: .78, earbuds: .80,
      salt: .80, pepper: .80, butter: .80, cheese: .82, shrimp: .80, starfishPastel: .82, shell: .80, conchShell: .82, catFoodTin: .82,
      toyMouse: .78, yarnBallPastel: .82, seedPacket: .80, ticketPair: .78, bookmark: .78, chopstickRest: .76,
      espressoCup: .82, celadonCup: .84, campingMugEnamel: .84, glass: .82, mug: .84, candle: .82, alarmClockCat: .84, vintageDeskClock: .84,
      medicalThermometer: .78, vitaminBottleOrange: .80, sunscreenBottle: .82, beachSunglasses: .82, catEyeSunglassesPink: .82, roundGlassesGold: .82, glasses: .82,
      rockingHorseWood: 1.08, guitar: 1.10, electricGuitar: 1.12, violin: 1.06,
      suitcaseLavender: 1.12, suitcaseSkyBlue: 1.12, hardSuitcaseMint: 1.12, carryOnSuitcasePink: 1.12, travelSuitcase: 1.12, vintageTrunkBrown: 1.10,
      petCarrierBlue: 1.10, petCarrierPink: 1.10, laundryBasket: 1.08, laundryHamperWicker: 1.08, picnicBasket: 1.06,
      soccer: .98, basketball: 1.0, beachVolleyball: .98,
    };
    // Bù góc xoay cho các mẫu vật vốn vẽ chéo 30°–60° để tự động nằm ngang phẳng phiu trên mặt kệ/mặt bàn, không chống mũi lơ lửng.
    const REST_ROT = {
      pencil: 48, ruler: 42, scissors: 42, pen: 46, paintbrush: 48, marker: 46, bookmark: 62, calculator: -14,
      toothbrush: 44, hairCurler: 40, comb: 45, seashellBrush: 45, lintRoller: 42, hairStraightener: 28, hairClip: 24,
      hammer: -48, wrench: -42, screwdriver: 48, trowel: 46, woodPlank: 34, swissPocketKnife: 30, pruningShears: 42, laundryPeg: 40, fabricScissors: 44,
      spoon: 44, knife: 40, chopsticks: 42, fork: 46, bambooCutlerySet: 46, butterKnife: -44, cakeServer: 45, chopstickRest: 28, soupLadle: 46,
      carrot: 44, corn: 40, sausage: 24, candy: 22, chocolate: 60, lollipop: 56, popsicleStrawberry: 58,
      badmintonRacket: 46, dumbbell: 20, harmonica: 25, flute: 44, trumpet: 26, guitar: 46, electricGuitar: 44, pinkUkulele: 44, violin: 48,
      remote: 44, flashlight: 26, fishNet: 44, featherWand: 44,
      stripedCrewSocks: 24, winterWoolSocks: 32,
      rollingPinWood: 24, medicalThermometer: 24,
    };
    const geom = (surface) => {
      const [backLeft, backRight, frontRight, frontLeft] = surface.points;
      const width = surface.ellipse ? surface.ellipse.rx * 2 : Math.max(40, Math.min(Math.hypot(backRight[0]-backLeft[0], backRight[1]-backLeft[1]), Math.hypot(frontRight[0]-frontLeft[0], frontRight[1]-frontLeft[1])));
      const depth = surface.ellipse ? surface.ellipse.ry * 2 : Math.max(10, (Math.hypot(frontLeft[0]-backLeft[0], frontLeft[1]-backLeft[1]) + Math.hypot(frontRight[0]-backRight[0], frontRight[1]-backRight[1])) / 2);
      const midY = surface.points.reduce((sum, pt) => sum + pt[1], 0) / 4;
      const slopeRad = surface.ellipse
        ? (surface.ellipse.deg || 0) * Math.PI / 180
        : Math.atan2(((frontRight[1] - frontLeft[1]) + (backRight[1] - backLeft[1])) / 2, ((frontRight[0] - frontLeft[0]) + (backRight[0] - backLeft[0])) / 2);
      const slopeDeg = clamp(slopeRad * 180 / Math.PI, -14, 14);
      const nm = surface.name || '';
      const isGlass = !surface.hang && /\b(showcase|display case|fridge)\b/i.test(nm);
      const isSill = !surface.hang && /\b(sill)\b/i.test(nm);
      const inShelf = !surface.hang && !isGlass && /\b(shelf|bookcase|cubby|hutch|pantry|niche|alcove|wardrobe|rack)\b/i.test(nm) && !/\b(floor|top|counter|base|rail)\b/i.test(nm);
      const isSoft = !surface.hang && /\b(sofa|bench|bed|daybed|cushion|ottoman|armchair|chair|stool|rug|mat|carpet|blanket|towel|sand|quilt|tatami)\b/i.test(nm);
      const isRound = !surface.hang && (!!surface.ellipse || /\b(round|oval|cafe table|bistro table|stool|ottoman|stump|rock|pedestal)\b/i.test(nm));
      return { width, depth, isShelf: !surface.hang && (depth < 68 || isGlass || inShelf || isSill), isHang: !!surface.hang, midY, slopeDeg, inShelf, isGlass, isSoft, isRound, isSill };
    };
    // Tính khoảng trống chiều cao (headroom) dưới tấm kệ ngay phía trên để đồ vật xếp tầng không bao giờ xuyên lên mặt kệ trên.
    const allBox = asset.surfaces.map((s) => {
      const xs = s.points.map((p) => p[0]);
      const [bl, br, fr, fl] = s.points;
      return { x0: Math.min(...xs), x1: Math.max(...xs), backY: (bl[1] + br[1]) / 2, frontY: (fl[1] + fr[1]) / 2, hang: !!s.hang };
    });
    const surfaceHeadroom = surfaces.map((s) => {
      if (s.hang) return Infinity;
      const xs = s.points.map((p) => p[0]);
      const [bl, br] = s.points;
      const x0 = Math.min(...xs), x1 = Math.max(...xs), w = Math.max(1, x1 - x0), backY = (bl[1] + br[1]) / 2;
      let minGap = Infinity;
      for (const o of allBox) {
        if (o.hang) continue;
        const overlap = Math.min(x1, o.x1) - Math.max(x0, o.x0);
        if (overlap < w * 0.35) continue;
        const gap = backY - o.frontY;
        if (gap >= 42 && gap <= 250) minGap = Math.min(minGap, gap);
      }
      return Number.isFinite(minGap) ? Math.max(54, minGap - 12) : Infinity;
    });
    // Cụm tự nhiên trên từng bề mặt rộng (mặt bàn, ghế, thảm, cỏ, cát): trải đều tự nhiên khắp mặt bàn thay vì dồn cục một góc.
    const clusters = surfaces.map((s) => {
      const g = geom(s);
      if (g.isShelf || g.isHang) return [];
      const count = g.width > 320 ? 3 : 2;
      return Array.from({ length: count }, (_, k) => ({
        u: clamp((k + 0.5) / count + (r() - 0.5) * 0.18, 0.16, 0.84),
        v: clamp(0.28 + r() * 0.44, 0.22, 0.76),
      }));
    });
    // Sức chứa tự nhiên của mỗi bề mặt: kệ tủ hẹp giới hạn vừa đủ để đồ đứng rời nhau ngay ngắn, không chồng đè.
    const surfaceCount = new Int16Array(surfaces.length);
    const surfaceCap = surfaces.map((s) => {
      const g = geom(s);
      if (g.isHang) return 6;
      if (g.isShelf) return Math.max(2, Math.min(4, Math.round(g.width / 96)));
      return Math.max(4, Math.round((g.width * Math.min(g.depth, 340)) / 11200));
    });
    // Một điểm chạm ngẫu nhiên nằm gọn trong lòng bề mặt (elip siết lề theo bề rộng đồ; kệ hẹp chia ô đều; mặt rộng trải thoáng).
    const sampleContact = (surface, size, g, sIdx, messy, tryIdx, offset) => {
      if (surface.ellipse) {
        const e = surface.ellipse, a = e.deg * Math.PI / 180;
        const halfW = offset ? Math.max(offset.x - offset.minX, offset.maxX - offset.x) : 0.44;
        const rx = Math.max(6, e.rx - size * Math.max(0.50, halfW * 1.14));
        const ry = Math.max(6, Math.min(e.ry * 0.66, e.ry - size * 0.14));
        const t = r() * Math.PI * 2, d = Math.sqrt(r());
        const u = Math.cos(t) * d * rx, v = Math.sin(t) * d * ry;
        const cx = e.cx + u * Math.cos(a) - v * Math.sin(a), cy = e.cy + u * Math.sin(a) + v * Math.cos(a);
        return [cx, cy, e.cy + e.ry];
      }
      const [backLeft, backRight, frontRight, frontLeft] = surface.points;
      const halfLeft = Math.max(0.26, offset ? (offset.x - offset.minX) : 0.42);
      const halfRight = Math.max(0.26, offset ? (offset.maxX - offset.x) : 0.42);
      const marginMul = g.isShelf ? 1.06 : 0.94;
      const insetL = clamp((halfLeft * size * marginMul) / g.width, 0.05, 0.46);
      const insetR = clamp((halfRight * size * marginMul) / g.width, 0.05, 0.46);
      const uMin = Math.min(0.48, insetL), uMax = Math.max(0.52, 1 - insetR);
      let u, v;
      if (g.isHang) {
        u = uMin + r() * (uMax - uMin);
        v = 0.25 + r() * 0.35;
      } else if (g.isRound && !g.isShelf) {
        const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.78;
        const uMid = (uMin + uMax) / 2, uSpan = Math.max(0.05, (uMax - uMin) / 2);
        u = clamp(uMid + Math.cos(ang) * rad * uSpan, uMin, uMax);
        v = clamp(0.48 + Math.sin(ang) * rad * 0.30, 0.18, 0.78);
      } else if (g.isShelf) {
        const slots = Math.max(2, surfaceCap[sIdx]);
        const slot = (surfaceCount[sIdx] + tryIdx) % slots;
        const baseU = uMin + ((slot + 0.5) / slots) * (uMax - uMin);
        u = clamp(baseU + (r() - 0.5) * (0.14 / slots) * (uMax - uMin), uMin, uMax);
        const deepFloor = /\b(floor|bottom)\b/i.test(surface.name || '') && g.depth >= 40;
        v = deepFloor ? (0.42 + r() * 0.24) : (0.28 + r() * 0.24);
      } else if (messy && clusters[sIdx] && clusters[sIdx].length && r() < 0.28) {
        const c = clusters[sIdx][Math.floor(r() * clusters[sIdx].length)];
        u = clamp(c.u + (r() - 0.5) * 0.32, uMin, uMax);
        v = clamp(c.v + (r() - 0.5) * 0.28, 0.24, 0.76);
      } else {
        u = uMin + r() * (uMax - uMin);
        v = 0.24 + r() * 0.52;
      }
      const backX = backLeft[0] + u * (backRight[0] - backLeft[0]);
      const backY = backLeft[1] + u * (backRight[1] - backLeft[1]);
      const frontX = frontLeft[0] + u * (frontRight[0] - frontLeft[0]);
      const frontY = frontLeft[1] + u * (frontRight[1] - frontLeft[1]);
      return [backX + v * (frontX - backX), backY + v * (frontY - backY), frontY];
    };
    // Ưu tiên bề mặt chuẩn thực tế theo loại đồ:
    // - Giày dép: lên đáy tủ (bottom), sàn tủ (floor), thảm (rug) — KHÔNG nhảy lên ghế nệm, bàn phấn hay kệ khăn!
    // - Váy, quần áo, khăn, tất: lên kệ tủ trên/giữa, ghế nệm, bàn phấn, thanh treo — nhường đáy tủ & sàn cho giày!
    // - Mũ, túi, mỹ phẩm, trang sức, đồ ăn: lên bàn, quầy, bệ cửa sổ, kệ tủ, khăn trải picnic/bãi biển — hạn chế xuống sàn!
    const FLOOR_RE = /\b(floor|rug|mat|bottom|sand|paving|deck|cobble|tatami|carpet|aisle)\b/i;
    const BENCH_RE = /\b(bench|sofa|seat|bed|daybed|chair|stool|ottoman|cushion|blanket|towel)\b/i;
    const TABLE_RE = /\b(vanity|table|desk|counter|sill|bar|island|worktop|console|tray|boardwalk|stump|rock|crate|chest)\b/i;
    const SHELF_RE = /\b(shelf|rack|bookcase|cubby|hutch|pantry|showcase|display|niche|alcove|cabinet|wardrobe|mantel|ledge|fridge)\b/i;
    const hasLowSurface = surfaces.some((s) => !s.hang && FLOOR_RE.test(s.name || ''));
    const SHOE_CATS = new Set(['shoes']);
    const LOW_CATS = new Set(['suitcases', 'baskets', 'vehicles', 'tools']);
    const VANITY_CATS = new Set(['hats', 'bags', 'cosmetics', 'jewelry', 'haircare', 'accs', 'eyewear', 'decor', 'medical', 'cups', 'bottles', 'teapots', 'tableware', 'bakingtools', 'pastries', 'cakes', 'bread', 'food', 'drinks', 'cutlery']);
    const BOOK_CATS = new Set(['books', 'notebooks', 'stationery']);
    const WARDROBE_CATS = new Set(['menswear', 'womenswear', 'outerwear', 'pants', 'skirts', 'scarves', 'socks', 'towels', 'linens']);
    const surfaceBias = (cat, s) => {
      if (s.hang) return 0;
      const nm = s.name || '';
      if (SHOE_CATS.has(cat)) {
        if (/\b(bottom|floor|rug|mat|sand|paving|deck|cobble|boardwalk)\b/i.test(nm)) return 6.0;
        if (SHELF_RE.test(nm)) return hasLowSurface ? 0.10 : 1.4;
        if (BENCH_RE.test(nm) || TABLE_RE.test(nm)) return 0.03;
        return 0.25;
      }
      if (LOW_CATS.has(cat)) return FLOOR_RE.test(nm) ? 3.5 : (BENCH_RE.test(nm) ? 0.6 : 0.25);
      if (BOOK_CATS.has(cat)) return FLOOR_RE.test(nm) ? 0.10 : (SHELF_RE.test(nm) ? 3.2 : (TABLE_RE.test(nm) ? 2.4 : 0.9));
      if (VANITY_CATS.has(cat)) {
        if (/\b(blanket|towel)\b/i.test(nm)) return 2.2;
        return FLOOR_RE.test(nm) ? 0.06 : (TABLE_RE.test(nm) || SHELF_RE.test(nm) ? 2.4 : 1.0);
      }
      if (WARDROBE_CATS.has(cat)) {
        if (/\b(bottom|floor|rug|mat)\b/i.test(nm) && !/\b(blanket|towel|sand)\b/i.test(nm)) return 0.06;
        if (/\b(wardrobe|shelf|rack|bench|bed|sofa|vanity|table|blanket|towel)\b/i.test(nm)) return 2.8;
        return 0.9;
      }
      return 1.0;
    };
    // sức chứa ~ bề ngang^0.8 × chiều sâu^0.2: mặt bàn nhận nhiều hơn, kệ mỏng vẫn có phần xứng đáng
    const baseWeights = surfaces.map((s) => { const g = geom(s); return g.isHang ? 0 : Math.pow(g.width, 0.8) * Math.pow(g.depth, 0.2); });
    let hungCount = 0;
    const maxHung = hangIndices.length ? Math.min(8, Math.max(4, Math.round(total * 0.12))) : 0;
    items.forEach((it, i) => {
      const wantHang = hangIndices.length > 0 && hungCount < maxHung && HANGABLE_CATS.has(it.cat) && r() < 0.45;
      const realScale = REAL_SCALE[it.type] || 1;
      const baseSize = it.size * realScale;
      let best = null, bestScore = -1e9, fallback = null;
      const crowdFactor = (idx) => {
        const cap = surfaceCap[idx];
        return surfaceCount[idx] >= cap ? 0.06 : (1 - 0.68 * (surfaceCount[idx] / cap));
      };
      const wList = regions.map((idx) => baseWeights[idx] * surfaceBias(it.cat, surfaces[idx]) * crowdFactor(idx));
      const wSum = wList.reduce((a, b) => a + b, 0) || 1;
      let pick = r() * wSum, first = 0;
      while (first < regions.length - 1 && (pick -= wList[first]) > 0) first++;
      let region = wantHang ? hangIndices[hungCount % hangIndices.length] : regions[first];
      // Sắp thứ tự dự phòng theo độ hợp bề mặt × độ thoáng còn lại
      const orderedRegions = [regions[first]].concat(
        regions.filter((_, ri) => ri !== first).sort((a, b) =>
          (surfaceBias(it.cat, surfaces[b]) * crowdFactor(b)) - (surfaceBias(it.cat, surfaces[a]) * crowdFactor(a))
        )
      );
      const tryList = wantHang ? hangIndices.concat(orderedRegions) : orderedRegions;
      for (let k = 0; k < tryList.length && !best; k++) {
        const idx = tryList[k];
        const surface = surfaces[idx], g = geom(surface);
        const isHang = g.isHang && HANGABLE_CATS.has(it.cat);
        const isStandingBook = STANDING_BOOK_TYPES.has(it.type);
        const restBase = isHang ? 0 : (REST_ROT[it.type] || 0);
        const isTopDownFlat = !isHang && !isStandingBook && (TOP_DOWN_FLAT.has(it.type) || restBase !== 0);
        const isSoftFlat = !isHang && !isStandingBook && !isTopDownFlat && FLAT_LAY_CATS.has(it.cat);
        const isBookStack = !isStandingBook && (it.cat === 'books' || it.cat === 'notebooks');
        // Bám đúng độ dốc phối cảnh của mặt bàn/kệ + xoay nằm ngang các món vẽ chéo 30°–60° (REST_ROT); đồ đứng luôn đứng thẳng tự nhiên.
        const rot = isHang
          ? Math.round((r() - 0.5) * 4)
          : isStandingBook
            ? Math.round(g.slopeDeg * 0.42 + (r() - 0.5) * 2)
            : isBookStack
              ? Math.round(g.slopeDeg * (g.isShelf ? 0.72 : 0.56) + (r() - 0.5) * (g.isShelf ? 3 : 6))
              : isTopDownFlat
                ? Math.round(restBase + g.slopeDeg * (g.isShelf ? 0.85 : 0.72) + (r() - 0.5) * (g.isShelf ? 4 : 9))
                : isSoftFlat
                  ? Math.round(g.slopeDeg * (g.isShelf ? 0.75 : 0.60) + (r() - 0.5) * (g.isShelf ? 3 : 7))
                  : it.cat === 'shoes'
                    ? Math.round(g.slopeDeg * 0.62 + (r() - 0.5) * 4)
                    : Math.round(g.slopeDeg * (g.isShelf ? 0.28 : 0.14) + (r() - 0.5) * (g.isShelf ? 2 : 4));
        const offset = contactOffset(it.type, rot, isHang);
        // Ép phối cảnh thực tế: đồ 2D top-down nằm bệt tự nhiên (0.74–0.84); đồ đã vẽ 3/4 ép nhẹ giữ nguyên khối (0.90–0.96); đồ 3D đứng giữ 1.0.
        const flatScale = (isHang || isStandingBook) ? 1
          : isTopDownFlat ? (g.isShelf ? 0.74 : (g.midY < 880 ? 0.78 : 0.84))
          : isBookStack ? (g.isShelf ? 0.92 : 0.96)
          : isSoftFlat ? (g.isShelf ? 0.90 : 0.95)
          : 1;
        // Tỉ lệ phối cảnh theo chiều sâu phòng thật: kệ cao/tường sau nhỏ gọn (0.64–0.74), bàn giữa vừa (0.84–0.92), tiền cảnh rõ lớn (0.96–1.02).
        const shelfScale = g.isSill ? 0.80 : g.isGlass ? 0.84 : (g.isShelf ? 0.85 : 1.0);
        const depthScale = isHang ? 0.94 : (0.64 + 0.38 * clamp((g.midY - 260) / 1080, 0, 1)) * shelfScale;
        const visH = Math.max(0.32, (offset.y - offset.top) * flatScale);
        const visW = Math.max(0.45, offset.maxX - offset.minX);
        const maxByHeadroom = Number.isFinite(surfaceHeadroom[idx]) ? surfaceHeadroom[idx] / visH : Infinity;
        const maxByWidth = g.isHang ? Infinity : (g.width * (g.isShelf ? 0.76 : 0.84)) / visW;
        const surfMax = g.isSill ? Math.min(surface.maxSize, 82) : g.isGlass ? Math.min(surface.maxSize, 88) : g.isShelf ? Math.min(surface.maxSize, 96) : surface.maxSize;
        const size = Math.round(Math.max(44, Math.min(baseSize * depthScale, surfMax, maxByHeadroom, maxByWidth)));
        // Độ lún tiếp xúc thật vào lòng bề mặt: đồ 3/4 đặt trên nệm/cát/thảm lún êm (0.07–0.09), mặt bàn/sàn (0.048–0.068), kệ gỗ/kính vừa khít (0.028–0.036).
        const baseSink = isHang ? 0
          : (g.isShelf || g.isGlass) ? (isStandingBook ? 0.024 : (isTopDownFlat || isSoftFlat || isBookStack) ? 0.036 : 0.028)
          : g.isSoft ? (isTopDownFlat || isSoftFlat || isBookStack ? 0.088 : 0.068)
          : (isTopDownFlat || isSoftFlat || isBookStack || it.cat === 'shoes') ? 0.066 : 0.048;
        const surfType = isHang ? 'hung' : g.isGlass ? 'on-glass' : g.inShelf ? 'on-shelf' : g.isSoft ? 'on-soft' : '';
        const shadowW = Math.round(clamp(offset.footW * (g.isSoft ? 1.12 : g.isShelf ? 0.96 : isTopDownFlat ? 0.98 : 1.04), 0.34, 0.90) * 100);
        const shadowH = g.isSoft ? 14.0 : g.isGlass ? 8.0 : g.isShelf ? 8.5 : 11.5;
        const messySurface = !g.isShelf && !isHang;
        for (let t = 0; t < P.tries; t++) {
          const [contactX, contactY, frontEdgeY] = sampleContact(surface, size, g, idx, messySurface, t, offset);
          const maxSink = isHang ? 0 : g.isShelf ? Math.max(0.018, (frontEdgeY - contactY) / size * 0.72) : Math.max(0.025, (frontEdgeY - contactY) / size * 0.80);
          const sink = Math.min(baseSink, maxSink);
          const footY = isHang ? Math.min(-0.18, offset.y + 0.04) : Math.max(0.10, offset.y - sink);
          const x = contactX - offset.x * size, y = contactY - footY * size;
          let md = 1e9;
          for (let j = 0; j < i; j++) md = Math.min(md, Math.hypot(items[j].x - x, items[j].y - y));
          const cand = [x, y, contactY, contactX, size, footY, idx, rot, offset.x, isHang, flatScale, g.slopeDeg, g.inShelf, offset.y, shadowW, shadowH, surfType, isTopDownFlat];
          const topY = y + offset.top * size * flatScale;
          const visible = (isHang ? (y + size * 0.44 <= safeBottom && contactY >= safeTop) : (contactY <= safeBottom && topY >= safeTop)) &&
            x + offset.minX * size >= xMin && x + offset.maxX * size <= xMax;
          if (!visible) { if (!fallback) fallback = cand; continue; }
          // Kệ tủ/bệ cửa sổ: xếp rời nhau gọn gàng (tránh đè lên nhau); bàn/ghế rộng: trải đều thoáng mặt bàn, có khoảng thở tự nhiên.
          const score = messySurface
            ? (md < size * 0.50 ? md - 1100 : (md <= size * 1.08 ? 220 - Math.abs(md - size * 0.78) : 155 - md * 0.08))
            : (md < size * 0.70 ? md - 1200 : md);
          if (score > bestScore) { bestScore = score; best = cand; }
        }
        if (best) region = idx;
      }
      if (!best) { // hiếm: không bề mặt nào còn chỗ — giữ món trong khung nhìn thấy
        const [x, y, , , size, footY, idx, rot, ox, isHang, flatScale, slopeDeg, inShelf, trueBotY, shadowW, shadowH, surfType, isTopDownFlat] = fallback;
        const cx = clamp(x, xMin + size * 0.42, xMax - size * 0.42);
        const cy = clamp(y, safeTop + size * 0.42, safeBottom - Math.max(0.2, footY) * size);
        best = [cx, cy, cy + footY * size, cx + ox * size, size, footY, idx, rot, ox, isHang, flatScale, slopeDeg, inShelf, trueBotY, shadowW, shadowH, surfType, isTopDownFlat];
        region = idx;
      }
      const [x, y, contactY, contactX, size, footY, , rot, ox, isHang, flatScale, slopeDeg, inShelf, trueBotY, shadowW, shadowH, surfType, isTopDownFlat] = best;
      surfaceCount[region]++;
      if (isHang) hungCount++;
      it.rot = rot;
      it.hung = !!isHang;
      it.flat = flatScale;
      it.isFlat = !!isTopDownFlat;
      it.slope = Math.round(slopeDeg * 10) / 10;
      it.inShelf = !!inShelf;
      it.surfType = surfType;
      it.size = size;
      it.id = i; it.z = i + 1;
      it.x = Math.round(x); it.y = Math.round(y);
      // (sx, sy): điểm chạm (hoặc điểm móc treo) trong khung vuông không xoay (%). by = đáy thực của đồ để vẽ bóng tiếp xúc khít.
      it.sx = Math.round((0.5 + ox) * 1000) / 10;
      it.sy = Math.round((0.5 + footY) * 1000) / 10;
      it.by = Math.round((0.5 + trueBotY) * 1000) / 10;
      it.sw = shadowW;
      it.sh = shadowH;
      // Đồ treo trên thanh ngang tủ phía sau có độ sâu z ưu tiên đứng sau đồ đặt trên mặt bàn/ghế phía trước.
      it.support = { surface: region, x: contactX, y: isHang ? contactY + size * 0.35 : contactY };
      it.ox = it.x; it.oy = it.y; it.oz = it.z;
    });
    // Thứ tự lớp theo trục Y của điểm chạm: món nằm thấp hơn (gần người xem hơn) đè lên món phía sau.
    [...items].sort((a,b) => a.support.y-b.support.y || a.id-b.id).forEach((it,index) => { it.z = it.oz = index+1; });
    return {
      n, kind, sceneKind, worldWidth: fullW, worldHeight: WORLD_H,
      viewSpan: { xMin, xMax },
      surfaces, safe: { top: safeTop, bottom: safeBottom },
      scenePal: n === 1 ? 5 : (Math.floor((n - 1) / PLAY_ROOM_ORDER.length) + n - 1) % 6,
      pal: (n * 5 + Math.floor((n - 1) / 5)) % 6, cats, total, items,
      cap: P.cap,
      t3: Math.round(total * 2.6 + 15), t2: Math.round(total * 4.2 + 25),
    };
  }

  const contactCache = new Map();
  const contactPixels = new Map();
  function contactOffset(type, rotation, topAnchor = false) {
    const key = `${type}:${rotation}:${topAnchor ? 't' : 'b'}`;
    if (contactCache.has(key)) return contactCache.get(key);
    const mask = SN.itemMasks[type], side = mask.length;
    // Keep hit masks intact. Tiny detached atlas specks must not become feet.
    if (!contactPixels.has(type)) {
      const seen = new Set(), components = [];
      for (let y=0; y<side; y++) for (let x=0; x<side; x++) {
        const id=y*side+x;
        if (seen.has(id) || !((mask[y] >>> x) & 1)) continue;
        const component=[], queue=[id]; seen.add(id);
        for (let i=0; i<queue.length; i++) {
          const p=queue[i], px=p%side, py=Math.floor(p/side);
          component.push([px,py]);
          for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) {
            const nx=px+dx, ny=py+dy, next=ny*side+nx;
            if(nx<0 || nx>=side || ny<0 || ny>=side || seen.has(next) || !((mask[ny] >>> nx)&1)) continue;
            seen.add(next); queue.push(next);
          }
        }
        components.push(component);
      }
      const largest=Math.max(0,...components.map(c=>c.length));
      contactPixels.set(type,components.filter(c=>c.length>=Math.max(3,largest*.025)).flat());
    }
    const angle = rotation * Math.PI / 180;
    const pixels=contactPixels.get(type).map(([x,y])=>{
      const u=(x+.5)/side-.5, v=(y+.5)/side-.5;
      return {x:u*Math.cos(angle)-v*Math.sin(angle),y:u*Math.sin(angle)+v*Math.cos(angle)};
    });
    const top = Math.min(0, ...pixels.map((p) => p.y));
    const bottom = Math.max(0, ...pixels.map((p) => p.y));
    const minX = Math.min(0, ...pixels.map((p) => p.x));
    const maxX = Math.max(0, ...pixels.map((p) => p.x));
    if (topAnchor) {
      const head = pixels.filter((p) => p.y <= top + 1.5 / side);
      const offset = { x: head.length ? head.reduce((sum, p) => sum + p.x, 0) / head.length : 0, y: top, top, minX, maxX, footW: 0.68 };
      contactCache.set(key, offset);
      return offset;
    }
    const visH = Math.max(0.1, bottom - top);
    // Đáy tiếp xúc thật của đồ 3/4 nằm ở dải 22% dưới cùng (tránh chỉ bắt 1 góc nhọn phía trước làm lệch tâm & bóng quá nhỏ).
    const band = Math.max(2.0 / side, visH * 0.22);
    const feet = pixels.filter((p) => p.y >= bottom - band);
    let footMinX = minX, footMaxX = maxX;
    if (feet.length) {
      footMinX = Math.min(...feet.map((p) => p.x));
      footMaxX = Math.max(...feet.map((p) => p.x));
    }
    const footW = clamp(footMaxX - footMinX + 1.2 / side, 0.28, 0.90);
    const offset = { x: (footMinX + footMaxX) / 2, y: bottom, top, minX, maxX, footW };
    contactCache.set(key, offset);
    return offset;
  }

  class Engine {
    constructor(level) {
      this.lv = level;
      this.items = new Map();
      this.cells = new Map();
      this.cover = new Int16Array(COLS * ROWS);
      level.items.forEach((src) => { this.cells.set(src.id, paintedCells(src)); this.items.set(src.id, { ...src }); });
      this.scene = new Set(this.items.keys());
      this.tray = [];            // đồ lấy nhầm, theo thứ tự vào khay
      this.boxes = [null, null, null, null];
      this.slots = 3;            // ba hộp mở sẵn, hộp thứ tư có thể mở thêm
      this.traySlots = 5;        // số ô khay dùng được (tối đa 7)
      this.zTop = level.items.length + 1;
      this.r = rng(level.n * 31 + 5);
      this.blk = new Map();      // id bị đè -> danh sách id đang đè lên
      this.recalc();
      for (let s = 0; s < this.slots; s++) this.spawn(s);
    }

    recalc() {
      this.blk.clear();
      this.cover.fill(0);
      const topFirst = [...this.scene].sort((a, b) => this.items.get(b).z - this.items.get(a).z);
      for (const id of topFirst) {
        let covered = 0;
        const by = new Map();
        for (const cell of this.cells.get(id)) {
          const above = this.cover[cell];
          if (above) {
            covered++;
            by.set(above - 1, (by.get(above - 1) || 0) + 1);
          } else {
            this.cover[cell] = id + 1;
          }
        }
        if (covered >= COVER_CELLS) {
          this.blk.set(id, [...by.keys()].sort((a, b) => by.get(b) - by.get(a)));
        }
      }
    }
    isFree(id) { return this.scene.has(id) && !this.blk.has(id); }
    count(cat) {
      let n = 0;
      for (const id of this.scene) if (this.items.get(id).cat === cat) n++;
      for (const it of this.tray) if (it.cat === cat) n++;
      return n;
    }
    // số đồ của nhóm chưa có hộp nào nhận
    remaining(cat) {
      let n = this.count(cat);
      for (const b of this.boxes) if (b && b.cat === cat && b.state === 'open') n -= b.cap - b.count;
      return n;
    }
    openBoxFor(cat) { return this.boxes.findIndex((b) => b && b.state === 'open' && b.cat === cat && b.count < b.cap); }

    // Chọn nhóm cho hộp mới: ưu tiên nhóm đang nằm ở khay, rồi nhóm có nhiều đồ lấy được ngay.
    spawn(slot) {
      const cands = Object.keys(CATS).filter((c) => this.remaining(c) > 0);
      if (!cands.length) { this.boxes[slot] = null; return null; }
      const active = this.boxes.filter((b) => b && b.state === 'open').map((b) => b.cat);
      let best = null, bestS = -1e9, bestReach = 0;
      for (const c of cands) {
        let free = 0;
        for (const id of this.scene) if (!this.blk.has(id) && this.items.get(id).cat === c) free++;
        const inTray = this.tray.filter((it) => it.cat === c).length;
        // đồ đã có hộp khác cùng nhóm nhận thì không tính lại
        const reach = Math.min(this.remaining(c), free + inTray);
        const s = inTray * 5 + reach * 2 + this.r() - (active.includes(c) ? 100 : 0);
        if (s > bestS) { bestS = s; best = c; bestReach = reach; }
      }
      // Giới hạn theo số món đang lấy được để hộp không buộc người chơi nhặt sai nhóm chỉ để dỡ chồng đồ.
      const rem = this.remaining(best);
      const want = rem <= this.lv.cap + 2 ? rem : this.lv.cap;
      const box = { cat: best, cap: clamp(Math.min(want, bestReach), 1, rem), count: 0, state: 'open' };
      this.boxes[slot] = box;
      return box;
    }
    // Hộp vừa tới hút các món cùng nhóm đang nằm ở khay.
    absorb(slot) {
      const b = this.boxes[slot], ids = [];
      if (!b) return ids;
      for (let i = 0; i < this.tray.length && b.count < b.cap; ) {
        if (this.tray[i].cat === b.cat) { ids.push(this.tray[i].id); this.tray.splice(i, 1); b.count++; } else i++;
      }
      if (b.count >= b.cap) b.state = 'closing';
      return ids;
    }

    tap(id) {
      if (!this.scene.has(id)) return null;
      if (this.blk.has(id)) return { type: 'blocked', by: this.blk.get(id) };
      const it = this.items.get(id);
      const slot = this.openBoxFor(it.cat);
      if (slot < 0 && this.tray.length >= this.traySlots) return { type: 'full' };
      this.scene.delete(id);
      this.recalc();
      if (slot >= 0) {
        const b = this.boxes[slot];
        b.count++;
        if (b.count >= b.cap) b.state = 'closing';
        return { type: 'box', slot, done: b.state === 'closing' };
      }
      this.tray.push(it);
      return { type: 'tray', index: this.tray.length - 1 };
    }

    // Gọi sau khi hộp đầy đã đóng xong: thay hộp mới, hút đồ từ khay, rồi dọn bớt một món khỏi khay.
    replace(slot) {
      this.boxes[slot] = null;
      const box = this.spawn(slot);
      const absorbed = this.absorb(slot);
      let tossed = null;
      if (this.tray.length) {
        const it = this.tray.shift();
        it.z = ++this.zTop;
        this.scene.add(it.id);
        this.recalc();
        tossed = it.id;
      }
      return { box, absorbed, tossed };
    }

    unlockBox() {
      if (this.slots >= 4) return null;
      this.slots = 4;
      const box = this.spawn(3);
      return { box, absorbed: this.absorb(3) };
    }
    unlockTray() { if (this.traySlots >= 7) return false; this.traySlots++; return true; }

    hint() {
      const want = this.boxes.filter((b) => b && b.state === 'open' && b.count < b.cap).map((b) => b.cat);
      const free = [...this.scene].filter((id) => !this.blk.has(id)).sort((a, b) => this.items.get(b).z - this.items.get(a).z);
      const direct = free.find((id) => want.includes(this.items.get(id).cat));
      if (direct !== undefined) return direct;
      // không có món đúng nhóm nào lấy được: chỉ món đang đè lên món đúng nhóm
      let pick = null, depth = 1e9;
      for (const [id, by] of this.blk) {
        if (!want.includes(this.items.get(id).cat)) continue;
        const f = by.filter((b) => !this.blk.has(b));
        if (f.length && by.length < depth) { depth = by.length; pick = f[0]; }
      }
      if (pick !== null) return pick;
      return free.length ? free[0] : null;
    }
    magnet() {
      let slot = -1, room = 0;
      this.boxes.forEach((b, i) => { if (b && b.state === 'open' && b.cap - b.count > room) { room = b.cap - b.count; slot = i; } });
      if (slot < 0) return null;
      const b = this.boxes[slot];
      const ids = [...this.scene].filter((id) => this.items.get(id).cat === b.cat)
        .sort((x, y) => (this.blk.has(x) - this.blk.has(y)) || this.items.get(y).z - this.items.get(x).z)
        .slice(0, Math.min(3, room));
      if (!ids.length) return null;
      ids.forEach((id) => { this.scene.delete(id); b.count++; });
      if (b.count >= b.cap) b.state = 'closing';
      this.recalc();
      return { slot, ids, done: b.state === 'closing' };
    }
    undo() {
      if (!this.tray.length) return null;
      const it = this.tray.pop();
      this.scene.add(it.id);
      this.recalc();
      return it.id;
    }
    revive() {
      const ids = this.tray.map((it) => it.id);
      this.tray.forEach((it) => { it.z = ++this.zTop; this.scene.add(it.id); });
      this.tray = [];
      this.recalc();
      return ids;
    }

    closing() { return this.boxes.some((b) => b && b.state === 'closing'); }
    isWin() { return this.scene.size === 0 && this.tray.length === 0; }
    isFail() { return this.tray.length >= this.traySlots && !this.closing(); }
  }

  SN.core = { rng, TYPES, CATS, CAT_TYPES, ROOMS, ROOM_ORDER, TOTAL_LEVELS, WORLD_W, WORLD_H, kindOf, sceneKindOf, genLevel, Engine, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
