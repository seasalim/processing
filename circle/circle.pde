// globals
float angle = 0;
int digit = 10;
int radius = 100;

// setup
void setup()
{
  size(1000, 1000);
  smooth();
  frameRate(1);
}

int taylor_sine(int x)
{
  int y = x - ( (x * x * x) / 6) + ( (x * x * x * x * x) / 120) - ( ( x * x * x * x * x * x * x) / 5040);
  println("x = " + x + " y = " + y);
  return y;
}

// draw
void draw()
{
  for (int x = -radius; x <= radius; x++)
  {
    int ysqrd = (radius * radius) - (x * x);
    int y = (int)sqrt(ysqrd);    
    point(x + 500, y + 500);
    point(x + 500, -y + 500);
  } 
}


