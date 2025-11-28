// src/utils/logic.js

/** 
 * rules: {
 *   logic: "AND" | "OR",
 *   conditions: [
 *     { questionKey: "role", operator: "equals", value: "Engineer" }
 *   ]
 * }
 * 
 * answersSoFar: { role: "Engineer", githubUrl: "..." }
 */

export function shouldShowQuestion(rules, answersSoFar) {
  if (!rules || !rules.conditions || rules.conditions.length === 0) {
    return true; // no rules → show
  }

  const { logic, conditions } = rules;

  const results = conditions.map((cond) => {
    const userValue = answersSoFar[cond.questionKey];

    switch (cond.operator) {
      case "equals":
        return userValue === cond.value;

      case "notEquals":
        return userValue !== cond.value;

      case "contains":
        if (Array.isArray(userValue)) {
          return userValue.includes(cond.value);
        }
        if (typeof userValue === "string") {
          return userValue.includes(cond.value);
        }
        return false;

      default:
        return false;
    }
  });

  if (logic === "AND") {
    return results.every(Boolean);
  } else {
    // OR
    return results.some(Boolean);
  }
}
