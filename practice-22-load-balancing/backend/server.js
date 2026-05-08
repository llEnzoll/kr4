const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const SERVER_ID = process.env.SERVER_ID || 'unknown';

app.get('/', (req, res) => {
    console.log(`📨 Запрос обработан сервером ${SERVER_ID} на порту ${PORT}`);
    res.json({
        server: `backend-${SERVER_ID}`,
        port: PORT,
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', server: SERVER_ID });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Сервер ${SERVER_ID} запущен на порту ${PORT}`);
});
