const fetch = require('node-fetch');

(async () => {
    const headers = { 'x-apisports-key': 'b3a090d46305428a1fae674a0c7fc64a' };
    
    // Test teams
    const teamRes = await fetch('https://v3.football.api-sports.io/teams?search=samsunspor', { headers });
    const teamData = await teamRes.json();
    const teamId = teamData.response[0].team.id;
    console.log('Team ID:', teamId);

    // Test players endpoint
    const playersRes = await fetch('https://v3.football.api-sports.io/players?team=' + teamId + '&season=2024&page=1', { headers });
    const playersData = await playersRes.json();
    console.log('Players 2024 count:', playersData.response ? playersData.response.length : 0);

    const playersRes2 = await fetch('https://v3.football.api-sports.io/players?team=' + teamId + '&season=2025&page=1', { headers });
    const playersData2 = await playersRes2.json();
    console.log('Players 2025 count:', playersData2.response ? playersData2.response.length : 0);
    
    // Look at first player in 2024
    if (playersData.response && playersData.response.length > 0) {
        const p = playersData.response[0].player;
        console.log('Player ID from /players:', p.id, 'Nationality:', p.nationality);
    }

    // Test squads endpoint
    const squadRes = await fetch('https://v3.football.api-sports.io/players/squads?team=' + teamId, { headers });
    const squadData = await squadRes.json();
    console.log('Squad count:', squadData.response && squadData.response[0] ? squadData.response[0].players.length : 0);
    
    if (squadData.response && squadData.response[0] && squadData.response[0].players.length > 0) {
        const p = squadData.response[0].players[0];
        console.log('Player ID from /squads:', p.id, 'Name:', p.name);
    }

})();
