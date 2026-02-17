const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware (helps process data)
app.use(cors());
app.use(express.json());

// Create database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.log('Database connection failed!', err);
    } else {
        console.log('Database connected successfully!');
    }
});

// ========== API ROUTES (CRUD Operations) ==========

// 1. CREATE - Add new employee
app.post('/api/employees', (req, res) => {
    const { first_name, last_name, email, department, salary, hire_date } = req.body;
    
    const sql = 'INSERT INTO employees (first_name, last_name, email, department, salary, hire_date) VALUES (?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [first_name, last_name, email, department, salary, hire_date], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(201).json({ message: 'Employee added!', id: result.insertId });
        }
    });
});

// 2. READ - Get all employees
app.get('/api/employees', (req, res) => {
    const sql = 'SELECT * FROM employees ORDER BY id DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(results);
        }
    });
});

// 3. READ - Get single employee by ID
app.get('/api/employees/:id', (req, res) => {
    const sql = 'SELECT * FROM employees WHERE id = ?';
    
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.length === 0) {
            res.status(404).json({ error: 'Employee not found' });
        } else {
            res.json(result[0]);
        }
    });
});

// 4. UPDATE - Update employee
app.put('/api/employees/:id', (req, res) => {
    const { first_name, last_name, email, department, salary, hire_date } = req.body;
    const sql = 'UPDATE employees SET first_name=?, last_name=?, email=?, department=?, salary=?, hire_date=? WHERE id=?';
    
    db.query(sql, [first_name, last_name, email, department, salary, hire_date, req.params.id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Employee not found' });
        } else {
            res.json({ message: 'Employee updated!' });
        }
    });
});

// 5. DELETE - Delete employee
app.delete('/api/employees/:id', (req, res) => {
    const sql = 'DELETE FROM employees WHERE id = ?';
    
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Employee not found' });
        } else {
            res.json({ message: 'Employee deleted!' });
        }
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});