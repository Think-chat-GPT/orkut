const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'orkut.db');

// Criar pasta de uploads se não existir
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Criar pasta de dados se não existir (para Docker)
const dataDir = path.dirname(DB_PATH);
if (dataDir !== __dirname && !fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Configurar Multer para upload de imagens
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'img-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Limite de 5MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const ext = path.extname(file.originalname).toLowerCase();
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(ext);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas (jpeg, jpg, png, gif, webp)'));
  }
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('dist')); // Servir build do Vue
app.use('/uploads', express.static(uploadsDir));

// Inicializar banco de dados SQLite
const db = new Database(DB_PATH);
console.log('📦 Banco de dados:', DB_PATH);

// Criar tabelas com campos expandidos
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT,
    status TEXT DEFAULT 'Solteiro(a)',
    bio TEXT,
    birthday TEXT,
    age INTEGER,
    city TEXT,
    country TEXT DEFAULT 'Brasil',
    interests TEXT,
    who_am_i TEXT,
    children TEXT,
    ethnicity TEXT,
    pets TEXT,
    living_with TEXT,
    hometown TEXT,
    website TEXT,
    passions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    album_id INTEGER NOT NULL,
    url TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_profile_id TEXT NOT NULL,
    from_profile_id TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (to_profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (from_profile_id) REFERENCES profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS scraps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_profile_id TEXT NOT NULL,
    from_profile_id TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (to_profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (from_profile_id) REFERENCES profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS communities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    image TEXT,
    created_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS community_members (
    community_id INTEGER NOT NULL,
    profile_id TEXT NOT NULL,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (community_id, profile_id),
    FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE CASCADE,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
  );
`);

// ==================== ROTAS DE PERFIS ====================

// Listar todos os perfis
app.get('/api/profiles', (req, res) => {
  try {
    const profiles = db.prepare('SELECT * FROM profiles ORDER BY created_at DESC').all();
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obter perfil específico com álbuns e depoimentos
app.get('/api/profiles/:id', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);

    if (!profile) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    // Buscar álbuns com fotos
    const albums = db.prepare(`
      SELECT a.*,
        (SELECT json_group_array(json_object('id', p.id, 'url', p.url, 'created_at', p.created_at))
         FROM photos p WHERE p.album_id = a.id) as photos
      FROM albums a
      WHERE a.profile_id = ?
      ORDER BY a.created_at DESC
    `).all(req.params.id);

    // Parsear JSON das fotos
    albums.forEach(album => {
      album.photos = JSON.parse(album.photos || '[]');
    });

    // Buscar depoimentos
    const testimonials = db.prepare(`
      SELECT t.*,
        p.name as from_name,
        p.avatar as from_avatar
      FROM testimonials t
      JOIN profiles p ON t.from_profile_id = p.id
      WHERE t.to_profile_id = ?
      ORDER BY t.created_at DESC
    `).all(req.params.id);

    // Formatar depoimentos
    const formattedTestimonials = testimonials.map(t => ({
      id: t.id,
      from: {
        id: t.from_profile_id,
        name: t.from_name,
        avatar: t.from_avatar
      },
      message: t.message,
      date: t.created_at
    }));

    profile.albums = albums;
    profile.testimonials = formattedTestimonials;

    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Criar novo perfil
app.post('/api/profiles', (req, res) => {
  try {
    const {
      id, name, avatar, status, bio, birthday, age, city, country,
      interests, who_am_i, children, ethnicity, pets, living_with,
      hometown, website, passions
    } = req.body;

    // Verificar se username já existe
    const existing = db.prepare('SELECT id FROM profiles WHERE id = ?').get(id);
    if (existing) {
      return res.status(400).json({ error: 'Username já está em uso!' });
    }

    const stmt = db.prepare(`
      INSERT INTO profiles (id, name, avatar, status, bio, birthday, age, city, country,
        interests, who_am_i, children, ethnicity, pets, living_with, hometown, website, passions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id.toLowerCase(),
      name,
      avatar || '/default-avatar.svg',
      status || 'Solteiro(a)',
      bio || '',
      birthday || '',
      age || null,
      city || '',
      country || 'Brasil',
      interests || '',
      who_am_i || '',
      children || '',
      ethnicity || '',
      pets || '',
      living_with || '',
      hometown || '',
      website || '',
      passions || ''
    );

    res.json({ success: true, profileId: id.toLowerCase() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar perfil
app.put('/api/profiles/:id', (req, res) => {
  try {
    const {
      name, avatar, status, bio, birthday, age, city, country,
      interests, who_am_i, children, ethnicity, pets, living_with,
      hometown, website, passions
    } = req.body;

    const stmt = db.prepare(`
      UPDATE profiles
      SET name = ?, avatar = ?, status = ?, bio = ?, birthday = ?, age = ?,
          city = ?, country = ?, interests = ?, who_am_i = ?, children = ?,
          ethnicity = ?, pets = ?, living_with = ?, hometown = ?, website = ?, passions = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      name, avatar, status, bio, birthday, age, city, country,
      interests, who_am_i, children, ethnicity, pets, living_with,
      hometown, website, passions, req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar perfil
app.delete('/api/profiles/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM profiles WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTA DE UPLOAD ====================

app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      url: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTAS DE ÁLBUNS ====================

app.post('/api/albums', (req, res) => {
  try {
    const { profile_id, name } = req.body;

    const stmt = db.prepare(`
      INSERT INTO albums (profile_id, name)
      VALUES (?, ?)
    `);

    const result = stmt.run(profile_id, name);

    res.json({ success: true, albumId: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/albums/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM albums WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Álbum não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTAS DE FOTOS ====================

app.post('/api/photos', (req, res) => {
  try {
    const { album_id, url } = req.body;

    // Verificar se o álbum já tem 6 fotos
    const count = db.prepare('SELECT COUNT(*) as count FROM photos WHERE album_id = ?').get(album_id);

    if (count.count >= 6) {
      return res.status(400).json({ error: 'Álbum já atingiu o limite de 6 fotos!' });
    }

    const stmt = db.prepare(`
      INSERT INTO photos (album_id, url)
      VALUES (?, ?)
    `);

    const result = stmt.run(album_id, url);

    res.json({ success: true, photoId: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/photos/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM photos WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Foto não encontrada' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTAS DE DEPOIMENTOS ====================

app.post('/api/testimonials', (req, res) => {
  try {
    const { to_profile_id, from_profile_id, message } = req.body;

    const stmt = db.prepare(`
      INSERT INTO testimonials (to_profile_id, from_profile_id, message)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(to_profile_id, from_profile_id, message);

    res.json({ success: true, testimonialId: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/testimonials/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM testimonials WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Depoimento não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTAS DE SCRAPS ====================

app.get('/api/profiles/:id/scraps', (req, res) => {
  try {
    const scraps = db.prepare(`
      SELECT s.*,
        p.name as from_name,
        p.avatar as from_avatar
      FROM scraps s
      JOIN profiles p ON s.from_profile_id = p.id
      WHERE s.to_profile_id = ?
      ORDER BY s.created_at DESC
    `).all(req.params.id);

    const formattedScraps = scraps.map(s => ({
      id: s.id,
      from_name: s.from_name,
      from_avatar: s.from_avatar,
      from_id: s.from_profile_id,
      message: s.message,
      created_at: s.created_at
    }));

    res.json(formattedScraps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/profiles/:id/scraps', (req, res) => {
  try {
    const { from, message } = req.body;
    const to_profile_id = req.params.id;

    // Verificar se ambos os perfis existem
    const toProfile = db.prepare('SELECT id FROM profiles WHERE id = ?').get(to_profile_id);
    const fromProfile = db.prepare('SELECT id FROM profiles WHERE id = ?').get(from);

    if (!toProfile) {
      return res.status(404).json({ error: 'Perfil destinatário não encontrado' });
    }

    if (!fromProfile) {
      return res.status(404).json({ error: 'Perfil remetente não encontrado' });
    }

    const stmt = db.prepare(`
      INSERT INTO scraps (to_profile_id, from_profile_id, message)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(to_profile_id, from, message);

    res.json({ success: true, scrapId: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/scraps/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM scraps WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Scrap não encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ROTAS DE COMUNIDADES ====================

// Listar todas as comunidades
app.get('/api/communities', (req, res) => {
  try {
    const communities = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as members_count
      FROM communities c
      ORDER BY c.created_at DESC
    `).all();

    res.json(communities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obter comunidade específica
app.get('/api/communities/:id', (req, res) => {
  try {
    const community = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as members_count
      FROM communities c
      WHERE c.id = ?
    `).get(req.params.id);

    if (!community) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }

    // Buscar membros da comunidade
    const members = db.prepare(`
      SELECT p.id, p.name, p.avatar
      FROM community_members cm
      JOIN profiles p ON cm.profile_id = p.id
      WHERE cm.community_id = ?
      ORDER BY cm.joined_at DESC
      LIMIT 12
    `).all(req.params.id);

    community.members = members;

    res.json(community);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Criar comunidade
app.post('/api/communities', (req, res) => {
  try {
    const { name, description, image, created_by } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Nome da comunidade é obrigatório' });
    }

    const stmt = db.prepare(`
      INSERT INTO communities (name, description, image, created_by)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(name, description || '', image || '/default-community.svg', created_by);

    // Adicionar criador como membro
    if (created_by) {
      db.prepare(`
        INSERT INTO community_members (community_id, profile_id)
        VALUES (?, ?)
      `).run(result.lastInsertRowid, created_by);
    }

    res.json({ success: true, communityId: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar comunidade
app.put('/api/communities/:id', (req, res) => {
  try {
    const { name, description, image } = req.body;

    const stmt = db.prepare(`
      UPDATE communities
      SET name = ?, description = ?, image = ?
      WHERE id = ?
    `);

    const result = stmt.run(name, description, image, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar comunidade
app.delete('/api/communities/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM communities WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar comunidades de um usuário
app.get('/api/profiles/:id/communities', (req, res) => {
  try {
    const communities = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as members_count
      FROM communities c
      JOIN community_members cm ON c.id = cm.community_id
      WHERE cm.profile_id = ?
      ORDER BY cm.joined_at DESC
    `).all(req.params.id);

    res.json(communities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Entrar em uma comunidade
app.post('/api/communities/:id/join', (req, res) => {
  try {
    const { profile_id } = req.body;
    const community_id = req.params.id;

    // Verificar se a comunidade existe
    const community = db.prepare('SELECT id FROM communities WHERE id = ?').get(community_id);
    if (!community) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }

    // Verificar se já é membro
    const existing = db.prepare(`
      SELECT * FROM community_members WHERE community_id = ? AND profile_id = ?
    `).get(community_id, profile_id);

    if (existing) {
      return res.status(400).json({ error: 'Você já é membro desta comunidade' });
    }

    db.prepare(`
      INSERT INTO community_members (community_id, profile_id)
      VALUES (?, ?)
    `).run(community_id, profile_id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sair de uma comunidade
app.post('/api/communities/:id/leave', (req, res) => {
  try {
    const { profile_id } = req.body;
    const community_id = req.params.id;

    const result = db.prepare(`
      DELETE FROM community_members WHERE community_id = ? AND profile_id = ?
    `).run(community_id, profile_id);

    if (result.changes === 0) {
      return res.status(400).json({ error: 'Você não é membro desta comunidade' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verificar se usuário é membro de uma comunidade
app.get('/api/communities/:id/membership/:profile_id', (req, res) => {
  try {
    const membership = db.prepare(`
      SELECT * FROM community_members WHERE community_id = ? AND profile_id = ?
    `).get(req.params.id, req.params.profile_id);

    res.json({ isMember: !!membership });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SPA fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ==================== SERVIDOR ====================

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════╗
  ║     🎉 Orkut Vue Server Iniciado! 🎉         ║
  ╠═══════════════════════════════════════════════╣
  ║  Servidor rodando em:                         ║
  ║  👉 http://localhost:${PORT}                     ║
  ║                                               ║
  ║  Banco de dados: orkut.db                     ║
  ║  Status: ✅ Pronto para uso!                  ║
  ╚═══════════════════════════════════════════════╝
  `);
});

process.on('SIGINT', () => {
  db.close();
  console.log('\n👋 Servidor encerrado. Até logo!');
  process.exit(0);
});
