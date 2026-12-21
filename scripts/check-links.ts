import { runLaunchReadinessAudit } from "../src/modules/content/launch-readiness";

async function main() {
  const report = await runLaunchReadinessAudit();
  const linkIssues = report.issues.filter(
    (i) => i.category === "Broken Internal Links"
  );

  console.log(
    `Checked at ${report.checkedAt}: ${report.blockers} blockers, ${report.warnings} warnings, ${linkIssues.length} broken link(s).`
  );
  for (const issue of linkIssues) {
    console.log(`- [${issue.severity}] ${issue.title}: ${issue.detail}`);
  }

  if (linkIssues.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
