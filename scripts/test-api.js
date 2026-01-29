const http = require('http')

function test() {
	const req = http.get('http://localhost:5000/api/products', res => {
		console.log('STATUS', res.statusCode)
		let data = ''
		res.on('data', chunk => data += chunk)
		res.on('end', () => {
			try {
				const parsed = JSON.parse(data)
				console.log('BODY (parsed) length:', Array.isArray(parsed) ? parsed.length : typeof parsed)
			} catch (e) {
				console.log('BODY (raw):', data)
			}
			process.exit(0)
		})
	})

	req.on('error', err => {
		console.error('ERR', err && err.stack ? err.stack : err && err.message ? err.message : err)
		process.exit(2)
	})
}

if (require.main === module) test()

// Usage:
// 1) Start the server in a separate terminal: `node server/index.js`
// 2) Run this file: `node scripts/test-api.js`
// It prints STATUS and a short body summary.

