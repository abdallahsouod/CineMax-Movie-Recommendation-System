const pool = require('../config/db');

async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log('MySQL Database Connected Successfully!');

        connection.release();
        await pool.end();

    } catch (error) {
        console.error('Database Connection Failed:', error.message);
        process.exit(1);
    }
}

testConnection();