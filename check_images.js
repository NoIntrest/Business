const https = require('https');

const ids = [
  '1612927601601-6638404737ce',
  '1603133872878-684f208fb84b',
  '1589302168068-964664d93cb0',
  '1631515243349-e0cb75fb8d3a',
  '1576107232684-1279f390859f',
  '1534080564583-6be75777b70a',
  '1628840042765-356cda07504e',
  '1566576721346-d4a3b4eaeb55',
  '1562967914-608f82629710',
  '1582169505937-b9992bd01ed9',
  '1604908176997-125f25cc6f3d',
  '1472476443507-c7a5948772fc',
  '1601050690597-df0568f70950' // samosa/indian snack
];

async function check() {
  for (let id of ids) {
    await new Promise(resolve => {
      https.get(`https://images.unsplash.com/photo-${id}?w=10`, (res) => {
        console.log(`${id}: ${res.statusCode}`);
        res.resume();
        resolve();
      });
    });
  }
}

check();
