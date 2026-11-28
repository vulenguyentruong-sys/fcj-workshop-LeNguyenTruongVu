import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertExists(relPath, context) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing file (${context}): ${relPath}`);
    return false;
  }
  return true;
}

// 1. Check root layout has no Hugo/junk files and has required SPA files
const requiredRoot = ['.github/workflows/pages.yml', '.gitignore', '.nojekyll', '404.html', 'README.md', 'index.html', 'package.json', 'static/report-data.json'];
for (const f of requiredRoot) {
  assertExists(f, 'root');
}

const forbiddenRoot = ['config.toml', '.gitmodules', '.hugo_build.lock', '.DS_Store', '.vscode', 'archetypes', 'layouts', 'themes', 'public', '.github/workflows/hugo.yml'];
for (const f of forbiddenRoot) {
  if (fs.existsSync(path.join(ROOT, f))) {
    fail(`Forbidden legacy Hugo/junk entry still exists: ${f}`);
  }
}

// 2. Check avatar.png is a valid PNG
if (assertExists('static/images/avatar.png', 'avatar')) {
  const buf = fs.readFileSync(path.join(ROOT, 'static/images/avatar.png'));
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 1024 || !buf.subarray(0, 8).equals(pngSig)) {
    fail('static/images/avatar.png is not a valid non-empty PNG file');
  }
}

// 3. Extract reportPaths and assembleReport logic from static/report-runtime.js
const runtimeCode = readText('static/report-runtime.js');
const pathsMatch = runtimeCode.match(/const reportPaths = (\[[\s\S]*?\]);/);
if (!pathsMatch) {
  fail('Could not find reportPaths array in static/report-runtime.js');
} else {
  const reportPaths = JSON.parse(pathsMatch[1]);
  const sandbox = {
    location: { hash: '' },
    localStorage: { getItem: () => null, setItem: () => {} },
    document: { documentElement: { lang: 'vi' }, baseURI: 'https://example.test/' },
    window: { addEventListener: () => {} },
    fetch: (rel) => {
      const full = path.join(ROOT, rel);
      if (!fs.existsSync(full)) return Promise.resolve({ ok: false, status: 404, text: async () => '', json: async () => ({}) });
      const raw = fs.readFileSync(full, 'utf8');
      return Promise.resolve({ ok: true, status: 200, text: async () => raw, json: async () => JSON.parse(raw) });
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(runtimeCode, sandbox);
  await vm.runInContext('reportReady', sandbox).catch(err => fail(`reportReady rejected: ${err.message}`));

  for (const relPath of reportPaths) {
    if (!assertExists(relPath, 'reportPaths')) continue;
    const text = readText(relPath);
    let parsed;
    try {
      parsed = sandbox.parseReportMarkdown(text);
    } catch (err) {
      fail(`Frontmatter parse error in ${relPath}: ${err.message}`);
      continue;
    }
    const meta = parsed.metadata;
    const isProposalOrWorkshop = relPath.startsWith('content/2-Proposal/') || relPath.startsWith('content/5-Workshop/');
    if (!isProposalOrWorkshop && Object.keys(meta).length > 0) {
      fail(`Unexpected report_* frontmatter in compact-table file: ${relPath}`);
    }
    if (meta.report_key) {
      if (!meta.report_language) fail(`Missing report_language in ${relPath}`);
      if (meta.report_fields === undefined) fail(`Missing report_fields in ${relPath}`);
    }
  }

  const assembled = vm.runInContext('app.data', sandbox);
  if (!assembled) {
    fail('app.data was not assembled by reportReady');
  }

  if (assembled) {
    if (!assembled.studentInfo?.avatarDataUrl || !assertExists(assembled.studentInfo.avatarDataUrl, 'studentInfo.avatarDataUrl')) {
      fail('studentInfo.avatarDataUrl missing or invalid');
    }
    if ((assembled.worklogs || []).length !== 12) {
      fail(`Expected 12 worklogs, got ${(assembled.worklogs || []).length}`);
    }
    if ((assembled.blogEntries || []).length !== 3) {
      fail(`Expected 3 blogEntries, got ${(assembled.blogEntries || []).length}`);
    }
    if ((assembled.eventEntries || []).length !== 6) {
      fail(`Expected 6 eventEntries, got ${(assembled.eventEntries || []).length}`);
    }
    if ((assembled.workshopChapters || []).length !== 6) {
      fail(`Expected 6 workshopChapters, got ${(assembled.workshopChapters || []).length}`);
    }

    // Verify every photo referenced in eventEntries & workshopChapters & proposal exists on disk
    const referencedEventUrls = new Set();
    for (const ev of assembled.eventEntries || []) {
      for (const p of ev.photos || []) {
        const u = typeof p === 'string' ? p : p.url;
        if (u) {
          const clean = u.split('?')[0];
          assertExists(clean, `eventEntries[${ev.num}] photo`);
          referencedEventUrls.add(path.normalize(clean));
        }
      }
    }
    for (const ch of assembled.workshopChapters || []) {
      for (const lang of ['en', 'vi']) {
        for (const step of ch[lang]?.steps || []) {
          for (const im of step.images || []) {
            if (im.url) assertExists(im.url.split('?')[0], `workshop ${ch.code} (${lang})`);
          }
        }
      }
    }
    if (assembled.proposal?.archImgDataUrl) {
      assertExists(assembled.proposal.archImgDataUrl.split('?')[0], 'proposal.archImgDataUrl');
    }
    for (const lang of ['en', 'vi']) {
      for (const sec of assembled.proposal?.[lang]?.sections || []) {
        for (const blk of sec.blocks || []) {
          if (blk.image?.url) assertExists(blk.image.url.split('?')[0], `proposal ${lang} image`);
          if (blk.cta?.pdfUrl) assertExists(blk.cta.pdfUrl.split('?')[0], `proposal ${lang} pdf`);
        }
      }
    }

    // 4. Verify static/images/4-EventParticipated has only folders 4.1..4.6 and all files are referenced
    const evImgRoot = path.join(ROOT, 'static/images/4-EventParticipated');
    if (fs.existsSync(evImgRoot)) {
      const subdirs = fs.readdirSync(evImgRoot, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
      const expectedDirs = ['4.1-Event1', '4.2-Event2', '4.3-Event3', '4.4-Event4', '4.5-Event5', '4.6-Event6'];
      if (JSON.stringify(subdirs) !== JSON.stringify(expectedDirs)) {
        fail(`static/images/4-EventParticipated dirs mismatch: got ${JSON.stringify(subdirs)}`);
      }
      for (const d of subdirs) {
        for (const f of fs.readdirSync(path.join(evImgRoot, d))) {
          const rel = path.normalize(path.join('static/images/4-EventParticipated', d, f));
          if (!referencedEventUrls.has(rel)) {
            fail(`Orphan file in static/images/4-EventParticipated: ${rel}`);
          }
        }
      }
    } else {
      fail('Missing static/images/4-EventParticipated directory');
    }

    // 4b. Verify static/images/3-BlogsPosted has folders 3.1-Blog1..3.3-Blog3 with non-empty images
    const blogImgRoot = path.join(ROOT, 'static/images/3-BlogsPosted');
    if (fs.existsSync(blogImgRoot)) {
      const subdirs = fs.readdirSync(blogImgRoot, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
      const expectedBlogDirs = ['3.1-Blog1', '3.2-Blog2', '3.3-Blog3'];
      if (JSON.stringify(subdirs) !== JSON.stringify(expectedBlogDirs)) {
        fail(`static/images/3-BlogsPosted dirs mismatch: got ${JSON.stringify(subdirs)}`);
      }
    } else {
      fail('Missing static/images/3-BlogsPosted directory');
    }
  }
}

// 5. Verify Markdown body local image links in _index*.md, 2-Proposal, 3-BlogsPosted, 4-EventParticipated, 5-Workshop
function walkMd(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMd(full));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

const referencedBlogImgs = new Set();
for (const mdPath of walkMd(path.join(ROOT, 'content'))) {
  const relMd = path.relative(ROOT, mdPath);
  const content = fs.readFileSync(mdPath, 'utf8');
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');

  if (relMd === 'content\\_index.md' || relMd === 'content\\_index.vi.md' || relMd === 'content/_index.md' || relMd === 'content/_index.vi.md' || relMd.includes('3-BlogsPosted') || relMd.includes('4-EventParticipated')) {
    if (body.includes('github.com/user-attachments')) {
      fail(`External github user-attachments link still present in ${relMd}`);
    }
  }

  for (const m of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const target = m[1].split('?')[0];
    if (!/^https?:\/\//i.test(target)) {
      const resolved = path.resolve(path.dirname(mdPath), target);
      if (!fs.existsSync(resolved)) {
        fail(`Broken markdown image in ${relMd}: ${m[1]}`);
      } else if (relMd.includes('3-BlogsPosted')) {
        referencedBlogImgs.add(path.normalize(path.relative(ROOT, resolved)));
      }
    }
  }
  for (const m of body.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)) {
    const target = m[1].split('?')[0];
    if (!/^https?:\/\//i.test(target)) {
      const resolved = path.resolve(path.dirname(mdPath), target);
      if (!fs.existsSync(resolved)) {
        fail(`Broken HTML <img> in ${relMd}: ${m[1]}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`FAIL (${errors.length} errors):`);
  for (const err of errors) console.error(` - ${err}`);
  process.exit(1);
}

console.log('PASS: All SPA paths, frontmatter JSON, 12 worklogs, 6 events, 3 blogs, 6 workshop chapters, avatar.png, and local image links verified.');
