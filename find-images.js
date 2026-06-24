const https = require('https');

const search = (query) => {
  return new Promise((resolve) => {
    https.get(`https://unsplash.com/napi/search/photos?query=${query}&per_page=1`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
         try {
           const json = JSON.parse(data);
           if (json.results && json.results.length > 0) {
             resolve(json.results[0].urls.raw);
           } else {
             resolve('not found');
           }
         } catch(e) {
           resolve('error');
         }
      });
    });
  });
};

async function run() {
  const q = ['copper wire coil', 'solenoid', 'doorbell', 'loudspeaker', 'wooden power pole transformer', 'electric motor', 'mri machine scanner', 'wind turbine generator', 'wireless charger pad'];
  for (const query of q) {
      const url = await search(query);
      console.log(`${Math.random().toString(36).substring(7)} \t${query}:`, url);
  }
}
run();
