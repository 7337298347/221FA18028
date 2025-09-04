import React, { useState } from 'react';
import axios from 'axios';

// This is the whole app in one file.
export default function App() {
    // A bunch of state variables to hold all the input values
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState('');
    const [url, setUrl] = useState('');
    const [shortUrl, setShortUrl] = useState('');
    const [code, setCode] = useState('');
    const [stats, setStats] = useState(null);

    // --- Functions to talk to the backend ---

    async function handleRegister() {
        try {
            await axios.post('http://localhost:3000/register', { username, password });
            alert('Success! You can now log in.');
        } catch (err) {
            alert('Error: ' + err.response.data.error);
        }
    }

    async function handleLogin() {
        try {
            const res = await axios.post('http://localhost:3000/login', { username, password });
            setToken(res.data.token); // Save the token we got back
            alert('Logged in!');
        } catch (err) {
            alert('Error: ' + err.response.data.error);
        }
    }

    async function handleShorten() {
        if (!url) {
            alert('Please enter a URL to shorten.');
            return;
        }
        try {
            const res = await axios.post('http://localhost:3000/shorten', { url }, {
                headers: { 'Authorization': token }
            });
            setShortUrl(res.data.shortUrl);
        } catch (err) {
            alert('Error: ' + err.response.data.error);
        }
    }

    async function handleGetStats() {
        try {
            const res = await axios.get(`http://localhost:3000/stats/${code}`, {
                headers: { 'Authorization': token }
            });
            setStats(res.data); // Save the stats to show them
        } catch (err) {
            alert('Error: ' + err.response.data.error);
        }
    }
    
    // --- The HTML part ---

    const pageStyles = {
        fontFamily: 'Arial, sans-serif',
        maxWidth: '500px', // Changed from width to maxWidth
        width: '90%',      // Use a percentage for flexibility
        margin: '20px auto', // Reduced top margin
        padding: '20px',
        border: '1px solid #ccc',
        borderRadius: '5px',
        boxSizing: 'border-box' // Ensures padding is included in the width
    };

    const sectionStyles = {
        marginBottom: '30px',
        borderTop: '1px solid #eee',
        paddingTop: '20px'
    };

    const inputStyles = {
        display: 'block',
        width: '95%', // This was already responsive, which is good!
        padding: '8px',
        marginBottom: '10px'
    };

    return (
        <div style={pageStyles}>
            <h1>URL Shortener</h1>
            
            {/* Show login form if not logged in, otherwise show the main app */}
            {!token ? (
                <div>
                    <h3>Login or Register</h3>
                    <input style={inputStyles} placeholder="Username" onChange={e => setUsername(e.target.value)} />
                    <input style={inputStyles} type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
                    <button onClick={handleRegister}>Register</button>
                    <button onClick={handleLogin} style={{ marginLeft: '10px' }}>Login</button>
                </div>
            ) : (
                <div>
                    <p><strong>Logged in!</strong></p>
                    <div style={sectionStyles}>
                        <h3>Create a Short URL</h3>
                        <input style={inputStyles} placeholder="https://example.com" onChange={e => setUrl(e.target.value)} />
                        <button onClick={handleShorten}>Make it Short</button>
                        {shortUrl && <p>New URL: <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a></p>}
                    </div>

                    <div style={sectionStyles}>
                        <h3>Check Stats</h3>
                        <input style={inputStyles} placeholder="Enter a short code" onChange={e => setCode(e.target.value)} />
                        <button onClick={handleGetStats}>Get Stats</button>
                        {stats && (
                            <div>
                                <p>Original URL: {stats.original}</p>
                                <p>Clicks: {stats.clicks}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

