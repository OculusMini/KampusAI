(function (root) {
  function score(assignment, answers) {
    const sc = assignment.ks.map(() => [0, 0]);
    assignment.q.forEach((q, i) => {
      sc[q.k][1]++;
      if (answers[i] === q.a) sc[q.k][0]++;
    });
    const correct = sc.reduce((sum, item) => sum + item[0], 0);
    const total = assignment.q.length;
    return { sc, correct, total, pct: total ? Math.round(correct * 100 / total) : 0 };
  }
  if (typeof module === "object" && module.exports) module.exports = { score };
  else root.App.homeworkScore = score;
})(globalThis);
