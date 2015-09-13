import ddf.minim.*;
import ddf.minim.signals.*;
import ddf.minim.analysis.*;
import ddf.minim.effects.*;
import fisica.*;

// Constants
int MAXBIRDS = 10;
int STARTX = 700;
int STARTY = 340;
int MAXPIGS = 16;
int BOXWIDTH = 30;
int BOXHEIGHT = 30;

// Globals
Minim minim;
AudioSample[] samples;
FWorld world;
FCircle reticle;
FCircle[] birds = new FCircle[MAXBIRDS];
FBox[] pigs = new FBox[MAXPIGS];
FBox platform;
PImage[] img = new PImage[7];
boolean gameOver = false;
int hitCounter[] = new int[MAXBIRDS];
PFont fontLarge;
int wave = 1;
int score = 0;
int highScore = 0;
int current = 0;
int waveTransition = -1;

// Setup
void setup() {
  size(768, 384);
  smooth();
  frameRate(30);
  noCursor();

  // Load images
  img[0] = loadImage("bird.png");
  img[1] = loadImage("hitbird.png");
  img[2] = loadImage("pig.png");
  img[3] = loadImage("reticle.png");
  img[4] = loadImage("bg.jpg");
  img[5] = loadImage("nest.png");
  img[6] = loadImage("clouds.png");
  
  // Create world
  Fisica.init(this);
  world = new FWorld();
  world.setGravity(0, 800);
  world.setEdges();
  world.setEdgesRestitution(0.5);

  // Create reticle
  reticle = new FCircle(80);
  reticle.attachImage(img[3]);
  reticle.setStatic(true);
  reticle.setSensor(true);
  world.add(reticle);
  
  // Create birds
  for (int i=0; i < MAXBIRDS; i++) {
    birds[i] = new FCircle(10);
    birds[i].attachImage(img[0]);
    birds[i].setDensity(100);
    world.add(birds[i]);
  }
  
  // Create pigs
  for (int i=0; i < MAXPIGS; i++) {
    pigs[i] = new FBox(BOXWIDTH, BOXHEIGHT);
    pigs[i].attachImage(img[2]);
    pigs[i].setRestitution(0.5);
    pigs[i].setDensity(0.5);
    pigs[i].setFriction(0.5);
    world.add(pigs[i]);
  }
 
  // Create platform
  platform = new FBox(width, BOXHEIGHT);
  platform.setStatic(true);
  platform.setDrawable(false);
  platform.setGrabbable(false);
  platform.setPosition(width/2, height-(BOXHEIGHT/2)-2);
  world.add(platform);
  
  // Load audio
  minim = new Minim(this);  
  samples = new AudioSample[3];
  samples[0] = minim.loadSample("launch.mp3", 512);
  samples[1] = minim.loadSample("fire.mp3", 512);
  samples[2] = minim.loadSample("die.mp3", 512);
  
  // Load fonts
  fontLarge = loadFont("C64ProMono-Style-48.vlw");
  
  // Reset actors
  resetpigs();  
}

// Hit a bird
void hitBird(int i) {
  if (hitCounter[i] < 0) {
    hitCounter[i] = 15;
    birds[i].attachImage(img[1]);  
    birds[i].setVelocity(0, birds[i].getVelocityY());
    addScore(100);
    if (++current > 10) {
      nextWave();
    }
  }
}

// Reset a bird
void resetBird(int i) {
  birds[i].attachImage(img[0]);
  birds[i].setRotation(0);
  birds[i].resetForces();
  birds[i].setDrawable(i < wave);  
  if (i < wave) {
    //println("reset bird " + i + " draw = " + (i < wave));
    birds[i].recreateInWorld();
    birds[i].setPosition(STARTX, STARTY);
    birds[i].setVelocity(-(300 + random(500)), -(300 + random(500)));
  }
  else {
    birds[i].setPosition(STARTX + 100, STARTY);
    birds[i].setVelocity(0, 0);
  }
  hitCounter[i] = -1;
}

// Reset pigs
void resetpigs() {
  for (int i=0; i < MAXPIGS/4; i++) {
    for (int j=0; j < MAXPIGS/4; j++) {
      pigs[(i*MAXPIGS/4)+j].setPosition(100+(j*(BOXWIDTH)), height-((i+1)*(BOXHEIGHT/2)+(i+1)*6));
      pigs[(i*MAXPIGS/4)+j].setRotation(0);
      pigs[(i*MAXPIGS/4)+j].setVelocity(0,0);
      pigs[(i*MAXPIGS/4)+j].resetForces();
    }
  }  
}

// Reset everything
void reset() {
  gameOver = false;
  score = 0;
  wave = 1;
  current = 0;
  
  for (int i=0; i < MAXBIRDS; i++) {
    resetBird(i);
  }
  resetpigs();
  
  samples[0].trigger();
}

// Next wave
void nextWave() {
  //println("--- NEXT WAVE ---");
  if (wave < 10) {
    wave++;
    waveTransition = 60;
    for (int i=wave-1; i < MAXBIRDS; i++) {
      resetBird(i);
    }
  }
  current = 0;  
}

// Update score
void addScore(int n) {
  score += n;
  if (score > highScore) {
    highScore = score;
  }  
}

// Handle mouse move
void mouseMoved() {
  reticle.setPosition(mouseX, mouseY);
}

// Handle mouse press
void mousePressed() {
  samples[1].trigger();
  for (int i=0; i < MAXBIRDS; i++) {
    if (reticle.isTouchingBody(birds[i])) {
      hitBird(i);
    }
  }
}

// Handle key press
void keyPressed() { 
  if (key == ' ' && gameOver) {
    reset();
  }
}

 void contactStarted(FContact c) {
   for (int i=0; i < MAXBIRDS; i++) {
     if ((c.getBody1() == birds[i]) || (c.getBody2() == birds[i])) {
         birds[i].setFill(30, 190, 200);
         for (int j=0; j < MAXPIGS; j++) {
           if (birds[i].isTouchingBody(pigs[j])) {
             if (gameOver == false) {
               println("GAME OVER: Bird " + i + " hit box " + j);
               samples[2].trigger();
               gameOver = true;
             }
           }
         }
     }
   }
 }
 
// Handle drawing
void draw() {
  image(img[4], 0, 0);
  image(img[5], STARTX-(img[5].width/2), STARTY);
  image(img[6], -frameCount % (img[6].width/2), -60);
  
  if (gameOver) {
    fill(150, 100);
    textFont(fontLarge, 48);     
    textAlign(CENTER);
    text("GAME OVER", width / 2, height / 2);
    textFont(fontLarge, 12);
    textAlign(CENTER);
    text("PRESS SPACE TO RESTART", width / 2, 40 + height / 2);    
  }
  else if (waveTransition >= 0) {
    fill(150, 100);
    textFont(fontLarge, 48);     
    textAlign(CENTER);
    text("WAVE " + wave, width / 2, height / 2);
    waveTransition--;
  }
  else
  {
    addScore(1);
    for (int i=0; i < MAXBIRDS; i++) {
      if (hitCounter[i] >= 0) {
        if (hitCounter[i] == 0) {
          resetBird(i);
        }
        hitCounter[i]--;
      }
      
      if (birds[i].isResting()) {
        resetBird(i);
      }
    }
  }

  fill(150);
  textFont(fontLarge, 12);
  textAlign(LEFT);
  text("WAVE: " + nf(wave, 2) + "-" + current, 10, 20);
  text("SCORE: " + nf(score, 6), 280, 20);
  text("HIGH: " + nf(highScore,6), 615, 20);
    
  world.step();  
  world.draw(this);  
}
