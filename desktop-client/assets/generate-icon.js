// Simple script to create a basic icon using a library
// For now, we'll create a simple PNG icon using node-canvas or fallback

const fs = require('fs');
const path = require('path');

// Create a simple SVG and convert to PNG
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <style>
      .cls-1 { fill: #007AFF; }
      .cls-2 { fill: #fff; }
    </style>
  </defs>
  <rect class="cls-1" width="256" height="256" rx="50"/>
  <g transform="translate(50, 50)">
    <!-- Printer symbol -->
    <rect class="cls-2" x="10" y="40" width="136" height="90" rx="5"/>
    <rect class="cls-2" x="10" y="10" width="136" height="25"/>
    <circle class="cls-2" cx="35" cy="25" r="5" fill="#007AFF"/>
    <circle class="cls-2" cx="60" cy="25" r="5" fill="#007AFF"/>
    <circle class="cls-2" cx="85" cy="25" r="5" fill="#007AFF"/>
    <circle class="cls-2" cx="110" cy="25" r="5" fill="#007AFF"/>
    <!-- Paper tray at bottom -->
    <rect class="cls-2" x="15" y="130" width="126" height="15" rx="2"/>
  </g>
</svg>`;

fs.writeFileSync(path.join(__dirname, 'icon.svg'), svgIcon);
console.log('Created icon.svg');
