package com.cs408.linter_web_backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
class CodeSubmissionControllerTest {

  private static final String EMPTY_CATCH =
      "class T { void m() { try { } catch (Exception e) { } } }";

  @Autowired private MockMvc mvc;

  private ResultActions submit(String json) throws Exception {
    return mvc.perform(
        post("/api/code-submission/submit").contentType(MediaType.APPLICATION_JSON).content(json));
  }

  @Test
  void validCode_returnsViolations() throws Exception {
    submit("{\"language\":\"java\",\"sourceCode\":\"" + EMPTY_CATCH + "\"}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].ruleId").value("CATCH_CLAUSE_EMPTY_BODY"))
        .andExpect(jsonPath("$[0].line").value(1));
  }

  @Test
  void selectedRules_filtersRules() throws Exception {
    submit(
            "{\"language\":\"java\",\"sourceCode\":\""
                + EMPTY_CATCH
                + "\",\"selectedRules\":[\"TRANSACTIONAL_SELF_INVOCATION\"]}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(0));
  }

  @Test
  void blankSourceCode_is400WithFieldErrors() throws Exception {
    submit("{\"language\":\"java\",\"sourceCode\":\" \"}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].field").value("sourceCode"));
  }

  @Test
  void brokenCode_is422WithParseErrors() throws Exception {
    submit("{\"language\":\"java\",\"sourceCode\":\"class {\"}")
        .andExpect(status().is(422))
        .andExpect(jsonPath("$.parseErrors").isNotEmpty());
  }

  @Test
  void unknownRule_is400() throws Exception {
    submit("{\"language\":\"java\",\"sourceCode\":\"class T {}\",\"selectedRules\":[\"NOPE\"]}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.unknownRules[0]").value("NOPE"));
  }
}
