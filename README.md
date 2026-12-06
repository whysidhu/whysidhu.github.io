# Student Portfolio

A responsive, no-build static portfolio made with HTML, CSS, and a small amount of JavaScript. It publishes as the GitHub user site at [https://whysidhu.github.io](https://whysidhu.github.io).

## Publish with GitHub Pages

1. Push this folder to the `whysidhu.github.io` repository on the `main` branch.
2. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
3. The workflow in `.github/workflows/pages.yml` publishes the site after each push to `main`. You can also start a run from the **Actions** tab.

The deployed page is available at `https://whysidhu.github.io` after the workflow completes.

## Personalize before publishing

- Keep the profile details accurate and limited to information the student is comfortable sharing.
- Add a GitHub profile link only after confirming the correct public URL.
- Add project links, video, tools, and responsibilities only after confirming what is public and accurate.
- Keep phone numbers, home address, student IDs, private school records, and account credentials off the public site. The current page omits direct contact details.

The site has no backend or analytics service. Its portfolio guide runs in the browser and reads `assistant-data.json` plus `learning.json`; questions aren’t sent to a model, stored, or shared. Keep the guide limited to profile details that are already public. The site respects reduced-motion preferences and retains a solid background if glass blur is unavailable.
