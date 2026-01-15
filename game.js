const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 450,
  pixelArt: false,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1000 }, debug: false }
  },
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);
let player, cursors;
let juegoIniciado = false;

function preload() {
  // Fondos y objetos
  this.load.image('sky', 'https://labs.phaser.io/assets/skies/clouds.png');
  this.load.image('block', 'https://labs.phaser.io/assets/sprites/block.png');
  this.load.image('coin', 'https://labs.phaser.io/assets/sprites/apple.png');
  this.load.image('ghost', 'https://labs.phaser.io/assets/sprites/ghost.png');
  
  // Tu personaje personalizado (usando el link de la imagen generada)
  this.load.image('player', 'https://files.oaiusercontent.com/file-Sclq4WwL8xK5Z2zE6Vz7kR?se=2024-10-24T18%3A40%3A20Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D0f319597-90c2-4a7b-8b5e-1906a64f9f74.webp&sig=G06lW0vI970P/N%2BNu7ePzR0V/N/YI%2B9J/E6iR/Zl4pU%3D');
}

function create() {
  this.add.tileSprite(0, 0, 4000, 450, 'sky').setOrigin(0, 0);
  this.physics.world.setBounds(0, 0, 2400, 450);

  const platforms = this.physics.add.staticGroup();

  // Suelo inicial
  for (let x = 0; x < 500; x += 32) {
    platforms.create(x, 430, 'block').setScale(0.5).setTint(0xffb6c1).refreshBody();
  }

  // PLATAFORMAS PARA SALTAR (Diseño tipo Mario)
  const layout = [
    {x: 600, y: 320}, {x: 632, y: 320},
    {x: 800, y: 220}, {x: 832, y: 220},
    {x: 1050, y: 320}, {x: 1082, y: 320},
    {x: 1300, y: 200}, {x: 1332, y: 200}, {x: 1364, y: 200},
    {x: 1550, y: 300},
    {x: 1750, y: 220}
  ];

  layout.forEach(p => {
    platforms.create(p.x, p.y, 'block').setScale(0.5).setTint(0xffc0cb).refreshBody();
  });

  // Suelo final donde está el castillo
  for (let x = 1900; x < 2400; x += 32) {
    platforms.create(x, 430, 'block').setScale(0.5).setTint(0xffb6c1).refreshBody();
  }

  // El Castillo Final
  const castle = this.physics.add.staticSprite(2200, 350, 'block').setScale(3, 5).setAlpha(0);
  this.add.text(2150, 240, "🏰", { fontSize: '80px' });

  // Personaje
  player = this.physics.add.sprite(100, 300, 'player');
  player.setScale(0.15); // Ajustamos el tamaño de la imagen generada
  player.setCollideWorldBounds(true);
  this.physics.add.collider(player, platforms);

  // Cámara que sigue al jugador
  this.cameras.main.setBounds(0, 0, 2400, 450);
  this.cameras.main.startFollow(player, true, 0.1, 0.1);

  // Monedas
  const coins = this.physics.add.group({
    key: 'coin',
    repeat: 15,
    setXY: { x: 500, y: 0, stepX: 110 }
  });
  this.physics.add.collider(coins, platforms);
  this.physics.add.overlap(player, coins, (p, c) => { c.destroy(); });

  // Enemigo
  let enemy = this.physics.add.sprite(1100, 250, 'ghost').setScale(0.7);
  enemy.setCollideWorldBounds(true);
  enemy.setBounce(1);
  enemy.setVelocityX(-100);
  this.physics.add.collider(enemy, platforms);
  this.physics.add.overlap(player, enemy, () => { location.reload(); });

  // Evento Ganar
  this.physics.add.overlap(player, castle, () => {
    juegoIniciado = false;
    this.physics.pause();
    document.getElementById('carta-final').style.display = 'block';
  });

  cursors = this.input.keyboard.createCursorKeys();
  this.physics.pause();

  document.getElementById('btnPlay').onclick = () => {
    document.getElementById('ui-inicio').style.display = 'none';
    this.physics.resume();
    juegoIniciado = true;
  };
}

function update() {
  if (!juegoIniciado) return;
  if (cursors.left.isDown) { player.setVelocityX(-220); }
  else if (cursors.right.isDown) { player.setVelocityX(220); }
  else { player.setVelocityX(0); }

  if (cursors.up.isDown && player.body.touching.down) {
    player.setVelocityY(-550);
  }

  // Caída al vacío (si se cae de las plataformas)
  if (player.y > 440) { location.reload(); }
}