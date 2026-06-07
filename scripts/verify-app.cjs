const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    const runtimeModules = path.join(
      process.env.USERPROFILE || '',
      '.cache',
      'codex-runtimes',
      'codex-primary-runtime',
      'dependencies',
      'node',
      'node_modules',
    );
    const pnpmDir = path.join(runtimeModules, '.pnpm');
    if (fs.existsSync(pnpmDir)) {
      const packageDir = fs.readdirSync(pnpmDir).find((name) => name.startsWith('playwright@'));
      if (packageDir) {
        return require(path.join(pnpmDir, packageDir, 'node_modules', 'playwright'));
      }
    }
    throw new Error('未找到 Playwright。请在 Codex 运行时中执行，或先安装 Playwright。');
  }
}

const { chromium } = loadPlaywright();

const root = path.resolve(__dirname, '..', 'dist');
const resultsDir = path.resolve(__dirname, '..', 'test-results');
const host = '127.0.0.1';
const port = 5174;
const baseUrl = `http://${host}:${port}`;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function startServer() {
  const server = http.createServer((request, response) => {
    const url = new URL(request.url || '/', baseUrl);
    const requestedPath = decodeURIComponent(url.pathname);
    const relativePath = requestedPath === '/' ? 'index.html' : requestedPath.slice(1);
    const filePath = path.resolve(root, relativePath);

    if (!filePath.startsWith(root)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (error, data) => {
      if (error) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }

      response.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
      });
      response.end(data);
    });
  });

  return new Promise((resolve) => {
    server.listen(port, host, () => resolve(server));
  });
}

async function expectCanvasPixels(page) {
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.scene-host canvas');
    if (!canvas || canvas.width < 100 || canvas.height < 100) {
      return false;
    }

    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return false;
    }

    const points = [
      [0.5, 0.5],
      [0.35, 0.5],
      [0.65, 0.5],
      [0.5, 0.35],
      [0.5, 0.65],
    ];
    const pixel = new Uint8Array(4);

    return points.some(([xRatio, yRatio]) => {
      const x = Math.floor(canvas.width * xRatio);
      const y = Math.floor(canvas.height * yRatio);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[3] > 0 && pixel[0] + pixel[1] + pixel[2] > 40;
    });
  });
}

async function run() {
  if (!fs.existsSync(path.join(root, 'index.html'))) {
    throw new Error('dist/index.html 不存在，请先运行 npm run build。');
  }
  fs.mkdirSync(resultsDir, { recursive: true });

  const server = await startServer();
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('.map-marker');
    const markerCount = await page.locator('.map-marker').count();
    if (markerCount < 5) {
      throw new Error(`地图点位不足，实际只有 ${markerCount} 个。`);
    }
    await page.screenshot({ path: path.join(resultsDir, 'desktop-map.png'), fullPage: true });

    await page.locator('.map-marker').first().click();
    await page.getByRole('button', { name: '进入小区详情' }).click();
    await page.waitForSelector('.house-card');
    await page.getByRole('button', { name: '查看详情' }).first().click();
    await page.getByRole('button', { name: '进入 3D 看房' }).click();
    await page.waitForSelector('.scene-host canvas');
    await expectCanvasPixels(page);
    await page.getByRole('button', { name: '奶油风' }).click();
    await page.getByRole('button', { name: '主卧' }).click();
    await expectCanvasPixels(page);
    await page.screenshot({ path: path.join(resultsDir, 'tour-desktop.png'), fullPage: true });

    await page.getByRole('button', { name: /收藏|已收藏/ }).click();
    await page.goto(`${baseUrl}/#/favorites`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.favorite-card');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.favorite-card');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('.map-marker');
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    if (mobileOverflow) {
      throw new Error('移动端存在横向溢出。');
    }
    await page.screenshot({ path: path.join(resultsDir, 'mobile-map.png'), fullPage: true });
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run()
  .then(() => {
    console.log('Playwright 验收通过：地图、详情、3D、风格切换、收藏和移动端布局均已检查。');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
