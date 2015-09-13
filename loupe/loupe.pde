// globals
float angle = 0;
int digit = 10;
PImage p;
PImage m;

// setup
void setup()
{
  size(640, 480);
  smooth();
  noCursor();
  p = loadImage("image.jpg");
  m = loadImage("smallmask.jpg");
  frameRate(60);
}

// draw
void draw()
{
  image(p, 0, 0, width, height); 
  PImage g = get(mouseX-25, mouseY-25, 50, 50);
  println("g = " + g.width + " , " + g.height);
  if ((g.width == 50) && (g.height == 50))
  {
    g.mask(m);
  }
  image(g, mouseX-100, mouseY-100, 200, 200);
  //image(m, 0, 0);
  strokeWeight(20);
  stroke(100);
  noFill();
  //ellipse(mouseX, mouseY, 200, 200);
}


