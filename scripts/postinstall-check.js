const fs = require('fs');

const skipPostinstall = process.env.npm_config_skip_postinstall === 'true';

if (fs.existsSync('setupHooks.js') && !skipPostinstall) {
	require('./setupHooks.js');
} else {
	console.log('Skipping postinstall');
}
