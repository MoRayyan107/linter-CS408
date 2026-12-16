package core.rules;

import static core.Constants.*;

import com.github.javaparser.ast.CompilationUnit;
import com.github.javaparser.ast.ImportDeclaration;
import com.github.javaparser.ast.Node;
import com.github.javaparser.ast.body.BodyDeclaration;
import com.github.javaparser.ast.body.ClassOrInterfaceDeclaration;
import com.github.javaparser.ast.body.MethodDeclaration;
import com.github.javaparser.ast.body.Parameter;
import com.github.javaparser.ast.body.TypeDeclaration;
import com.github.javaparser.ast.expr.AnnotationExpr;
import com.github.javaparser.ast.expr.Expression;
import com.github.javaparser.ast.expr.MethodCallExpr;
import com.github.javaparser.ast.expr.Name;
import com.github.javaparser.ast.expr.ObjectCreationExpr;
import com.github.javaparser.ast.type.Type;
import core.Violation;
import enums.Severity;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Flags a call to a {@code @Transactional} method of the same class. The call bypasses the Spring
 * proxy, so the method's transaction settings are ignored.
 *
 * <p>Matching is by AST structure only (no symbol solver). See {@code
 * docs/transaction-self-invocation.md}.
 */
public class TransactionalSelfInvocationRule implements Rule {

  @Override
  public String ruleId() {
    return TRANSACTIONAL_SELF_INVOCATION_RULE_ID;
  }

  @Override
  public List<Violation> check(CompilationUnit ast) {
    List<Violation> violations = new ArrayList<>();

    for (MethodCallExpr call : ast.findAll(MethodCallExpr.class)) {
      if (!isSelfCall(call)) continue;

      Optional<Node> target = targetType(call);

      // interfaces have no instance bodies to proxy
      if (target.isEmpty()
          || (target.get() instanceof ClassOrInterfaceDeclaration c && c.isInterface())) continue;

      List<MethodDeclaration> candidates = findCandidates(methodsOf(target.get()), call);

      // the spec says skip when the overload can't be identified reliably
      if (candidates.size() == 1 && isTransactional(candidates.getFirst(), ast)) {
        violations.add(createSelfInvocationViolation(call));
      }
    }
    return violations;
  }

  /**
   * The type whose method the call targets: the type named by {@code X.this}, otherwise the nearest
   * enclosing type or anonymous class body.
   */
  private Optional<Node> targetType(MethodCallExpr call) {
    Optional<String> qualifier =
        call.getScope().flatMap(scope -> scope.asThisExpr().getTypeName()).map(Name::getIdentifier);

    Node child = call;
    for (Node node = call.getParentNode().orElse(null);
        node != null;
        child = node, node = node.getParentNode().orElse(null)) {
      if (node instanceof TypeDeclaration<?> type) {
        if (qualifier.isEmpty() || type.getNameAsString().equals(qualifier.get())) {
          return Optional.of(type);
        }
      } else if (qualifier.isEmpty() && isAnonymousBodyOf(node, child)) {
        return Optional.of(node);
      }
    }
    return Optional.empty();
  }

  /** True if {@code child} is a member of {@code node}'s anonymous class body (not a ctor arg). */
  private boolean isAnonymousBodyOf(Node node, Node child) {
    return node instanceof ObjectCreationExpr creation
        && creation
            .getAnonymousClassBody()
            .map(body -> body.stream().anyMatch(member -> member == child))
            .orElse(false);
  }

  private List<MethodDeclaration> methodsOf(Node target) {
    if (target instanceof TypeDeclaration<?> type) return type.getMethods();
    return ((ObjectCreationExpr) target)
        .getAnonymousClassBody().orElseThrow().stream()
            .filter(BodyDeclaration::isMethodDeclaration)
            .map(BodyDeclaration::asMethodDeclaration)
            .toList();
  }

  /**
   * Checks if a method call is a self-call.
   *
   * <p>A self-call is a call to a method of the same class, either as {@code this.method()} or
   * {@code method()} <br>
   * NOT on {@code ClassName.method()}
   *
   * @param call the check on a method call expression
   * @return true if the method call is a self-call, false otherwise
   */
  private boolean isSelfCall(MethodCallExpr call) {
    return call.getScope().map(Expression::isThisExpr).orElse(true);
  }

  /**
   * Find the non-static methods the call could select: same name, same number of arguments, and no
   * parameter that clashes with a literal argument.
   *
   * @param methods the methods of the target type
   * @param call the method call expression to match the methods
   * @return the remaining overloads; more than one means the target is ambiguous
   */
  private List<MethodDeclaration> findCandidates(
      List<MethodDeclaration> methods, MethodCallExpr call) {
    return methods.stream()
        .filter(method -> method.getNameAsString().equals(call.getNameAsString()))
        .filter(method -> method.getParameters().size() == call.getArguments().size())
        .filter(method -> !method.isStatic())
        .filter(method -> argumentsFit(method, call))
        .toList();
  }

  private boolean argumentsFit(MethodDeclaration method, MethodCallExpr call) {
    for (int i = 0; i < call.getArguments().size(); i++) {
      if (!argumentFits(method.getParameter(i), call.getArgument(i))) return false;
    }
    return true;
  }

  /** Only literals are checked; any other argument might fit any parameter. */
  private boolean argumentFits(Parameter parameter, Expression argument) {
    Type type = parameter.getType();
    if (argument.isNullLiteralExpr()) return !type.isPrimitiveType();

    Set<String> fits = LITERAL_COMPATIBLE_TYPES.get(argument.getClass());
    if (fits == null) return true;

    String typeName =
        type.isClassOrInterfaceType()
            ? type.asClassOrInterfaceType().getNameAsString()
            : type.asString();
    return !LITERAL_CHECKED_TYPES.contains(typeName) || fits.contains(typeName);
  }

  private boolean isTransactional(MethodDeclaration method, CompilationUnit ast) {
    return method.getAnnotations().stream()
        .anyMatch(annotation -> isTransactionalAnnotation(annotation, ast));
  }

  private boolean isTransactionalAnnotation(AnnotationExpr annotationExpr, CompilationUnit ast) {
    // name without the '@'
    String annotationName = annotationExpr.getNameAsString();

    if (annotationName.contains(".")) {
      return SUPPORTED_TRANSACTIONAL_ANNOTATION.contains(annotationName);
    }
    if (!annotationName.equals("Transactional")) return false;

    // a Transactional type declared in this file shadows any import
    for (TypeDeclaration<?> type : ast.findAll(TypeDeclaration.class)) {
      if (type.getNameAsString().equals("Transactional")) return false;
    }

    List<ImportDeclaration> imports = ast.findAll(ImportDeclaration.class);

    // a single-type import wins over a wildcard import
    for (ImportDeclaration imp : imports) {
      if (imp.isAsterisk() || imp.isStatic()) continue;

      String importName = imp.getNameAsString();
      if (importName.endsWith(".Transactional")) {
        return SUPPORTED_TRANSACTIONAL_ANNOTATION.contains(importName);
      }
    }

    for (ImportDeclaration imp : imports) {
      if (!imp.isAsterisk() || imp.isStatic()) continue;

      if (SUPPORTED_TRANSACTIONAL_IMPORTS_ASTERISK.contains(imp.getNameAsString())) return true;
    }

    return false;
  }

  private Violation createSelfInvocationViolation(MethodCallExpr expr) {
    return violationAt(
        expr,
        "Method call to a @Transactional method from within the same class.",
        Severity.WARNING,
        "Consider refactoring the code to avoid self-invocation of @Transactional methods.");
  }
}
