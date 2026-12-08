import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

const app = express();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || '/data';
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const ENGINE_DIR = path.resolve('engine');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const OWNER_ID = '2601812';
const OWNER_NAME = 'ALFI SYAHRIN#2601812';

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const SESSION_DAYS = 30;

const CATEGORIES = [
  'levels',
  'skins',
  'backgrounds',
  'effects',
  'particles',
  'posts',
  'playlists',
  'replays'
];

const database = {
  users: [],
  sessions: [],
  items: [],
  moderators: [],
  settings: {
    name: 'Phigros Custom',
    version: '3.0.0'
  }
};

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// =====================================
// DATABASE
// =====================================

async function saveDatabase() {
  const temp = `${DB_FILE}.tmp`;

  await fs.writeFile(
    temp,
    JSON.stringify(database, null, 2),
    'utf8'
  );

  await fs.rename(temp, DB_FILE);
}

async function initializeDatabase() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  try {
    const saved = JSON.parse(
      await fs.readFile(DB_FILE, 'utf8')
    );

    for (const key of Object.keys(database)) {
      if (saved[key] !== undefined) {
        database[key] = saved[key];
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await saveDatabase();
  }

  console.log('Database loaded.');
}

// =====================================
// HELPERS
// =====================================

function id() {
  return crypto.randomUUID();
}

function randomToken() {
  return crypto.randomBytes(48).toString('hex');
}

function hashToken(token) {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
}

function text(value, max = 200) {
  return typeof value === 'string'
    ? value.trim().slice(0, max)
    : '';
}

function getUser(userId) {
  return database.users.find(user => user.id === userId);
}

function getItem(category, itemId) {
  return database.items.find(item =>
    item.id === itemId &&
    item.category === category
  );
}

function isOwner(user) {
  return user?.role === 'owner';
}

function isModerator(user) {
  return user?.role === 'owner' ||
    user?.role === 'moderator';
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    createdAt: user.createdAt
  };
}

function publicItem(item) {
  return {
    id: item.id,
    category: item.category,
    title: item.title,
    description: item.description,
    creator: item.creator,
    creatorId: item.creatorId,
    status: item.status,
    staffPick: item.staffPick,
    likes: item.likes.length,
    comments: item.comments,
    files: item.files,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt
  };
}

// =====================================
// PASSWORD SECURITY
// =====================================

function makePassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');

  const hash = crypto.scryptSync(
    password,
    salt,
    64
  ).toString('hex');

  return { salt, hash };
}

function checkPassword(password, saved) {
  if (!saved?.salt || !saved?.hash) return false;

  const result = crypto.scryptSync(
    password,
    saved.salt,
    64
  );

  const expected = Buffer.from(saved.hash, 'hex');

  return expected.length === result.length &&
    crypto.timingSafeEqual(result, expected);
}

// =====================================
// ACCOUNT AND SESSION
// =====================================

function createSession(user) {
  const token = randomToken();

  database.sessions.push({
    id: id(),
    userId: user.id,
    tokenHash: hashToken(token),
    expiresAt: Date.now() +
      SESSION_DAYS * 24 * 60 * 60 * 1000
  });

  return token;
}

function authenticatedUser(req) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) return null;

  const token = header.slice(7).trim();
  if (!token) return null;

  const session = database.sessions.find(entry =>
    entry.tokenHash === hashToken(token) &&
    entry.expiresAt > Date.now()
  );

  if (!session) return null;

  return getUser(session.userId) || null;
}

function loginRequired(req, res, next) {
  const user = authenticatedUser(req);

  if (!user) {
    return res.status(401).json({
      error: 'Silakan masuk terlebih dahulu.'
    });
  }

  req.user = user;
  next();
}

function moderatorRequired(req, res, next) {
  if (!isModerator(req.user)) {
    return res.status(403).json({
      error: 'Akses khusus moderator dan owner.'
    });
  }

  next();
}

function ownerRequired(req, res, next) {
  if (!isOwner(req.user)) {
    return res.status(403).json({
      error: 'Akses khusus owner.'
    });
  }

  next();
}

// =====================================
// OWNER INITIALIZATION
// =====================================

async function initializeOwner() {
  const password = process.env.OWNER_PASSWORD;

  let owner = getUser(OWNER_ID);

  if (!owner) {
    if (!password || password.length < 12) {
      console.warn(
        'OWNER_PASSWORD belum diatur. Owner belum dibuat.'
      );
      return;
    }

    owner = {
      id: OWNER_ID,
      username: '2601812',
      displayName: OWNER_NAME,
      password: makePassword(password),
      role: 'owner',
      createdAt: new Date().toISOString()
    };

    database.users.push(owner);
  } else {
    owner.role = 'owner';
    owner.displayName = OWNER_NAME;
  }

  await saveDatabase();
}

// =====================================
// FILE STORAGE
// =====================================

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, UPLOAD_DIR);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname)
      .slice(0, 20)
      .replace(/[^a-zA-Z0-9.]/g, '');

    callback(null, `${id()}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 20
  }
});

// =====================================
// SERVER INFORMATION
// =====================================

app.get('/', (req, res) => {
  res.json({
    name: 'Phigros Custom',
    version: '3.0.0',
    status: 'online',
    endpoints: {
      health: '/health',
      categories: '/api/categories',
      register: '/api/auth/register',
      login: '/api/auth/login',
      engine: '/api/engine/status'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    server: 'Phigros Custom',
    version: '3.0.0',
    database: 'ready'
  });
});

app.get('/api/categories', (req, res) => {
  res.json({
    categories: CATEGORIES
  });
});

// =====================================
// REGISTER
// =====================================

app.post('/api/auth/register', async (req, res) => {
  try {
    const username = text(req.body.username, 32);
    const displayName = text(
      req.body.displayName || username,
      60
    );

    const password = req.body.password;

    if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
      return res.status(400).json({
        error: 'Username harus 3-32 karakter.'
      });
    }

    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        error: 'Password harus 8-128 karakter.'
      });
    }

    const exists = database.users.some(user =>
      user.username.toLowerCase() === username.toLowerCase()
    );

    if (exists) {
      return res.status(409).json({
        error: 'Username sudah digunakan.'
      });
    }

    const user = {
      id: id(),
      username,
      displayName,
      password: makePassword(password),
      role: 'player',
      createdAt: new Date().toISOString()
    };

    database.users.push(user);

    const token = createSession(user);

    await saveDatabase();

    res.status(201).json({
      message: 'Akun berhasil dibuat.',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: 'Gagal membuat akun.'
    });
  }
});

// =====================================
// LOGIN
// =====================================

app.post('/api/auth/login', async (req, res) => {
  try {
    const username = text(req.body.username, 32);
    const password = req.body.password;

    const user = database.users.find(entry =>
      entry.username.toLowerCase() === username.toLowerCase()
    );

    if (
      !user ||
      typeof password !== 'string' ||
      !checkPassword(password, user.password)
    ) {
      return res.status(401).json({
        error: 'Username atau password salah.'
      });
    }

    const token = createSession(user);

    await saveDatabase();

    res.json({
      message: 'Berhasil masuk.',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: 'Login gagal.'
    });
  }
});

// =====================================
// CURRENT USER
// =====================================

app.get('/api/auth/me', loginRequired, (req, res) => {
  res.json({
    user: publicUser(req.user)
  });
});

app.post('/api/auth/logout', loginRequired, async (req, res) => {
  const token = req.headers.authorization.slice(7).trim();
  const tokenHash = hashToken(token);

  database.sessions = database.sessions.filter(session =>
    session.tokenHash !== tokenHash
  );

  await saveDatabase();

  res.json({
    message: 'Berhasil keluar.'
  });
});

// =====================================
// USER PROFILE
// =====================================

app.get('/api/users/:userId', (req, res) => {
  const user = getUser(req.params.userId);

  if (!user) {
    return res.status(404).json({
      error: 'Pengguna tidak ditemukan.'
    });
  }

  res.json({
    user: publicUser(user)
  });
});

app.get('/api/me/items', loginRequired, (req, res) => {
  const items = database.items
    .filter(item => item.creatorId === req.user.id)
    .map(publicItem);

  res.json({ items });
});

// =====================================
// MODERATOR MANAGEMENT
// =====================================

app.get(
  '/api/moderators',
  loginRequired,
  moderatorRequired,
  (req, res) => {
    const moderators = database.users
      .filter(user => user.role === 'moderator')
      .map(publicUser);

    res.json({ moderators });
  }
);

app.post(
  '/api/moderators/:userId',
  loginRequired,
  ownerRequired,
  async (req, res) => {
    const user = getUser(req.params.userId);

    if (!user || user.id === OWNER_ID) {
      return res.status(404).json({
        error: 'Pengguna tidak ditemukan atau tidak dapat diubah.'
      });
    }

    user.role = 'moderator';

    await saveDatabase();

    res.json({
      message: 'Moderator ditambahkan.',
      user: publicUser(user)
    });
  }
);

app.delete(
  '/api/moderators/:userId',
  loginRequired,
  ownerRequired,
  async (req, res) => {
    const user = getUser(req.params.userId);

    if (!user || user.role !== 'moderator') {
      return res.status(404).json({
        error: 'Moderator tidak ditemukan.'
      });
    }

    user.role = 'player';

    await saveDatabase();

    res.json({
      message: 'Hak moderator dicabut.'
    });
  }
);

// =====================================
// CREATE ITEM
// =====================================

app.post('/api/items', loginRequired, async (req, res) => {
  try {
    const category = text(req.body.category, 40);
    const title = text(req.body.title, 100);
    const description = text(req.body.description, 2000);

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: 'Kategori tidak valid.'
      });
    }

    if (!title) {
      return res.status(400).json({
        error: 'Judul item wajib diisi.'
      });
    }

    const status = ['draft', 'private'].includes(req.body.status)
      ? req.body.status
      : 'draft';

    const item = {
      id: id(),
      category,
      title,
      description,
      creator: req.user.displayName,
      creatorId: req.user.id,
      status,
      staffPick: false,
      likes: [],
      comments: [],
      files: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    database.items.push(item);

    await saveDatabase();

    res.status(201).json({
      message: 'Item berhasil dibuat.',
      item: publicItem(item)
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: 'Gagal membuat item.'
    });
  }
});

// =====================================
// UPLOAD ITEM FILES
// =====================================

app.post(
  '/api/items/:category/:itemId/upload',
  loginRequired,
  upload.array('files', 20),
  async (req, res) => {
    try {
      const item = getItem(
        req.params.category,
        req.params.itemId
      );

      if (!item) {
        return res.status(404).json({
          error: 'Item tidak ditemukan.'
        });
      }

      if (
        item.creatorId !== req.user.id &&
        !isModerator(req.user)
      ) {
        return res.status(403).json({
          error: 'Kamu tidak memiliki izin upload ke item ini.'
        });
      }

      if (!req.files?.length) {
        return res.status(400).json({
          error: 'Pilih file yang ingin diunggah.'
        });
      }

      for (const file of req.files) {
        const content = await fs.readFile(file.path);

        const hash = crypto
          .createHash('sha1')
          .update(content)
          .digest('hex');

        item.files.push({
          id: id(),
          name: file.originalname,
          filename: file.filename,
          size: file.size,
          hash,
          url: `/api/files/${file.filename}`,
          uploadedAt: new Date().toISOString()
        });
      }

      item.updatedAt = new Date().toISOString();

      await saveDatabase();

      res.json({
        message: 'Upload berhasil.',
        files: item.files
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        error: 'Upload gagal.'
      });
    }
  }
);

// =====================================
// SERVE UPLOADED FILES
// =====================================

app.get('/api/files/:filename', async (req, res) => {
  const filename = path.basename(req.params.filename);

  const exists = database.items.some(item =>
    item.files.some(file =>
      file.filename === filename
    )
  );

  if (!exists) {
    return res.status(404).json({
      error: 'File tidak ditemukan.'
    });
  }

  res.sendFile(path.join(UPLOAD_DIR, filename));
});

// =====================================
// PUBLIC CATEGORY LIST
// =====================================

app.get('/api/items/:category', (req, res) => {
  const category = text(req.params.category, 40);

  if (!CATEGORIES.includes(category)) {
    return res.status(404).json({
      error: 'Kategori tidak ditemukan.'
    });
  }

  const visible = database.items.filter(item =>
    item.category === category &&
    item.status === 'published'
  );

  const staffPicks = visible
    .filter(item => item.staffPick)
    .map(publicItem);

  const normalItems = visible
    .filter(item => !item.staffPick)
    .map(publicItem);

  res.json({
    title: category,
    staffPicks,
    items: normalItems
  });
});

// =====================================
// ITEM DETAIL
// =====================================

app.get(
  '/api/items/:category/:itemId',
  (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item) {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    const user = authenticatedUser(req);

    const canView =
      item.status === 'published' ||
      user?.id === item.creatorId ||
      isModerator(user);

    if (!canView) {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    res.json({
      item: publicItem(item),
      liked: user
        ? item.likes.includes(user.id)
        : false
    });
  }
);

// =====================================
// LIKE / UNLIKE
// =====================================

app.post(
  '/api/items/:category/:itemId/like',
  loginRequired,
  async (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item || item.status !== 'published') {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    const index = item.likes.indexOf(req.user.id);

    if (index >= 0) {
      item.likes.splice(index, 1);
    } else {
      item.likes.push(req.user.id);
    }

    await saveDatabase();

    res.json({
      liked: index < 0,
      likes: item.likes.length
    });
  }
);

// =====================================
// COMMENTS
// =====================================

app.post(
  '/api/items/:category/:itemId/comments',
  loginRequired,
  async (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item || item.status !== 'published') {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    const message = text(req.body.message, 1000);

    if (!message) {
      return res.status(400).json({
        error: 'Komentar tidak boleh kosong.'
      });
    }

    const comment = {
      id: id(),
      userId: req.user.id,
      username: req.user.displayName,
      message,
      createdAt: new Date().toISOString()
    };

    item.comments.push(comment);

    await saveDatabase();

    res.status(201).json({
      message: 'Komentar berhasil dikirim.',
      comment
    });
  }
);

app.delete(
  '/api/items/:category/:itemId/comments/:commentId',
  loginRequired,
  async (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item) {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    const comment = item.comments.find(entry =>
      entry.id === req.params.commentId
    );

    if (!comment) {
      return res.status(404).json({
        error: 'Komentar tidak ditemukan.'
      });
    }

    if (
      comment.userId !== req.user.id &&
      !isModerator(req.user)
    ) {
      return res.status(403).json({
        error: 'Tidak memiliki izin menghapus komentar.'
      });
    }

    item.comments = item.comments.filter(entry =>
      entry.id !== comment.id
    );

    await saveDatabase();

    res.json({
      message: 'Komentar dihapus.'
    });
  }
);

// =====================================
// STAFF PICKS
// =====================================

app.post(
  '/api/items/:category/:itemId/staff-pick',
  loginRequired,
  moderatorRequired,
  async (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item || item.status !== 'published') {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    item.staffPick = true;
    item.updatedAt = new Date().toISOString();

    await saveDatabase();

    res.json({
      message: 'Item dijadikan Pilihan Staff.',
      item: publicItem(item)
    });
  }
);

app.delete(
  '/api/items/:category/:itemId/staff-pick',
  loginRequired,
  moderatorRequired,
  async (req, res) => {
    const item = getItem(
      req.params.category,
      req.params.itemId
    );

    if (!item) {
      return res.status(404).json({
        error: 'Item tidak ditemukan.'
      });
    }

    item.staffPick 
