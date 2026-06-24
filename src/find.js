const https = require('https');
const queries = ['copper wire coil', 'solenoid', 'doorbell', 'loudspeaker', 'power transformer pole', 'electric motor', 'mri scanner', 'wind turbine', 'wireless charger'];

function search(query) {
  return new Promise((resolve) => {
    https.get(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=1`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
         try {
           const json = JSON.parse(data);
           if (json.results && json.results.length > 0) {
             resolve(json.results[0].id);
           } else {
             resolve('not found');
           }
         } catch(e) {
           resolve('error');
         }
      });
    });
  });
}

(async () => {
   for (let q of queries) {
      let id = await search(q);
      console.log(q + " -> " + id);
   }
})();
