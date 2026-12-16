import static org.junit.jupiter.api.Assertions.assertEquals;

import core.Violation;
import enums.Severity;
import org.junit.jupiter.api.*;

class ViolationTest {

  private static Violation violation;

  @BeforeAll
  static void setup() {
    violation =
        new Violation(
            "Test violation",
            "This is a test message",
            Severity.WARNING,
            7,
            8,
            "A recomended Suggestion");
  }

  @Test
  void testGetters() {
    assertEquals("Test violation", violation.ruleId());
    assertEquals(7, violation.line());
    assertEquals(8, violation.column());
    assertEquals("This is a test message", violation.message());
    assertEquals(Severity.WARNING, violation.severity());
    assertEquals("A recomended Suggestion", violation.suggestion());
  }
}
