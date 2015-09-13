


void setup()
{
  size(640, 480);
  frameRate(60);
  
  int[] a1 = { 5, 10, 25 };
  int[] a2 = { 1, 15, 30 };
  merge(a1, a2);
}

// draw
void draw()
{
  //ellipse(mouseX, mouseY, 200, 200);
}



int[] merge(int[] a, int[] b)
{
  int[] newArr = new int[a.length + b.length];
  
  int i1 = 0;
  int i2 = 0;
  
  for (int i = 0; i < newArr.length; i++)
  {
    if (i1 >= a.length)
    {
      newArr[i] = b[i2];
      i2++;
    }
    else if (i2 >= b.length)
    {
      newArr[i] = a[i1];
      i1++;
    }
    else
    {
      if (a[i1] <= b[i2])
      {
        newArr[i] = a[i1];
        i1++;
      }
      else
      {
        newArr[i] = b[i2];
        i2++;
      } 
    }
  } 

  printArray(newArr);
  return newArr;
}
