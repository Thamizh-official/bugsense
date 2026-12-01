const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  // Handle POST /api/run
  if (req.method === 'POST' && req.url === '/api/run') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { code, language } = JSON.parse(body);
        if (!code) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Code is required' }));
          return;
        }

        const tempDir = path.join(ROOT_DIR, 'temp');
        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir);
        }

        let command = '';
        let filename = '';

        if (language === 'javascript') {
          filename = path.join(tempDir, `run_${Date.now()}.js`);
          fs.writeFileSync(filename, code);
          command = `node "${filename}"`;
        } else if (language === 'python') {
          filename = path.join(tempDir, `run_${Date.now()}.py`);
          fs.writeFileSync(filename, code);
          command = `python "${filename}"`;
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Language ${language} execution not supported on backend` }));
          return;
        }

        exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
          try {
            if (fs.existsSync(filename)) {
              fs.unlinkSync(filename);
            }
          } catch (e) {
            console.error('Failed to delete temp file:', e);
          }

          if (error && error.killed) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ stdout: '', stderr: 'Execution timed out (5s limit).' }));
            return;
          }

          const cmdNotFound = error && (
            error.code === 9009 ||
            error.code === 127 ||
            error.message.includes('not recognized') ||
            error.message.includes('not found') ||
            (stderr && (stderr.includes('not found') || stderr.includes('was not found')))
          );

          if (cmdNotFound) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ fallbackToSimulation: true }));
            return;
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            stdout: stdout || '',
            stderr: stderr || (error ? error.message : '')
          }));
        });
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON request' }));
      }
    });
    return;
  }

  // Handle static file serving (similar to Express express.static)
  let safeUrl = path.normalize(req.url).replace(/^(\.\.[\/\\])+/, '');
  if (safeUrl === '\\' || safeUrl === '/') {
    safeUrl = 'index.html';
  }

  let filePath = path.join(ROOT_DIR, safeUrl);
  
  // If the path is a folder or not found, fall back to index.html (client-side routing)
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(ROOT_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });
});

server.listen(PORT, () => {
  console.log('==================================================');
  console.log('  🟢 BugSense Local Server is Running!');
  console.log(`  🔗 Access App at: http://localhost:${PORT}`);
  console.log('  Press Ctrl+C to stop the server.');
  console.log('==================================================');
});
