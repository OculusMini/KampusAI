/* Structured boundaries for source-based study tools. No DOM, network or persistence. */
(function () {
  const text = (v, max = 2000) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";
  const fail = () => {
    throw new Error(
      "Eksik veya tutarsız AI çıktısı. Yeniden dene. / Invalid AI output.",
    );
  };
  function sections(input) {
    const s = text(input, 12001);
    if (s.length < 40 || s.length > 12000)
      throw new Error(
        "Kaynak metin 40–12.000 karakter olmalı. / Source must contain 40–12,000 characters.",
      );
    return s
      .match(/[\s\S]{1,1800}/g)
      .map((body, i) => ({ id: i + 1, text: body }));
  }
  const sourcePrompt = (rows) =>
    rows.map((r) => "[S" + r.id + "] " + r.text).join("\n\n");
  function oral(d) {
    const rows = Array.isArray(d?.questions) ? d.questions : [];
    if (
      rows.length < 3 ||
      rows.length > 5 ||
      !rows.every(
        (q) =>
          text(q.q) &&
          text(q.expected) &&
          Array.isArray(q.criteria) &&
          q.criteria.length === 3 &&
          q.criteria.every((c) => text(c, 300)),
      )
    )
      return fail();
    return rows.map((q) => ({
      q: text(q.q),
      expected: text(q.expected),
      criteria: q.criteria.map((c) => text(c, 300)),
    }));
  }
  function feedback(d) {
    if (
      !Array.isArray(d?.criteria) ||
      d.criteria.length !== 3 ||
      !d.criteria.every(
        (c) =>
          Number.isInteger(c.score) &&
          c.score >= 0 &&
          c.score <= 2 &&
          text(c.note),
      ) ||
      !text(d.feedback) ||
      !text(d.followup)
    )
      return fail();
    return {
      criteria: d.criteria.map((c) => ({ score: c.score, note: text(c.note) })),
      feedback: text(d.feedback),
      followup: text(d.followup),
      score: d.criteria.reduce((s, c) => s + c.score, 0),
    };
  }
  App.studyWorkspaceModel = {
    sections,
    sourcePrompt,
    oral,
    feedback,
  };
})();
