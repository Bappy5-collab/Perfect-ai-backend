const fs = require('fs');
const path = require('path');

// Paths
const hookSource = path.resolve(__dirname, './hooks/pre-commit');
const hookDestination = path.resolve(__dirname, '../.git/hooks/pre-commit');

console.log('hookSource', hookSource)
console.log('hookDestination', hookDestination)

// Ensure .git/hooks exists
if (!fs.existsSync(path.dirname(hookDestination))) {
    console.error('Error: .git/hooks directory does not exist. Is this a Git repository?');
    process.exit(1);
}

// Copy the hook
try {
    fs.copyFileSync(hookSource, hookDestination);
    fs.chmodSync(hookDestination, '755'); // Make it executable
    console.log('Pre-commit hook successfully set up!');
} catch (error) {
    console.error('Error setting up pre-commit hook:', error.message);
    process.exit(1);
}
