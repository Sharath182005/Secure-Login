const { createApp } = require('./app');
const config = require('./config');

const app = createApp();

app.listen(config.PORT, () => {
  console.log(`Secure auth server running on http://localhost:${config.PORT}`);
});
