const fetch = require('node-fetch');
async function test() {
  const url = 'https://v3.football.api-sports.io/players?team=645&season=2024';
  const res = await fetch(url, { headers: { 'x-apisports-key': 'a8cc60ec2f451f413614972c8c310b31' }});
  const data = await res.json();
  console.log(JSON.stringify(data.response[0], null, 2));
}
test();
