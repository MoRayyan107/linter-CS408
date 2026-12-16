package core;

import com.github.javaparser.ast.expr.BooleanLiteralExpr;
import com.github.javaparser.ast.expr.CharLiteralExpr;
import com.github.javaparser.ast.expr.DoubleLiteralExpr;
import com.github.javaparser.ast.expr.Expression;
import com.github.javaparser.ast.expr.IntegerLiteralExpr;
import com.github.javaparser.ast.expr.LongLiteralExpr;
import com.github.javaparser.ast.expr.StringLiteralExpr;
import com.github.javaparser.ast.expr.TextBlockLiteralExpr;
import java.util.Map;
import java.util.Set;

public final class Constants {

  private Constants() {}

  public static final Set<String> SUPPORTED_TRANSACTIONAL_ANNOTATION =
      Set.of(
          "org.springframework.transaction.annotation.Transactional",
          "jakarta.transaction.Transactional");

  public static final Set<String> SUPPORTED_TRANSACTIONAL_IMPORTS_ASTERISK =
      Set.of("org.springframework.transaction.annotation", "jakarta.transaction");

  /**
   * Parameter types (simple names) a literal argument can be passed to. Used to narrow overloads
   * without the symbol solver.
   */
  public static final Map<Class<? extends Expression>, Set<String>> LITERAL_COMPATIBLE_TYPES =
      Map.of(
          StringLiteralExpr.class, Set.of("String", "CharSequence"),
          TextBlockLiteralExpr.class, Set.of("String", "CharSequence"),
          IntegerLiteralExpr.class, Set.of("int", "long", "float", "double", "Integer", "Number"),
          LongLiteralExpr.class, Set.of("long", "float", "double", "Long", "Number"),
          DoubleLiteralExpr.class, Set.of("float", "double", "Float", "Double", "Number"),
          CharLiteralExpr.class, Set.of("char", "int", "long", "float", "double", "Character"),
          BooleanLiteralExpr.class, Set.of("boolean", "Boolean"));

  /**
   * Parameter types whose compatibility with literals is fully known. Any other parameter type
   * (Object, generics, user types) may accept a literal, so it is never ruled out.
   */
  public static final Set<String> LITERAL_CHECKED_TYPES =
      Set.of(
          "boolean",
          "byte",
          "short",
          "char",
          "int",
          "long",
          "float",
          "double",
          "Boolean",
          "Byte",
          "Short",
          "Character",
          "Integer",
          "Long",
          "Float",
          "Double",
          "Number",
          "String",
          "CharSequence");

  // RULE IDS
  public static final String CATCH_CLAUSE_RULE_ID = "CATCH_CLAUSE_EMPTY_BODY";
  public static final String TRANSACTIONAL_SELF_INVOCATION_RULE_ID =
      "TRANSACTIONAL_SELF_INVOCATION";
}
