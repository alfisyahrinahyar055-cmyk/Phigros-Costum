import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

const app = express();

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || '/data';

const OWNER = 'ALFI SYAHRIN#2601812';
const OWNER_ID = '2601812';

const MODERATORS = (process.env.MODERATOR_NAMES || '')
  .split(',')
  .map(x => x.trim())
  .filter(Boolean);

const TYPES = [
  'levels', 'engines', 'skins', 'backgrounds',
  'effects', 'particles', 'replays', 'posts',
  'playlists'
];

const DIRECTORY = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const database = Object.fromEntries(
  [...TYPES, 'users'].map(type => [type, []])
);

const pendingUploads = new Map();

let saveQueue = Promise.resolve();

async function initialize() {
  await fs.mkdir(DIRECTORY, { recursive: true });

  try {
    const saved = JSON.parse(
      await fs.readFile(DB_FILE, 'utf8')
    );

    for (const type of [...TYPES, 'users']) {
      if (Array.isArray(saved[type])) {
        database[type] = saved[type];
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await saveDatabase();
  }

  // Register the server owner in the user directory.
  if (!database.users.some(user => user.name === OWNER_ID)) {
    database.users.push({
      name: OWNER_ID,
      title: OWNER,
      role: 'Owner',
      createdAt: new Date().toISOString()
    });

    await saveDatabase();
  }
}

function saveDatabase() {
  saveQueue = saveQueue.then(async () => {
    const temporary = `${DB_FILE}.tmp`;

    await fs.writeFile(
      temporary,
      JSON.stringify(database, null, 2)
    );

    await fs.rename(temporary, DB_FILE);
  });

  return saveQueue;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 200 * 1024 * 1024,
    files: 20
  }
});

function textOption(query, name, required = false, limit = 150) {
  return {
    query,
    name,
    type: 'text',
    required,
    def: '',
    placeholder: `Enter ${name}`,
    limit,
    shortcuts: []
  };
}

function areaOption(query, name, required = false) {
  return {
    query,
    name,
    type: 'textArea',
    required,
    def: '',
    placeholder: `Enter ${name}`,
    limit: 3000,
    shortcuts: []
  };
}

function toggleOption(query, name, def = false) {
  return {
    query,
    name,
    type: 'toggle',
    required: false,
    def
  };
}

function fileOption(query, name, validation, required = false) {
  return {
    query,
    name,
    type: 'file',
    required,
    def: '',
    validation: {
      type: validation
    }
  };
}

function commonForm() {
  return [
    textOption('title', 'Judul', true, 100),
    textOption('subtitle', 'Subtitle'),
    areaOption('description', 'Deskripsi'),
    textOption('collaborator', 'Collaborator'),
    textOption('keywords', 'Kata Kunci'),
    textOption('tags', 'Tag'),
    toggleOption('private', 'Jadikan Pribadi'),
    toggleOption('draft', 'Simpan sebagai Draf')
  ];
}

const forms = {
  levels: [
    ...commonForm(),
    textOption('artist', 'Artist', true, 100),
    textOption('charter', 'Charter'),
    {
      query: 'difficulty',
      name: 'Difficulty',
      type: 'select',
      required: true,
      def: 'IN',
      values: [
        { name: 'EZ', title: 'EZ' },
        { name: 'HD', title: 'HD' },
        { name: 'IN', title: 'IN' },
        { name: 'AT', title: 'AT' }
      ]
    },
    {
      query: 'rating',
      name: 'Rating',
      type: 'slider',
      required: true,
      def: 15,
      min: 1,
      max: 50,
      step: 1
    },
    fileOption('cover', 'Thumbnail', 'levelCover'),
    fileOption('bgm', 'Musik', 'levelBgm', true),
    fileOption('preview', 'Preview Audio', 'levelPreview'),
    fileOption('data', 'Chart Data', 'levelData', true)
  ],

  skins: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'skinThumbnail'),
    fileOption('data', 'Skin Data', 'skinData', true),
    fileOption('texture', 'Skin Texture', 'skinTexture')
  ],

  backgrounds: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'backgroundThumbnail'),
    fileOption('image', 'Background Image', 'backgroundImage', true),
    fileOption('data', 'Background Data', 'backgroundData')
  ],

  effects: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'effectThumbnail'),
    fileOption('data', 'Effect Data', 'effectData', true),
    fileOption('audio', 'Sound Data', 'effectAudio')
  ],

  particles: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'particleThumbnail'),
    fileOption('data', 'Particle Data', 'particleData', true),
    fileOption('texture', 'Particle Texture', 'particleTexture')
  ],

  posts: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'postThumbnail')
  ],

  playlists: [
    ...commonForm(),
    fileOption('thumbnail', 'Thumbnail', 'playlistThumbnail')
  ],

  replays: [
    ...commonForm()
  ]
};

const titles = {
  levels: 'Phigros Levels',
  engines: 'Phigros Engines',
  skins: 'Skins',
  backgrounds: 'Backgrounds',
  effects: 'Sounds / Effects',
  particles: 'Particles',
  replays: 'Replays',
  posts: 'Community Posts',
  playlists: 'Playlists'
};

function getVisibleItems(type) {
  return database[type].filter(
    item => item.status === 'published' && !item.private
  );
}

// HOME

app.get('/', (req, res) => {
  res.json({
    name: 'Phigros Custom',
    version: '2.1.1',
    status: 'online',
    owner: OWNER,
    ownerId: OWNER_ID
  });
});

app.get('/sonolus/info', (req, res) => {
  res.json({
    title: 'Phigros Custom',
    description: 'Community server for custom Phigros content.',
    buttons: [
      { type: 'level', title: 'Phigros Levels' },
      { type: 'engine', title: 'Phigros Engines' },
      { type: 'skin', title: 'Skins' },
      { type: 'background', title: 'Backgrounds' },
      { type: 'effect', title: 'Sounds / Effects' },
      { type: 'particle', title: 'Particles' },
      { type: 'replay', title: 'Replays' },
      { type: 'post', title: 'Community Posts' },
      { type: 'playlist', title: 'Playlists' },
      { type: 'user', title: 'Users' },
      { type: 'authentication' },
      { type: 'configuration' }
    ],
    configuration: {
      options: []
    }
  });
});

// STAFF

app.get('/api/staff', (req, res) => {
  res.json({
    owner: {
      name: OWNER,
      id: OWNER_ID,
      role: 'Owner'
    },
    moderators: MODERATORS.map(name => ({
      name,
      role: 'Moderator'
    }))
  });
});

// USERS

app.get('/sonolus/users/info', (req, res) => {
  res.json({
    title: 'Phigros Custom Users',
    sections: []
  });
});

app.get('/sonolus/users/list', (req, res) => {
  const staff = [
    {
      name: OWNER_ID,
      title: OWNER,
      tags: []
    },
    ...MODERATORS.map((name, index) => ({
      name: `moderator-${index + 1}`,
      title: name,
      tags: []
    }))
  ];

  const users = database.users
    .filter(user => user.name !== OWNER_ID)
    .map(user => ({
      name: user.name,
      title: user.title || user.name,
      tags: []
    }));

  const items = [...staff, ...users];

  res.json({
    title: 'Users',
    pageCount: Math.max(1, Math.ceil(items.length / 20)),
    items
  });
});

// CONTENT INFORMATION

app.get('/sonolus/:type/info', (req, res) => {
  const { type } = req.params;

  if (!TYPES.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  const creates = forms[type] && type !== 'engines'
    ? [{
        type: 'create',
        title: `Membuat ${titles[type]}`,
        description: `Create ${titles[type]}`,
        requireConfirmation: false,
        options: forms[type]
      }]
    : [];

  res.json({
    title: titles[type],
    creates,
    sections: []
  });
});

// CONTENT LIST

app.get('/sonolus/:type/list', (req, res) => {
  const { type } = req.params;

  if (!TYPES.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  const items = getVisibleItems(type);

  res.json({
    title: titles[type],
    pageCount: Math.max(1, Math.ceil(items.length / 20)),
    items
  });
});

// CREATE CONTENT

app.post('/sonolus/:type/create', async (req, res, next) => {
  try {
    const { type } = req.params;

    if (!TYPES.includes(type) || !forms[type]) {
      return res.status(400).json({
        error: 'Create is not available'
      });
    }

    let values = req.body.values ?? {};

    if (typeof values === 'string') {
      values = JSON.parse(values || '{}');
    }

    const title = String(values.title || '').trim();

    if (!title) {
      return res.status(400).json({
        error: 'Title is required'
      });
    }

    const isDraft = values.draft === true ||
      values.draft === 'true';

    const isPrivate = values.private === true ||
      values.private === 'true';

    const name = crypto.randomUUID();

    const item = {
      name,
      title,
      subtitle: String(values.subtitle || ''),
      author: OWNER,
      owner: OWNER_ID,
      description: String(values.description || ''),
      artist: String(values.artist || ''),
      charter: String(values.charter || ''),
      difficulty: String(values.difficulty || ''),
      rating: Number(values.rating || 0),
      collaborator: String(values.collaborator || ''),
      keywords: String(values.keywords || ''),
      tags: String(values.tags || '')
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
      private: isPrivate,
      status: isDraft
        ? 'draft'
        : isPrivate
          ? 'private'
          : 'published',
      files: {},
      createdAt: new Date().toISOString()
    };

    database[type].push(item);

    const key = crypto.randomUUID();

    pendingUploads.set(key, {
      type,
      itemName: name,
      hashes: [],
      fileFields: {}
    });

    await saveDatabase();

    res.json({
      key,
      hashes: [],
      shouldUpdateInfo: true
    });
  } catch (error) {
    next(error);
  }
});

// FILE UPLOAD

app.post(
  '/sonolus/:type/upload',
  upload.array('files', 20),
  async (req, res, next) => {
    try {
      const { type } = req.params;
      const key = req.get('Sonolus-Upload-Key');

      const pending = pendingUploads.get(key);

      if (!pending || pending.type !== type) {
        return res.status(401).json({
          error: 'Invalid upload key'
        });
      }

      const item = database[type].find(
        entry => entry.name === pending.itemName
      );

      if (!item) {
        return res.status(404).json({
          error: 'Content not found'
        });
      }

      const files = req.files || [];

      for (const file of files) {
        const hash = crypto
          .createHash('sha256')
          .update(file.buffer)
          .digest('hex');

        const filename = `${hash}.bin`;

        await fs.writeFile(
          path.join(DIRECTORY, filename),
          file.buffer
        );

        item.files[filename] = {
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype
        };
      }

      pendingUploads.delete(key);

      await saveDatabase();

      res.json({
        shouldUpdateInfo: true
      });
    } catch (error) {
      next(error);
    }
  }
);

// CONTENT DETAILS

app.get('/sonolus/:type/:itemName', (req, res) => {
  const { type, itemName } = req.params;

  if (!TYPES.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  const item = getVisibleItems(type).find(
    entry => entry.name === itemName
  );

  if (!item) {
    return res.status(404).json({
      error: 'Content not found'
    });
  }

  res.json({
    item,
    description: item.description || '',
    actions: [],
    hasCommunity: false,
    leaderboards: [],
    sections: []
  });
});

// LEVEL RESULT

app.get('/sonolus/levels/result/info', (req, res) => {
  res.json({
    submits: []
  });
});

// MANAGEMENT API

app.get('/api/status', (req, res) => {
  res.json({
    server: 'Phigros Custom',
    version: '2.1.1',
    online: true,
    owner: OWNER,
    ownerId: OWNER_ID,
    createForms: true,
    fileUploads: true,
    privateContent: true,
    draftSupport: true,
    users: true,
    staffInformation: true,
    persistentDatabase: true,
    authentication: false
  });
});

app.get('/api/content/:type', (req, res) => {
  const { type } = req.params;

  if (!TYPES.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  res.json({
    type,
    items: database[type]
  });
});

// ERROR HANDLER

app.use((err, req, res, next) => {
  console.error(err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: err.message
    });
  }

  res.status(500).json({
    error: 'Internal server error'
  });
});

// START SERVER

initialize()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log('Phigros Custom V2.1.1 started');
      console.log(`Owner: ${OWNER}`);
      console.log(`Owner ID: ${OWNER_ID}`);
      console.log(`Port: ${PORT}`);
      console.log(`Data directory: ${DATA_DIR}`);
    });
  })
  .catch(error => {
    console.error('Failed to initialize server:', error);
    process.exit(1);
  });
                      
