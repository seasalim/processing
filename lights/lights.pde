int FRAMERATE = 120;
int NUMLIGHTS = 10;
int[] intensity = new int[FRAMERATE];
int frame = 0;

void setup()
{
  size(640,480);
  frameRate(FRAMERATE);
  smooth();
  
  for (int i=-(FRAMERATE/2); i < (FRAMERATE/2); i++)
  {
    intensity[i+(FRAMERATE/2)] = 255 + (i < 0 ? i : -i);
    print(intensity[i+(FRAMERATE/2)]);  
    print(" ");
  }
}

void draw()
{
  background(150);
  frame = (frame + 1) % FRAMERATE;

  fill(200);
  ellipse(width/2, (height/2)-80, 300, 100);
  ellipse(width/2, height/2, 600, 200);
  
  for (int i=0; i < NUMLIGHTS; i++)
  {
    fill(intensity[(frame + (i*3)) % FRAMERATE]);
    ellipse(50+(i*60), height/2, 40, 40);
  }

  if (mousePressed)
  {
    fill(100);
    ellipse(mouseX, mouseY, 80, 80);
  }  
}
