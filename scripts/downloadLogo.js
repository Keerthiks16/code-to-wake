const fs = require('fs');
const path = require('path');
const https = require('https');

const logoUrl = 'https://lh3.googleusercontent.com/aida/AEtjO1Vq5ZVOdWq6F9JxnQ89QcyZP_CxnlvrmIsWnNw-X3_WQNMQPuIh9iJ-wK-33-0ZC6027TDrZiq4uRIkliZxu0jzWETeyXpr_lVohskxnS0nxtA8MbXwVzUba-dDX2cEwBN2axeH1fd1_yp17MLvUcYFbkm39lDxwZrpec0jPO7INTzvM7XHTHOjAOcMcT-6arK_RmJfqCMqn_4GjbLfznxkfHrBJGXetPk677mriho0m2JPhstPo-terEJe';

const assetsDir = path.resolve(__dirname, '../src/assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

const logoPath = path.join(assetsDir, 'logo.png');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download: status ${res.statusCode}`));
      }
      const fileStream = fs.createWriteStream(dest);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve();
      });
      fileStream.on('error', reject);
    }).on('error', reject);
  });
}

async function run() {
  console.log('Downloading logo to', logoPath);
  await download(logoUrl, logoPath);
  console.log('Downloaded successfully. File size:', fs.statSync(logoPath).size, 'bytes');

  // Also copy to android res/mipmap directories for launcher icons
  const mipmapDirs = [
    'android/app/src/main/res/mipmap-mdpi',
    'android/app/src/main/res/mipmap-hdpi',
    'android/app/src/main/res/mipmap-xhdpi',
    'android/app/src/main/res/mipmap-xxhdpi',
    'android/app/src/main/res/mipmap-xxxhdpi',
  ];

  for (const mDir of mipmapDirs) {
    const fullDir = path.resolve(__dirname, '..', mDir);
    if (fs.existsSync(fullDir)) {
      fs.copyFileSync(logoPath, path.join(fullDir, 'ic_launcher.png'));
      fs.copyFileSync(logoPath, path.join(fullDir, 'ic_launcher_round.png'));
      console.log('Updated app icon in', mDir);
    }
  }

  // Also copy to android res/drawable as app_logo.png
  const drawableDir = path.resolve(__dirname, '../android/app/src/main/res/drawable');
  if (fs.existsSync(drawableDir)) {
    fs.copyFileSync(logoPath, path.join(drawableDir, 'app_logo.png'));
    console.log('Updated app_logo.png in drawable');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
