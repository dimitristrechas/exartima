module.exports = {
  platform: 'github',
  repositories: ['dimitristrechas/exartima'],
  branchPrefix: 'renovate-github-actions/',
  onboarding: false,
  requireConfig: 'optional',
  gitAuthor: 'Renovate Bot <renovate@exartima.app>',
  // Allow the Biome packageRule's postUpgradeTasks to run migrate + reformat.
  // Admin-only setting: must live here in the global config, not in renovate.json.
  allowedPostUpgradeCommands: ['^pnpm exec biome (migrate --write|check --write \\.)$'],
};
