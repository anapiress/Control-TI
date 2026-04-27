const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const equipmentRoutes = require('./routes/equipment.routes');
const movementRoutes = require('./routes/movement.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const userRoutes = require('./routes/user.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/equipments', equipmentRoutes);
app.use('/movements', movementRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/users', userRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'API funcionando' });
});

module.exports = app;