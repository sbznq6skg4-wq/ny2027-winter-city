# Yangi Yil 2027 — Qishki Shahar (Junior IT)

Multiplayer web-o‘yin: 3D/2.5D qishki shahar, Kevin (Home Alone uslubi), NPClar, Junior IT binosi, missiyalar va Socket.io multiplayer.

## Tuzilma

```
ny2027-game/
├── package.json
├── server.js
├── README.md
├── public/
│   ├── index.html
│   ├── css/
│   └── js/
│       ├── world.js
│       ├── interior.js
│       ├── entities.js
│       └── ui.js
└── assets/
    ├── music.mp3          ← Electro-Pop musiqa
    ├── videos/            ← 2 ta tabrik videosi (greeting1.mp4, greeting2.mp4)
    ├── audio/             ← o‘zbekcha ovozlar (cold.mp3, hello.mp3 va h.k.)
    └── images/            ← mashinalar, personajlar, binolar rasmlari
```

## GitHub

1. Yangi repo yarating.
2. Barcha fayllarni push qiling.
3. `assets/` ichiga video, musiqa va ovoz fayllarini qo‘ying.

## Render.com deploy

1. New → Web Service
2. GitHub reposini ulang
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment: Node
6. Deploy

Server avtomatik `PORT` o‘qiyadi.

## Ishga tushirish (local)

```bash
cd ny2027-game
npm install
npm start
```

Brauzerda: http://localhost:3000

## Xususiyatlar

- Landing: aylanuvchi videolar + musiqa + qor toggle
- Katta chegaralangan qishki shahar (minimap)
- Kevin (qizil sviter), NPClar, mashinalar (Damas, Cobalt, Spark va boshqalar)
- Junior IT binosiga kirish (E)
- Inventar: salyut, qorbo‘ron, sovg‘a
- Multiplayer: boshqa o‘yinchilar, salyutlar, tilaklar ko‘rinadi
- O‘zbekcha dialog tugmalari + oldindan yozilgan ovozlar
- Promptlar tarixi va qisqacha izoh modallari

## Eslatma

Media fayllar (video, mp3) siz tomoningizdan `assets/` ga qo‘yilishi kerak. Kod ularni avtomatik yuklaydi.
