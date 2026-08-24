const fs = require('fs');
function fixEncoding(file) {
  let content = fs.readFileSync(file, 'utf8');
  // Check if it looks double encoded (contains 'Ã')
  if (content.includes('Ã')) {
      console.log('Fixing double encoding for ' + file);
      // Double decoding trick
      let fixed = Buffer.from(content, 'latin1').toString('utf8');
      // If it still contains Ã, maybe it was triple encoded?
      if (fixed.includes('Ã')) {
          fixed = Buffer.from(fixed, 'latin1').toString('utf8');
      }
      fs.writeFileSync(file, fixed, 'utf8');
  } else {
      console.log('No obvious double encoding in ' + file);
  }
}
fixEncoding('admin/public/static.html');
fixEncoding('admin/public/static-app.js');
