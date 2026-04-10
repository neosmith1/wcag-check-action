const core = require('@actions/core');
const { checkAccessibility } = require('./lib/checker');

async function run() {
    try {
        const url = core.getInput('url', { required: true });
        const threshold = parseInt(core.getInput('threshold') || '70');
        const failOnViolations = core.getInput('fail-on-violations') === 'true';

        core.info(`Checking accessibility for: ${url}`);
        const result = await checkAccessibility(url);

        // Set outputs
        core.setOutput('score', result.score);
        core.setOutput('violation-count', result.violation_count);
        core.setOutput('wcag-level', result.wcag_level);

        // Create summary
        core.summary
            .addHeading('WCAG Accessibility Report')
            .addRaw(`**Score:** ${result.score}/100 | **Level:** ${result.wcag_level} | **Violations:** ${result.violation_count}`)
            .addRaw('\n');

        if (result.violations.length > 0) {
            core.summary
                .addHeading('Top Issues', 3)
                .addRaw('\n');

            result.violations.slice(0, 10).forEach((violation, i) => {
                core.summary.addRaw(`${i + 1}. **${violation.code}**: ${violation.description}\n`);
                if (violation.selector) {
                    core.summary.addRaw(`   Selector: \`${violation.selector}\`\n`);
                }
            });
        }

        core.summary.addRaw('\n**Summary:** ' + JSON.stringify(result.summary, null, 2));

        await core.summary.write();

        // Fail if score is below threshold
        if (failOnViolations && result.score < threshold) {
            core.setFailed(`Accessibility score ${result.score} is below threshold ${threshold}`);
        } else {
            core.info(`✓ Accessibility check passed (score: ${result.score})`);
        }
    } catch (error) {
        core.setFailed(error.message);
    }
}

run();
