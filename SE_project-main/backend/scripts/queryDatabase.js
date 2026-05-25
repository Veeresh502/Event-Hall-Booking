const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
});

const query = process.argv[2];

if (!query) {
    console.log('\nUsage: node scripts/queryDatabase.js "SELECT * FROM table_name"');
    console.log('\nPopulating list of tables...');
    db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
        if (err) {
            console.error(err);
        } else {
            console.log('\nAvailable Tables:');
            console.table(tables);
        }
        db.close();
    });
} else {
    console.log(`\nExecuting: ${query}\n`);
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error executing query:', err.message);
        } else {
            if (rows.length === 0) {
                console.log('No results found.');
            } else {
                console.table(rows);
            }
        }
        db.close();
    });
}
