const pool = require('../config/db');

async function inspectSchema() {
    try {
        const [tables] = await pool.query('SHOW TABLES');

        console.log('Database Tables:');

        for (const row of tables) {
            const tableName = Object.values(row)[0];

            console.log(`\n--- ${tableName} ---`);

            const [columns] = await pool.query(
                `DESCRIBE \`${tableName}\``
            );

            console.table(columns);
        }

    } catch (error) {
        console.error('Schema Inspection Failed:', error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

inspectSchema();