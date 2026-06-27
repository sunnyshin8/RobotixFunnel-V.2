#!/usr/bin/env node
const path = require('path');
process.chdir(__dirname);
process.env.NODE_PATH = path.join(__dirname, 'node_modules');
require.main.paths.unshift(path.join(__dirname, 'node_modules'));

// Import and run next dev
const nextDev = require('next/dist/cli/next-dev').default;
nextDev(['-p', '8000']);
