const pa11y = require('pa11y');

async function checkAccessibility(targetUrl) {
    // Validate URL
    try {
        new URL(targetUrl);
    } catch {
        throw new Error('Invalid URL format');
    }

    try {
        // Run pa11y which uses axe-core + jsdom internally
        const result = await pa11y(targetUrl, {
            wait: 1000,
            timeout: 10000,
            runners: ['axe'],
            standard: 'WCAG2AA'
        });

        // Parse results
        const issues = result.issues || [];
        const violations = issues.filter(i => i.type === 'error');
        const warnings = issues.filter(i => i.type === 'warning');
        const notices = issues.filter(i => i.type === 'notice');

        // Calculate accessibility score (0-100)
        const violationCount = violations.length;
        const warningCount = warnings.length;
        const score = Math.max(0, 100 - (violationCount * 10) - (warningCount * 2));

        // Determine WCAG level
        let wcagLevel = 'AAA';
        if (violationCount > 5) wcagLevel = 'Failed';
        else if (violationCount > 2) wcagLevel = 'A';
        else if (violationCount > 0) wcagLevel = 'AA';
        else wcagLevel = 'AAA';

        return {
            url: targetUrl,
            timestamp: new Date().toISOString(),
            score: Math.min(100, Math.max(0, score)),
            wcag_level: wcagLevel,
            violation_count: violations.length,
            warning_count: warnings.length,
            notice_count: notices.length,
            violations: violations.slice(0, 20).map(v => ({
                code: v.code,
                description: v.message,
                severity: v.type,
                selector: v.selector
            })),
            summary: {
                errors: violations.length,
                warnings: warnings.length,
                notices: notices.length,
                total_issues: issues.length
            }
        };
    } catch (error) {
        throw new Error(`Accessibility check failed: ${error.message}`);
    }
}

module.exports = { checkAccessibility };
