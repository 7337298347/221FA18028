const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { nanoid } = require('nanoid');
const validUrl = require('validator').isURL;

// Let's get this thing running
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Just store everything in memory. It's simple.
// It will get wiped if the server restarts, but that's fine for now.
const urls = {}; 
const users = {}; 

// --- User Stuff ---

// Make a new account
app.post('/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Need a username and password' });
    }
    if (users[username]) {
        return res.status(400).json({ error: 'User already exists' });
    }

    users[username] = { password: password };
    console.log('New user created:', username);
    res.json({ message: 'You are registered!' });
});

// Log in
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users[username];

    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Wrong username or password' });
    }

    // Give them a simple token to prove they're logged in
    const token = 'token-' + nanoid(); // Prefix to make it obvious
    users[username].token = token;
    res.json({ token: token });
});


// --- URL Stuff ---

// Middleware to check if the user is logged in
function checkAuth(req, res, next) {
    const token = req.headers['authorization'];
    
    // Find if any user has this token
    const userIsLoggedIn = Object.values(users).some(u => u.token === token);

    if (!userIsLoggedIn) {
        return res.status(401).json({ error: 'You need to be logged in' });
    }
    next(); // They're good, continue.
}

// Make a new short URL
app.post('/shorten', checkAuth, (req, res) => {
    const { url } = req.body;
    
    if (!validUrl(url)) {
        return res.status(400).json({ error: 'That URL is not valid' });
    }

    const shortCode = nanoid(7); // 7 characters should be enough
    urls[shortCode] = { original: url, clicks: 0 };
    
    console.log(`New URL: ${shortCode} -> ${url}`);
    res.json({ shortUrl: `http://localhost:3000/${shortCode}` });
});

// The main redirect link
app.get('/:code', (req, res) => {
    const code = req.params.code;
    const entry = urls[code];

    if (entry) {
        entry.clicks++;
        console.log(`Redirecting ${code} to ${entry.original}, click count: ${entry.clicks}`);
        res.redirect(entry.original);
    } else {
        res.status(404).send('This link does not exist.');
    }
});

// Get stats for a link
app.get('/stats/:code', checkAuth, (req, res) => {
    const code = req.params.code;
    const entry = urls[code];

    if (entry) {
        res.json(entry);
    } else {
        res.status(404).json({ error: 'Not found' });
    }
});


// Start the server!
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});

