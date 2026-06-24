import https from 'https';

const queries = [
  { key: 'espira', q: 'copper wire coil' },
  { key: 'solenoide', q: 'solenoid' },
  { key: 'motor', q: 'electric motor' },
  { key: 'valvula', q: 'solenoid valve' },
  { key: 'mri', q: 'mri scanner' },
  { key: 'cerradura', q: 'magnetic lock' },
  { key: 'timbre', q: 'electric bell' },
  { key: 'arrancador', q: 'starter motor' },
  { key: 'altavoz', q: 'audio speaker cone' },
  { key: 'generador', q: 'wind turbine' },
  { key: 'transformador', q: 'pole transformer' },
  { key: 'cargador', q: 'wireless induction charger' }
];

async function fetchAPI(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'CoolApp/1.0 (https://example.com)' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', () => resolve({}));
  });
}

(async () => {
   for (let obj of queries) {
      // 1. Search for pages
      const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(obj.q)}&utf8=&format=json`;
      const searchData = await fetchAPI(searchUrl);
      if (searchData.query && searchData.query.search && searchData.query.search.length > 0) {
          // get the first one that is a jpg or png
          const item = searchData.query.search.find(s => s.title.toLowerCase().endsWith('.jpg') || s.title.toLowerCase().endsWith('.png'));
          if (!item) {
             console.log(`${obj.key}: "NO_IMAGE",`); continue;
          }
          const title = item.title;
          // 2. Get image info
          const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json`;
          const infoData = await fetchAPI(infoUrl);
          const pages = infoData.query.pages;
          const pageId = Object.keys(pages)[0];
          if (pages[pageId].imageinfo) {
             console.log(`${obj.key}: "${pages[pageId].imageinfo[0].url}",`);
          } else {
             console.log(`${obj.key}: "NO_INFO ${title}",`);
          }
      } else {
          console.log(`${obj.key}: "NOT FOUND",`);
      }
   }
})();
