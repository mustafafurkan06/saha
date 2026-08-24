const ApiFootball = require('./backend/api-football.js');

(async () => {
    try {
        let result = await ApiFootball.getSquad('samsunspor', { searchOnly: true });
        console.log(JSON.stringify(result, null, 2));
    } catch(e) {
        console.log('HATA:', e.message);
    }
})();
