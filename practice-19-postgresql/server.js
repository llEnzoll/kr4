const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// ТОЛЬКО ОДИН pool — проверьте, что нет второго объявления!
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'userdb',
    password: process.env.DB_PASSWORD || '123456',  // ваш пароль
    port: process.env.DB_PORT || 5432,
});

// Проверка подключения
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Ошибка подключения:', err.message);
    } else {
        console.log('✅ Подключено к PostgreSQL');
        release();
    }
});

//  CRUD МАРШРУТЫ 

// POST /api/users
app.post('/api/users', async (req, res) => {
    const { first_name, last_name, age } = req.body;
    
    if (!first_name || !last_name) {
        return res.status(400).json({ error: 'first_name и last_name обязательны' });
    }
    
    try {
        const result = await pool.query(
            'INSERT INTO users (first_name, last_name, age) VALUES ($1, $2, $3) RETURNING *',
            [first_name, last_name, age]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка создания пользователя' });
    }
});

// GET /api/users
app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка получения пользователей' });
    }
});

// GET /api/users/:id
app.get('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка получения пользователя' });
    }
});

// PATCH /api/users/:id
app.patch('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, age } = req.body;
    
    try {
        const checkResult = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
        if (checkResult.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        const updates = [];
        const values = [];
        let idx = 1;
        
        if (first_name !== undefined) {
            updates.push(`first_name = $${idx++}`);
            values.push(first_name);
        }
        if (last_name !== undefined) {
            updates.push(`last_name = $${idx++}`);
            values.push(last_name);
        }
        if (age !== undefined) {
            updates.push(`age = $${idx++}`);
            values.push(age);
        }
        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        
        if (updates.length === 1) {
            return res.status(400).json({ error: 'Нет данных для обновления' });
        }
        
        values.push(id);
        const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`;
        
        const result = await pool.query(query, values);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка обновления пользователя' });
    }
});

// DELETE /api/users/:id
app.delete('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка удаления пользователя' });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 Сервер: http://localhost:${PORT}`);
    console.log(`📋 POST   /api/users`);
    console.log(`📋 GET    /api/users`);
    console.log(`📋 GET    /api/users/:id`);
    console.log(`📋 PATCH  /api/users/:id`);
    console.log(`📋 DELETE /api/users/:id`);
});