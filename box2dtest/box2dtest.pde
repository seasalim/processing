import org.jbox2d.util.nonconvex.*;
import org.jbox2d.dynamics.contacts.*;
import org.jbox2d.testbed.*;
import org.jbox2d.collision.*;
import org.jbox2d.common.*;
import org.jbox2d.dynamics.joints.*;
import org.jbox2d.p5.*;
import org.jbox2d.dynamics.*;

Physics physics; // The physics handler: we'll see more of this later

void setup() {
  size(640,480,P3D);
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
}

void initScene() {
  physics = new Physics(this, width, height);
  physics.setDensity(1.0);
  physics.createRect(300,200,340,300);
}
