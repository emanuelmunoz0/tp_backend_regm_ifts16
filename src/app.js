const express = require('express');
const morgan = require('morgan');
const peritosRoutes = require('./routes/peritos.routes');
const notFound = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());
app.use(morgan(':method :url :status :response-time ms'));
app.use('/api/v1/peritos', peritosRoutes);
app.use(notFound);
app.use(errorMiddleware);

module.exports = app;