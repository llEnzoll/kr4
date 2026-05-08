const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// Подключение
mongoose.connect('mongodb://localhost:27017/userdb')
    .then(() => console.log('✅ MongoDB подключен'))
    .catch(err => console.error('❌ Ошибка MongoDB:', err));

// Схема
const userSchema = new mongoose.Schema({
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    age: { type: Number },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// POST - создать
app.post('/api/users', async (req, res) => {
    console.log('📝 POST /api/users', req.body);
    try {
        const user = new User(req.body);
        await user.save();
        res.status(201).json(user);
    } catch (err) {
        console.error('Ошибка:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET - все
app.get('/api/users', async (req, res) => {
    console.log('📋 GET /api/users');
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        console.error('Ошибка:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET - один
app.get('/api/users/:id', async (req, res) => {
    console.log('🔍 GET /api/users/:id', req.params.id);
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
        res.json(user);
    } catch (err) {
        console.error('Ошибка:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// PATCH - обновить
app.patch('/api/users/:id', async (req, res) => {
    console.log('✏️ PATCH /api/users/:id', req.params.id, req.body);
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updated_at: Date.now() },
            { new: true, runValidators: true }
        );
        if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
        res.json(user);
    } catch (err) {
        console.error('Ошибка PATCH:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// DELETE - удалить
app.delete('/api/users/:id', async (req, res) => {
    console.log('🗑️ DELETE /api/users/:id', req.params.id);
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
        res.status(204).send();
    } catch (err) {
        console.error('Ошибка DELETE:', err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 Сервер: http://localhost:${PORT}`);
    console.log(`📋 POST   /api/users   - создать`);
    console.log(`📋 GET    /api/users   - все`);
    console.log(`📋 GET    /api/users/:id - один`);
    console.log(`📋 PATCH  /api/users/:id - обновить`);
    console.log(`📋 DELETE /api/users/:id - удалить\n`);
});
