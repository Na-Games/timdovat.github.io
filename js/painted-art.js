/* Painted objects share exact silhouettes between selection and overlap detection. */
(function () {
  'use strict';
  const SN = window.SN;
  const vectorItem = SN.art.item;
  const vectorIcon = SN.art.icon;
  const entries = new Map();
  const loaded = new Set();
  const iconTypes = ['gear','coin','clock','search','undo','magnet','crate','slotOpen','close','check','plus','heart','star','home','retry','play'];
  SN.paintedSheets.forEach(sheet => sheet.types.forEach((type,index) => entries.set(type,{sheet,index})));
  const iconSheet = {file:'assets/interface-icons.png',cols:4,rows:4,types:iconTypes};
  const ASSET_VER = '?v=2';
  function sprite(sheet,index,cssClass='') {
    const cellWidth = sheet.width / sheet.cols;
    const cellHeight = sheet.height / sheet.rows;
    const x = index % sheet.cols * cellWidth;
    const row = Math.floor(index / sheet.cols);
    const iconBounds = [[0,108],[108,100],[210,90],[298,102]];
    const y = cssClass === 'ic' ? iconBounds[row][0] * sheet.height / 400 : row * cellHeight;
    const height = cssClass === 'ic' ? iconBounds[row][1] * sheet.height / 400 : cellHeight;
    return `<svg class="${cssClass}" viewBox="${x} ${y} ${cellWidth} ${height}" preserveAspectRatio="${cssClass === 'ic' ? 'xMidYMid meet' : 'none'}" style="overflow:hidden" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><image href="${sheet.file}${ASSET_VER}" width="${sheet.width}" height="${sheet.height}" preserveAspectRatio="none"/></svg>`;
  }
  SN.art.item = function(type,col) {
    const entry = entries.get(type);
    return entry && loaded.has(entry.sheet.file) ? sprite(entry.sheet,entry.index) : vectorItem(type,col);
  };
  SN.art.icon = function(name,inGame=false) {
    const index = iconTypes.indexOf(name);
    return inGame && index >= 0 && loaded.has(iconSheet.file) ? sprite(iconSheet,index,'ic') : vectorIcon(name,inGame);
  };
  function loadSheet(sheet) {
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => {
        sheet.width = image.naturalWidth;
        sheet.height = image.naturalHeight;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 32;
          const ctx = canvas.getContext('2d', {willReadFrequently:true});
          sheet.types.forEach((type,index) => {
            ctx.clearRect(0,0,32,32);
            ctx.drawImage(image,index%sheet.cols*image.width/sheet.cols,Math.floor(index/sheet.cols)*image.height/sheet.rows,image.width/sheet.cols,image.height/sheet.rows,0,0,32,32);
            const pixels = ctx.getImageData(0,0,32,32).data;
            const mask = Array.from({length:32},(_,y) => {
              let row=0;
              for(let x=0;x<32;x++) if(pixels[(y*32+x)*4+3]>=192) row|=1<<x;
              return row>>>0;
            });
            if(mask.some(Boolean) && sheet !== iconSheet) SN.itemMasks[type]=mask;
          });
        } catch (error) {
          // Packaged file previews use the precomputed image silhouettes.
        }
        loaded.add(sheet.file);
        resolve();
      };
      image.onerror = () => resolve();
      image.src = sheet.file + ASSET_VER;
    });
  }
  let ready;
  SN.art.ready = function() {
    return ready ||= Promise.all([...SN.paintedSheets,iconSheet].map(loadSheet));
  };
})();
