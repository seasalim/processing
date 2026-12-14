// Physics.java supplies the BoxWrap2D calls on Processing 4.
Physics physics;

void setup() {
  size(640, 480);
  frameRate(60);
  initScene();
}

void draw() {
  background(0);

  if (keyPressed) {
    //Reset everything
    physics.destroy();
    initScene();
  }
  physics.draw();
}

void initScene() {
  physics = new Physics(this, width, height);
  physics.setDensity(1.0);
  physics.createRect(300,200,340,300);
}
