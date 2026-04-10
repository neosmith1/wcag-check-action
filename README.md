# WCAG Check GitHub Action

Automated WCAG accessibility checking for your GitHub Actions workflow. Checks for missing alt text, broken ARIA, heading hierarchy issues, form labels, and more.

## Usage

```yaml
- name: Check Accessibility
  uses: neosmith1/wcag-check-action@v1
  with:
    url: https://example.com
    threshold: 70  # Minimum score to pass
    fail-on-violations: false  # Set to true to fail the workflow on violations
```

## Inputs

- `url` (required): URL to check for accessibility
- `threshold` (optional): Minimum accessibility score (0-100) to pass. Default: `70`
- `fail-on-violations` (optional): Fail the workflow if violations are found. Default: `false`

## Outputs

- `score`: Accessibility score (0-100)
- `violation-count`: Number of accessibility violations found
- `wcag-level`: WCAG compliance level (Failed, A, AA, AAA)

## Example: Check Vercel Preview Deploy

```yaml
name: Check Accessibility

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  accessibility:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Wait for Vercel deployment
        uses: romeovs/wait-for-deploy-action@master
        with:
          deployment-url: https://${{ github.head_ref }}.preview.example.vercel.app
      - name: Check Accessibility
        uses: neosmith1/wcag-check-action@v1
        with:
          url: https://${{ github.head_ref }}.preview.example.vercel.app
          threshold: 80
          fail-on-violations: true
```

## License

MIT
