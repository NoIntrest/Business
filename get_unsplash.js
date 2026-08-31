const https = require('https');

function searchUnsplash(query) {
  return new Promise((resolve, reject) => {
    https.get(`https://unsplash.com/s/photos/${encodeURIComponent(query)}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const matches = [...data.matchAll(/href="\/photos\/[^"]+-([a-zA-Z0-9_]{11})"/g)];
        if (matches.length > 0) {
          resolve(matches.map(m => m[1]));
        } else {
          resolve([]);
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log("Maggi:", await searchUnsplash('maggi-noodles'));
  console.log("Biryani:", await searchUnsplash('biryani'));
  console.log("Kathi Roll:", await searchUnsplash('kathi-roll'));
  console.log("French Fries:", await searchUnsplash('french-fries-masala'));
  console.log("Sandwich:", await searchUnsplash('cheese-sandwich'));
  console.log("Fried Chicken:", await searchUnsplash('fried-chicken-popcorn'));
}

run();
