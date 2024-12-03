import express from 'express';
import cors from 'cors';
import pkg from 'pg';
const { Pool } = pkg;
import bodyParser from 'body-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'store',
  password: 'secret',
  port: 5432,
});

// Check database connection
const checkDatabaseConnection = async () => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('Connection successful! Server time:', res.rows[0].now);
  } catch (err) {
    console.error('Error connecting to the database:', err.stack);
  }
};

checkDatabaseConnection();

// Login route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    // Query the database for the user based on email
    const userResult = await pool.query('SELECT * FROM admintable WHERE username = $1', [username]);

    // Check if the user exists
    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    // Check the password
    const validPassword = await bcrypt.compare(password, user.password);  // Ensure this matches your database column
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    // Generate JWT token
    const token = jwt.sign({ email: user.username }, 'your_jwt_secret_key', { expiresIn: '1h' }); // Use the correct field for email
    res.json({ token });
  } catch (err) {
    console.error('Error in /login route:', err);  // Log error details for debugging
    res.status(500).send('Server error');
  }
});

app.get('/get_table_names', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `);
    
    res.json(result.rows); // Send the list of table names as a JSON response
  } catch (err) {
    console.error('Error fetching table names:', err);
    res.status(500).json({ message: 'Error fetching table names' });
  }
});

app.get('/get_metrics', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM pg_stat_activity WHERE state = 'active') AS active_sessions,
        (SELECT COUNT(*) FROM pg_stat_activity WHERE state = 'idle') AS idle_sessions,
        (xact_commit + xact_rollback) AS total_transactions,
        xact_commit,
        xact_rollback,
        tup_inserted,
        tup_updated,
        tup_deleted,
        tup_fetched,
        tup_returned,
        blks_read,
        blks_hit
      FROM pg_stat_database 
      WHERE datname = 'store';
    `);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching metrics:', err);
    res.status(500).json({ message: 'Error fetching metrics' });
  }
});



// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
