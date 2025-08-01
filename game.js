import { getStoryData } from './supabase.js';

// Initialize PixiJS
const app = new PIXI.Application({ width: 800, height: 600 });
document.body.appendChild(app.view);

// Initialize Matter.js
const engine = Matter.Engine.create();
const world = engine.world;

// Puppet physics
const puppet = Matter.Bodies.rectangle(400, 300, 50, 100, {
  frictionAir: 0.1, // Simulate water resistance
  inertia: Infinity // Prevent rotation
});
Matter.World.add(world, puppet);

// PixiJS sprite for puppet
const puppetSprite = new PIXI.Sprite(PIXI.Texture.WHITE);
puppetSprite.width = 50;
puppetSprite.height = 100;
puppetSprite.tint = 0x00ff00;
puppetSprite.anchor.set(0.5);
app.stage.addChild(puppetSprite);

// Water effect (simple circle)
const waterEffect = new PIXI.Graphics();
app.stage.addChild(waterEffect);

// Audio
const audioContext = new AudioContext();
const loadSound = async (url) => {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  return await audioContext.decodeAudioData(arrayBuffer);
};
let waterSound, cheerSound;
Promise.all([
  loadSound('assets/water-splash.mp3'),
  loadSound('assets/cheer.mp3')
]).then(([water, cheer]) => {
  waterSound = water;
  cheerSound = cheer;
});

// Game state
let storyData = [];
let currentChapter = 0;
let currentSequence = 0;
let currentKeyIndex = 0;
let lastKeyTime = 0;
const keyDelay = 1000; // 1s delay between keys
let score = 0;

// UI elements
const npcDialogue = document.getElementById('npcDialogue');
const keyPrompt = document.getElementById('keyPrompt');
const audienceFeedback = document.getElementById('audienceFeedback');

// Load story data from Supabase
getStoryData().then(data => {
  storyData = data;
  startChapter(0);
});

// Input handling
document.addEventListener('keydown', (event) => {
  if (Date.now() - lastKeyTime < keyDelay) return;
  if (!storyData[currentChapter]) return;
  const expectedKey = storyData[currentChapter].key_sequences[currentSequence][currentKeyIndex];
  if (event.key.toUpperCase() === expectedKey) {
    playAnimation(storyData[currentChapter].animations[currentSequence][currentKeyIndex]);
    playSound(waterSound);
    score += 10;
    audienceFeedback.textContent = 'Tuyệt vời!';
    currentKeyIndex++;
    if (currentKeyIndex >= storyData[currentChapter].key_sequences[currentSequence].length) {
      currentSequence++;
      currentKeyIndex = 0;
      playSound(cheerSound);
      if (currentSequence >= storyData[currentChapter].key_sequences.length) {
        currentChapter++;
        if (currentChapter < storyData.length) {
          startChapter(currentChapter);
        } else {
          npcDialogue.textContent = 'Chúc mừng! Bạn đã hoàn thành lễ hội!';
          keyPrompt.textContent = '';
          audienceFeedback.textContent = `Điểm: ${score}`;
          // Save score to Supabase
          saveScore('Player', score);
        }
      } else {
        updateKeyPrompt();
      }
    } else {
      updateKeyPrompt();
    }
    lastKeyTime = Date.now();
  } else {
    audienceFeedback.textContent = 'Lỡ nhịp rồi!';
    Matter.Body.applyForce(puppet, puppet.position, { x: 0.01, y: 0 }); // Shake effect
  }
});

// Animation function
function playAnimation(animation) {
  // Simple animation for MVP
  if (animation === 'wave') {
    puppetSprite.y -= 10;
    setTimeout(() => puppetSprite.y += 10, 500);
  } else if (animation === 'bow') {
    puppetSprite.rotation = 0.2;
    setTimeout(() => puppetSprite.rotation = 0, 500);
  }
  // Water effect
  waterEffect.clear();
  waterEffect.lineStyle(2, 0x00aaff);
  waterEffect.drawCircle(puppetSprite.x, puppetSprite.y, 20);
  let radius = 20;
  const ripple = setInterval(() => {
    waterEffect.clear();
    waterEffect.lineStyle(2, 0x00aaff, 1 - radius / 50);
    waterEffect.drawCircle(puppetSprite.x, puppetSprite.y, radius);
    radius += 5;
    if (radius > 50) clearInterval(ripple);
  }, 100);
}

// Play sound
function playSound(soundBuffer) {
  const source = audioContext.createBufferSource();
  source.buffer = soundBuffer;
  source.connect(audioContext.destination);
  source.start();
}

// Start chapter
function startChapter(chapterIndex) {
  currentSequence = 0;
  currentKeyIndex = 0;
  npcDialogue.textContent = storyData[chapterIndex].npc_dialogue;
  updateKeyPrompt();
}

// Update key prompt
function updateKeyPrompt() {
  keyPrompt.textContent = storyData[currentChapter].key_sequences[currentSequence].slice(currentKeyIndex).join(' ');
}

// Game loop
app.ticker.add(() => {
  Matter.Engine.update(engine, 1000 / 60);
  puppetSprite.x = puppet.position.x;
  puppetSprite.y = puppet.position.y;
});