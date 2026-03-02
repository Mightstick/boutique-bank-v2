const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 1. Middlewares (Allows your HTML to talk to this Server)
app.use(cors());
app.use(express.json());

// 2. The Bank Vault Connection (PostgreSQL)
// IMPORTANT: Change 'YOUR_PASSWORD' to the one you set in pgAdmin!
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'boutique_pay', // The database name we created
  password: '081291', 
  port: 5432,
});

// 3. Test the connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.log("❌ Database Connection Error:", err.message);
  } else {
    console.log("✅ Bank Vault (Postgres) is connected and ready!");
  }
});

// 4. SIGNUP ROUTE: Saves a new user to the Database
app.post('/api/signup', async (req, res) => {
  const { full_name, phone, pin } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO users (full_name, phone, pin, balance) VALUES ($1, $2, $3, $4) RETURNING *",
      [full_name, phone, pin, 0.00] // Starts new users with 0 balance
    );
    
    console.log(`👤 New User Registered: ${full_name}`);
    res.json({ success: true, user: result.rows[0] });

  } catch (err) {
    console.error("❌ Signup Error:", err.message);
    res.status(500).json({ success: false, message: "Phone number already exists or Database error." });
  }
});

// 5. LOGIN ROUTE: Checks if user exists in the Database
// --- LOGIN ROUTE ---
app.post('/api/login', async (req, res) => {
    const { phone, pin } = req.body;

    try {
        // We look for a user where BOTH phone and pin match
        const result = await pool.query(
            "SELECT * FROM users WHERE phone = $1 AND pin = $2",
            [phone, pin]
        );

        if (result.rows.length > 0) {
            // Found them!
            res.json({ success: true, user: result.rows[0] });
        } else {
            // Not found
            res.json({ success: false, message: "Invalid Phone or PIN" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Database Error" });
    }
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Boutique Bank Server running on http://localhost:${PORT}`);
});