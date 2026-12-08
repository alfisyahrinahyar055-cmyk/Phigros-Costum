
import express from 'express';

const app = express();
app.use(express.json({ limit: '50mb' }));

const types = [
  'levels',
  'engines',
  'skins',
  'backgrounds',
  'effects',
  'particles',
  'replays',
  'posts',
  'playlists'
];

// Halaman utama Sonolus
app.get('/sonolus/info', (req, res) => {
  res.json({
    title: 'Phigros Custom',
    description: 'Community server for custom Phigros content.',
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
      { type: 'authentication', title: 'Login' },
      { type: 'configuration' }
    ],
    configuration: {
      options: []
    }
  });
});

// Informasi setiap menu
for (const type of types) {
  app.get(`/sonolus/${type}/info`, (req, res) => {
    res.json({
      title: type.toUpperCase(),
      sections: []
    });
  });

  // Daftar item
  app.get(`/sonolus/${type}/list`, (req, res) => {
    res.json({
      title: type.toUpperCase(),
      pageCount: 0,
      items: []
    });
  });
}

// Status server
app.get('/', (req, res) => {
  res.json({
    name: 'Phigros Custom',
    status: 'online',
    sonolus: true
  });
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Phigros Custom server is running');
});
