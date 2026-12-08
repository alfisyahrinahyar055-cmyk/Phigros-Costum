import express from 'express';
import crypto from 'node:crypto';

const app = express();
app.use(express.json({ limit: '20mb' }));

const PORT = process.env.PORT || 3000;
const OWNER = process.env.OWNER_NAME || 'Server Owner';
const MODERATORS = (process.env.MODERATOR_NAMES || '')
  .split(',')
  .map(x => x.trim())
  .filter(Boolean);

const types = [
  'levels', 'engines', 'skins', 'backgrounds',
  'effects', 'particles', 'replays', 'posts',
  'playlists'
];

// Temporary storage.
// Replace with persistent database before production use.
const database = Object.fromEntries(
  [...types, 'users'].map(type => [type, []])
);

const forms = {
  levels: [
    {
      query: 'title',
      name: 'Level Title',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter level title',
      limit: 100,
      shortcuts: []
    },
    {
      query: 'artist',
      name: 'Artist',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter artist',
      limit: 100,
      shortcuts: []
    },
    {
      query: 'rating',
      name: 'Difficulty',
      type: 'slider',
      required: true,
      def: 15,
      min: 1,
      max: 50,
      step: 1
    }
  ],

  skins: [
    {
      query: 'title',
      name: 'Skin Name',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter skin name',
      limit: 100,
      shortcuts: []
    }
  ],

  backgrounds: [
    {
      query: 'title',
      name: 'Background Name',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter background name',
      limit: 100,
      shortcuts: []
    }
  ],

  effects: [
    {
      query: 'title',
      name: 'Effect Name',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter effect name',
      limit: 100,
      shortcuts: []
    }
  ],

  particles: [
    {
      query: 'title',
      name: 'Particle Name',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter particle name',
      limit: 100,
      shortcuts: []
    }
  ],

  posts: [
    {
      query: 'title',
      name: 'Post Title',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter post title',
      limit: 100,
      shortcuts: []
    }
  ],

  playlists: [
    {
      query: 'title',
      name: 'Playlist Name',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter playlist name',
      limit: 100,
      shortcuts: []
    }
  ],

  replays: [
    {
      query: 'title',
      name: 'Replay Title',
      type: 'text',
      required: true,
      def: '',
      placeholder: 'Enter replay title',
      limit: 100,
      shortcuts: []
    }
  ]
};

// Server home
app.get('/sonolus/info', (req, res) => {
  res.json({
    title: 'Phigros Custom',
    description:
      'Community server for custom Phigros content.',

    buttons: [
      { type: 'level', title: 'Phigros Levels' },
      { type: 'engine', title: 'Phigros Engines' },
      { type: 'skin', title: 'Skins' },
      { type: 'background', title: 'Backgrounds' },
      { type: 'effect', title: 'Effects' },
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

// Owner and moderator information
app.get('/api/staff', (req, res) => {
  res.json({
    owner: {
      name: OWNER,
      role: 'Owner'
    },
    moderators: MODERATORS.map(name => ({
      name,
      role: 'Moderator'
    }))
  });
});

// User directory
app.get('/sonolus/users/info', (req, res) => {
  res.json({
    title: 'Phigros Custom Users',
    sections: []
  });
});

app.get('/sonolus/users/list', (req, res) => {
  const staff = [
    {
      name: 'owner',
      title: OWNER,
      tags: []
    },
    ...MODERATORS.map((name, i) => ({
      name: `moderator-${i + 1}`,
      title: name,
      tags: []
    }))
  ];

  res.json({
    title: 'Users',
    pageCount: 1,
    items: [
      ...staff,
      ...database.users
    ]
  });
});

// Content information and Create forms
app.get('/sonolus/:type/info', (req, res) => {
  const { type } = req.params;

  if (!types.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  const creates = type === 'engines'
    ? []
    : forms[type]
      ? [{
          type: 'create',
          title: `Create ${type}`,
          description: `Create a new ${type} entry.`,
          requireConfirmation: false,
          options: forms[type]
        }]
      : [];

  res.json({
    title: type.toUpperCase(),
    creates,
    sections: []
  });
});

// Content list
app.get('/sonolus/:type/list', (req, res) => {
  const { type } = req.params;

  if (!types.includes(type)) {
    return res.status(404).json({
      error: 'Unknown content type'
    });
  }

  res.json({
    title: type.toUpperCase(),
    pageCount: 1,
    items: database[type]
  });
});

// Create content metadata
app.post('/sonolus/:type/create', (req, res) => {
  const { type } = req.params;

  if (!types.includes(type) || type === 'engines') {
    return res.status(400).json({
      error: 'Create is not available for this type'
    });
  }

  let values;

  try {
    values = JSON.parse(req.body.values || '{}');
  } catch {
    return res.status(400).json({
      error: 'Invalid create values'
    });
  }

  const title = String(values.title || '').trim();

  if (!title) {
    return res.status(400).json({
      error: 'Title is required'
    });
  }

  const name = crypto.randomUUID();

  const item = {
    name,
    title,
    author: 'Unverified uploader',
    owner: null,
    status: 'pending'
  };

  database[type].push(item);

  const key = crypto.randomUUID();

  return res.json({
    key,
    hashes: [],
    shouldUpdateInfo: true
  });
});

// Level result information
app.get('/sonolus/levels/result/info', (req, res) => {
  res.json({
    submits: []
  });
});

// Health check
app.get('/', (req, res) => {
  res.json({
    name: 'Phigros Custom',
    status: 'online',
    version: '2.0.0'
  });
});

// API status
app.get('/api/status', (req, res) => {
  res.json({
    server: 'Phigros Custom',
    online: true,
    createForms: true,
    engineCreate: false,
    users: true,
    staffInformation: true,
    fileUploads: false,
    authentication: false,
    persistentDatabase: false
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: 'Internal server error'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Phigros Custom V2 started');
  console.log(`Port: ${PORT}`);
});
      
