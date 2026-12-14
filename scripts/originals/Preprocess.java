import java.io.StringWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import processing.mode.java.preproc.PdePreprocessor;

// Use Processing's own Java Mode conversion for size(), color, floats and callbacks.
class Preprocess {
  public static void main(String[] args) throws Exception {
    processing.app.Base.setCommandLine();
    processing.app.Preferences.skipInit();
    processing.app.Preferences.setBoolean("preproc.substitute_unicode", false);
    Path source = Path.of(args[0]);
    Path target = Path.of(args[1]);
    try (var folders = Files.list(source)) {
      for (Path folder : folders.filter(Files::isDirectory).toList()) {
        String name = folder.getFileName().toString();
        Path sketch = folder.resolve(name + ".pde");
        if (!Files.exists(sketch)) continue;

        var preprocessor = PdePreprocessor.builderFor(name).setTabSize(2)
            .setCoreImports(List.of("processing.core.*")).setDefaultImports(List.of()).build();
        var writer = new StringWriter();
        preprocessor.write(writer, Files.readString(sketch));
        String java = writer.toString().replaceAll("(?m)^import (ddf|org\\.jbox2d)\\..*\\R", "");
        Files.writeString(target.resolve(name + ".java"), java);
      }
    }
  }
}
