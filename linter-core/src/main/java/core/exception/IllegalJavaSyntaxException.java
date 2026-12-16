package core.exception;

import com.github.javaparser.Problem;
import java.util.List;
import lombok.Getter;

@Getter
public class IllegalJavaSyntaxException extends RuntimeException {

  private final List<Problem> problems;

  public IllegalJavaSyntaxException(String message, List<Problem> problems) {
    super(message);
    this.problems = problems;
  }

  public List<Problem> getProblems() {
    return problems;
  }
}
