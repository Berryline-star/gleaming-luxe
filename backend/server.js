const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/database');

dotenv.config();

const app = express();

connectDB();

app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Gleaming Luxe API',
        version: '1.0.0',
        database: 'SQLite',
        endpoints: {
            bookings: '/api/bookings',
            health: '/health'
        }
    });
});

app.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'OK',
        database: 'SQLite Connected'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════╗
║   ��� Gleaming Luxe API Running           ║
║   Port: ${PORT}                              
║   Database: SQLite                        
║   URL: http://localhost:${PORT}          
╚═══════════════════════════════════════════╝
    `);
});
